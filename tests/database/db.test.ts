import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  claimOwner,
  commit,
  db,
  heartbeat,
  OWNER_STALE_MS,
  ownedWrite,
  PresentesDB,
  reconcileContent,
  releaseOwner,
  StaleWriterError,
  useDatabase,
} from '../../src/database/db'
import { createSession, reduce, NEXT_LOCK_MS, type EngineContext, type SessionState } from '../../src/engine/engine'
import { loadDecks, validateDeckContent } from '../../src/services/content'
import { fullContent } from '../fullContent'

const content = fullContent()
let n = 0
const A = 'tab-A'
const B = 'tab-B'

function ctx(now: number): EngineContext {
  return {
    levels: content.deck.levels,
    questions: content.questions,
    closing: content.closing,
    shownOnDevice: new Set(),
    closingUsed: new Set(),
    now,
  }
}

function newSession(now = 1000): SessionState {
  return createSession(
    { id: 's', deckId: 'parejas-soft', contentVersion: 'v', names: ['Ana', 'Leo'], mode: { type: 'aleatorio' }, seed: 5 },
    ctx(now),
  )
}

beforeEach(async () => {
  useDatabase(new PresentesDB(`test-${++n}`))
  await db.open()
})

describe('persistencia del encuentro', () => {
  it('guarda estado e historial en una transacción y se recupera idéntico', async () => {
    await claimOwner(A, 0)
    let s = newSession()
    const r = reduce(s, { type: 'continue' }, ctx(2000))
    s = r.state
    await commit(A, s, r.effects, 2000)
    const row = await db.activeSession.get('current')
    expect(row?.state).toEqual(s)
    const h = await db.questionHistory.get(s.questionId!)
    expect(h?.shownCount).toBe(1)
    expect(h?.playedCount).toBe(0)

    const r2 = reduce(s, { type: 'next' }, ctx(2000 + NEXT_LOCK_MS))
    await commit(A, r2.state, r2.effects, 5000)
    expect((await db.questionHistory.get(s.questionId!))?.playedCount).toBe(1)
    expect((await db.activeSession.get('current'))?.state.questionId).toBe(r2.state.questionId)
  })

  it('al terminar el cierre borra el encuentro pero conserva historial, favoritas y reflexiones', async () => {
    await claimOwner(A, 0)
    await db.favorites.put({ questionId: 'PAR-000001', deckId: 'parejas-soft', addedAt: 1 })
    let s = newSession()
    await commit(A, s, [], 1)
    for (const a of [{ type: 'requestFinish' }, { type: 'confirmFinish' }, { type: 'completeClosing' }] as const) {
      const r = reduce(s, a, ctx(10))
      s = r.state
      await commit(A, s.phase === 'finished' ? null : s, r.effects, 10)
    }
    expect(await db.activeSession.get('current')).toBeUndefined()
    expect(await db.favorites.count()).toBe(1)
    expect(await db.closingHistory.count()).toBe(1)
  })

  it('al reiniciar el ciclo de reflexiones borra solo las del mazo', async () => {
    await claimOwner(A, 0)
    await db.closingHistory.bulkPut([
      { closingId: 'PAR-C-000001', deckId: 'parejas-soft', shownAt: 1 },
      { closingId: 'AMI-C-000001', deckId: 'amigos', shownAt: 1 },
    ])
    await commit(A, newSession(), [{ type: 'closingShown', closingId: 'PAR-C-000002', resetCycle: true }], 5)
    const ids = (await db.closingHistory.toArray()).map((c) => c.closingId).sort()
    expect(ids).toEqual(['AMI-C-000001', 'PAR-C-000002'])
  })
})

describe('protección entre pestañas', () => {
  it('una segunda pestaña no puede tomar el control si la primera late', async () => {
    expect(await claimOwner(A, 0)).toBe(true)
    expect(await claimOwner(B, 1000)).toBe(false)
  })

  it('un dueño abandonado (sin latido) se puede reemplazar', async () => {
    await claimOwner(A, 0)
    expect(await claimOwner(B, OWNER_STALE_MS + 1)).toBe(true)
  })

  it('el latido mantiene viva la propiedad', async () => {
    await claimOwner(A, 0)
    expect(await heartbeat(A, OWNER_STALE_MS)).toBe(true)
    expect(await claimOwner(B, OWNER_STALE_MS + 1)).toBe(false)
  })

  it('tras «Usar en esta pestaña», la anterior es escritora obsoleta y no escribe nada', async () => {
    await claimOwner(A, 0)
    const s = newSession()
    await commit(A, s, [], 1)
    expect(await claimOwner(B, 2, true)).toBe(true)
    expect(await heartbeat(A, 3)).toBe(false)

    const r = reduce(s, { type: 'continue' }, ctx(4))
    await expect(commit(A, r.state, r.effects, 4)).rejects.toBeInstanceOf(StaleWriterError)
    // nada parcial: ni historial ni estado nuevo
    expect(await db.questionHistory.count()).toBe(0)
    expect((await db.activeSession.get('current'))?.state.phase).toBe('transition')
    await expect(
      ownedWrite(A, [db.favorites], async () => {
        await db.favorites.put({ questionId: 'PAR-000002', deckId: 'parejas-soft', addedAt: 1 })
      }),
    ).rejects.toBeInstanceOf(StaleWriterError)
    expect(await db.favorites.count()).toBe(0)
  })

  it('liberar al cerrar deja tomar el control de inmediato', async () => {
    await claimOwner(A, 0)
    await releaseOwner(A)
    expect(await claimOwner(B, 1)).toBe(true)
  })

  it('sin dueño registrado nadie escribe', async () => {
    await expect(commit(A, newSession(), [], 1)).rejects.toBeInstanceOf(StaleWriterError)
  })
})

describe('actualización de contenido', () => {
  it('elimina referencias a preguntas y reflexiones retiradas, sin tocar otros mazos ni datos válidos', async () => {
    await claimOwner(A, 0)
    await db.favorites.bulkPut([
      { questionId: 'PAR-000001', deckId: 'parejas-soft', addedAt: 1 },
      { questionId: 'PAR-000099', deckId: 'parejas-soft', addedAt: 2 },
      { questionId: 'AMI-000001', deckId: 'amigos', addedAt: 3 },
    ])
    await db.questionHistory.bulkPut([
      { questionId: 'PAR-000001', deckId: 'parejas-soft', shownCount: 1, playedCount: 1, lastShownAt: 1 },
      { questionId: 'PAR-000099', deckId: 'parejas-soft', shownCount: 1, playedCount: 1, lastShownAt: 1 },
    ])
    await db.closingHistory.put({ closingId: 'PAR-C-000099', deckId: 'parejas-soft', shownAt: 1 })
    const r = await reconcileContent(
      A,
      'parejas-soft',
      'v2',
      new Set(content.questions.map((q) => q.id)),
      new Set(content.closing.map((c) => c.id)),
    )
    expect(r.removed).toBe(3)
    expect((await db.favorites.toArray()).map((f) => f.questionId).sort()).toEqual(['AMI-000001', 'PAR-000001'])
    expect(await db.questionHistory.count()).toBe(1)
    expect(await db.closingHistory.count()).toBe(0)
    expect((await db.metadata.get('contentVersion:parejas-soft'))?.value).toBe('v2')
  })
})

describe('validación de contenido (AT-25)', () => {
  const deck = loadDecks().find((d) => d.id === 'parejas-soft')!
  const q = (over: object) => ({
    id: 'PAR-000001',
    deckId: 'parejas-soft',
    levelId: 'descubrir',
    text: 'x',
    tags: [],
    type: 'pregunta',
    status: 'activa',
    language: 'es-AR',
    revision: 1,
    ...over,
  })
  const c = (over: object) => ({ id: 'PAR-C-000001', deckId: 'parejas-soft', text: 'x', status: 'activa', revision: 1, ...over })

  it('rechaza duplicados, otro mazo, prefijo incorrecto, nivel inexistente y campos faltantes', () => {
    const r = validateDeckContent(
      deck,
      [q({}), q({}), q({ id: 'PAR-000002', deckId: 'amigos' }), q({ id: 'AMI-000003' }), q({ id: 'PAR-000004', levelId: 'otro' }), q({ id: 'PAR-000005', text: '' })],
      [c({}), c({ id: 'PAR-C-000002', deckId: 'amigos' }), c({ id: 'AMI-C-000003' }), c({ id: 'PAR-C-000001' })],
    )
    expect(r.questions.map((x) => x.id)).toEqual(['PAR-000001'])
    expect(r.closing.map((x) => x.id)).toEqual(['PAR-C-000001'])
    expect(r.errors.length).toBe(8)
  })

  it('las preguntas no activas no se juegan', () => {
    const r = validateDeckContent(deck, [q({ status: 'borrador' }), q({ id: 'PAR-000002', status: 'archivada' })], [])
    expect(r.questions).toHaveLength(0)
    expect(r.errors).toHaveLength(0)
  })
})
