/**
 * Motor de PRESENTES — puro, independiente de React y del almacenamiento (AT-26/27).
 * reduce(state, action, ctx) devuelve el nuevo estado y los efectos a persistir.
 */
import type { ClosingPhrase, FontSize, LevelId, ModeConfig, Question } from '../types'

export const NEXT_LOCK_MS = 3000

export type Phase =
  | 'transition'
  | 'question'
  | 'confirmFinish'
  | 'levelExhausted'
  | 'deckExhausted'
  | 'progressiveComplete'
  | 'closing'
  | 'finished'

export interface Player {
  id: 'p1' | 'p2'
  name: string
}

export interface SessionState {
  schema: 1
  id: string
  deckId: string
  contentVersion: string
  players: [Player, Player]
  mode: ModeConfig
  phase: Phase
  prevPhase: Phase | null
  turn: 0 | 1
  currentLevel: LevelId | null
  pendingLevel: LevelId | null
  progressive: { levelIndex: number; count: number } | null
  questionId: string | null
  visibleAt: number | null
  played: boolean
  cycleUsed: Record<LevelId, string[]>
  cycles: Record<LevelId, number>
  exhaustedLevel: LevelId | null
  closingId: string | null
  fontSize: FontSize
  rng: number
  startedAt: number
}

export interface EngineContext {
  levels: LevelId[]
  questions: Question[]
  closing: ClosingPhrase[]
  /** IDs mostrados alguna vez en este dispositivo (priorizar nunca mostradas). */
  shownOnDevice: ReadonlySet<string>
  /** Reflexiones ya mostradas en el ciclo actual del banco. */
  closingUsed: ReadonlySet<string>
  now: number
}

export type Effect =
  | { type: 'shown'; questionId: string }
  | { type: 'played'; questionId: string }
  | { type: 'closingShown'; closingId: string; resetCycle: boolean }
  | { type: 'sessionEnded' }

export type Action =
  | { type: 'continue' }
  | { type: 'next' }
  | { type: 'selectLevel'; level: LevelId }
  | { type: 'requestFinish' }
  | { type: 'cancelFinish' }
  | { type: 'confirmFinish' }
  | { type: 'repeatLevel' }
  | { type: 'advanceLevel' }
  | { type: 'changeLevel'; level: LevelId }
  | { type: 'repeatDeck' }
  | { type: 'continueProgressive' }
  | { type: 'finishFromProgressive' }
  | { type: 'setFontSize'; size: FontSize }
  | { type: 'completeClosing' }
  /** Al retomar un encuentro guardado: si había una pregunta en pantalla, el bloqueo de 3 s vuelve a empezar. */
  | { type: 'resume' }

export interface Result {
  state: SessionState
  effects: Effect[]
  /** false si la acción no era válida en este estado (se ignora sin cambios). */
  accepted: boolean
}

// ---------- aleatoriedad reproducible (mulberry32) ----------
function random(state: SessionState): number {
  const t = (state.rng + 0x6d2b79f5) >>> 0
  state.rng = t
  let r = Math.imul(t ^ (t >>> 15), t | 1)
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296
}

function pick<T>(state: SessionState, items: T[]): T {
  return items[Math.floor(random(state) * items.length)]
}

// ---------- consultas ----------
export function levelQuestions(ctx: EngineContext, level: LevelId): Question[] {
  return ctx.questions.filter((q) => q.levelId === level)
}

export function eligible(state: SessionState, ctx: EngineContext, level: LevelId): Question[] {
  const used = new Set(state.cycleUsed[level])
  return levelQuestions(ctx, level).filter((q) => !used.has(q.id))
}

export function availableLevels(state: SessionState, ctx: EngineContext): LevelId[] {
  return ctx.levels.filter((l) => eligible(state, ctx, l).length > 0)
}

export function levelHasQuestions(ctx: EngineContext, level: LevelId): boolean {
  return levelQuestions(ctx, level).length > 0
}

export function canSkipNext(state: SessionState, now: number): boolean {
  return state.phase === 'question' && state.visibleAt !== null && now - state.visibleAt >= NEXT_LOCK_MS
}

export function currentPlayer(state: SessionState): Player {
  return state.players[state.turn]
}

// ---------- creación ----------
export interface NewSessionInput {
  id: string
  deckId: string
  contentVersion: string
  names: [string, string]
  mode: ModeConfig
  seed: number
  fontSize?: FontSize
}

const emptyLevels = <T>(v: () => T): Record<LevelId, T> => ({
  descubrir: v(),
  acercarnos: v(),
  profundizar: v(),
})

export function createSession(input: NewSessionInput, ctx: EngineContext): SessionState {
  const state: SessionState = {
    schema: 1,
    id: input.id,
    deckId: input.deckId,
    contentVersion: input.contentVersion,
    players: [
      { id: 'p1', name: input.names[0] },
      { id: 'p2', name: input.names[1] },
    ],
    mode: input.mode,
    phase: 'transition',
    prevPhase: null,
    turn: 0,
    currentLevel: null,
    pendingLevel: input.mode.type === 'manual' ? input.mode.level : null,
    progressive: input.mode.type === 'progresivo' ? { levelIndex: 0, count: 0 } : null,
    questionId: null,
    visibleAt: null,
    played: false,
    cycleUsed: emptyLevels(() => [] as string[]),
    cycles: emptyLevels(() => 1),
    exhaustedLevel: null,
    closingId: null,
    fontSize: input.fontSize ?? 'pequeno', // el más chico es el inicial (devolución 13/12/2026)
    rng: input.seed >>> 0,
    startedAt: ctx.now,
  }
  state.turn = random(state) < 0.5 ? 0 : 1
  prepareNext(state, ctx)
  return state
}

// ---------- preparación de la próxima pregunta ----------
function targetLevel(state: SessionState, ctx: EngineContext): LevelId | 'deck-exhausted' {
  const mode = state.mode
  if (mode.type === 'fijo') return mode.level
  const available = availableLevels(state, ctx)
  if (available.length === 0) return 'deck-exhausted'
  switch (mode.type) {
    case 'progresivo':
      return ctx.levels[state.progressive!.levelIndex]
    case 'manual':
      return state.pendingLevel ?? state.currentLevel ?? mode.level
    case 'aleatorio': {
      const others = available.filter((l) => l !== state.currentLevel)
      return pick(state, others.length ? others : available)
    }
  }
}

function prepareNext(state: SessionState, ctx: EngineContext): void {
  state.visibleAt = null
  state.played = false
  state.exhaustedLevel = null
  const level = targetLevel(state, ctx)
  if (level === 'deck-exhausted') {
    state.questionId = null
    state.phase = 'deckExhausted'
    return
  }
  const pool = eligible(state, ctx, level)
  if (pool.length === 0) {
    state.questionId = null
    state.exhaustedLevel = level
    state.phase = 'levelExhausted'
    return
  }
  const fresh = pool.filter((q) => !ctx.shownOnDevice.has(q.id))
  const chosen = pick(state, fresh.length ? fresh : pool)
  state.questionId = chosen.id
  state.currentLevel = level
  state.cycleUsed[level] = [...state.cycleUsed[level], chosen.id]
  state.phase = 'transition'
}

function startClosing(state: SessionState, ctx: EngineContext, effects: Effect[]): void {
  state.phase = 'closing'
  state.prevPhase = null
  if (ctx.closing.length === 0) {
    state.closingId = null
    return
  }
  let candidates = ctx.closing.filter((c) => !ctx.closingUsed.has(c.id))
  const resetCycle = candidates.length === 0
  if (resetCycle) candidates = ctx.closing
  const chosen = pick(state, candidates)
  state.closingId = chosen.id
  effects.push({ type: 'closingShown', closingId: chosen.id, resetCycle })
}

// ---------- reductor ----------
export function reduce(prev: SessionState, action: Action, ctx: EngineContext): Result {
  const state: SessionState = structuredClone(prev)
  const effects: Effect[] = []
  const reject = (): Result => ({ state: prev, effects: [], accepted: false })
  const ok = (): Result => ({ state, effects, accepted: true })

  switch (action.type) {
    case 'continue': {
      if (state.phase !== 'transition' || !state.questionId) return reject()
      state.phase = 'question'
      state.visibleAt = ctx.now
      effects.push({ type: 'shown', questionId: state.questionId })
      return ok()
    }

    case 'next': {
      if (!canSkipNext(state, ctx.now) || !state.questionId) return reject()
      effects.push({ type: 'played', questionId: state.questionId })
      state.played = true
      state.turn = state.turn === 0 ? 1 : 0
      if (state.progressive) {
        state.progressive.count += 1
        const interval = state.mode.type === 'progresivo' ? state.mode.interval : 5
        if (state.progressive.count >= interval) {
          state.progressive.levelIndex += 1
          state.progressive.count = 0
          if (state.progressive.levelIndex >= ctx.levels.length) {
            state.questionId = null
            state.phase = 'progressiveComplete'
            return ok()
          }
        }
      }
      prepareNext(state, ctx)
      return ok()
    }

    case 'selectLevel': {
      if (state.mode.type !== 'manual') return reject()
      if (state.phase !== 'question') return reject()
      state.pendingLevel = action.level
      return ok()
    }

    case 'requestFinish': {
      if (['confirmFinish', 'closing', 'finished', 'progressiveComplete'].includes(state.phase)) return reject()
      state.prevPhase = state.phase
      state.phase = 'confirmFinish'
      return ok()
    }

    case 'cancelFinish': {
      if (state.phase !== 'confirmFinish' || !state.prevPhase) return reject()
      state.phase = state.prevPhase
      state.prevPhase = null
      return ok()
    }

    case 'confirmFinish': {
      if (state.phase !== 'confirmFinish') return reject()
      if (state.prevPhase === 'question' && state.questionId && !state.played) {
        effects.push({ type: 'played', questionId: state.questionId })
        state.played = true
      }
      startClosing(state, ctx, effects)
      return ok()
    }

    case 'repeatLevel': {
      const level = state.exhaustedLevel
      if (state.phase !== 'levelExhausted' || !level || !levelHasQuestions(ctx, level)) return reject()
      state.cycleUsed[level] = []
      state.cycles[level] += 1
      if (state.mode.type === 'manual') state.pendingLevel = level
      prepareNextAt(state, ctx, level)
      return ok()
    }

    case 'advanceLevel': {
      if (state.phase !== 'levelExhausted' || !state.progressive) return reject()
      state.progressive.levelIndex += 1
      state.progressive.count = 0
      if (state.progressive.levelIndex >= ctx.levels.length) {
        state.exhaustedLevel = null
        state.phase = 'progressiveComplete'
        return ok()
      }
      prepareNext(state, ctx)
      return ok()
    }

    case 'changeLevel': {
      if (state.phase !== 'levelExhausted' || state.mode.type !== 'manual') return reject()
      if (eligible(state, ctx, action.level).length === 0) return reject()
      state.pendingLevel = action.level
      prepareNext(state, ctx)
      return ok()
    }

    case 'repeatDeck': {
      if (state.phase !== 'deckExhausted') return reject()
      for (const l of ctx.levels) {
        if (!levelHasQuestions(ctx, l)) continue
        state.cycleUsed[l] = []
        state.cycles[l] += 1
      }
      if (availableLevels(state, ctx).length === 0) return reject()
      prepareNext(state, ctx)
      return ok()
    }

    case 'continueProgressive': {
      if (state.phase !== 'progressiveComplete' || !state.progressive) return reject()
      state.progressive = { levelIndex: 0, count: 0 }
      prepareNext(state, ctx)
      return ok()
    }

    case 'finishFromProgressive': {
      if (state.phase !== 'progressiveComplete') return reject()
      startClosing(state, ctx, effects)
      return ok()
    }

    case 'setFontSize': {
      state.fontSize = action.size
      return ok()
    }

    case 'resume': {
      const onQuestion = state.phase === 'question' || (state.phase === 'confirmFinish' && state.prevPhase === 'question')
      if (onQuestion && state.visibleAt !== null) state.visibleAt = ctx.now
      return ok()
    }

    case 'completeClosing': {
      if (state.phase !== 'closing') return reject()
      state.phase = 'finished'
      effects.push({ type: 'sessionEnded' })
      return ok()
    }
  }
}

/** Prepara forzando un nivel (repetición autorizada de ese nivel). */
function prepareNextAt(state: SessionState, ctx: EngineContext, level: LevelId): void {
  if (state.mode.type === 'fijo' || state.mode.type === 'progresivo' || state.mode.type === 'manual') {
    prepareNext(state, ctx)
    return
  }
  // aleatorio: no llega a levelExhausted, pero por seguridad
  state.visibleAt = null
  state.played = false
  state.exhaustedLevel = null
  const pool = eligible(state, ctx, level)
  const chosen = pick(state, pool)
  state.questionId = chosen.id
  state.currentLevel = level
  state.cycleUsed[level] = [...state.cycleUsed[level], chosen.id]
  state.phase = 'transition'
}
