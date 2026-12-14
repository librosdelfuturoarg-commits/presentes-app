import { createHmac } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { emailHash, MemoryKV, normalizeOrder, signToken, verifyToken, type Env, type Purchase } from '../../server/core'
import { handleWebhook, parseEvent, verifyWebhook } from '../../server/impultienda'
import { handleActivate, handleDeck, handleStatus } from '../../server/access'

const env: Env = {
  ACCESS_SECRET: 'acceso-secreto-de-prueba',
  EMAIL_PEPPER: 'pimienta-de-prueba',
  IMPULTIENDA_WEBHOOK_TOKEN: 'tok_123',
  IMPULTIENDA_WEBHOOK_SECRET: 'whsec_456',
}
const PRODUCTS = { 'prod-parejas': ['parejas-soft'] }
const DECKS = { 'parejas-soft': { preguntas: 30 } }
const NOW = new Date('2026-12-20T12:00:00Z')
const DEV1 = '11111111-1111-4111-8111-111111111111'
const DEV2 = '22222222-2222-4222-8222-222222222222'
const DEV3 = '33333333-3333-4333-8333-333333333333'

function event(type: string, over: Record<string, unknown> = {}) {
  return JSON.stringify({
    id: `evt_${type}_${Math.random()}`,
    event: type,
    created_at: NOW.toISOString(),
    data: {
      order_id: 'd320394e-0ebd-4e77-9002-0680aba42f0e',
      order_number: 1042,
      status: 'approved',
      customer: { email: 'Sofia@Example.com ', name: 'Sofía' },
      items: [{ product_id: 'prod-parejas', name: 'Parejas', price: 15990, quantity: 1, type: 'main' }],
      currency: 'ARS',
    },
    ...over,
  })
}
const TS = String(Math.floor(NOW.getTime() / 1000))
const signed = (body: string, ts = TS) => ({
  'X-Impultienda-Timestamp': ts,
  'X-Impultienda-Signature': createHmac('sha256', env.IMPULTIENDA_WEBHOOK_SECRET!).update(`${ts}.${body}`).digest('hex'),
})

let kv: MemoryKV
beforeEach(() => {
  kv = new MemoryKV()
})

async function buy() {
  const body = event('order.approved')
  return handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
}

describe('webhook de Impultienda', () => {
  it('rechaza avisos sin firma ni token válidos', async () => {
    const body = event('order.approved')
    expect((await handleWebhook({}, body, env, kv, PRODUCTS, NOW)).status).toBe(401)
    expect((await handleWebhook({ 'X-Impultienda-Timestamp': TS, 'X-Impultienda-Signature': 'falsa' }, body, env, kv, PRODUCTS, NOW)).status).toBe(401)
    expect(kv.data.size).toBe(0)
  })

  it('acepta la firma oficial (timestamp.cuerpo) o el token del endpoint', () => {
    const body = '{"a":1}'
    expect(verifyWebhook(signed(body), body, env, NOW)).toBe('firma')
    // firma solo sobre el cuerpo (sin timestamp): no vale
    const soloCuerpo = createHmac('sha256', env.IMPULTIENDA_WEBHOOK_SECRET!).update(body).digest('hex')
    expect(verifyWebhook({ 'X-Impultienda-Timestamp': TS, 'X-Impultienda-Signature': soloCuerpo }, body, env, NOW)).toBeNull()
    // cuerpo alterado: no vale
    expect(verifyWebhook(signed(body), '{"a":2}', env, NOW)).toBeNull()
    expect(verifyWebhook({ 'x-impultienda-token': 'tok_123' }, body, env, NOW)).toBe('token')
    expect(verifyWebhook({ 'x-impultienda-token': 'otro' }, body, env, NOW)).toBeNull()
  })

  it('rechaza avisos con timestamp de más de 5 minutos (anti-replay)', () => {
    const body = '{"a":1}'
    const viejo = String(Math.floor(NOW.getTime() / 1000) - 301)
    expect(verifyWebhook(signed(body, viejo), body, env, NOW)).toBeNull()
    const ok = String(Math.floor(NOW.getTime() / 1000) - 299)
    expect(verifyWebhook(signed(body, ok), body, env, NOW)).toBe('firma')
  })

  it('pago confirmado registra la compra sin guardar el email en claro', async () => {
    const r = await buy()
    expect(r.body.detalle).toBe('compra_registrada')
    const rec = (await kv.get<Purchase>('compras/1042'))!
    expect(rec.mazos).toEqual(['parejas-soft'])
    expect(rec.emailHash).toBe(emailHash('sofia@example.com', env.EMAIL_PEPPER))
    expect(JSON.stringify(rec)).not.toMatch(/sofia|example/i)
  })

  it('es idempotente ante reintentos del mismo evento', async () => {
    const body = event('order.approved', { id: 'evt_fijo' })
    await handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
    const r = await handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
    expect(r.body.detalle).toBe('duplicado')
  })

  it('producto no mapeado: registra la compra sin habilitar mazos', async () => {
    const body = event('order.approved', { data: { order_number: 77, items: [{ product_id: 'otro', type: 'main' }], customer: { email: 'a@b.com' } } })
    const r = await handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
    expect(r.body.detalle).toBe('compra_sin_mazos_mapeados')
  })

  it('ignora eventos que no usamos, con 200 para que Impultienda no reintente', async () => {
    const body = event('order.abandoned')
    const r = await handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
    expect(r).toMatchObject({ status: 200, body: { detalle: 'ignorado_evento' } })
  })

  it('lee formatos alternativos y normaliza el número de pedido', () => {
    const e = parseEvent({ type: 'order.approved', order_number: '#A-15', email: 'x@y.com', products: [{ product_id: 'p1' }], test: 'true' })
    expect(e).toMatchObject({ kind: 'approved', order: 'A-15', products: ['p1'], test: true })
    expect(normalizeOrder(' N° 1042 ')).toBe('1042')
  })
})

describe('activación', () => {
  it('con email y pedido correctos devuelve un token con los mazos', async () => {
    await buy()
    const r = await handleActivate({ email: 'sofia@example.com', pedido: '#1042', dispositivo: DEV1 }, 'ip1', env, kv, NOW)
    expect(r.status).toBe(200)
    if (!r.body.ok) throw new Error()
    expect(r.body.mazos).toEqual(['parejas-soft'])
    expect(verifyToken(r.body.token, env.ACCESS_SECRET)).toMatchObject({ o: '1042', d: DEV1 })
  })

  it('email incorrecto y pedido inexistente dan el mismo error', async () => {
    await buy()
    const a = await handleActivate({ email: 'otra@example.com', pedido: '1042', dispositivo: DEV1 }, 'ip1', env, kv, NOW)
    const b = await handleActivate({ email: 'sofia@example.com', pedido: '9999', dispositivo: DEV1 }, 'ip1', env, kv, NOW)
    expect(a.body).toEqual({ ok: false, error: 'no_encontrada' })
    expect(b.body).toEqual({ ok: false, error: 'no_encontrada' })
  })

  it('hasta 4 dispositivos; el mismo dispositivo puede reactivar', async () => {
    await buy()
    const act = (d: string) => handleActivate({ email: 'sofia@example.com', pedido: '1042', dispositivo: d }, 'ip1', env, kv, NOW)
    const devs = [DEV1, DEV2, DEV3, '44444444-4444-4444-8444-444444444444']
    for (const d of devs) expect((await act(d)).status).toBe(200)
    expect((await act(DEV1)).status).toBe(200)
    expect((await act('55555555-5555-4555-8555-555555555555')).body).toEqual({ ok: false, error: 'limite_dispositivos' })
  })

  it('rechaza datos mal formados', async () => {
    expect((await handleActivate({ email: 'sin-arroba', pedido: '1', dispositivo: DEV1 }, 'ip', env, kv, NOW)).body).toEqual({ ok: false, error: 'datos_invalidos' })
    expect((await handleActivate({ email: 'a@b.com', pedido: '1', dispositivo: 'x' }, 'ip', env, kv, NOW)).status).toBe(400)
  })

  it('limita los intentos por pedido', async () => {
    await buy()
    let last
    for (let i = 0; i < 11; i++) last = await handleActivate({ email: `x${i}@y.com`, pedido: '1042', dispositivo: DEV1 }, `ip${i}`, env, kv, NOW)
    expect(last!.body).toEqual({ ok: false, error: 'demasiados_intentos' })
  })

  it('no se puede activar una compra reembolsada', async () => {
    await buy()
    const body = event('order.refunded')
    await handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
    const r = await handleActivate({ email: 'sofia@example.com', pedido: '1042', dispositivo: DEV1 }, 'ip1', env, kv, NOW)
    expect(r.body).toEqual({ ok: false, error: 'revocada' })
  })
})

describe('mazo y revalidación', () => {
  async function activated() {
    await buy()
    const r = await handleActivate({ email: 'sofia@example.com', pedido: '1042', dispositivo: DEV1 }, 'ip1', env, kv, NOW)
    if (!r.body.ok) throw new Error()
    return r.body.token
  }

  it('con token válido entrega el contenido del mazo comprado', async () => {
    const token = await activated()
    const r = await handleDeck(token, 'parejas-soft', env, kv, DECKS)
    expect(r.body).toEqual({ ok: true, contenido: { preguntas: 30 } })
  })

  it('sin token, con token adulterado o con un mazo no comprado: sin acceso', async () => {
    const token = await activated()
    expect((await handleDeck('', 'parejas-soft', env, kv, DECKS)).status).toBe(401)
    const forged = signToken({ v: 1, o: '1042', d: DEV1, m: ['parejas-picante'], iat: 0 }, 'otra-clave')
    expect((await handleDeck(forged, 'parejas-soft', env, kv, DECKS)).status).toBe(401)
    expect((await handleDeck(token, 'parejas-picante', env, kv, DECKS)).body).toEqual({ ok: false, error: 'sin_acceso' })
  })

  it('tras un contracargo, el mismo token deja de servir y el estado lo informa', async () => {
    const token = await activated()
    const body = event('order.chargeback')
    await handleWebhook(signed(body), body, env, kv, PRODUCTS, NOW)
    expect((await handleDeck(token, 'parejas-soft', env, kv, DECKS)).body).toEqual({ ok: false, error: 'revocada' })
    expect((await handleStatus(token, env, kv)).body).toEqual({ ok: true, activa: false, mazos: [] })
  })

  it('un reembolso que llega antes que la compra impide activarla después', async () => {
    const refund = event('order.refunded', { data: { order_number: 555, items: [{ product_id: 'prod-parejas' }], customer: { email: 'a@b.com' } } })
    await handleWebhook(signed(refund), refund, env, kv, PRODUCTS, NOW)
    const approved = event('order.approved', { data: { order_number: 555, items: [{ product_id: 'prod-parejas' }], customer: { email: 'a@b.com' } } })
    await handleWebhook(signed(approved), approved, env, kv, PRODUCTS, NOW)
    const r = await handleActivate({ email: 'a@b.com', pedido: '555', dispositivo: DEV1 }, 'ip', env, kv, NOW)
    expect(r.body).toEqual({ ok: false, error: 'revocada' })
  })
})
