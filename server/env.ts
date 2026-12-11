import type { Env } from './core'

/** Lee los secretos de las variables de entorno de Netlify. Nunca se exponen al frontend. */
export function readEnv(): Env | null {
  const e = process.env
  if (!e.ACCESS_SECRET || !e.EMAIL_PEPPER) return null
  return {
    ACCESS_SECRET: e.ACCESS_SECRET,
    EMAIL_PEPPER: e.EMAIL_PEPPER,
    IMPULTIENDA_WEBHOOK_TOKEN: e.IMPULTIENDA_WEBHOOK_TOKEN,
    IMPULTIENDA_WEBHOOK_SECRET: e.IMPULTIENDA_WEBHOOK_SECRET,
  }
}

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
