export type LevelId = 'descubrir' | 'acercarnos' | 'profundizar'

export const LEVEL_ORDER: LevelId[] = ['descubrir', 'acercarnos', 'profundizar']

export const LEVEL_LABEL: Record<LevelId, string> = {
  descubrir: 'Descubrir',
  acercarnos: 'Acercarnos',
  profundizar: 'Profundizar',
}

export interface Question {
  id: string
  deckId: string
  levelId: LevelId
  text: string
  tags: string[]
  type: string
  status: 'borrador' | 'revision' | 'aprobada' | 'activa' | 'archivada'
  language: string
  revision: number
}

export interface ClosingPhrase {
  id: string
  deckId: string
  text: string
  status: string
  revision: number
}

export type DeckStatus = 'desarrollo' | 'proximamente' | 'publicado' | 'desactivado'

export interface Deck {
  id: string
  name: string
  subtitle?: string
  description?: string
  status: DeckStatus
  playerCount: number
  levels: LevelId[]
  modes: ModeType[]
  language: string
  waitlistUrl: string | null
  buyUrl?: string | null
  supportEmail?: string | null
  /** Página de contacto de soporte (se usa si no hay supportEmail). */
  supportUrl?: string | null
}

export interface DeckContent {
  deck: Deck
  contentVersion: string
  questions: Question[]
  closing: ClosingPhrase[]
  /** true = muestra gratis (sin acceso pago activado en este dispositivo). */
  sample?: boolean
}

export type ModeType = 'fijo' | 'progresivo' | 'aleatorio' | 'manual'

export type ModeConfig =
  | { type: 'fijo'; level: LevelId }
  | { type: 'progresivo'; interval: number }
  | { type: 'aleatorio' }
  | { type: 'manual'; level: LevelId }

export type FontSize = 'pequeno' | 'medio' | 'grande'
