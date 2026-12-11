/**
 * Ensayo de migración (AT-46/51): simula la primera actualización de esquema con datos reales de un jugador.
 * Cuando se agregue una versión real, copiar este patrón con el upgrade definitivo.
 */
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { PresentesDB } from '../../src/database/db'

class PresentesDBv2 extends PresentesDB {
  constructor(name: string) {
    super(name)
    // Ejemplo de cambio futuro: nueva tabla + índice nuevo + transformación de datos existentes.
    this.version(2)
      .stores({
        favorites: 'questionId, deckId, addedAt, [deckId+addedAt]',
        feedbackDrafts: 'id',
      })
      .upgrade(async (tx) => {
        await tx
          .table('questionHistory')
          .toCollection()
          .modify((row: { firstSeenAt?: number; lastShownAt: number }) => {
            row.firstSeenAt ??= row.lastShownAt
          })
      })
  }
}

async function seedV1(name: string) {
  const db = new PresentesDB(name)
  await db.open()
  await db.favorites.bulkPut([
    { questionId: 'PAR-000001', deckId: 'parejas-soft', addedAt: 1 },
    { questionId: 'PAR-000002', deckId: 'parejas-soft', addedAt: 2 },
  ])
  await db.questionHistory.put({ questionId: 'PAR-000001', deckId: 'parejas-soft', shownCount: 3, playedCount: 2, lastShownAt: 50 })
  await db.closingHistory.put({ closingId: 'PAR-C-000001', deckId: 'parejas-soft', shownAt: 9 })
  await db.settings.put({ key: 'names', value: ['Sofía', 'Juan'] })
  await db.activeSession.put({ key: 'current', state: { schema: 1, id: 's', questionId: 'PAR-000003' } as never, updatedAt: 1 })
  db.close()
}

describe('migración de esquema IndexedDB', () => {
  it('v1 → v2 conserva favoritas, historial, reflexiones, nombres y encuentro guardado', async () => {
    await seedV1('mig-1')
    const db = new PresentesDBv2('mig-1')
    await db.open()
    expect(db.verno).toBe(2)
    expect((await db.favorites.toArray()).map((f) => f.questionId)).toEqual(['PAR-000001', 'PAR-000002'])
    expect(await db.questionHistory.get('PAR-000001')).toMatchObject({ shownCount: 3, playedCount: 2, firstSeenAt: 50 })
    expect(await db.closingHistory.count()).toBe(1)
    expect((await db.settings.get('names'))?.value).toEqual(['Sofía', 'Juan'])
    expect((await db.activeSession.get('current'))?.state.questionId).toBe('PAR-000003')
    expect(await db.table('feedbackDrafts').count()).toBe(0)
    db.close()
  })

  it('una pestaña vieja abierta no bloquea la migración: se cierra sola al detectar la versión nueva', async () => {
    await seedV1('mig-2')
    const old = new PresentesDB('mig-2')
    await old.open()
    const db = new PresentesDBv2('mig-2')
    await db.open() // Dexie cierra la conexión vieja en 'versionchange'
    expect(db.verno).toBe(2)
    expect(old.isOpen()).toBe(false)
    db.close()
  })

  it('volver a la versión anterior del código (rollback de hosting) abre la base nueva y lee los datos sin borrarlos', async () => {
    await seedV1('mig-3')
    const v2 = new PresentesDBv2('mig-3')
    await v2.open()
    v2.close()
    const back = new PresentesDB('mig-3')
    await back.open()
    expect(await back.favorites.count()).toBe(2)
    await back.favorites.put({ questionId: 'PAR-000004', deckId: 'parejas-soft', addedAt: 3 })
    back.close()
    const again = new PresentesDBv2('mig-3')
    await again.open()
    expect(await again.favorites.count()).toBe(3)
    expect(await again.table('feedbackDrafts').count()).toBe(0)
    again.close()
  })
})
