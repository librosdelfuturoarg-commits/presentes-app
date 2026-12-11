/**
 * Envío a Netlify Forms (decisión aprobada 2026-12-11). Servicio online separado del juego:
 * nunca se envían datos del encuentro (respuestas, nombres, historial). Requiere conexión.
 * Los formularios están declarados en index.html para que Netlify los detecte al publicar.
 */
export type FormName = 'lista-espera' | 'feedback'
export type SubmitResult = 'ok' | 'offline' | 'error'

export async function submitForm(name: FormName, data: Record<string, string>): Promise<SubmitResult> {
  if (!navigator.onLine) return 'offline'
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'form-name': name, 'bot-field': '', ...data }).toString(),
    })
    return res.ok ? 'ok' : 'error'
  } catch {
    return navigator.onLine ? 'error' : 'offline'
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const SUBMIT_MESSAGES: Record<Exclude<SubmitResult, 'ok'>, string> = {
  offline: 'Para enviarlo necesitan conexión a internet.',
  error: 'No pudimos enviarlo. Prueben de nuevo en un rato.',
}
