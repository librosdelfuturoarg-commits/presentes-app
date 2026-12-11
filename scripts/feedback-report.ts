/** Uso: npm run feedback:informe -- ruta/al/export.csv   → escribe informe-feedback.md y lo muestra. */
import { readFileSync, writeFileSync } from 'node:fs'
import { renderReport } from './lib/feedback'

const file = process.argv[2]
if (!file) {
  console.error('Indicá el CSV exportado de Netlify Forms: npm run feedback:informe -- export.csv')
  process.exit(1)
}
const d = new Date()
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
try {
  const md = renderReport(readFileSync(file, 'utf8'), today)
  writeFileSync('informe-feedback.md', md)
  console.log(md)
  console.log('→ Guardado en informe-feedback.md')
} catch (e) {
  console.error('ERROR: ' + (e as Error).message)
  process.exit(1)
}
