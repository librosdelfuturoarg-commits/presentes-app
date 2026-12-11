/**
 * Activación, descarga del mazo y revalidación (docs/ACCESO_PAGO.md §4).
 * Respuestas con códigos estables; la app los traduce a mensajes cercanos, sin códigos técnicos.
 */
import {
  emailHash,
  MAX_DEVICES,
  normalizeOrder,
  RATE,
  rateLimited,
  safeEqual,
  signToken,
  verifyToken,
  type Env,
  type KV,
  type Purchase,
} from './core'

export type ErrorCode =
  | 'datos_invalidos'
  | 'no_encontrada' // no hay compra con esos datos (o todavía no se confirmó el pago)
  | 'revocada' // reembolso o contracargo
  | 'limite_dispositivos'
  | 'demasiados_intentos'
  | 'sin_acceso' // token inválido o mazo no incluido
  | 'mazo_inexistente'

export interface Result<T> {
  status: number
  body: ({ ok: true } & T) | { ok: false; error: ErrorCode }
}

const fail = <T>(status: number, error: ErrorCode): Result<T> => ({ status, body: { ok: false, error } })

const DEVICE_RE = /^[0-9a-f-]{16,64}$/i

export async function handleActivate(
  input: { email?: unknown; pedido?: unknown; dispositivo?: unknown },
  ip: string,
  env: Env,
  kv: KV,
  now: Date,
): Promise<Result<{ token: string; mazos: string[] }>> {
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const order = typeof input.pedido === 'string' || typeof input.pedido === 'number' ? normalizeOrder(input.pedido) : ''
  const device = typeof input.dispositivo === 'string' ? input.dispositivo : ''
  if (!email.includes('@') || email.length > 200 || !order || order.length > 40 || !DEVICE_RE.test(device))
    return fail(400, 'datos_invalidos')

  const t = now.getTime()
  if ((await rateLimited(kv, `ip/${ip}`, RATE.perIp, t)) || (await rateLimited(kv, `pedido/${order}`, RATE.perOrder, t)))
    return fail(429, 'demasiados_intentos')

  const key = `compras/${order}`
  const rec = await kv.get<Purchase>(key)
  // Mismo error si no existe o si el email no coincide: no revela qué pedidos existen.
  if (!rec || !rec.emailHash || !safeEqual(rec.emailHash, emailHash(email, env.EMAIL_PEPPER))) return fail(404, 'no_encontrada')
  if (rec.estado !== 'activa') return fail(403, 'revocada')

  const iso = now.toISOString()
  const known = rec.dispositivos.find((d) => d.id === device)
  if (known) known.ultimo = iso
  else {
    if (rec.dispositivos.length >= MAX_DEVICES) return fail(403, 'limite_dispositivos')
    rec.dispositivos.push({ id: device, alta: iso, ultimo: iso })
  }
  await kv.set(key, rec)
  const token = signToken({ v: 1, o: order, d: device, m: rec.mazos, iat: Math.floor(t / 1000) }, env.ACCESS_SECRET)
  return { status: 200, body: { ok: true, token, mazos: rec.mazos } }
}

/** Valida el token contra el estado actual de la compra (no alcanza con la firma: puede haber reembolso). */
async function current(token: string, env: Env, kv: KV) {
  const p = verifyToken(token, env.ACCESS_SECRET)
  if (!p) return null
  const rec = await kv.get<Purchase>(`compras/${p.o}`)
  if (!rec || !rec.dispositivos.some((d) => d.id === p.d)) return null
  return { p, rec }
}

export async function handleStatus(
  token: string,
  env: Env,
  kv: KV,
): Promise<Result<{ activa: boolean; mazos: string[] }>> {
  const c = await current(token, env, kv)
  if (!c) return fail(401, 'sin_acceso')
  const activa = c.rec.estado === 'activa'
  return { status: 200, body: { ok: true, activa, mazos: activa ? c.rec.mazos : [] } }
}

export async function handleDeck<C>(
  token: string,
  deckId: string,
  env: Env,
  kv: KV,
  decks: Record<string, C>,
): Promise<Result<{ contenido: C }>> {
  const c = await current(token, env, kv)
  if (!c) return fail(401, 'sin_acceso')
  if (c.rec.estado !== 'activa') return fail(403, 'revocada')
  if (!c.rec.mazos.includes(deckId)) return fail(403, 'sin_acceso')
  const contenido = decks[deckId]
  if (!contenido) return fail(404, 'mazo_inexistente')
  return { status: 200, body: { ok: true, contenido } }
}
