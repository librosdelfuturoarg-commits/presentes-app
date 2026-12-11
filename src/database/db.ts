import Dexie, { type Table, type Transaction } from 'dexie'
import type { SessionState, Effect } from '../engine/engine'

export interface SettingRow { key: string; value: unknown }
export interface FavoriteRow { questionId: string; deckId: string; addedAt: number }
export interface QuestionHistoryRow { questionId: string; deckId: string; shownCount: number; playedCount: number; lastShownAt: number }
export interface ClosingHistoryRow { closingId: string; deckId: string; shownAt: number }
export interface ActiveSessionRow { key: 'current'; state: SessionState; updatedAt: number }
export interface MetadataRow { key: string; value: unknown }
export interface OwnerRecord { tabId: string; heartbeat: number }

export class PresentesDB extends Dexie {
  settings!: Table<SettingRow, string>
  favorites!: Table<FavoriteRow, string>
  questionHistory!: Table<QuestionHistoryRow, string>
  closingHistory!: Table<ClosingHistoryRow, string>
  activeSession!: Table<ActiveSessionRow, string>
  content!: Table<{ key: string; value: unknown }, string>
  metadata!: Table<MetadataRow, string>

  constructor(name = 'presentes') {
    super(name)
    // Esquema versionado (AT-46). Nuevas versiones: agregar .version(2) con upgrade, sin borrar datos válidos.
    this.version(1).stores({
      settings: 'key',
      favorites: 'questionId, deckId, addedAt',
      questionHistory: 'questionId, deckId',
      closingHistory: 'closingId, deckId',
      activeSession: 'key',
      content: 'key',
      metadata: 'key',
    })
  }
}

export let db = new PresentesDB()
/** Solo para pruebas. */
export function useDatabase(instance: PresentesDB) {
  db = instance
}

// ---------- Propiedad entre pestañas (AT-45) ----------
// Una sola pestaña escribe. Toda transacción de escritura verifica, dentro de la misma
// transacción, que esta pestaña siga siendo la dueña (protección contra escritor obsoleto).

export const OWNER_KEY = 'owner'
export const OWNER_STALE_MS = 10_000

export class StaleWriterError extends Error {
  constructor() {
    super('Otra pestaña tomó el control')
    this.name = 'StaleWriterError'
  }
}

async function readOwner(): Promise<OwnerRecord | undefined> {
  return (await db.metadata.get(OWNER_KEY))?.value as OwnerRecord | undefined
}

/**
 * Reclama la propiedad. Sin steal, solo si no hay dueño, es esta pestaña o el dueño
 * dejó de latir hace más de OWNER_STALE_MS (bloqueo abandonado).
 */
export async function claimOwner(tabId: string, now: number, steal = false): Promise<boolean> {
  return db.transaction('rw', db.metadata, async () => {
    const cur = await readOwner()
    const free = !cur || cur.tabId === tabId || now - cur.heartbeat > OWNER_STALE_MS
    if (!free && !steal) return false
    await db.metadata.put({ key: OWNER_KEY, value: { tabId, heartbeat: now } satisfies OwnerRecord })
    return true
  })
}

/** Renueva el latido. Devuelve false si otra pestaña tomó el control. */
export async function heartbeat(tabId: string, now: number): Promise<boolean> {
  return db.transaction('rw', db.metadata, async () => {
    const cur = await readOwner()
    if (!cur || cur.tabId !== tabId) return false
    await db.metadata.put({ key: OWNER_KEY, value: { tabId, heartbeat: now } satisfies OwnerRecord })
    return true
  })
}

export async function releaseOwner(tabId: string): Promise<void> {
  await db.transaction('rw', db.metadata, async () => {
    const cur = await readOwner()
    if (cur?.tabId === tabId) await db.metadata.delete(OWNER_KEY)
  })
}

async function assertOwner(tabId: string): Promise<void> {
  const cur = await readOwner()
  if (!cur || cur.tabId !== tabId) throw new StaleWriterError()
}

/** Ejecuta una escritura solo si esta pestaña es la dueña, en una única transacción. */
export async function ownedWrite<T>(
  tabId: string,
  tables: Table[],
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction('rw', [db.metadata, ...tables], async (tx) => {
    await assertOwner(tabId)
    return fn(tx)
  })
}

// ---------- Encuentro ----------

/** Guarda estado del encuentro + efectos en una sola transacción (AT-38/41). */
export async function commit(tabId: string, state: SessionState | null, effects: Effect[], now: number): Promise<void> {
  await ownedWrite(tabId, [db.activeSession, db.questionHistory, db.closingHistory], async () => {
    for (const e of effects) {
      if (e.type === 'shown' || e.type === 'played') {
        const row = await db.questionHistory.get(e.questionId)
        const base: QuestionHistoryRow = row ?? {
          questionId: e.questionId,
          deckId: state?.deckId ?? 'parejas-soft',
          shownCount: 0,
          playedCount: 0,
          lastShownAt: 0,
        }
        if (e.type === 'shown') {
          base.shownCount += 1
          base.lastShownAt = now
        } else base.playedCount += 1
        await db.questionHistory.put(base)
      }
      if (e.type === 'closingShown') {
        const deckId = state?.deckId ?? 'parejas-soft'
        if (e.resetCycle) await db.closingHistory.where('deckId').equals(deckId).delete()
        await db.closingHistory.put({ closingId: e.closingId, deckId, shownAt: now })
      }
    }
    const ended = effects.some((e) => e.type === 'sessionEnded')
    if (ended || !state) await db.activeSession.delete('current')
    else await db.activeSession.put({ key: 'current', state, updatedAt: now })
  })
}

// ---------- Contenido: limpieza de referencias retiradas (AT-24/47) ----------

export async function reconcileContent(
  tabId: string,
  deckId: string,
  contentVersion: string,
  validQuestionIds: ReadonlySet<string>,
  validClosingIds: ReadonlySet<string>,
): Promise<{ removed: number }> {
  return ownedWrite(tabId, [db.favorites, db.questionHistory, db.closingHistory], async () => {
    const favs = await db.favorites.where('deckId').equals(deckId).primaryKeys()
    const hist = await db.questionHistory.where('deckId').equals(deckId).primaryKeys()
    const clos = await db.closingHistory.where('deckId').equals(deckId).primaryKeys()
    const staleFav = favs.filter((id) => !validQuestionIds.has(id))
    const staleHist = hist.filter((id) => !validQuestionIds.has(id))
    const staleClos = clos.filter((id) => !validClosingIds.has(id))
    await db.favorites.bulkDelete(staleFav)
    await db.questionHistory.bulkDelete(staleHist)
    await db.closingHistory.bulkDelete(staleClos)
    await db.metadata.put({ key: `contentVersion:${deckId}`, value: contentVersion })
    return { removed: staleFav.length + staleHist.length + staleClos.length }
  })
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key)
  return (row?.value as T) ?? fallback
}

export async function setSetting(tabId: string, key: string, value: unknown): Promise<void> {
  await ownedWrite(tabId, [db.settings], async () => {
    await db.settings.put({ key, value })
  })
}

export async function requestPersistence(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    /* best effort */
  }
}
