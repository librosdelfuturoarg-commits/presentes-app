import { describe, expect, it } from 'vitest'
import { emailHash, MemoryKV, type Env, type Purchase } from '../../server/core'
import { ADMIN_MAX_FAILS, handleAdmin } from '../../server/admin'
import { handleActivate } from '../../server/access'

const env: Env = { ACCESS_SECRET: 'acceso-secreto-de-prueba', EMAIL_PEPPER: 'pimienta-de-prueba' }
const ADMIN = 'clave-de-admin-de-prueba-123'
const NOW = new Date('2026-12-20T12:00:00Z')
const DEV1 = '11111111-1111-4111-8111-111111111111'
const DEV2 = '22222222-2222-4222-8222-222222222222'
const DEV3 = '33333333-3333-4333-8333-333333333333'
const DEV4 = '44444444-4444-4444-8444-444444444444'
const DEV5 = '55555555-5555-4555-8555-555555555555'

async function kvWithPurchase() {
  const kv = new MemoryKV()
  const rec: Purchase = {
    emailHash: emailHash('sofia@example.com', env.EMAIL_PEPPER),
    mazos: ['parejas-soft'],
    productos: ['prod-parejas'],
    estado: 'activa',
    dispositivos: [],
    prueba: false,
    creada: NOW.toISOString(),
    eventos: ['evt_1'],
  }
  await kv.set('compras/1042', rec)
  return kv
}
const admin = (kv: MemoryKV, input: Record<string, unknown>, auth = `Bearer ${ADMIN}`, ip = '1.1.1.1') =>
  handleAdmin(input, auth, ip, ADMIN, env, kv, NOW)
const activate = (kv: MemoryKV, dispositivo: string) =>
  handleActivate({ email: 'sofia@example.com', pedido: '1042', dispositivo }, '9.9.9.9', env, kv, NOW)

describe('administración del acceso', () => {
  it('sin ADMIN_SECRET configurada queda apagada', async () => {
    const kv = await kvWithPurchase()
    const r = await handleAdmin({ accion: 'ver', pedido: '1042' }, `Bearer ${ADMIN}`, 'ip', undefined, env, kv, NOW)
    expect(r.body).toEqual({ ok: false, error: 'sin_configurar' })
  })

  it('rechaza una clave incorrecta y frena la fuerza bruta por IP', async () => {
    const kv = await kvWithPurchase()
    for (let i = 0; i < ADMIN_MAX_FAILS; i++) expect((await admin(kv, { accion: 'ver', pedido: '1042' }, 'Bearer otra-clave-incorrecta')).status).toBe(401)
    expect((await admin(kv, { accion: 'ver', pedido: '1042' })).body).toEqual({ ok: false, error: 'demasiados_intentos' })
    expect((await admin(kv, { accion: 'ver', pedido: '1042' }, `Bearer ${ADMIN}`, '2.2.2.2')).status).toBe(200)
  })

  it('ver muestra el estado sin el email ni los ids de dispositivo', async () => {
    const kv = await kvWithPurchase()
    await activate(kv, DEV1)
    const r = await admin(kv, { accion: 'ver', pedido: '#1042', email: 'Sofia@Example.com' })
    expect(r.body).toMatchObject({ ok: true, estado: 'activa', mazos: ['parejas-soft'], emailCoincide: true })
    const body = JSON.stringify(r.body)
    expect(body).not.toContain(DEV1)
    expect(body).not.toContain('emailHash')
    expect((await admin(kv, { accion: 'ver', pedido: '1042', email: 'otra@example.com' })).body).toMatchObject({ emailCoincide: false })
    expect((await admin(kv, { accion: 'ver', pedido: '777' })).body).toEqual({ ok: false, error: 'no_encontrada' })
  })

  it('liberar vacía solo los dispositivos y permite volver a activar', async () => {
    const kv = await kvWithPurchase()
    for (const d of [DEV1, DEV2, DEV3, DEV4]) await activate(kv, d)
    expect((await activate(kv, DEV5)).body).toEqual({ ok: false, error: 'limite_dispositivos' })
    const r = await admin(kv, { accion: 'liberar', pedido: '1042' })
    expect(r.body).toMatchObject({ ok: true, estado: 'activa', dispositivos: [], maxDispositivos: 4 })
    const rec = await kv.get<Purchase>('compras/1042')
    expect(rec).toMatchObject({ estado: 'activa', mazos: ['parejas-soft'], dispositivos: [] })
    expect(rec!.eventos[0]).toBe('evt_1')
    expect((await activate(kv, DEV5)).body).toMatchObject({ ok: true })
  })

  it('reintentos reinicia el freno de activación del pedido', async () => {
    const kv = await kvWithPurchase()
    await kv.set('intentos/pedido/1042', { start: NOW.getTime(), n: 99 })
    expect((await activate(kv, DEV1)).body).toEqual({ ok: false, error: 'demasiados_intentos' })
    expect((await admin(kv, { accion: 'reintentos', pedido: '1042' })).body).toMatchObject({ ok: true })
    expect((await activate(kv, DEV1)).body).toMatchObject({ ok: true })
  })

  it('rechaza acciones desconocidas', async () => {
    const kv = await kvWithPurchase()
    expect((await admin(kv, { accion: 'borrar', pedido: '1042' })).body).toEqual({ ok: false, error: 'datos_invalidos' })
  })
})
