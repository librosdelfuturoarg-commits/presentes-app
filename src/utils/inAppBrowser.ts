/**
 * Navegadores internos de apps (Instagram, Facebook, TikTok…). Guardan los datos aparte
 * de Chrome o Safari: si alguien activa ahí y después abre la app en su navegador,
 * cuenta como otro dispositivo. Por eso la pantalla Activar avisa y ofrece abrirla afuera.
 */
const APPS: [RegExp, string][] = [
  [/Instagram/i, 'Instagram'],
  [/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i, 'Facebook'],
  [/Messenger|MessengerLite/i, 'Messenger'],
  [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
  [/\bLine\//i, 'LINE'],
]

export interface InAppInfo {
  app: string
  android: boolean
  ios: boolean
}

export function detectInApp(ua: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): InAppInfo | null {
  const hit = APPS.find(([re]) => re.test(ua))
  if (!hit) return null
  return { app: hit[1], android: /Android/i.test(ua), ios: /iPhone|iPad|iPod/i.test(ua) }
}

/** Link que en Android abre la misma dirección en Chrome (si no está, el sistema ofrece otro navegador). */
export function androidChromeIntent(href: string): string {
  const u = new URL(href)
  return `intent://${u.host}${u.pathname}${u.search}${u.hash}#Intent;scheme=${u.protocol.replace(':', '')};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`
}
