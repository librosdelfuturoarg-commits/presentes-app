import type { Env } from './core'

/** Lee los secretos de las variables de entorno de Netlify. Nunca se exponen al frontend. */
declare const Netlify: { env: { get(name: string): string | undefined } } | undefined

/** Variables secretas: primero Netlify.env (Functions v2), después process.env. */
function get(name: string): string | undefined {
  try {
    const v = typeof Netlify !== 'undefined' ? Netlify.env.get(name) : undefined
    if (v) return v.trim()
  } catch {
    /* fuera de Netlify */
  }
  const v = process.env[name]
  return v ? v.trim() : undefined
}

/** Nombres de las claves obligatorias que faltan (nunca sus valores): sirve para diagnosticar la configuración. */
export function missingEnv(): string[] {
  return ['ACCESS_SECRET', 'EMAIL_PEPPER'].filter((n) => !get(n))
}

export function readEnv(): Env | null {
  const ACCESS_SECRET = get('ACCESS_SECRET')
  const EMAIL_PEPPER = get('EMAIL_PEPPER')
  if (!ACCESS_SECRET || !EMAIL_PEPPER) return null
  return {
    ACCESS_SECRET,
    EMAIL_PEPPER,
    IMPULTIENDA_WEBHOOK_TOKEN: get('IMPULTIENDA_WEBHOOK_TOKEN'),
    IMPULTIENDA_WEBHOOK_SECRET: get('IMPULTIENDA_WEBHOOK_SECRET'),
  }
}

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

/** Clave de la pantalla de administración (#admin). Mínimo 16 caracteres; si falta, la administración queda apagada. */
export function readAdminSecret(): string | undefined {
  const v = get('ADMIN_SECRET')
  return v && v.length >= 16 ? v : undefined
}
