/**
 * Importa contenido editorial desde CSV (exportado de Google Sheets/Excel) respetando AT-18/19:
 * - Fila con id existente: se conserva el ID; si cambia el texto/nivel, revision + 1 (corrección menor).
 * - Fila sin id: pregunta nueva → próximo ID correlativo, nunca reutilizado (cambio de sentido = fila nueva sin id).
 * - ID existente que no aparece en la planilla: queda «archivada» (se retira del juego, el ID no se reutiliza).
 */
import type { LevelId } from '../../src/types'

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const src = text.replace(/^﻿/, '')
  const sep = (src.split('\n')[0].match(/;/g)?.length ?? 0) > (src.split('\n')[0].match(/,/g)?.length ?? 0) ? ';' : ','
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === sep) {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ''))
}

export class CsvShapeError extends Error {}

function records(text: string): Record<string, string>[] {
  const [head, ...rows] = parseCsv(text)
  const keys = head.map((h) => h.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''))
  const bad = rows.map((r, n) => (r.length > keys.length ? n + 2 : 0)).filter(Boolean)
  if (bad.length)
    throw new CsvShapeError(
      `Fila(s) ${bad.join(', ')}: tienen más columnas que el encabezado. Seguramente un texto con coma quedó sin comillas.`,
    )
  return rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])))
}

const LEVELS: Record<string, LevelId> = { descubrir: 'descubrir', acercarnos: 'acercarnos', profundizar: 'profundizar' }

export interface QuestionRow {
  id: string
  deckId: string
  levelId: LevelId
  text: string
  tags: string[]
  type: string
  status: string
  language: string
  revision: number
}
export interface ClosingRow {
  id: string
  deckId: string
  text: string
  status: string
  revision: number
}

export interface ImportReport {
  added: string[]
  revised: string[]
  archived: string[]
  unchanged: number
  errors: string[]
}

const num = (id: string) => Number(id.match(/(\d{6})$/)?.[1] ?? 0)
const fmt = (prefix: string, n: number) => `${prefix}-${String(n).padStart(6, '0')}`

export function importQuestions(
  csv: string,
  existing: QuestionRow[],
  opts: { deckId: string; prefix: string; lastId: number },
): { questions: QuestionRow[]; lastId: number; report: ImportReport } {
  const report: ImportReport = { added: [], revised: [], archived: [], unchanged: 0, errors: [] }
  const byId = new Map(existing.map((q) => [q.id, q]))
  const seen = new Set<string>()
  let last = Math.max(opts.lastId, ...existing.map((q) => num(q.id)), 0)
  const out: QuestionRow[] = []
  records(csv).forEach((r, i) => {
    const line = i + 2
    const text = r.texto ?? r.pregunta ?? ''
    const level = LEVELS[(r.nivel ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')]
    if (!text) return void report.errors.push(`Fila ${line}: falta el texto`)
    if (!level) return void report.errors.push(`Fila ${line}: nivel «${r.nivel}» no existe (Descubrir, Acercarnos o Profundizar)`)
    const tags = (r.etiquetas ?? '').split(/[,|]/).map((t) => t.trim()).filter(Boolean)
    const status = r.estado ? r.estado.toLowerCase() : 'activa'
    const id = r.id ?? ''
    if (id) {
      if (seen.has(id)) return void report.errors.push(`Fila ${line}: ID repetido ${id}`)
      const prev = byId.get(id)
      if (!prev) return void report.errors.push(`Fila ${line}: ${id} no existe. Para una pregunta nueva, dejen el id vacío.`)
      seen.add(id)
      const changed = prev.text !== text || prev.levelId !== level
      const next = { ...prev, text, levelId: level, tags, status, revision: changed ? prev.revision + 1 : prev.revision }
      if (changed) report.revised.push(id)
      else report.unchanged++
      out.push(next)
    } else {
      const newId = fmt(opts.prefix, ++last)
      seen.add(newId)
      report.added.push(newId)
      out.push({ id: newId, deckId: opts.deckId, levelId: level, text, tags, type: 'pregunta', status, language: 'es-AR', revision: 1 })
    }
  })
  for (const q of existing)
    if (!seen.has(q.id)) {
      if (q.status !== 'archivada') report.archived.push(q.id)
      out.push({ ...q, status: 'archivada' })
    }
  out.sort((a, b) => num(a.id) - num(b.id))
  return { questions: out, lastId: last, report }
}

export function importClosing(
  csv: string,
  existing: ClosingRow[],
  opts: { deckId: string; prefix: string; lastId: number },
): { closing: ClosingRow[]; lastId: number; report: ImportReport } {
  const report: ImportReport = { added: [], revised: [], archived: [], unchanged: 0, errors: [] }
  const byId = new Map(existing.map((c) => [c.id, c]))
  const seen = new Set<string>()
  let last = Math.max(opts.lastId, ...existing.map((c) => num(c.id)), 0)
  const out: ClosingRow[] = []
  records(csv).forEach((r, i) => {
    const line = i + 2
    const text = r.texto ?? r.reflexion ?? ''
    if (!text) return void report.errors.push(`Fila ${line}: falta el texto`)
    const status = r.estado ? r.estado.toLowerCase() : 'activa'
    const id = r.id ?? ''
    if (id) {
      if (seen.has(id)) return void report.errors.push(`Fila ${line}: ID repetido ${id}`)
      const prev = byId.get(id)
      if (!prev) return void report.errors.push(`Fila ${line}: ${id} no existe. Para una reflexión nueva, dejen el id vacío.`)
      seen.add(id)
      const changed = prev.text !== text
      if (changed) report.revised.push(id)
      else report.unchanged++
      out.push({ ...prev, text, status, revision: changed ? prev.revision + 1 : prev.revision })
    } else {
      const newId = fmt(`${opts.prefix}-C`, ++last)
      seen.add(newId)
      report.added.push(newId)
      out.push({ id: newId, deckId: opts.deckId, text, status, revision: 1 })
    }
  })
  for (const c of existing)
    if (!seen.has(c.id)) {
      if (c.status !== 'archivada') report.archived.push(c.id)
      out.push({ ...c, status: 'archivada' })
    }
  out.sort((a, b) => num(a.id) - num(b.id))
  return { closing: out, lastId: last, report }
}
