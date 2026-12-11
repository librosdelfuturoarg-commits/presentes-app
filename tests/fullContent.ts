/** Para pruebas: el mazo completo tal como lo entrega /api/mazo (server/decks.ts). */
import { buildFullContent } from '../src/services/content'
import { PAID_DECKS } from '../server/decks'

export function fullContent() {
  const c = buildFullContent('parejas-soft', PAID_DECKS['parejas-soft'])
  if (!c) throw new Error('mazo completo inválido')
  return c
}
