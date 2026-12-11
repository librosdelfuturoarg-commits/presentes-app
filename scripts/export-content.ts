/** Exporta el contenido actual a las plantillas CSV (para editar en Google Sheets/Excel y volver a importar). */
import { readFileSync, writeFileSync } from 'node:fs'
const q = JSON.parse(readFileSync('content/parejas/questions.json', 'utf8'))
const c = JSON.parse(readFileSync('content/parejas/closing.json', 'utf8'))
const cell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const qs = q.questions.filter((x: { status: string }) => x.status !== 'archivada')
writeFileSync(
  'content/plantillas/preguntas.csv',
  ['id,nivel,texto,etiquetas,estado', ...qs.map((x: { id: string; levelId: string; text: string; tags: string[]; status: string }) => [x.id, cap(x.levelId), x.text, x.tags.join('|'), x.status].map(cell).join(','))].join('\n') + '\n',
)
const cs = c.closing.filter((x: { status: string }) => x.status !== 'archivada')
writeFileSync(
  'content/plantillas/reflexiones.csv',
  ['id,texto,estado', ...cs.map((x: { id: string; text: string; status: string }) => [x.id, x.text, x.status].map(cell).join(','))].join('\n') + '\n',
)
console.log(`Exportadas ${qs.length} preguntas y ${cs.length} reflexiones a content/plantillas/`)
