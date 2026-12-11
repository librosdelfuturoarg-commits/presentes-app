/**
 * Uso:
 *   npm run content:import -- --preguntas content/plantillas/preguntas.csv --reflexiones content/plantillas/reflexiones.csv --version 0.1.0
 * Escribe content/parejas/questions.json y closing.json, valida, y muestra el resumen. Con --dry-run no escribe nada.
 *
 * --reemplazar-provisorio: SOLO mientras el contenido actual sea provisorio (nunca publicado a jugadores).
 *   Descarta el provisorio y numera el definitivo desde PAR-000001 / PAR-C-000001 (decisión aprobada 2026-12-11).
 *   En las filas, dejar el id vacío.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { importClosing, importQuestions } from './lib/importer'
import { loadDecks, validateDeckContent } from '../src/services/content'
import { buildSample } from './build-sample'

const args = process.argv.slice(2)
const arg = (k: string) => {
  const i = args.indexOf(`--${k}`)
  return i >= 0 ? args[i + 1] : undefined
}
const dry = args.includes('--dry-run')
const QP = 'content/parejas/questions.json'
const CP = 'content/parejas/closing.json'
const IDS = 'content/parejas/ids.json'

const qFile = JSON.parse(readFileSync(QP, 'utf8'))
const cFile = JSON.parse(readFileSync(CP, 'utf8'))
const ids = existsSync(IDS) ? JSON.parse(readFileSync(IDS, 'utf8')) : { lastQuestion: 0, lastClosing: 0 }
const version = arg('version') ?? qFile.contentVersion
if (args.includes('--reemplazar-provisorio')) {
  const isProv = String(qFile.contentVersion).includes('provisorio') && String(cFile.contentVersion).includes('provisorio')
  if (!isProv) {
    console.error('--reemplazar-provisorio solo se puede usar sobre contenido provisorio. El contenido actual ya es definitivo: los IDs no se reutilizan.')
    process.exit(1)
  }
  console.log('Reemplazando contenido provisorio: la numeración arranca en 000001.')
  qFile.questions = []
  cFile.closing = []
  ids.lastQuestion = 0
  ids.lastClosing = 0
}
const opts = { deckId: 'parejas-soft', prefix: 'PAR' }
let fail = false

function show(title: string, r: { added: string[]; revised: string[]; archived: string[]; unchanged: number; errors: string[] }) {
  console.log(`\n${title}: ${r.added.length} nuevas · ${r.revised.length} corregidas · ${r.archived.length} retiradas · ${r.unchanged} sin cambios`)
  if (r.revised.length) console.log('  Corregidas (mismo ID, revisión +1):', r.revised.join(', '))
  if (r.archived.length) console.log('  Retiradas (archivadas, ID no reutilizable):', r.archived.join(', '))
  if (r.errors.length) {
    fail = true
    console.error('  ERRORES:\n  - ' + r.errors.join('\n  - '))
  }
}

process.on('uncaughtException', (e) => {
  console.error('\nERROR: ' + e.message + '\nNo se escribió nada.')
  process.exit(1)
})
const pq = arg('preguntas')
if (pq) {
  const r = importQuestions(readFileSync(pq, 'utf8'), qFile.questions, { ...opts, lastId: ids.lastQuestion })
  show('Preguntas', r.report)
  qFile.questions = r.questions
  ids.lastQuestion = r.lastId
}
const pc = arg('reflexiones')
if (pc) {
  const r = importClosing(readFileSync(pc, 'utf8'), cFile.closing, { ...opts, lastId: ids.lastClosing })
  show('Reflexiones', r.report)
  cFile.closing = r.closing
  ids.lastClosing = r.lastId
}
if (!pq && !pc) {
  console.error('Indicá --preguntas y/o --reflexiones')
  process.exit(1)
}

const deck = loadDecks().find((d) => d.id === 'parejas-soft')!
const v = validateDeckContent(deck, qFile.questions, cFile.closing)
const per = deck.levels.map((l) => `${l} ${v.questions.filter((q) => q.levelId === l).length}`).join(', ')
console.log(`\nActivas: ${v.questions.length} preguntas (${per}) · ${v.closing.length} reflexiones`)
if (v.errors.length) {
  fail = true
  console.error('Validación:\n- ' + v.errors.join('\n- '))
}
if (fail) {
  console.error('\nNo se escribió nada. Corrijan la planilla y vuelvan a importar.')
  process.exit(1)
}
if (dry) {
  console.log('\n(--dry-run: no se escribió nada)')
  process.exit(0)
}
qFile.contentVersion = version
cFile.contentVersion = version
if (!String(version).includes('provisorio')) {
  delete qFile._nota
  delete cFile._nota
}
writeFileSync(QP, JSON.stringify(qFile, null, 2) + '\n')
writeFileSync(CP, JSON.stringify(cFile, null, 2) + '\n')
writeFileSync(IDS, JSON.stringify(ids, null, 2) + '\n')
try {
  writeFileSync('content/parejas/sample.generated.json', JSON.stringify(buildSample(), null, 2) + '\n')
  console.log('Muestra gratis regenerada.')
} catch (e) {
  console.error('ATENCIÓN: la muestra gratis usa una pregunta que ya no está activa: ' + (e as Error).message)
  process.exitCode = 1
}
console.log(`\nListo: contenido ${version} escrito.`)
