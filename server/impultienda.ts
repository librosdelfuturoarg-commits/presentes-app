/**
 * Recepción de webhooks de Impultienda (Configuraciones → Webhooks, plan Max).
 *
 * ⚠️ A CONFIRMAR con un evento real de «Enviar prueba» (docs/ACCESO_PAGO.md §2):
 *   - nombre del header de firma y algoritmo exacto;
 *   - nombres exactos de los campos del JSON.
 * Mientras tanto: verificación estricta (token del endpoint O firma HMAC-SHA256 del cuerpo con la clave
 * del endpoint) y lectura tolerante de campos. Nada se acepta sin verificar.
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

const SIG_HEADERS = ['x-impultienda-signature', 'x-webhook-signature', 'x-signature', 'x-hub-signature-256', 'signature']
const TOKEN_HEADERS = ['x-impultienda-token', 'x-webhook-token', 'x-token', 'authorization']

/** Verifica que el aviso venga de Impultienda. Devuelve el método que validó o null. */
export function verifyWebhook(headers: Headers, rawBody: string, env: Env): 'firma' | 'token' | null {
  const h = lower(headers)
  if (env.IMPULTIENDA_WEBHOOK_SECRET) {
    const hex = createHmac('sha256', env.IMPULTIENDA_WEBHOOK_SECRET).update(rawBody).digest('hex')
    const b64 = createHmac('sha256', env.IMPULTIENDA_WEBHOOK_SECRET).update(rawBody).digest('base64')
    for (const name of SIG_HEADERS) {
      const raw = h[name]
      if (!raw) continue
      // admite «sha256=…», «v1=…» o la firma sola; también varias partes separadas por coma
      for (const part of raw.split(',')) {
        const sig = part.trim().replace(/^(sha256|v1)=/i, '')
        if (safeEqual(sig, hex) || safeEqual(sig, b64)) return 'firma'
      }
    }
  }
  if (env.IMPULTIENDA_WEBHOOK_TOKEN) {
    for (const name of TOKEN_HEADERS) {
      const raw = (h[name] ?? '').replace(/^Bearer\s+/i, '').trim()
      if (raw && safeEqual(raw, env.IMPULTIENDA_WEBHOOK_TOKEN)) return 'token'
    }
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
  if (!verifyWebhook(headers, rawBody, env)) return { status: 401, body: { ok: false, detalle: 'firma_invalida' } }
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
