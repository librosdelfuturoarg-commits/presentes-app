/**
 * Cliente de /api/admin (soporte del acceso pago). La clave de administración la escribe
 * la persona responsable en la pantalla #admin; se usa solo en memoria y no se guarda.
 */
export type AdminAction = 'ver' | 'liberar' | 'reintentos' | 'registrar' | 'exportar' | 'respaldos' | 'restaurar'
export interface AdminView {
  accion: AdminAction
  pedido: string
  estado?: 'activa' | 'reembolsada' | 'contracargo'
  mazos?: string[]
  prueba?: boolean
  creada?: string
  dispositivos?: { alta: string; ultimo: string }[]
  maxDispositivos?: number
  emailCoincide?: boolean
  respaldo?: unknown
  fechas?: { fecha: string; compras: number }[]
  restauradas?: number
  copiaPrevia?: string
}
export type AdminCallError = 'sin_configurar' | 'no_autorizado' | 'demasiados_intentos' | 'datos_invalidos' | 'no_encontrada' | 'ya_existe' | 'respaldo_invalido' | 'offline' | 'error'

export async function adminCall(
  clave: string,
  accion: AdminAction,
  pedido: string,
  email?: string,
  extra?: Record<string, unknown>,
): Promise<{ ok: true; data: AdminView } | { ok: false; error: AdminCallError }> {
  if (!navigator.onLine) return { ok: false, error: 'offline' }
  try {
    const res = await fetch('/api/admin', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${clave}` },
      body: JSON.stringify({ accion, pedido, ...(email ? { email } : {}), ...(extra ?? {}) }),
    })
    const body = (await res.json().catch(() => null)) as ({ ok: boolean; error?: AdminCallError } & AdminView) | null
    if (body?.ok) return { ok: true, data: body }
    return { ok: false, error: body?.error ?? 'error' }
  } catch {
    return { ok: false, error: navigator.onLine ? 'error' : 'offline' }
  }
}
