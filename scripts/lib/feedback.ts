/**
 * Indicadores del Plan de pruebas §8 a partir del CSV exportado de Netlify Forms (formulario «feedback»).
 * Reglas del plan: promedios y porcentajes sobre respuestas válidas de cada indicador; «Tal vez» no cuenta
 * como afirmativa; no convertir faltantes en negativas; informar numerador/denominador; < 5 = muestra insuficiente.
 * Nunca procesa ni muestra datos del juego: el formulario no los contiene.
 */
import { parseCsv } from './importer'

export type Estado = 'Funciona' | 'Revisar' | 'Corregir o investigar' | 'Sin datos' | 'Clasificar'

const norm = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export interface FeedbackRow {
  modos: string[]
  conversaciones: number | null
  facilidad: number | null
  ritmo: string
  frustraciones: string
  volverian: string
  recomendarian: string
  pagarian: string
  comentario: string
  version: string
}

const FIELDS = ['modos', 'conversaciones', 'facilidad', 'ritmo', 'frustraciones', 'volverian', 'recomendarian', 'pagarian', 'comentario', 'version'] as const

export function readFeedbackCsv(text: string): { rows: FeedbackRow[]; excluded: number } {
  const [head, ...data] = parseCsv(text)
  const keys = head.map(norm)
  const col = (f: string) => keys.findIndex((k) => k === f || k.endsWith(`[${f}]`) || k === `data ${f}`)
  const idx = Object.fromEntries(FIELDS.map((f) => [f, col(f)])) as Record<(typeof FIELDS)[number], number>
  if (idx.conversaciones < 0 && idx.volverian < 0) throw new Error('El CSV no parece ser del formulario «feedback» (faltan columnas).')
  const get = (r: string[], f: (typeof FIELDS)[number]) => (idx[f] >= 0 ? (r[idx[f]] ?? '').trim() : '')
  const score = (v: string) => {
    const n = Number(v)
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null
  }
  let excluded = 0
  const rows: FeedbackRow[] = []
  for (const r of data) {
    const row: FeedbackRow = {
      modos: get(r, 'modos').split(',').map((m) => m.trim()).filter(Boolean),
      conversaciones: score(get(r, 'conversaciones')),
      facilidad: score(get(r, 'facilidad')),
      ritmo: get(r, 'ritmo'),
      frustraciones: get(r, 'frustraciones'),
      volverian: get(r, 'volverian'),
      recomendarian: get(r, 'recomendarian'),
      pagarian: get(r, 'pagarian'),
      comentario: get(r, 'comentario'),
      version: get(r, 'version'),
    }
    // Envíos de verificación técnica (marcados «PRUEBA» al configurar Netlify Forms): fuera del análisis (Plan §3).
    const isTest = /^prueba$/i.test(row.version) || row.modos.some((m) => /^prueba$/i.test(m)) || /^prueba\b/i.test(row.comentario)
    const empty = !row.modos.length && row.conversaciones === null && row.facilidad === null && ![row.ritmo, row.frustraciones, row.volverian, row.recomendarian, row.pagarian, row.comentario].some(Boolean)
    if (isTest || empty) {
      excluded++
      continue
    }
    rows.push(row)
  }
  return { rows, excluded }
}

const fmt = (n: number, d = 1) => n.toFixed(d).replace('.', ',')
const pct = (a: number, b: number) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0} %)`

function grade(value: number, ok: number, review: number): Estado {
  return value >= ok ? 'Funciona' : value >= review ? 'Revisar' : 'Corregir o investigar'
}

export interface Indicador {
  nombre: string
  resultado: string
  n: number
  objetivo: string
  estado: Estado
}

export function computeIndicators(rows: FeedbackRow[]) {
  const avg = (k: 'conversaciones' | 'facilidad') => {
    const v = rows.map((r) => r[k]).filter((x): x is number => x !== null)
    const dist = [1, 2, 3, 4, 5].map((s) => v.filter((x) => x === s).length)
    return { n: v.length, mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, dist }
  }
  const yes = (k: 'volverian' | 'recomendarian' | 'pagarian') => {
    const v = rows.map((r) => norm(r[k])).filter((x) => ['si', 'tal vez', 'no'].includes(x))
    return { n: v.length, yes: v.filter((x) => x === 'si').length, maybe: v.filter((x) => x === 'tal vez').length }
  }
  const conv = avg('conversaciones')
  const fac = avg('facilidad')
  const vol = yes('volverian')
  const rec = yes('recomendarian')
  const pag = yes('pagarian')
  const ritmoV = rows.map((r) => norm(r.ritmo)).filter((x) => ['muy lento', 'justo', 'muy rapido'].includes(x))
  const ritmoOk = ritmoV.filter((x) => x === 'justo').length
  const frus = rows.filter((r) => r.frustraciones)

  const mean = (o: { n: number; mean: number }, ok: number, rev: number, obj: string, nombre: string): Indicador => ({
    nombre,
    resultado: o.n ? `${fmt(o.mean)}/5` : '—',
    n: o.n,
    objetivo: obj,
    estado: o.n ? grade(o.mean, ok, rev) : 'Sin datos',
  })
  const share = (o: { n: number; yes: number }, ok: number, rev: number, obj: string, nombre: string): Indicador => ({
    nombre,
    resultado: o.n ? pct(o.yes, o.n) : '—',
    n: o.n,
    objetivo: obj,
    estado: o.n ? grade(o.yes / o.n, ok, rev) : 'Sin datos',
  })
  const indicadores: Indicador[] = [
    mean(conv, 4.2, 3.5, '≥ 4,2/5', 'Conversaciones'),
    mean(fac, 4.5, 3.8, '≥ 4,5/5', 'Facilidad'),
    share(vol, 0.8, 0.6, '≥ 80 %', 'Volverían a jugar'),
    share(rec, 0.8, 0.6, '≥ 80 %', 'Recomendarían'),
    share(pag, 0.5, 0.3, '≥ 50 %', 'Pagarían por nuevos mazos'),
    share({ n: ritmoV.length, yes: ritmoOk }, 0.8, 0.6, '≥ 80 %', 'Ritmo adecuado («Justo»)'),
    {
      nombre: 'Sin frustraciones relevantes',
      resultado: `${frus.length} con texto de ${rows.length}`,
      n: rows.length,
      objetivo: '≥ 90 %',
      estado: rows.length ? 'Clasificar' : 'Sin datos',
    },
  ]
  const modos = ['Nivel fijo', 'Progresivo', 'Aleatorio', 'Manual'].map((m) => ({ modo: m, n: rows.filter((r) => r.modos.includes(m)).length }))
  return { indicadores, conv, fac, vol, rec, pag, ritmoV, modos, frustraciones: frus.map((r) => r.frustraciones), comentarios: rows.filter((r) => r.comentario).map((r) => r.comentario), versiones: [...new Set(rows.map((r) => r.version).filter(Boolean))] }
}

export function renderReport(text: string, today: string): string {
  const { rows, excluded } = readFeedbackCsv(text)
  const r = computeIndicators(rows)
  const L: string[] = []
  L.push('# PRESENTES — Indicadores de la prueba con parejas', '')
  L.push(`Generado ${today} a partir del CSV de Netlify Forms. Criterios: Plan de pruebas v1.0 §8.`, '')
  L.push(`- Devoluciones válidas: **${rows.length}** (excluidas: ${excluded}, envíos de prueba o vacíos)`)
  L.push(`- Versiones evaluadas: ${r.versiones.join(', ') || '—'}`)
  if (rows.length < 5) L.push(`- **Muestra insuficiente** (menos de 5 devoluciones): no sacar conclusiones todavía.`)
  else L.push(`- Con ${rows.length} devoluciones, una respuesta equivale a ${Math.round(100 / rows.length)} puntos porcentuales. No generalizar al mercado.`)
  L.push('', '## Resultados cuantitativos', '', '| Indicador | Resultado | n válido | Objetivo | Estado |', '|---|---|---:|---|---|')
  for (const i of r.indicadores) L.push(`| ${i.nombre} | ${i.resultado} | ${i.n} | ${i.objetivo} | ${i.estado} |`)
  L.push('', '«Tal vez» no cuenta como afirmativa. Los faltantes no se cuentan como negativos.', '')
  L.push('### Distribución de puntajes (1 → 5)', '')
  L.push(`- Conversaciones: ${r.conv.dist.join(' · ')}`, `- Facilidad: ${r.fac.dist.join(' · ')}`)
  L.push('', '### Respuestas «Tal vez»', '')
  L.push(`- Volverían: ${r.vol.maybe} · Recomendarían: ${r.rec.maybe} · Pagarían: ${r.pag.maybe}`)
  L.push('', '## Modos probados (selección múltiple, puede sumar más de 100 %)', '')
  for (const m of r.modos) L.push(`- ${m.modo}: ${rows.length ? pct(m.n, rows.length) : '—'}`)
  L.push('', '## Frustraciones (clasificar: relevante / no relevante, y por categoría del plan §9)', '')
  L.push(...(r.frustraciones.length ? r.frustraciones.map((t) => `- ${t.replace(/\s+/g, ' ')}`) : ['- (ninguna)']))
  L.push('', '## Comentarios libres', '')
  L.push(...(r.comentarios.length ? r.comentarios.map((t) => `- ${t.replace(/\s+/g, ' ')}`) : ['- (ninguno)']))
  L.push('', '---', 'Privacidad: si algún texto incluye respuestas a las cartas o detalles íntimos, excluirlo del análisis y borrarlo de Netlify Forms (Plan §7).')
  return L.join('\n') + '\n'
}
