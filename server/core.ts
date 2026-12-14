/**
 * Acceso pago — núcleo del servidor (docs/ACCESO_PAGO.md). Sin dependencias de Netlify:
 * las funciones de netlify/functions/ solo adaptan HTTP y almacenamiento.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'

/** Dispositivos por compra. Subido de 2 a 4 (14/12/2026): el navegador de Instagram/Facebook
 * y la app instalada en iPhone guardan aparte y cuentan como dispositivos distintos. */
export const MAX_DEVICES = 4
export const RATE = { perOrder: 10, perIp: 30, windowMs: 60 * 60 * 1000 }

export interface Env {
  ACCESS_SECRET: string
  EMAIL_PEPPER: string
  IMPULTIENDA_WEBHOOK_TOKEN?: string
  IMPULTIENDA_WEBHOOK_SECRET?: string
}

export type PurchaseState = 'activa' | 'reembolsada' | 'contracargo'

export interface Purchase {
  emailHash: string
  mazos: string[]
  productos: string[]
  estado: PurchaseState
  dispositivos: { id: string; alta: string; ultimo: string }[]
  prueba: boolean
  creada: string
  eventos: string[]
}

/** Almacenamiento clave-valor (Netlify Blobs en producción; memoria en pruebas). */
export interface KV {
  get<T>(key: string): Promise<T | null>
  set<T>(key: string, value: T): Promise<void>
  /** Claves que empiezan con el prefijo (para respaldos). */
  list(prefix: string): Promise<string[]>
  delete(key: string): Promise<void>
}

export class MemoryKV implements KV {
  data = new Map<string, string>()
  async get<T>(key: string) {
    const v = this.data.get(key)
    return v === undefined ? null : (JSON.parse(v) as T)
  }
  async set<T>(key: string, value: T) {
    this.data.set(key, JSON.stringify(value))
  }
  async list(prefix: string) {
    return [...this.data.keys()].filter((k) => k.startsWith(prefix)).sort()
  }
  async delete(key: string) {
    this.data.delete(key)
  }
}

// ---------- utilidades ----------
const b64u = (b: Buffer) => b.toString('base64url')

export function normalizeEmail(e: string): string {
  return e.trim().toLowerCase()
}

/** Acepta «#1234», «1234», « N° 1234 »: se queda con letras, números y guiones. */
export function normalizeOrder(o: string | number): string {
  return String(o).trim().replace(/^(n[°º.]?\s*|#)/i, '').replace(/[^A-Za-z0-9-]/g, '').toUpperCase()
}

export function emailHash(email: string, pepper: string): string {
  return createHmac('sha256', pepper).update(normalizeEmail(email)).digest('hex')
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

// ---------- tokens de acceso ----------
export interface TokenPayload {
  v: 1
  o: string // pedido
  d: string // dispositivo
  m: string[] // mazos
  iat: number
}

export function signToken(p: TokenPayload, secret: string): string {
  const body = b64u(Buffer.from(JSON.stringify(p)))
  const sig = b64u(createHmac('sha256', secret).update(body).digest())
  return `${body}.${sig}`
}

export function verifyToken(token: string, secret: string): TokenPayload | null {
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const expected = b64u(createHmac('sha256', secret).update(body).digest())
  if (!safeEqual(sig, expected)) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString()) as TokenPayload
    return p.v === 1 && typeof p.o === 'string' && typeof p.d === 'string' && Array.isArray(p.m) ? p : null
  } catch {
    return null
  }
}

// ---------- límite de intentos ----------
export async function rateLimited(kv: KV, key: string, max: number, now: number): Promise<boolean> {
  const k = `intentos/${key}`
  const rec = (await kv.get<{ start: number; n: number }>(k)) ?? { start: now, n: 0 }
  const cur = now - rec.start > RATE.windowMs ? { start: now, n: 0 } : rec
  cur.n += 1
  await kv.set(k, cur)
  return cur.n > max
}
