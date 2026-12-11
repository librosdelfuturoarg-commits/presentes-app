import { describe, expect, it } from 'vitest'
import { importClosing, importQuestions, parseCsv, type QuestionRow } from '../../scripts/lib/importer'

const existing: QuestionRow[] = [
  { id: 'PAR-000001', deckId: 'parejas-soft', levelId: 'descubrir', text: 'Uno', tags: [], type: 'pregunta', status: 'activa', language: 'es-AR', revision: 1 },
  { id: 'PAR-000002', deckId: 'parejas-soft', levelId: 'acercarnos', text: 'Dos', tags: [], type: 'pregunta', status: 'activa', language: 'es-AR', revision: 1 },
]
const opts = { deckId: 'parejas-soft', prefix: 'PAR', lastId: 0 }

describe('importador de contenido', () => {
  it('lee CSV con comillas, comas internas, punto y coma y BOM', () => {
    expect(parseCsv('﻿a,b\n"x, y","di ""hola"""\n')).toEqual([['a', 'b'], ['x, y', 'di "hola"']])
    expect(parseCsv('a;b\n1;2')).toEqual([['a', 'b'], ['1', '2']])
  })

  it('conserva IDs, sube revisión al corregir, asigna correlativos nuevos y archiva lo que no está', () => {
    const csv = 'id,nivel,texto,etiquetas\nPAR-000001,Descubrir,Uno corregido,a|b\n,Profundizar,Nueva,\n'
    const r = importQuestions(csv, existing, opts)
    expect(r.report.errors).toEqual([])
    const byId = Object.fromEntries(r.questions.map((q) => [q.id, q]))
    expect(byId['PAR-000001']).toMatchObject({ text: 'Uno corregido', revision: 2, tags: ['a', 'b'] })
    expect(byId['PAR-000003']).toMatchObject({ text: 'Nueva', levelId: 'profundizar', revision: 1 })
    expect(byId['PAR-000002'].status).toBe('archivada')
    expect(r.lastId).toBe(3)
  })

  it('nunca reutiliza IDs aunque el último se haya borrado del JSON', () => {
    const r = importQuestions('id,nivel,texto\n,Descubrir,Otra\n', existing, { ...opts, lastId: 9 })
    expect(r.report.added).toEqual(['PAR-000010'])
  })

  it('informa errores: nivel inexistente, texto vacío, ID inventado o repetido', () => {
    const csv = 'id,nivel,texto\n,Intimar,Hola\n,Descubrir,\nPAR-000099,Descubrir,X\nPAR-000001,Descubrir,Uno\nPAR-000001,Descubrir,Uno\n'
    const r = importQuestions(csv, existing, opts)
    expect(r.report.errors).toHaveLength(4)
  })

  it('acepta niveles sin tilde ni mayúsculas exactas', () => {
    const r = importQuestions('ID,Nivel,Texto\n,ACERCARNOS,Hola\n', [], opts)
    expect(r.questions[0].levelId).toBe('acercarnos')
  })

  it('frena si un texto con coma quedó sin comillas', () => {
    expect(() => importClosing('id,texto,estado\nPAR-C-000001,Antes de terminar, cuéntense algo.,activa\n', [], opts)).toThrow(/más columnas/)
  })

  it('reflexiones con prefijo propio', () => {
    const r = importClosing('id,texto\n,Gracias por este rato.\n', [], opts)
    expect(r.closing[0].id).toBe('PAR-C-000001')
  })
})
