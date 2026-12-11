/**
 * AT-85: el build público no puede contener preguntas pagas. Falla si en dist/ aparece
 * algún ID o texto del mazo completo que no esté en la muestra gratis.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const q = JSON.parse(readFileSync('content/parejas/questions.json', 'utf8'))
const c = JSON.parse(readFileSync('content/parejas/closing.json', 'utf8'))
const m = JSON.parse(readFileSync('content/parejas/muestra.json', 'utf8'))
const free = new Set([...m.questionIds, ...m.closingIds])
const paid = [...q.questions, ...c.closing].filter((x: { id: string }) => !free.has(x.id))

const files: string[] = []
const walk = (d: string) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(js|html|json|webmanifest)$/.test(e.name)) files.push(p)
  }
}
walk('dist')
const text = files.map((f) => readFileSync(f, 'utf8')).join('\n')
const leaks = paid.filter((x: { id: string; text: string }) => text.includes(x.id) || text.includes(x.text))
if (leaks.length) {
  console.error(`El build público contiene ${leaks.length} piezas pagas: ${leaks.slice(0, 5).map((x: { id: string }) => x.id).join(', ')}…`)
  process.exit(1)
}
console.log(`Build público OK: ${paid.length} piezas pagas fuera; ${free.size} de la muestra incluidas.`)
