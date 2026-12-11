import { describe, expect, it } from 'vitest'
import { computeIndicators, readFeedbackCsv, renderReport } from '../../scripts/lib/feedback'

// Formato similar al export de Netlify Forms: columnas del formulario + metadatos.
const CSV = `Modos,Conversaciones,Facilidad,Ritmo,Frustraciones,Volverian,Recomendarian,Pagarian,Comentario,Version,Created At,Id
PRUEBA,,,,,,,,PRUEBA de Claude: se puede borrar,PRUEBA,2026-12-11,a
"Progresivo, Aleatorio",5,5,Justo,,Sí,Sí,Tal vez,Muy lindo,0.1.0,2026-12-12,b
Progresivo,4,4,Justo,El botón tarda,Sí,Sí,Sí,,0.1.0,2026-12-12,c
Manual,3,5,Muy lento,,Tal vez,No,No,,0.1.0,2026-12-13,d
,4,,Justo,,Sí,,,,0.1.0,2026-12-13,e
,,,,,,,,,0.1.0,2026-12-13,f
`

describe('informe de feedback (Plan §8)', () => {
  it('excluye envíos de prueba y vacíos', () => {
    const { rows, excluded } = readFeedbackCsv(CSV)
    expect(rows).toHaveLength(4)
    expect(excluded).toBe(2)
  })

  it('calcula promedios y porcentajes sobre respuestas válidas; «Tal vez» no es afirmativa', () => {
    const r = computeIndicators(readFeedbackCsv(CSV).rows)
    const by = Object.fromEntries(r.indicadores.map((i) => [i.nombre, i]))
    expect(by['Conversaciones']).toMatchObject({ resultado: '4,0/5', n: 4, estado: 'Revisar' })
    expect(by['Facilidad']).toMatchObject({ resultado: '4,7/5', n: 3, estado: 'Funciona' })
    expect(by['Volverían a jugar']).toMatchObject({ resultado: '3/4 (75 %)', estado: 'Revisar' })
    expect(by['Recomendarían']).toMatchObject({ resultado: '2/3 (67 %)', n: 3 })
    expect(by['Pagarían por nuevos mazos']).toMatchObject({ resultado: '1/3 (33 %)', estado: 'Revisar' })
    expect(by['Ritmo adecuado («Justo»)']).toMatchObject({ resultado: '3/4 (75 %)' })
    expect(by['Sin frustraciones relevantes'].estado).toBe('Clasificar')
    expect(r.modos.find((m) => m.modo === 'Progresivo')?.n).toBe(2)
  })

  it('avisa muestra insuficiente con menos de 5 devoluciones y lista textos para clasificar', () => {
    const md = renderReport(CSV, '2026-12-18')
    expect(md).toContain('Muestra insuficiente')
    expect(md).toContain('- El botón tarda')
    expect(md).not.toContain('PRUEBA de Claude')
  })

  it('rechaza un CSV que no es del formulario de feedback', () => {
    expect(() => readFeedbackCsv('mazo,email\nfamilia,a@b.com\n')).toThrow(/feedback/)
  })
})
