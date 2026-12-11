/**
 * Genera content/parejas/sample.generated.json: lo ÚNICO del mazo Parejas que viaja en el build público (AT-85).
 * Se corre con `npm run content:sample` cada vez que cambia questions.json, closing.json o muestra.json.
 * `npm run validate` falla si el archivo generado quedó desactualizado.
 */
import { readFileSync, writeFileSync } from 'node:fs'

export function buildSample() {
  const q = JSON.parse(readFileSync('content/parejas/questions.json', 'utf8'))
  const c = JSON.parse(readFileSync('content/parejas/closing.json', 'utf8'))
  const m = JSON.parse(readFileSync('content/parejas/muestra.json', 'utf8'))
  const questions = m.questionIds.map((id: string) => {
    const x = q.questions.find((y: { id: string }) => y.id === id)
    if (!x) throw new Error(`La muestra usa ${id}, que no existe en questions.json`)
    if (x.status !== 'activa') throw new Error(`La muestra usa ${id}, que no está activa`)
    if (x.levelId !== 'descubrir') throw new Error(`La muestra solo usa preguntas de Descubrir (${id} es ${x.levelId})`)
    return x
  })
  const closing = m.closingIds.map((id: string) => {
    const x = c.closing.find((y: { id: string }) => y.id === id)
    if (!x || x.status !== 'activa') throw new Error(`La muestra usa la reflexión ${id}, que no existe o no está activa`)
    return x
  })
  return { deckId: 'parejas-soft', contentVersion: q.contentVersion, sample: true, questions, closing }
}

if (process.argv[1]?.endsWith('build-sample.ts')) {
  const out = JSON.stringify(buildSample(), null, 2) + '\n'
  const check = process.argv.includes('--check')
  if (check) {
    let cur = ''
    try {
      cur = readFileSync('content/parejas/sample.generated.json', 'utf8')
    } catch {
      /* no existe */
    }
    if (cur !== out) {
      console.error('sample.generated.json está desactualizado: correr `npm run content:sample`.')
      process.exit(1)
    }
    console.log('Muestra OK')
  } else {
    writeFileSync('content/parejas/sample.generated.json', out)
    console.log('Muestra generada: content/parejas/sample.generated.json')
  }
}
