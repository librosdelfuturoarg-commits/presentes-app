/** Validación previa a publicar (AT-25): falla el build/CI si el contenido tiene errores. */
import { loadDecks, validateDeckContent } from '../src/services/content'
import questions from '../content/parejas/questions.json'
import closing from '../content/parejas/closing.json'

const deck = loadDecks().find((d) => d.id === 'parejas-soft')!
const r = validateDeckContent(deck, questions.questions, closing.closing)
const perLevel = deck.levels.map((l) => [l, r.questions.filter((q) => q.levelId === l).length] as const)
if (r.errors.length) {
  console.error('Contenido con errores:\n- ' + r.errors.join('\n- '))
  process.exit(1)
}
for (const [l, n] of perLevel) if (n === 0) console.warn(`Aviso: el nivel ${l} no tiene preguntas activas`)
console.log(`Contenido OK · ${questions.contentVersion} · ${r.questions.length} preguntas (${perLevel.map(([l, n]) => `${l} ${n}`).join(', ')}) · ${r.closing.length} reflexiones`)
