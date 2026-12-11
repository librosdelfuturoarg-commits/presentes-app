import { create } from 'zustand'
import {
  createSession,
  reduce,
  type Action,
  type EngineContext,
  type Effect,
  type SessionState,
} from '../engine/engine'
import { commit, db, getSetting, requestPersistence, setSetting, type FavoriteRow } from '../database/db'
import { loadDeckContent } from '../services/content'
import type { DeckContent, ModeConfig } from '../types'
import { normalizeNames } from '../utils/names'

export type Screen = 'welcome' | 'recover' | 'select' | 'config' | 'game' | 'favorites'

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

  init: () => Promise<void>
  go: (screen: Screen) => void
  enter: () => void
  start: (rawNames: [string, string], mode: ModeConfig) => Promise<void>
  dispatch: (action: Action) => Promise<boolean>
  resumeSaved: () => void
  discardSaved: () => Promise<void>
  toggleFavorite: (questionId: string) => Promise<void>
  removeFavorite: (questionId: string) => Promise<void>
  undoRemove: () => Promise<void>
  showToast: (msg: string) => void
}

let toastTimer: number | undefined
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

function isSessionUsable(s: SessionState | undefined, content: DeckContent): s is SessionState {
  if (!s || s.schema !== 1 || s.deckId !== content.deck.id) return false
  if (s.questionId && !content.questions.some((q) => q.id === s.questionId)) return false
  return true
}

export const useApp = create<AppState>((set, get) => ({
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

  async init() {
    let content: DeckContent
    try {
      content = loadDeckContent('parejas-soft')
    } catch {
      set({ ready: true, contentError: true })
      return
    }
    const validIds = new Set(content.questions.map((q) => q.id))
    try {
      await db.open()
      const [active, history, closing, favs, names] = await Promise.all([
        db.activeSession.get('current'),
        db.questionHistory.toArray(),
        db.closingHistory.where('deckId').equals(content.deck.id).toArray(),
        db.favorites.orderBy('addedAt').reverse().toArray(),
        getSetting<[string, string]>('names', ['', '']),
      ])
      // Preguntas retiradas: limpiar referencias locales (AT-24/47).
      const stale = favs.filter((f) => !validIds.has(f.questionId)).map((f) => f.questionId)
      if (stale.length) await db.favorites.bulkDelete(stale)
      let saved: SessionState | null = null
      if (active) {
        if (isSessionUsable(active.state, content) && active.state.phase !== 'finished') saved = active.state
        else await db.activeSession.delete('current') // encuentro dañado: se descarta sin tocar lo demás
      }
      set({
        ready: true,
        content,
        saved,
        shown: new Set(history.filter((h) => h.shownCount > 0).map((h) => h.questionId)),
        closingUsed: new Set(closing.map((c) => c.closingId)),
        favorites: favs.filter((f) => validIds.has(f.questionId)),
        rememberedNames: names,
      })
      void requestPersistence()
    } catch {
      set({ ready: true, content, storageOk: false })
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
    set({ session, saved: null, screen: 'game', rememberedNames: [rawNames[0].trim(), rawNames[1].trim()] })
    if (s.storageOk) {
      try {
        await setSetting('names', [rawNames[0].trim(), rawNames[1].trim()])
        await commit(session, [], now)
      } catch {
        set({ storageOk: false })
      }
    }
  },

  async dispatch(action) {
    const s = get()
    if (!s.session || !s.content || s.busy) return false
    const now = Date.now()
    const result = reduce(s.session, action, engineCtx(s, now))
    if (!result.accepted) return false
    const mem = applyEffectsToMemory(s.shown, s.closingUsed, result.effects)
    const ended = result.state.phase === 'finished'
    set({ busy: true, session: ended ? null : result.state, ...mem, ...(ended ? { screen: 'select' } : {}) })
    if (s.storageOk) {
      try {
        await commit(ended ? null : result.state, result.effects, now)
      } catch {
        set({ storageOk: false })
        get().showToast('No pudimos guardar el progreso. Pueden seguir jugando, pero si cierran la app se puede perder.')
      }
    }
    set({ busy: false })
    return true
  },

  resumeSaved() {
    const saved = get().saved
    if (!saved) return
    set({ session: saved, saved: null, screen: 'game' })
  },

  async discardSaved() {
    set({ saved: null, screen: 'select' })
    if (get().storageOk) {
      try {
        await db.activeSession.delete('current')
      } catch {
        /* sin efecto en el juego */
      }
    }
  },

  async toggleFavorite(questionId) {
    const s = get()
    const exists = s.favorites.some((f) => f.questionId === questionId)
    if (exists) {
      await get().removeFavorite(questionId)
      return
    }
    const row: FavoriteRow = { questionId, deckId: s.content?.deck.id ?? 'parejas-soft', addedAt: Date.now() }
    if (!s.storageOk) {
      s.showToast('No pudimos guardar la favorita en este dispositivo.')
      return
    }
    try {
      await db.favorites.put(row)
      set({ favorites: [row, ...get().favorites.filter((f) => f.questionId !== questionId)] })
    } catch {
      s.showToast('No pudimos guardar la favorita. Prueben de nuevo.')
    }
  },

  async removeFavorite(questionId) {
    const s = get()
    const row = s.favorites.find((f) => f.questionId === questionId)
    if (!row) return
    try {
      await db.favorites.delete(questionId)
      set({ favorites: get().favorites.filter((f) => f.questionId !== questionId), lastRemoved: row })
      window.clearTimeout(undoTimer)
      undoTimer = window.setTimeout(() => set({ lastRemoved: null }), 5000)
    } catch {
      s.showToast('No pudimos quitar la favorita. Prueben de nuevo.')
    }
  },

  async undoRemove() {
    const row = get().lastRemoved
    if (!row) return
    window.clearTimeout(undoTimer)
    try {
      await db.favorites.put(row)
      const favs = [...get().favorites, row].sort((a, b) => b.addedAt - a.addedAt)
      set({ favorites: favs, lastRemoved: null })
    } catch {
      get().showToast('No pudimos restaurar la favorita.')
    }
  },

  showToast(msg) {
    window.clearTimeout(toastTimer)
    set({ toast: msg })
    toastTimer = window.setTimeout(() => set({ toast: null }), 4500)
  },
}))
