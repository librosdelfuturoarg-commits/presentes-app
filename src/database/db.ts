import Dexie, { type Table } from 'dexie'
import type { SessionState, Effect } from '../engine/engine'

export interface SettingRow { key: string; value: unknown }
export interface FavoriteRow { questionId: string; deckId: string; addedAt: number }
export interface QuestionHistoryRow { questionId: string; deckId: string; shownCount: number; playedCount: number; lastShownAt: number }
export interface ClosingHistoryRow { closingId: string; deckId: string; shownAt: number }
export interface ActiveSessionRow { key: 'current'; state: SessionState; updatedAt: number }
export interface MetadataRow { key: string; value: unknown }

class PresentesDB extends Dexie {
  settings!: Table<SettingRow, string>
  favorites!: Table<FavoriteRow, string>
  questionHistory!: Table<QuestionHistoryRow, string>
  closingHistory!: Table<ClosingHistoryRow, string>
  activeSession!: Table<ActiveSessionRow, string>
  content!: Table<{ key: string; value: unknown }, string>
  metadata!: Table<MetadataRow, string>

  constructor() {
    super('presentes')
    // Esquema versionado (AT-46). Nuevas versiones: agregar .version(2) sin borrar datos válidos.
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

export const db = new PresentesDB()

/** Guarda estado del encuentro + efectos en una sola transacción (AT-38/41). */
export async function commit(state: SessionState | null, effects: Effect[], now: number): Promise<void> {
  await db.transaction('rw', [db.activeSession, db.questionHistory, db.closingHistory], async () => {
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

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key)
  return (row?.value as T) ?? fallback
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await db.settings.put({ key, value })
}

export async function requestPersistence(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    /* best effort */
  }
}
