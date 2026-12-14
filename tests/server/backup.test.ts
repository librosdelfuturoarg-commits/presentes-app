import { describe, expect, it } from 'vitest'
import { MemoryKV, type Env, type Purchase } from '../../server/core'
import { BACKUP_DAYS, dailyBackup, parseSnapshot, type Snapshot } from '../../server/backup'
import { handleAdmin } from '../../server/admin'

const env: Env = { ACCESS_SECRET: 'acceso-secreto-de-prueba', EMAIL_PEPPER: 'pimienta-de-prueba' }
const ADMIN = 'clave-de-admin-de-prueba-123'
const NOW = new Date('2026-12-20T03:00:00Z')
const DAY = 24 * 60 * 60 * 1000

const compra = (over: Partial<Purchase> = {}): Purchase => ({
  emailHash: 'hash',
  mazos: ['parejas-soft'],
  productos: ['prod'],
  estado: 'activa',
  dispositivos: [],
  prueba: false,
  creada: NOW.toISOString(),
  eventos: ['evt'],
  ...over,
})
const admin = (kv: MemoryKV, backups: MemoryKV | undefined, input: Record<string, unknown>, auth = `Bearer ${ADMIN}`) =>
  handleAdmin(input, auth, '1.1.1.1', ADMIN, env, kv, NOW, backups)

describe('respaldo del registro de compras', () => {
  it('la copia diaria guarda todas las compras y borra las de más de 30 días', async () => {
    const kv = new MemoryKV()
    const backups = new MemoryKV()
    await kv.set('compras/1042', compra())
    await kv.set('compras/1043', compra({ estado: 'reembolsada' }))
    await kv.set('intentos/pedido/1042', { start: 0, n: 1 })
    await backups.set('respaldos/2026-11-01', { version: 1, creado: '', compras: {} })
    await backups.set('respaldos/2026-12-19', { version: 1, creado: '', compras: {} })
    const r = await dailyBackup(kv, backups, NOW)
    expect(r).toEqual({ fecha: '2026-12-20', compras: 2, borradas: 1 })
    expect(await backups.list('respaldos/')).toEqual(['respaldos/2026-12-19', 'respaldos/2026-12-20'])
    const snap = await backups.get<Snapshot>('respaldos/2026-12-20')
    expect(Object.keys(snap!.compras)).toEqual(['1042', '1043'])
    expect(JSON.stringify(snap)).not.toContain('intentos')
    expect(BACKUP_DAYS).toBe(30)
  })

  it('exportar y listar respaldos exigen la clave', async () => {
    const kv = new MemoryKV()
    await kv.set('compras/1042', compra())
    expect((await admin(kv, new MemoryKV(), { accion: 'exportar' }, 'Bearer mala')).status).toBe(401)
    const r = await admin(kv, new MemoryKV(), { accion: 'exportar' })
    expect(r.body).toMatchObject({ ok: true, accion: 'exportar', respaldo: { version: 1, compras: { '1042': { estado: 'activa' } } } })
  })

  it('restaurar una copia diaria vuelve cada pedido a ese estado, conserva compras nuevas y guarda el estado previo', async () => {
    const kv = new MemoryKV()
    const backups = new MemoryKV()
    await kv.set('compras/1042', compra())
    await dailyBackup(kv, backups, new Date(NOW.getTime() - DAY))
    // Después del respaldo: un error deja mal la compra 1042 y entra una compra nueva.
    await kv.set('compras/1042', compra({ estado: 'contracargo', dispositivos: [] }))
    await kv.set('compras/2000', compra())
    const lista = await admin(kv, backups, { accion: 'respaldos' })
    expect(lista.body).toMatchObject({ ok: true, fechas: [{ fecha: '2026-12-19', compras: 1 }] })
    const r = await admin(kv, backups, { accion: 'restaurar', fecha: '2026-12-19' })
    expect(r.body).toMatchObject({ ok: true, restauradas: 1 })
    expect((await kv.get<Purchase>('compras/1042'))!.estado).toBe('activa')
    expect(await kv.get('compras/2000')).not.toBeNull()
    expect((await backups.list('previos/')).length).toBe(1)
  })

  it('restaurar desde un archivo descargado; rechaza archivos inválidos', async () => {
    const kv = new MemoryKV()
    const backups = new MemoryKV()
    await kv.set('compras/1042', compra())
    const exp = await admin(kv, backups, { accion: 'exportar' })
    const archivo = JSON.parse(JSON.stringify((exp.body as { respaldo: Snapshot }).respaldo))
    await kv.set('compras/1042', compra({ estado: 'reembolsada' }))
    expect((await admin(kv, backups, { accion: 'restaurar', respaldo: archivo })).body).toMatchObject({ ok: true, restauradas: 1 })
    expect((await kv.get<Purchase>('compras/1042'))!.estado).toBe('activa')
    expect((await admin(kv, backups, { accion: 'restaurar', respaldo: { version: 1, creado: 'x', compras: { '1042': { estado: 'activa' } } } })).body).toEqual({ ok: false, error: 'respaldo_invalido' })
    expect((await admin(kv, backups, { accion: 'restaurar', fecha: '2020-01-01' })).body).toEqual({ ok: false, error: 'respaldo_invalido' })
    expect(parseSnapshot({ version: 2, creado: 'x', compras: {} })).toBeNull()
  })
})
