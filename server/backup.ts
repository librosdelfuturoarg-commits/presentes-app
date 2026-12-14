/**
 * Respaldo del registro de compras (docs/ACCESO_PAGO_CONFIGURACION.md, «Respaldo»).
 * - Copia automática diaria a otro depósito de Netlify Blobs («presentes-respaldos»), últimos 30 días.
 * - Exportar / restaurar desde #admin.
 * El respaldo tiene lo mismo que el registro: hash del email, nunca el email en claro.
 */
import type { KV, Purchase } from './core'

export const BACKUP_DAYS = 30
export const BACKUP_VERSION = 1

export interface Snapshot {
  version: number
  creado: string
  compras: Record<string, Purchase>
}

export async function takeSnapshot(kv: KV, now: Date): Promise<Snapshot> {
  const compras: Record<string, Purchase> = {}
  for (const key of await kv.list('compras/')) {
    const rec = await kv.get<Purchase>(key)
    if (rec) compras[key.slice('compras/'.length)] = rec
  }
  return { version: BACKUP_VERSION, creado: now.toISOString(), compras }
}

const day = (d: Date) => d.toISOString().slice(0, 10)

/** Guarda la copia del día (pisa la del mismo día) y borra las de más de 30 días. */
export async function dailyBackup(kv: KV, backups: KV, now: Date): Promise<{ fecha: string; compras: number; borradas: number }> {
  const snap = await takeSnapshot(kv, now)
  const fecha = day(now)
  await backups.set(`respaldos/${fecha}`, snap)
  const limite = day(new Date(now.getTime() - BACKUP_DAYS * 24 * 60 * 60 * 1000))
  let borradas = 0
  for (const key of await backups.list('respaldos/')) {
    if (key.slice('respaldos/'.length) < limite) {
      await backups.delete(key)
      borradas++
    }
  }
  return { fecha, compras: Object.keys(snap.compras).length, borradas }
}

export async function listBackups(backups: KV): Promise<{ fecha: string; compras: number }[]> {
  const out: { fecha: string; compras: number }[] = []
  for (const key of (await backups.list('respaldos/')).reverse()) {
    const s = await backups.get<Snapshot>(key)
    if (s) out.push({ fecha: key.slice('respaldos/'.length), compras: Object.keys(s.compras ?? {}).length })
  }
  return out
}

const isPurchase = (p: unknown): p is Purchase => {
  const r = p as Purchase
  return (
    !!r &&
    typeof r === 'object' &&
    typeof r.emailHash === 'string' &&
    Array.isArray(r.mazos) &&
    Array.isArray(r.productos) &&
    ['activa', 'reembolsada', 'contracargo'].includes(r.estado) &&
    Array.isArray(r.dispositivos) &&
    typeof r.prueba === 'boolean' &&
    typeof r.creada === 'string' &&
    Array.isArray(r.eventos)
  )
}

export function parseSnapshot(raw: unknown): Snapshot | null {
  const s = raw as Snapshot
  if (!s || typeof s !== 'object' || s.version !== BACKUP_VERSION || typeof s.creado !== 'string' || !s.compras || typeof s.compras !== 'object') return null
  const entries = Object.entries(s.compras)
  if (entries.length > 50_000) return null
  for (const [pedido, rec] of entries) if (!/^[A-Z0-9-]{1,40}$/.test(pedido) || !isPurchase(rec)) return null
  return s
}

/**
 * Restaura las compras del respaldo: cada pedido del respaldo vuelve a su estado de ese momento.
 * Las compras registradas después del respaldo (que no están en él) se conservan.
 * Antes de restaurar se guarda una copia del estado actual («antes-de-restaurar»).
 */
export async function restoreSnapshot(kv: KV, backups: KV, snap: Snapshot, now: Date): Promise<{ restauradas: number; copiaPrevia: string }> {
  const prev = await takeSnapshot(kv, now)
  const copiaPrevia = `antes-de-restaurar-${now.toISOString().replace(/[:.]/g, '-')}`
  await backups.set(`previos/${copiaPrevia}`, prev)
  let restauradas = 0
  for (const [pedido, rec] of Object.entries(snap.compras)) {
    await kv.set(`compras/${pedido}`, rec)
    restauradas++
  }
  return { restauradas, copiaPrevia }
}
