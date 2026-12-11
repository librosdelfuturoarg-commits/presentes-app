/** Contenido de los mazos pagos que sirve /api/mazo. Se valida igual que en la app (AT-25). */
import parejasQuestions from '../content/parejas/questions.json'
import parejasClosing from '../content/parejas/closing.json'

export const PAID_DECKS: Record<string, unknown> = {
  'parejas-soft': {
    deckId: 'parejas-soft',
    contentVersion: parejasQuestions.contentVersion,
    questions: parejasQuestions.questions,
    closing: parejasClosing.closing,
  },
}
