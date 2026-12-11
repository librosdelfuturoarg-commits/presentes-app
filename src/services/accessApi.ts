/**
 * Cliente del servidor de acceso pago (docs/ACCESO_PAGO.md). Servicio online separado del juego:
 * solo viajan email, número de pedido e id aleatorio del dispositivo. Nada del juego (AT-50).
 */
export type AccessError =
  | 'datos_invalidos'
  | 'no_encontrada'
  | 'revocada'
  | 'limite_dispositivos'
  | 'demasiados_intentos'
  | 'sin_acceso'
  | 'mazo_inexistente'
  | 'offline'
  | 'error'

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: AccessError }

const KNOWN: AccessError[] = ['datos_invalidos', 'no_encontrada', 'revocada', 'limite_dispositivos', 'demasiados_intentos', 'sin_acceso', 'mazo_inexistente']

async function call<T>(path: string, init: RequestInit): Promise<ApiResult<T>> {
  if (!navigator.onLine) return { ok: false, error: 'offline' }
  try {
    const res = await fetch(path, { ...init, cache: 'no-store' })
    const body = (await res.json().catch(() => null)) as ({ ok: boolean; error?: string } & T) | null
    if (body?.ok) return { ok: true, data: body }
    const code = body?.error as AccessError | undefined
    return { ok: false, error: code && KNOWN.includes(code) ? code : 'error' }
  } catch {
    return { ok: false, error: navigator.onLine ? 'error' : 'offline' }
  }
}

export function activate(email: string, pedido: string, dispositivo: string) {
  return call<{ token: string; mazos: string[] }>('/api/activar', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, pedido, dispositivo }),
  })
}

export function downloadDeck(token: string, deckId: string) {
  return call<{ contenido: unknown }>(`/api/mazo?id=${encodeURIComponent(deckId)}`, { headers: { authorization: `Bearer ${token}` } })
}

export function checkStatus(token: string) {
  return call<{ activa: boolean; mazos: string[] }>('/api/estado', { headers: { authorization: `Bearer ${token}` } })
}

export const REVALIDATE_MS = 7 * 24 * 60 * 60 * 1000

export const ACCESS_MESSAGES: Record<AccessError, string> = {
  datos_invalidos: 'Revisen el email y el número de pedido.',
  no_encontrada:
    'No encontramos una compra con esos datos. Revisen que el email sea el mismo que usaron al comprar. Si pagaron con un medio que se acredita después, puede tardar un rato.',
  revocada: 'Esta compra fue reembolsada o anulada, así que no se puede activar.',
  limite_dispositivos: 'Esta compra ya se activó en 2 dispositivos.',
  demasiados_intentos: 'Hubo demasiados intentos. Esperen un rato y prueben de nuevo.',
  sin_acceso: 'No pudimos confirmar el acceso. Vuelvan a activar con el email y el número de pedido.',
  mazo_inexistente: 'No pudimos descargar el mazo. Prueben de nuevo en un rato.',
  offline: 'Para activar necesitan conexión a internet.',
  error: 'No pudimos activar ahora. Prueben de nuevo en un rato.',
}
