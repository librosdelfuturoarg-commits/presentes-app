/**
 * Administración del acceso pago: soporte a compradores (docs/ACCESO_PAGO.md).
 * Protegida con ADMIN_SECRET (variable de entorno de Netlify, nunca en el código ni en el frontend).
 * Solo toca la compra del pedido indicado: nunca datos del juego, que viven en el dispositivo.
 */
import { emailHash, MAX_DEVICES, normalizeOrder, RATE, safeEqual, type Env, type KV, type Purchase } from './core'
import productos from './productos.json'
import { listBackups, parseSnapshot, restoreSnapshot, takeSnapshot, type Snapshot } from './backup'

/** Mazos pagos que existen (los que habilita algún producto de Impultienda). */
export const PAID_DECKS: string[] = [...new Set(Object.values(productos.productos as Record<string, string[]>).flat())]

export type AdminAction = 'ver' | 'liberar' | 'reintentos' | 'registrar' | 'exportar' | 'respaldos' | 'restaurar'
export type AdminError = 'sin_configurar' | 'no_autorizado' | 'demasiados_intentos' | 'datos_invalidos' | 'no_encontrada' | 'ya_existe' | 'respaldo_invalido'

export interface AdminView {
  pedido: string
  estado: Purchase['estado']
  mazos: string[]
  prueba: boolean
  creada: string
  dispositivos: { alta: string; ultimo: string }[]
  maxDispositivos: number
  emailCoincide?: boolean
}

export interface AdminResult {
  status: number
  body:
    | ({ ok: true } & Partial<AdminView> & { accion: AdminAction } & {
        respaldo?: Snapshot
        fechas?: { fecha: string; compras: number }[]
        restauradas?: number
        copiaPrevia?: string
      })
    | { ok: false; error: AdminError }
}

/** Claves de administración incorrectas permitidas por IP y por hora. */
export const ADMIN_MAX_FAILS = 10

const fail = (status: number, error: AdminError): AdminResult => ({ status, body: { ok: false, error } })

const view = (pedido: string, rec: Purchase): AdminView => ({
  pedido,
  estado: rec.estado,
  mazos: rec.mazos,
  prueba: rec.prueba,
  creada: rec.creada,
  dispositivos: rec.dispositivos.map(({ alta, ultimo }) => ({ alta, ultimo })),
  maxDispositivos: MAX_DEVICES,
})

export async function handleAdmin(
  input: { accion?: unknown; pedido?: unknown; email?: unknown; mazo?: unknown; fecha?: unknown; respaldo?: unknown },
  auth: string,
  ip: string,
  adminSecret: string | undefined,
  env: Env,
  kv: KV,
  now: Date,
  backups?: KV,
): Promise<AdminResult> {
  if (!adminSecret || adminSecret.length < 16) return fail(500, 'sin_configurar')

  // Freno de fuerza bruta: solo cuentan las claves incorrectas.
  const t = now.getTime()
  const failKey = `intentos/admin/${ip}`
  const fails = (await kv.get<{ start: number; n: number }>(failKey)) ?? { start: t, n: 0 }
  const cur = t - fails.start > RATE.windowMs ? { start: t, n: 0 } : fails
  if (cur.n >= ADMIN_MAX_FAILS) return fail(429, 'demasiados_intentos')
  const token = auth.replace(/^Bearer\s+/i, '')
  if (!token || !safeEqual(token, adminSecret)) {
    await kv.set(failKey, { start: cur.start, n: cur.n + 1 })
    return fail(401, 'no_autorizado')
  }

  const accion = input.accion

  // Respaldo del registro de compras (no usan número de pedido).
  if (accion === 'exportar') return { status: 200, body: { ok: true, accion, respaldo: await takeSnapshot(kv, now) } }
  if (accion === 'respaldos') return { status: 200, body: { ok: true, accion, fechas: backups ? await listBackups(backups) : [] } }
  if (accion === 'restaurar') {
    if (!backups) return fail(500, 'sin_configurar')
    let snap: Snapshot | null = null
    if (typeof input.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.fecha)) snap = parseSnapshot(await backups.get(`respaldos/${input.fecha}`))
    else if (input.respaldo !== undefined) snap = parseSnapshot(input.respaldo)
    if (!snap) return fail(400, 'respaldo_invalido')
    const r = await restoreSnapshot(kv, backups, snap, now)
    return { status: 200, body: { ok: true, accion, ...r } }
  }

  const pedido = typeof input.pedido === 'string' || typeof input.pedido === 'number' ? normalizeOrder(input.pedido) : ''
  if ((accion !== 'ver' && accion !== 'liberar' && accion !== 'reintentos' && accion !== 'registrar') || !pedido || pedido.length > 40)
    return fail(400, 'datos_invalidos')

  if (accion === 'reintentos') {
    // Reinicia el contador de intentos de activación de este pedido (el de la IP del comprador vence solo en 1 hora).
    await kv.set(`intentos/pedido/${pedido}`, { start: 0, n: 0 })
    return { status: 200, body: { ok: true, accion, pedido } }
  }

  const key = `compras/${pedido}`

  if (accion === 'registrar') {
    // Para cuando el aviso de Impultienda no llegó: registra a mano una compra ya verificada como pagada.
    // Si después llega el aviso real del mismo pedido, se suma a este registro (no lo pisa).
    const email = typeof input.email === 'string' ? input.email.trim() : ''
    const mazo = typeof input.mazo === 'string' && input.mazo ? input.mazo : PAID_DECKS[0]
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200 || !PAID_DECKS.includes(mazo)) return fail(400, 'datos_invalidos')
    if (await kv.get<Purchase>(key)) return fail(409, 'ya_existe')
    const nuevo: Purchase = {
      emailHash: emailHash(email, env.EMAIL_PEPPER),
      mazos: [mazo],
      productos: [],
      estado: 'activa',
      dispositivos: [],
      prueba: false,
      creada: now.toISOString(),
      eventos: [`admin:registrar:${now.toISOString()}`],
    }
    await kv.set(key, nuevo)
    return { status: 200, body: { ok: true, accion, ...view(pedido, nuevo), emailCoincide: true } }
  }

  const rec = await kv.get<Purchase>(key)
  if (!rec) return fail(404, 'no_encontrada')

  if (accion === 'liberar') {
    // Solo se vacía la lista de dispositivos: estado, mazos y eventos de la compra no cambian.
    rec.dispositivos = []
    rec.eventos = [...rec.eventos, `admin:liberar:${now.toISOString()}`].slice(-50)
    await kv.set(key, rec)
  }

  const out: AdminView = view(pedido, rec)
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  if (email) out.emailCoincide = !!rec.emailHash && safeEqual(rec.emailHash, emailHash(email, env.EMAIL_PEPPER))
  return { status: 200, body: { ok: true, accion, ...out } }
}
