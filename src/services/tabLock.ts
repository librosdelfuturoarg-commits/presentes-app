/**
 * Una sola pestaña controla el encuentro (AT-45).
 * - Con Web Locks API: lock exclusivo retenido mientras la pestaña viva; se libera solo al cerrarla.
 * - Sin Web Locks: registro de dueño en IndexedDB con latido; un dueño sin latido se considera abandonado.
 * En ambos casos, cada escritura verifica la propiedad dentro de su transacción (db.ownedWrite).
 */
import { claimOwner, heartbeat, releaseOwner } from '../database/db'

export const TAB_ID = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Math.random())
const LOCK_NAME = 'presentes-encuentro'
const BEAT_MS = 3000

let onLost: (() => void) | null = null
let beatTimer: number | undefined
let owned = false

export function onOwnershipLost(cb: () => void) {
  onLost = cb
}

function lost() {
  owned = false
  window.clearInterval(beatTimer)
  beatTimer = undefined
  onLost?.()
}

function startBeat() {
  window.clearInterval(beatTimer)
  beatTimer = window.setInterval(async () => {
    try {
      if (!(await heartbeat(TAB_ID, Date.now()))) lost()
    } catch {
      /* almacenamiento no disponible: no hay nada que proteger */
    }
  }, BEAT_MS)
}

/** 'granted' | 'busy' | 'unavailable' (la API existe pero falla: se usa la alternativa). */
function acquireWebLock(steal: boolean): Promise<'granted' | 'busy' | 'unavailable'> {
  return new Promise((resolve) => {
    let granted = false
    const opts: LockOptions = steal ? { mode: 'exclusive', steal: true } : { mode: 'exclusive', ifAvailable: true }
    try {
      navigator.locks
        .request(LOCK_NAME, opts, async (lock) => {
          if (!lock) {
            resolve('busy')
            return
          }
          granted = true
          resolve('granted')
          await new Promise<void>(() => {}) // retener mientras viva la pestaña
        })
        .catch(() => {
          // Después de concedido, un rechazo significa que otra pestaña lo robó.
          if (granted) lost()
          else resolve('unavailable')
        })
    } catch {
      resolve('unavailable')
    }
  })
}

/** Intenta tomar el control. steal = «Usar en esta pestaña». */
export async function acquireOwnership(steal = false): Promise<boolean> {
  if (owned) return true
  const now = Date.now()
  const web = 'locks' in navigator && navigator.locks ? await acquireWebLock(steal) : 'unavailable'
  if (web === 'busy') return false
  if (web === 'granted') await claimOwner(TAB_ID, now, true) // el lock exclusivo manda; el registro queda alineado
  else if (!(await claimOwner(TAB_ID, now, steal))) return false // alternativa: dueño + latido en IndexedDB
  owned = true
  startBeat()
  return true
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', (e) => {
    // Si la página queda en la caché del navegador (persisted), conserva la propiedad: al volver sigue latiendo.
    // Solo se libera en un cierre real; si el evento no llega, el latido vencido (OWNER_STALE_MS) la libera igual.
    if (e.persisted) return
    owned = false
    window.clearInterval(beatTimer)
    void releaseOwner(TAB_ID).catch(() => {})
  })
}

if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && owned)
      void claimOwner(TAB_ID, Date.now(), false)
        .then((ok) => (ok ? startBeat() : lost()))
        .catch(() => {})
  })
}
