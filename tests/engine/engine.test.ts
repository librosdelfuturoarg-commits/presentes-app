import { describe, expect, it } from 'vitest'
import {
  createSession,
  reduce,
  NEXT_LOCK_MS,
  type Action,
  type EngineContext,
  type SessionState,
} from '../../src/engine/engine'
import type { ClosingPhrase, LevelId, ModeConfig, Question } from '../../src/types'
import { loadSampleContent } from '../../src/services/content'
import { fullContent } from '../fullContent'
import { normalizeNames } from '../../src/utils/names'

const LEVELS: LevelId[] = ['descubrir', 'acercarnos', 'profundizar']

function q(id: number, levelId: LevelId): Question {
  return {
    id: `PAR-${String(id).padStart(6, '0')}`,
    deckId: 'parejas-soft',
    levelId,
    text: `Pregunta ${id}`,
    tags: [],
    type: 'pregunta',
    status: 'activa',
    language: 'es-AR',
    revision: 1,
  }
}

function bank(perLevel: number): Question[] {
  let n = 1
  return LEVELS.flatMap((l) => Array.from({ length: perLevel }, () => q(n++, l)))
}

const closing: ClosingPhrase[] = [1, 2, 3].map((i) => ({
  id: `PAR-C-00000${i}`,
  deckId: 'parejas-soft',
  text: `Cierre ${i}`,
  status: 'activa',
  revision: 1,
}))

class Harness {
  now = 1_000_000
  shown = new Set<string>()
  played: string[] = []
  closingUsed = new Set<string>()
  state: SessionState
  questions: Question[]

  constructor(mode: ModeConfig, questions = bank(3), seed = 42) {
    this.questions = questions
    this.state = createSession(
      { id: 's1', deckId: 'parejas-soft', contentVersion: 't', names: ['Sofía', 'Juan'], mode, seed },
      this.ctx(),
    )
  }
  ctx(): EngineContext {
    return {
      levels: LEVELS,
      questions: this.questions,
      closing,
      shownOnDevice: this.shown,
      closingUsed: this.closingUsed,
      now: this.now,
    }
  }
  do(action: Action) {
    const r = reduce(this.state, action, this.ctx())
    for (const e of r.effects) {
      if (e.type === 'shown') this.shown.add(e.questionId)
      if (e.type === 'played') this.played.push(e.questionId)
      if (e.type === 'closingShown') {
        if (e.resetCycle) this.closingUsed.clear()
        this.closingUsed.add(e.closingId)
      }
    }
    this.state = r.state
    return r
  }
  /** Ver la pregunta y avanzar respetando el bloqueo. */
  playOne() {
    expect(this.state.phase).toBe('transition')
    this.do({ type: 'continue' })
    this.now += NEXT_LOCK_MS
    return this.do({ type: 'next' })
  }
  level(id: string | null) {
    return this.questions.find((x) => x.id === id)?.levelId
  }
}

describe('contenido', () => {
  it('el contenido provisorio valida con 30 preguntas y 10 reflexiones', () => {
    const c = fullContent()
    expect(c.questions).toHaveLength(30)
    expect(c.closing).toHaveLength(10)
    for (const l of LEVELS) expect(c.questions.filter((x) => x.levelId === l)).toHaveLength(10)
  })
})

describe('muestra gratis', () => {
  it('trae 5 preguntas de Descubrir y un solo nivel', () => {
    const s = loadSampleContent('parejas-soft')
    expect(s.sample).toBe(true)
    expect(s.deck.levels).toEqual(['descubrir'])
    expect(s.questions).toHaveLength(5)
    expect(s.questions.every((q) => q.levelId === 'descubrir')).toBe(true)
    expect(s.closing.length).toBeGreaterThan(0)
  })
})

describe('nombres', () => {
  it('vacíos usan genéricos, iguales se numeran, recorta y limita a 25', () => {
    expect(normalizeNames(['', ' '])).toEqual(['Jugador 1', 'Jugador 2'])
    expect(normalizeNames(['Sofi', 'Sofi '])).toEqual(['Sofi 1', 'Sofi 2'])
    expect(normalizeNames(['  Ana  ', 'x'.repeat(30)])[1]).toHaveLength(25)
  })
})

describe('turnos y bloqueo', () => {
  it('el tamaño de letra inicial es el más chico (normal) y se conserva el elegido', () => {
    const h = new Harness({ type: 'fijo', level: 'descubrir' })
    expect(h.state.fontSize).toBe('pequeno')
    h.do({ type: 'setFontSize', size: 'grande' })
    expect(h.state.fontSize).toBe('grande')
  })
  it('empieza en transición y alterna al avanzar', () => {
    const h = new Harness({ type: 'fijo', level: 'descubrir' })
    expect(h.state.phase).toBe('transition')
    const first = h.state.turn
    h.playOne()
    expect(h.state.turn).toBe(first === 0 ? 1 : 0)
    h.playOne()
    expect(h.state.turn).toBe(first)
  })

  it('bloquea siguiente durante 3 segundos desde la visualización', () => {
    const h = new Harness({ type: 'aleatorio' })
    h.do({ type: 'continue' })
    h.now += NEXT_LOCK_MS - 1
    expect(h.do({ type: 'next' }).accepted).toBe(false)
    h.now += 1
    expect(h.do({ type: 'next' }).accepted).toBe(true)
  })

  it('el primer jugador varía con la semilla', () => {
    const turns = new Set(Array.from({ length: 20 }, (_, i) => new Harness({ type: 'aleatorio' }, bank(3), i).state.turn))
    expect(turns.size).toBe(2)
  })

  it('cambiar tamaño de letra no altera turno ni pregunta', () => {
    const h = new Harness({ type: 'aleatorio' })
    h.do({ type: 'continue' })
    const before = { turn: h.state.turn, q: h.state.questionId }
    h.do({ type: 'setFontSize', size: 'grande' })
    expect({ turn: h.state.turn, q: h.state.questionId }).toEqual(before)
  })
})

describe('selección', () => {
  it('no repite dentro del encuentro y prioriza nunca mostradas en el dispositivo', () => {
    const h = new Harness({ type: 'fijo', level: 'descubrir' }, bank(3))
    const seenBefore = h.questions.filter((x) => x.levelId === 'descubrir').slice(0, 2).map((x) => x.id)
    // reiniciar con historial del dispositivo
    const h2 = new Harness({ type: 'fijo', level: 'descubrir' }, bank(3))
    seenBefore.forEach((id) => h2.shown.add(id))
    h2.state = createSession(
      { id: 's2', deckId: 'parejas-soft', contentVersion: 't', names: ['A', 'B'], mode: { type: 'fijo', level: 'descubrir' }, seed: 7 },
      h2.ctx(),
    )
    expect(seenBefore).not.toContain(h2.state.questionId)
    const ids = new Set<string>()
    for (let i = 0; i < 3; i++) {
      ids.add(h.state.questionId!)
      h.playOne()
    }
    expect(ids.size).toBe(3)
  })

  it('el mismo seed reproduce la misma secuencia', () => {
    const a = new Harness({ type: 'aleatorio' }, bank(10), 99)
    const b = new Harness({ type: 'aleatorio' }, bank(10), 99)
    for (let i = 0; i < 10; i++) {
      expect(a.state.questionId).toBe(b.state.questionId)
      a.playOne()
      b.playOne()
    }
  })
})

describe('modo nivel fijo', () => {
  it('se queda en su nivel y al agotarse ofrece repetir sin cambiar de nivel', () => {
    const h = new Harness({ type: 'fijo', level: 'acercarnos' })
    for (let i = 0; i < 3; i++) {
      expect(h.level(h.state.questionId)).toBe('acercarnos')
      h.playOne()
    }
    expect(h.state.phase).toBe('levelExhausted')
    expect(h.state.exhaustedLevel).toBe('acercarnos')
    h.do({ type: 'repeatLevel' })
    expect(h.state.phase).toBe('transition')
    expect(h.state.cycles.acercarnos).toBe(2)
    expect(h.level(h.state.questionId)).toBe('acercarnos')
  })

  it('nivel vacío informa y no permite repetir', () => {
    const qs = bank(2).filter((x) => x.levelId !== 'profundizar')
    const h = new Harness({ type: 'fijo', level: 'profundizar' }, qs)
    expect(h.state.phase).toBe('levelExhausted')
    expect(h.do({ type: 'repeatLevel' }).accepted).toBe(false)
  })
})

describe('modo progresivo', () => {
  it('recorre Descubrir → Acercarnos → Profundizar según el intervalo y pregunta si continuar', () => {
    const h = new Harness({ type: 'progresivo', interval: 2 }, bank(5))
    const levels: (LevelId | undefined)[] = []
    for (let i = 0; i < 6; i++) {
      levels.push(h.level(h.state.questionId))
      h.playOne()
    }
    expect(levels).toEqual(['descubrir', 'descubrir', 'acercarnos', 'acercarnos', 'profundizar', 'profundizar'])
    expect(h.state.phase).toBe('progressiveComplete')
    h.do({ type: 'continueProgressive' })
    expect(h.level(h.state.questionId)).toBe('descubrir')
  })

  it('reiniciar el ciclo progresivo no autoriza repeticiones', () => {
    const h = new Harness({ type: 'progresivo', interval: 2 }, bank(2))
    for (let i = 0; i < 6; i++) h.playOne()
    h.do({ type: 'continueProgressive' })
    expect(h.state.phase).toBe('deckExhausted')
  })

  it('finalizar desde el mensaje progresivo va directo a la reflexión', () => {
    const h = new Harness({ type: 'progresivo', interval: 1 })
    for (let i = 0; i < 3; i++) h.playOne()
    h.do({ type: 'finishFromProgressive' })
    expect(h.state.phase).toBe('closing')
    expect(h.state.closingId).not.toBeNull()
  })

  it('agotamiento anticipado permite avanzar de nivel', () => {
    const h = new Harness({ type: 'progresivo', interval: 5 }, bank(2))
    h.playOne()
    h.playOne()
    expect(h.state.phase).toBe('levelExhausted')
    h.do({ type: 'advanceLevel' })
    expect(h.level(h.state.questionId)).toBe('acercarnos')
  })
})

describe('modo aleatorio', () => {
  it('nunca repite nivel consecutivo mientras haya alternativas', () => {
    const h = new Harness({ type: 'aleatorio' }, bank(10), 3)
    let prev = h.level(h.state.questionId)
    for (let i = 0; i < 20; i++) {
      h.playOne()
      const cur = h.level(h.state.questionId)
      expect(cur).not.toBe(prev)
      prev = cur
    }
  })

  it('con mazo agotado ofrece nuevo ciclo', () => {
    const h = new Harness({ type: 'aleatorio' }, bank(1))
    for (let i = 0; i < 3; i++) h.playOne()
    expect(h.state.phase).toBe('deckExhausted')
    h.do({ type: 'repeatDeck' })
    expect(h.state.phase).toBe('transition')
  })
})

describe('modo manual', () => {
  it('el cambio de nivel aplica en la próxima pregunta', () => {
    const h = new Harness({ type: 'manual', level: 'descubrir' }, bank(5))
    expect(h.level(h.state.questionId)).toBe('descubrir')
    h.do({ type: 'continue' })
    h.do({ type: 'selectLevel', level: 'profundizar' })
    expect(h.level(h.state.questionId)).toBe('descubrir')
    h.now += NEXT_LOCK_MS
    h.do({ type: 'next' })
    expect(h.level(h.state.questionId)).toBe('profundizar')
  })

  it('el cambio de nivel solo se acepta con la pregunta en pantalla', () => {
    const h = new Harness({ type: 'manual', level: 'descubrir' }, bank(5))
    expect(h.state.phase).toBe('transition')
    expect(h.do({ type: 'selectLevel', level: 'profundizar' }).accepted).toBe(false)
  })

  it('nivel agotado permite cambiar a otro disponible', () => {
    const h = new Harness({ type: 'manual', level: 'descubrir' }, bank(1))
    h.playOne()
    expect(h.state.phase).toBe('levelExhausted')
    expect(h.do({ type: 'changeLevel', level: 'descubrir' }).accepted).toBe(false)
    h.do({ type: 'changeLevel', level: 'acercarnos' })
    expect(h.level(h.state.questionId)).toBe('acercarnos')
  })
})

describe('finalizar y cierre', () => {
  it('cancelar la confirmación restaura el estado previo', () => {
    const h = new Harness({ type: 'aleatorio' })
    h.do({ type: 'continue' })
    const before = h.state
    h.do({ type: 'requestFinish' })
    expect(h.state.phase).toBe('confirmFinish')
    h.do({ type: 'cancelFinish' })
    expect(h.state.phase).toBe('question')
    expect(h.state.questionId).toBe(before.questionId)
  })

  it('confirmar registra la pregunta visible como jugada y muestra reflexión', () => {
    const h = new Harness({ type: 'aleatorio' })
    h.do({ type: 'continue' })
    const qid = h.state.questionId!
    h.do({ type: 'requestFinish' })
    h.do({ type: 'confirmFinish' })
    expect(h.played).toContain(qid)
    expect(h.state.phase).toBe('closing')
    h.do({ type: 'completeClosing' })
    expect(h.state.phase).toBe('finished')
  })

  it('se puede finalizar sin haber visto ninguna carta', () => {
    const h = new Harness({ type: 'aleatorio' })
    h.do({ type: 'requestFinish' })
    h.do({ type: 'confirmFinish' })
    expect(h.played).toHaveLength(0)
    expect(h.state.phase).toBe('closing')
  })

  it('las reflexiones no se repiten hasta agotar el banco', () => {
    const seen: string[] = []
    const used = new Set<string>()
    for (let i = 0; i < 6; i++) {
      const h = new Harness({ type: 'aleatorio' }, bank(3), i)
      h.closingUsed = used
      h.do({ type: 'requestFinish' })
      h.do({ type: 'confirmFinish' })
      seen.push(h.state.closingId!)
    }
    expect(new Set(seen.slice(0, 3)).size).toBe(3)
    expect(new Set(seen.slice(3, 6)).size).toBe(3)
  })

  it('sin reflexiones válidas cierra solo con la frase', () => {
    const h = new Harness({ type: 'aleatorio' })
    const r = reduce(h.state, { type: 'requestFinish' }, h.ctx())
    const r2 = reduce(r.state, { type: 'confirmFinish' }, { ...h.ctx(), closing: [] })
    expect(r2.state.phase).toBe('closing')
    expect(r2.state.closingId).toBeNull()
  })
})

describe('recuperación', () => {
  it('al retomar en una pregunta, el bloqueo de 3 s vuelve a empezar', () => {
    const h = new Harness({ type: 'aleatorio' })
    h.do({ type: 'continue' })
    h.now += 60_000 // el encuentro quedó guardado y se retoma mucho después
    expect(h.do({ type: 'resume' }).effects).toEqual([])
    expect(h.do({ type: 'next' }).accepted).toBe(false)
    h.now += NEXT_LOCK_MS
    expect(h.do({ type: 'next' }).accepted).toBe(true)
  })

  it('retomar fuera de una pregunta no cambia nada', () => {
    const h = new Harness({ type: 'aleatorio' })
    const before = h.state
    h.do({ type: 'resume' })
    expect(h.state).toEqual(before)
  })

  it('el estado serializado reanuda exactamente la misma pregunta y turno', () => {
    const h = new Harness({ type: 'progresivo', interval: 3 }, bank(5))
    h.playOne()
    h.do({ type: 'continue' })
    const restored: SessionState = JSON.parse(JSON.stringify(h.state))
    expect(restored.questionId).toBe(h.state.questionId)
    expect(restored.turn).toBe(h.state.turn)
    // seguir desde el restaurado produce lo mismo que el original
    h.now += NEXT_LOCK_MS
    const a = reduce(h.state, { type: 'next' }, h.ctx())
    const b = reduce(restored, { type: 'next' }, h.ctx())
    expect(b.state.questionId).toBe(a.state.questionId)
  })
})
