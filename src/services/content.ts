import { z } from 'zod'
import decksJson from '../../content/decks.json'
// Solo la muestra gratis viaja en el build público (AT-85). El mazo completo se descarga tras activar.
import parejasSample from '../../content/parejas/sample.generated.json'
import type { Deck, DeckContent, Question, ClosingPhrase } from '../types'

const levelSchema = z.enum(['descubrir', 'acercarnos', 'profundizar'])

const deckSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(['desarrollo', 'proximamente', 'publicado', 'desactivado']),
  playerCount: z.number().int().min(2),
  levels: z.array(levelSchema),
  modes: z.array(z.enum(['fijo', 'progresivo', 'aleatorio', 'manual'])),
  language: z.string(),
  waitlistUrl: z.string().nullable(),
  buyUrl: z.string().nullable().optional(),
  supportEmail: z.string().nullable().optional(),
  supportUrl: z.string().url().nullable().optional(),
})

const questionSchema = z.object({
  id: z.string().regex(/^[A-Z]{3}-\d{6}$/),
  deckId: z.string(),
  levelId: levelSchema,
  text: z.string().min(1),
  tags: z.array(z.string()),
  type: z.string(),
  status: z.enum(['borrador', 'revision', 'aprobada', 'activa', 'archivada']),
  language: z.string(),
  revision: z.number().int().min(1),
})

const closingSchema = z.object({
  id: z.string().regex(/^[A-Z]{3}-C-\d{6}$/),
  deckId: z.string(),
  text: z.string().min(1),
  status: z.string(),
  revision: z.number().int().min(1),
})

const ID_PREFIX: Record<string, string> = { 'parejas-soft': 'PAR', amigos: 'AMI', nido: 'NID' }
export function idPrefix(deck: Deck): string {
  return ID_PREFIX[deck.id] ?? deck.id.slice(0, 3).toUpperCase()
}

export interface ValidationResult {
  questions: Question[]
  closing: ClosingPhrase[]
  errors: string[]
}

/** Valida y filtra: preguntas inválidas se excluyen, IDs duplicados se informan. */
export function validateDeckContent(deck: Deck, rawQuestions: unknown[], rawClosing: unknown[]): ValidationResult {
  const errors: string[] = []
  const seen = new Set<string>()
  const questions: Question[] = []
  for (const raw of rawQuestions) {
    const parsed = questionSchema.safeParse(raw)
    if (!parsed.success) {
      errors.push(`Pregunta inválida: ${JSON.stringify(raw).slice(0, 60)}`)
      continue
    }
    const q = parsed.data as Question
    if (seen.has(q.id)) {
      errors.push(`ID duplicado: ${q.id}`)
      continue
    }
    seen.add(q.id)
    if (!q.id.startsWith(`${idPrefix(deck)}-`)) {
      errors.push(`${q.id} no usa el prefijo del mazo`)
      continue
    }
    if (q.deckId !== deck.id) {
      errors.push(`${q.id} referencia otro mazo`)
      continue
    }
    if (!deck.levels.includes(q.levelId)) {
      errors.push(`${q.id} usa un nivel que el mazo no tiene`)
      continue
    }
    if (q.status !== 'activa') continue
    questions.push(q)
  }
  const closing: ClosingPhrase[] = []
  for (const raw of rawClosing) {
    const parsed = closingSchema.safeParse(raw)
    if (!parsed.success) {
      errors.push(`Reflexión inválida: ${JSON.stringify(raw).slice(0, 60)}`)
      continue
    }
    if (seen.has(parsed.data.id)) {
      errors.push(`ID duplicado: ${parsed.data.id}`)
      continue
    }
    seen.add(parsed.data.id)
    if (parsed.data.deckId !== deck.id) {
      errors.push(`${parsed.data.id} referencia otro mazo`)
      continue
    }
    if (!parsed.data.id.startsWith(`${idPrefix(deck)}-C-`)) {
      errors.push(`${parsed.data.id} no usa el prefijo del mazo`)
      continue
    }
    if (parsed.data.status === 'activa') closing.push(parsed.data)
  }
  return { questions, closing, errors }
}

export function loadDecks(): Deck[] {
  return z.object({ decks: z.array(deckSchema) }).parse(decksJson).decks as Deck[]
}

function deckById(deckId: string): Deck {
  const deck = loadDecks().find((d) => d.id === deckId)
  if (!deck || deck.status !== 'publicado') throw new Error('Mazo no disponible')
  return deck
}

/** Muestra gratis: un solo nivel (Descubrir), incluida en la app. */
export function loadSampleContent(deckId: string): DeckContent {
  if (deckId !== 'parejas-soft') throw new Error('Mazo sin muestra')
  const deck = deckById(deckId)
  const sampleDeck: Deck = { ...deck, levels: ['descubrir'] }
  const { questions, closing, errors } = validateDeckContent(sampleDeck, parejasSample.questions, parejasSample.closing)
  if (errors.length && import.meta.env?.DEV) console.warn('[muestra]', errors)
  return { deck: sampleDeck, contentVersion: parejasSample.contentVersion, questions, closing, sample: true }
}

/** Mazo completo descargado de /api/mazo. Se valida igual que el contenido local (AT-25). */
export function buildFullContent(deckId: string, raw: unknown): DeckContent | null {
  const r = raw as { deckId?: string; contentVersion?: string; questions?: unknown[]; closing?: unknown[] } | null
  if (!r || r.deckId !== deckId || !Array.isArray(r.questions) || !Array.isArray(r.closing)) return null
  const deck = deckById(deckId)
  const { questions, closing } = validateDeckContent(deck, r.questions, r.closing)
  if (!questions.length) return null
  return { deck, contentVersion: String(r.contentVersion ?? ''), questions, closing, sample: false }
}
