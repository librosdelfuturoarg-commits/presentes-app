/**
 * Recepción de webhooks de Impultienda (Configuraciones → Webhooks, plan Max).
 * Especificación: https://impultienda.ar/docs/webhooks (leída el 2026-12-11).
 *   - X-Impultienda-Signature = HMAC-SHA256 hex de "{X-Impultienda-Timestamp}.{cuerpo crudo}" con la clave de firma.
 *   - Se rechazan timestamps de más de 5 minutos (anti-replay).
 *   - Opcional: x-impultienda-token, si el endpoint tiene un token configurado.
 *   - Payload: { id, event, test?, data: { order_id, order_number, status, customer.email, items[].product_id } }.
 */
import { createHmac } from 'node:crypto'
import { emailHash, normalizeOrder, safeEqual, type Env, type KV, type Purchase } from './core'

export type EventKind = 'approved' | 'refunded' | 'chargeback' | 'other'

export interface ParsedEvent {
  id: string
  kind: EventKind
  order: string
  email: string
  products: string[]
  test: boolean
}

type Headers = Record<string, string | undefined>
const lower = (h: Headers) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), v ?? '']))

export const MAX_SKEW_S = 300

/** Verifica que el aviso venga de Impultienda. Devuelve el método que validó o null. */
export function verifyWebhook(headers: Headers, rawBody: string, env: Env, now: Date = new Date()): 'firma' | 'token' | null {
  const h = lower(headers)
  if (env.IMPULTIENDA_WEBHOOK_SECRET) {
    const sig = (h['x-impultienda-signature'] ?? '').trim()
    const ts = (h['x-impultienda-timestamp'] ?? '').trim()
    if (sig && /^\d+$/.test(ts) && Math.abs(now.getTime() / 1000 - Number(ts)) <= MAX_SKEW_S) {
      const expected = createHmac('sha256', env.IMPULTIENDA_WEBHOOK_SECRET).update(`${ts}.${rawBody}`).digest('hex')
      if (safeEqual(sig.toLowerCase(), expected)) return 'firma'
    }
  }
  if (env.IMPULTIENDA_WEBHOOK_TOKEN) {
    const tok = (h['x-impultienda-token'] ?? '').trim()
    if (tok && safeEqual(tok, env.IMPULTIENDA_WEBHOOK_TOKEN)) return 'token'
  }
  return null
}

// lectura tolerante: busca el primer valor presente entre varias rutas posibles
function pick(obj: unknown, paths: string[]): unknown {
  for (const p of paths) {
    let cur: unknown = obj
    for (const k of p.split('.')) cur = cur && typeof cur === 'object' ? (cur as Record<string, unknown>)[k] : undefined
    if (cur !== undefined && cur !== null && cur !== '') return cur
  }
  return undefined
}

export function parseEvent(body: unknown): ParsedEvent | null {
  const type = String(pick(body, ['event', 'type', 'evento', 'event_type']) ?? '')
  const kind: EventKind = /approved/.test(type) ? 'approved' : /refund/.test(type) ? 'refunded' : /chargeback/.test(type) ? 'chargeback' : 'other'
  const order = pick(body, ['data.order.number', 'order.number', 'data.order_number', 'order_number', 'data.number', 'number'])
  const email = pick(body, ['data.customer.email', 'customer.email', 'data.buyer.email', 'buyer.email', 'data.email', 'email'])
  const id = pick(body, ['id', 'event_id', 'data.event_id'])
  const items = pick(body, ['data.order.products', 'order.products', 'data.products', 'products', 'data.items', 'items'])
  const products = Array.isArray(items)
    ? items.map((p) => String((p as Record<string, unknown>)?.id ?? (p as Record<string, unknown>)?.product_id ?? '')).filter(Boolean)
    : []
  const t = pick(body, ['test', 'is_test', 'data.test', 'data.is_test'])
  const test = t === true || t === 'true' || t === 1
  if (!order || (kind === 'approved' && !email)) return null
  return {
    id: String(id ?? `${type}:${String(order)}`),
    kind,
    order: normalizeOrder(String(order)),
    email: String(email ?? ''),
    products,
    test,
  }
}

/** Mapeo producto de Impultienda → mazos (server/productos.json). */
export type ProductMap = Record<string, string[]>

export interface WebhookResult {
  status: number
  body: { ok: boolean; detalle: string }
}

export async function handleWebhook(
  headers: Headers,
  rawBody: string,
  env: Env,
  kv: KV,
  products: ProductMap,
  now: Date,
): Promise<WebhookResult> {
  if (!verifyWebhook(headers, rawBody, env, now)) return { status: 401, body: { ok: false, detalle: 'firma_invalida' } }
  let json: unknown
  try {
    json = JSON.parse(rawBody)
  } catch {
    return { status: 400, body: { ok: false, detalle: 'json_invalido' } }
  }
  const ev = parseEvent(json)
  // Respondemos 200 a lo que no nos interesa, para que Impultienda no reintente ni pause el endpoint.
  if (!ev) return { status: 200, body: { ok: true, detalle: 'ignorado_formato' } }
  if (ev.kind === 'other') return { status: 200, body: { ok: true, detalle: 'ignorado_evento' } }

  const key = `compras/${ev.order}`
  const prev = await kv.get<Purchase>(key)
  if (prev?.eventos.includes(ev.id)) return { status: 200, body: { ok: true, detalle: 'duplicado' } }

  if (ev.kind === 'approved') {
    const mazos = [...new Set(ev.products.flatMap((p) => products[p] ?? []))]
    const rec: Purchase = prev ?? {
      emailHash: emailHash(ev.email, env.EMAIL_PEPPER),
      mazos: [],
      productos: [],
      estado: 'activa',
      dispositivos: [],
      prueba: ev.test,
      creada: now.toISOString(),
      eventos: [],
    }
    rec.mazos = [...new Set([...rec.mazos, ...mazos])]
    rec.productos = [...new Set([...rec.productos, ...ev.products])]
    rec.eventos = [...rec.eventos, ev.id].slice(-50)
    await kv.set(key, rec)
    return { status: 200, body: { ok: true, detalle: mazos.length ? 'compra_registrada' : 'compra_sin_mazos_mapeados' } }
  }

  // Reembolso o contracargo: revoca (si la compra no existía, se registra revocada para que no se pueda activar).
  const rec: Purchase = prev ?? {
    emailHash: ev.email ? emailHash(ev.email, env.EMAIL_PEPPER) : '',
    mazos: [],
    productos: [],
    estado: 'activa',
    dispositivos: [],
    prueba: ev.test,
    creada: now.toISOString(),
    eventos: [],
  }
  rec.estado = ev.kind === 'refunded' ? 'reembolsada' : 'contracargo'
  rec.eventos = [...rec.eventos, ev.id].slice(-50)
  await kv.set(key, rec)
  return { status: 200, body: { ok: true, detalle: `compra_${rec.estado}` } }
}
