import { create } from 'zustand'
import { z } from 'zod'
import {
  createSession,
  reduce,
  type Action,
  type EngineContext,
  type Effect,
  type SessionState,
} from '../engine/engine'
import {
  commit,
  db,
  getSetting,
  ownedWrite,
  reconcileContent,
  requestPersistence,
  setSetting,
  StaleWriterError,
  type FavoriteRow,
} from '../database/db'
import { buildFullContent, loadSampleContent } from '../services/content'
import { activate, checkStatus, downloadDeck, REVALIDATE_MS, type AccessError } from '../services/accessApi'
import { acquireOwnership, onOwnershipLost, TAB_ID } from '../services/tabLock'
import type { DeckContent, ModeConfig } from '../types'
import { normalizeNames } from '../utils/names'

export type Screen = 'welcome' | 'recover' | 'select' | 'config' | 'game' | 'favorites' | 'otherTab' | 'feedback' | 'activar' | 'admin'

export interface AccessRecord {
  token: string
  mazos: string[]
  pedido: string
  lastCheck: number
}

const DECK_ID = 'parejas-soft'
const CONTENT_KEY = `deck:${DECK_ID}`
export type OfflineStatus = 'unsupported' | 'preparing' | 'ready' | 'failed'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface AppState {
  ready: boolean
  screen: Screen
  content: DeckContent | null
  contentError: boolean
  session: SessionState | null
  saved: SessionState | null
  shown: Set<string>
  closingUsed: Set<string>
  favorites: FavoriteRow[]
  rememberedNames: [string, string]
  storageOk: boolean
  busy: boolean
  toast: string | null
  lastRemoved: FavoriteRow | null
  offline: OfflineStatus
  updateReady: (() => void) | null
  installEvent: InstallPromptEvent | null
  installDismissed: boolean
  access: AccessRecord | null
  deviceId: string | null
  afterClosing: Screen | null

  init: () => Promise<void>
  takeOver: () => Promise<void>
  go: (screen: Screen) => void
  enter: () => void
  start: (rawNames: [string, string], mode: ModeConfig) => Promise<void>
  dispatch: (action: Action) => Promise<boolean>
  resumeSaved: () => void
  discardSaved: () => Promise<void>
  toggleFavorite: (questionId: string) => Promise<void>
  removeFavorite: (questionId: string) => Promise<void>
  undoRemove: () => Promise<void>
  install: () => Promise<void>
  showToast: (msg: string) => void
  activateAccess: (email: string, pedido: string) => Promise<{ ok: true } | { ok: false; error: AccessError }>
  unlockFromSample: () => Promise<void>
  revalidate: () => Promise<void>
}

let toastTimer: number | undefined
let writeWarned = false
let undoTimer: number | undefined

function engineCtx(s: Pick<AppState, 'content' | 'shown' | 'closingUsed'>, now: number): EngineContext {
  const c = s.content!
  return {
    levels: c.deck.levels,
    questions: c.questions,
    closing: c.closing,
    shownOnDevice: s.shown,
    closingUsed: s.closingUsed,
    now,
  }
}

function applyEffectsToMemory(shown: Set<string>, closingUsed: Set<string>, effects: Effect[]) {
  const nextShown = new Set(shown)
  let nextClosing = closingUsed
  for (const e of effects) {
    if (e.type === 'shown') nextShown.add(e.questionId)
    if (e.type === 'closingShown') {
      nextClosing = e.resetCycle ? new Set() : new Set(nextClosing)
      nextClosing.add(e.closingId)
    }
  }
  return { shown: nextShown, closingUsed: nextClosing }
}

const levelZ = z.enum(['descubrir', 'acercarnos', 'profundizar'])
const perLevel = <T extends z.ZodTypeAny>(t: T) => z.object({ descubrir: t, acercarnos: t, profundizar: t })
/** Forma mínima de un encuentro guardado: si no la cumple, se considera dañado (Master §3, errores). */
const sessionShape = z.object({
  schema: z.literal(1),
  id: z.string(),
  deckId: z.string(),
  players: z.tuple([z.object({ id: z.string(), name: z.string() }), z.object({ id: z.string(), name: z.string() })]),
  mode: z.object({ type: z.enum(['fijo', 'progresivo', 'aleatorio', 'manual']) }).passthrough(),
  phase: z.enum(['transition', 'question', 'confirmFinish', 'levelExhausted', 'deckExhausted', 'progressiveComplete', 'closing', 'finished']),
  turn: z.union([z.literal(0), z.literal(1)]),
  questionId: z.string().nullable(),
  currentLevel: levelZ.nullable(),
  cycleUsed: perLevel(z.array(z.string())),
  cycles: perLevel(z.number()),
  fontSize: z.enum(['pequeno', 'medio', 'grande']),
  rng: z.number(),
}).passthrough()

export function isSessionUsable(s: unknown, content: DeckContent): s is SessionState {
  if (!sessionShape.safeParse(s).success) return false
  const st = s as SessionState
  if (st.deckId !== content.deck.id) return false
  if (st.questionId && !content.questions.some((q) => q.id === st.questionId)) return false
  if (st.closingId && !content.closing.some((c) => c.id === st.closingId)) return false
  if (st.phase === 'question' || st.phase === 'transition') {
    if (!st.questionId) return false
  }
  return true
}

export const useApp = create<AppState>((set, get) => {
  /** Toda escritura pasa por acá: si otra pestaña tomó el control, esta se bloquea. */
  async function safeWrite(fn: () => Promise<void>, failMsg: string | null, warnOnce = false): Promise<boolean> {
    if (!get().storageOk) return false
    try {
      await fn()
      return true
    } catch (e) {
      if (e instanceof StaleWriterError) {
        set({ screen: 'otherTab' })
        return false
      }
      // Se sigue jugando en memoria; se avisa una sola vez para no repetir el mensaje en cada acción (AT-49).
      if (failMsg && !(warnOnce && writeWarned)) {
        if (warnOnce) writeWarned = true
        get().showToast(failMsg)
      }
      return false
    }
  }

  onOwnershipLost(() => set({ screen: 'otherTab' }))

  return {
    ready: false,
    screen: 'welcome',
    content: null,
    contentError: false,
    session: null,
    saved: null,
    shown: new Set(),
    closingUsed: new Set(),
    favorites: [],
    rememberedNames: ['', ''],
    storageOk: true,
    busy: false,
    toast: null,
    lastRemoved: null,
    offline: 'unsupported',
    updateReady: null,
    installEvent: null,
    installDismissed: false,
    access: null,
    deviceId: null,
    afterClosing: null,

    async init() {
      let content: DeckContent
      try {
        content = loadSampleContent(DECK_ID) // por defecto, la muestra gratis incluida en la app
      } catch {
        set({ ready: true, contentError: true })
        return
      }
      set({ content })
      try {
        await db.open()
      } catch {
        set({ ready: true, storageOk: false }) // modo temporal (AT-49)
        return
      }
      try {
        if (!(await acquireOwnership(false))) {
          set({ ready: true, screen: 'otherTab' })
          return
        }
        // Acceso pago: id aleatorio del dispositivo + token + mazo descargado (docs/ACCESO_PAGO.md).
        let deviceId = await getSetting<string | null>('deviceId', null)
        if (!deviceId) {
          deviceId = crypto.randomUUID()
          await setSetting(TAB_ID, 'deviceId', deviceId)
        }
        const access = await getSetting<AccessRecord | null>('access', null)
        if (access) {
          const stored = await db.content.get(CONTENT_KEY)
          const full = stored ? buildFullContent(DECK_ID, stored.value) : null
          if (full) content = full
          else {
            // Mazo descargado perdido (datos del navegador borrados): se vuelve a bajar con el mismo acceso.
            const d = await downloadDeck(access.token, DECK_ID)
            const fresh = d.ok ? buildFullContent(DECK_ID, d.data.contenido) : null
            if (fresh) {
              await ownedWrite(TAB_ID, [db.content], async () => {
                await db.content.put({ key: CONTENT_KEY, value: d.ok ? d.data.contenido : null })
              })
              content = fresh
            }
          }
        }
        set({ content, access, deviceId })
        // Limpieza de referencias retiradas solo con el mazo completo: la muestra no conoce todas las preguntas.
        if (!content.sample)
          await reconcileContent(
            TAB_ID,
            content.deck.id,
            content.contentVersion,
            new Set(content.questions.map((q) => q.id)),
            new Set(content.closing.map((c) => c.id)),
          )
        const [active, history, closing, favs, names, installDismissed] = await Promise.all([
          db.activeSession.get('current'),
          db.questionHistory.toArray(),
          db.closingHistory.where('deckId').equals(content.deck.id).toArray(),
          db.favorites.orderBy('addedAt').reverse().toArray(),
          getSetting<[string, string]>('names', ['', '']),
          getSetting<boolean>('installDismissed', false),
        ])
        let saved: SessionState | null = null
        if (active) {
          if (isSessionUsable(active.state, content) && active.state.phase !== 'finished') saved = active.state
          else
            await ownedWrite(TAB_ID, [db.activeSession], async () => {
              await db.activeSession.delete('current') // encuentro dañado: se descarta sin tocar lo demás
            })
        }
        const hash = typeof location !== 'undefined' ? location.hash : ''
        const deep: Screen | null =
          hash === '#feedback' ? 'feedback' : hash === '#admin' ? 'admin' : hash === '#activar' && content.sample ? 'activar' : null
        set({
          ready: true,
          ...(deep ? { screen: deep } : {}),
          saved,
          shown: new Set(history.filter((h) => h.shownCount > 0).map((h) => h.questionId)),
          closingUsed: new Set(closing.map((c) => c.closingId)),
          favorites: favs,
          rememberedNames: names,
          installDismissed,
        })
        void requestPersistence()
        if (!saved) void get().revalidate()
      } catch (e) {
        if (e instanceof StaleWriterError) set({ ready: true, screen: 'otherTab' })
        else set({ ready: true, storageOk: false })
      }
    },

    async takeOver() {
      if (await acquireOwnership(true)) {
        set({ ready: false, screen: 'welcome', session: null, saved: null })
        await get().init()
      }
    },

    go(screen) {
      set({ screen })
      window.scrollTo(0, 0)
    },

    enter() {
      set({ screen: get().saved ? 'recover' : 'select' })
    },

    async start(rawNames, mode) {
      const s = get()
      if (!s.content) return
      const names = normalizeNames(rawNames)
      const now = Date.now()
      const session = createSession(
        {
          id: crypto.randomUUID(),
          deckId: s.content.deck.id,
          contentVersion: s.content.contentVersion,
          names,
          mode,
          seed: (Math.random() * 2 ** 32) >>> 0,
        },
        engineCtx(s, now),
      )
      const trimmed: [string, string] = [rawNames[0].trim(), rawNames[1].trim()]
      set({ session, saved: null, screen: 'game', rememberedNames: trimmed })
      await safeWrite(async () => {
        await setSetting(TAB_ID, 'names', trimmed)
        await commit(TAB_ID, session, [], now)
      }, 'No pudimos guardar el encuentro. Pueden jugar igual, pero si cierran la app se puede perder.', true)
    },

    async dispatch(action) {
      const s = get()
      if (!s.session || !s.content || s.busy) return false
      const now = Date.now()
      const result = reduce(s.session, action, engineCtx(s, now))
      if (!result.accepted) return false
      const mem = applyEffectsToMemory(s.shown, s.closingUsed, result.effects)
      const ended = result.state.phase === 'finished'
      set({
        busy: true,
        session: ended ? null : result.state,
        ...mem,
        ...(ended ? { screen: s.afterClosing ?? 'select', afterClosing: null } : {}),
      })
      await safeWrite(
        () => commit(TAB_ID, ended ? null : result.state, result.effects, now),
        'No pudimos guardar el progreso. Pueden seguir jugando, pero si cierran la app se puede perder.',
        true,
      )
      set({ busy: false })
      return true
    },

    resumeSaved() {
      const saved = get().saved
      if (!saved) return
      const s = get()
      const now = Date.now()
      // Se aplica en el acto (sin bloquear la interfaz) y se guarda en segundo plano.
      const r = s.content ? reduce(saved, { type: 'resume' }, engineCtx(s, now)) : null
      const session = r?.state ?? saved
      set({ session, saved: null, screen: 'game' })
      void safeWrite(() => commit(TAB_ID, session, [], now), null)
    },

    async discardSaved() {
      set({ saved: null, screen: 'select' })
      await safeWrite(
        () =>
          ownedWrite(TAB_ID, [db.activeSession], async () => {
            await db.activeSession.delete('current')
          }),
        null,
      )
    },

    async toggleFavorite(questionId) {
      const s = get()
      if (s.favorites.some((f) => f.questionId === questionId)) {
        await get().removeFavorite(questionId)
        return
      }
      if (!s.storageOk) {
        s.showToast('No pudimos guardar la favorita en este dispositivo.')
        return
      }
      const row: FavoriteRow = { questionId, deckId: s.content?.deck.id ?? 'parejas-soft', addedAt: Date.now() }
      const ok = await safeWrite(
        () =>
          ownedWrite(TAB_ID, [db.favorites], async () => {
            await db.favorites.put(row)
          }),
        'No pudimos guardar la favorita. Prueben de nuevo.',
      )
      if (ok) set({ favorites: [row, ...get().favorites.filter((f) => f.questionId !== questionId)] })
    },

    async removeFavorite(questionId) {
      const row = get().favorites.find((f) => f.questionId === questionId)
      if (!row) return
      const ok = await safeWrite(
        () =>
          ownedWrite(TAB_ID, [db.favorites], async () => {
            await db.favorites.delete(questionId)
          }),
        'No pudimos quitar la favorita. Prueben de nuevo.',
      )
      if (!ok) return
      set({ favorites: get().favorites.filter((f) => f.questionId !== questionId), lastRemoved: row })
      window.clearTimeout(undoTimer)
      undoTimer = window.setTimeout(() => set({ lastRemoved: null }), 5000)
    },

    async undoRemove() {
      const row = get().lastRemoved
      if (!row) return
      window.clearTimeout(undoTimer)
      const ok = await safeWrite(
        () =>
          ownedWrite(TAB_ID, [db.favorites], async () => {
            await db.favorites.put(row)
          }),
        'No pudimos restaurar la favorita.',
      )
      if (ok) set({ favorites: [...get().favorites, row].sort((a, b) => b.addedAt - a.addedAt), lastRemoved: null })
    },

    async install() {
      const ev = get().installEvent
      if (!ev) return
      set({ installEvent: null })
      try {
        await ev.prompt()
        const { outcome } = await ev.userChoice
        if (outcome === 'dismissed') {
          set({ installDismissed: true })
          await safeWrite(() => setSetting(TAB_ID, 'installDismissed', true), null)
        }
      } catch {
        /* el navegador decide */
      }
    },

    async activateAccess(email, pedido) {
      const s = get()
      if (!s.deviceId) return { ok: false, error: 'error' }
      const a = await activate(email.trim(), pedido.trim(), s.deviceId)
      if (!a.ok) return a
      const d = await downloadDeck(a.data.token, DECK_ID)
      if (!d.ok) return { ok: false, error: d.error === 'offline' ? 'offline' : 'mazo_inexistente' }
      const full = buildFullContent(DECK_ID, d.data.contenido)
      if (!full) return { ok: false, error: 'mazo_inexistente' }
      const access: AccessRecord = { token: a.data.token, mazos: a.data.mazos, pedido: pedido.trim().replace(/^#/, ''), lastCheck: Date.now() }
      const ok = await safeWrite(async () => {
        await ownedWrite(TAB_ID, [db.settings, db.content], async () => {
          await db.content.put({ key: CONTENT_KEY, value: d.data.contenido })
          await db.settings.put({ key: 'access', value: access })
        })
        await reconcileContent(TAB_ID, full.deck.id, full.contentVersion, new Set(full.questions.map((q) => q.id)), new Set(full.closing.map((c) => c.id)))
      }, 'Activamos el mazo, pero no pudimos guardarlo en este dispositivo. Si cierran la app, van a tener que activar de nuevo.')
      void ok
      set({ access, content: full })
      return { ok: true }
    },

    async unlockFromSample() {
      // Desde la muestra agotada: cierra el encuentro (reflexión incluida) y después va a Activar.
      set({ afterClosing: 'activar' })
      if (await get().dispatch({ type: 'requestFinish' })) await get().dispatch({ type: 'confirmFinish' })
    },

    async revalidate() {
      const s = get()
      if (!s.access || s.session || s.saved) return
      if (Date.now() - s.access.lastCheck < REVALIDATE_MS) return
      const r = await checkStatus(s.access.token)
      if (r.ok && r.data.activa) {
        const access = { ...s.access, mazos: r.data.mazos, lastCheck: Date.now() }
        set({ access })
        await safeWrite(() => setSetting(TAB_ID, 'access', access), null)
        return
      }
      // Revocado (reembolso, contracargo o acceso inválido): vuelve a la muestra; favoritas e historial se conservan.
      if ((r.ok && !r.data.activa) || (!r.ok && (r.error === 'sin_acceso' || r.error === 'revocada'))) {
        await safeWrite(
          () =>
            ownedWrite(TAB_ID, [db.settings, db.content], async () => {
              await db.settings.delete('access')
              await db.content.delete(CONTENT_KEY)
            }),
          null,
        )
        set({ access: null, content: loadSampleContent(DECK_ID) })
        get().showToast('El acceso al mazo completo ya no está activo en este dispositivo.')
      }
      // Sin conexión u otro error: se reintenta en la próxima apertura.
    },

    showToast(msg) {
      window.clearTimeout(toastTimer)
      set({ toast: msg })
      toastTimer = window.setTimeout(() => set({ toast: null }), 4500)
    },
  }
})
