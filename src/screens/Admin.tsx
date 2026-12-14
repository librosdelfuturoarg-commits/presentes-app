import { useState } from 'react'
import { Logo, Sheet } from '../components/ui'
import { useApp } from '../store/useApp'
import { adminCall, type AdminAction, type AdminCallError, type AdminView } from '../services/adminApi'

const ERRORS: Record<AdminCallError, string> = {
  sin_configurar: 'La administración no está configurada: falta la variable ADMIN_SECRET en Netlify.',
  no_autorizado: 'La clave de administración no es correcta.',
  demasiados_intentos: 'Demasiadas claves incorrectas. Esperen una hora y prueben de nuevo.',
  datos_invalidos: 'Revisen el número de pedido.',
  no_encontrada: 'No hay ninguna compra registrada con ese número de pedido. Si en Impultienda figura como pagada, pueden registrarla a mano más abajo.',
  ya_existe: 'Ese número de pedido ya tiene una compra registrada: no hace falta registrarla.',
  offline: 'Para usar la administración necesitan conexión a internet.',
  error: 'No pudimos conectarnos. Prueben de nuevo en un rato.',
}
const ESTADO: Record<string, string> = { activa: 'Activa', reembolsada: 'Reembolsada', contracargo: 'Contracargo' }
const fecha = (iso?: string) => (iso ? new Date(iso).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—')

/** Soporte del acceso pago (#admin): ver una compra, liberar sus dispositivos o el freno de intentos. */
export function Admin() {
  const go = useApp((s) => s.go)
  const [clave, setClave] = useState('')
  const [pedido, setPedido] = useState('')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [data, setData] = useState<AdminView | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [confirmReg, setConfirmReg] = useState(false)

  async function run(accion: AdminAction) {
    setConfirm(false)
    setConfirmReg(false)
    setError(null)
    setMsg(null)
    if (!clave.trim() || !pedido.trim()) return setError('Completen la clave y el número de pedido.')
    if (accion === 'registrar' && !email.trim()) return setError('Para registrar una compra, completen el email de la compra.')
    setBusy(true)
    const r = await adminCall(clave.trim(), accion, pedido.trim(), email.trim() || undefined)
    setBusy(false)
    if (!r.ok) {
      setData(null)
      return setError(ERRORS[r.error])
    }
    if (accion === 'reintentos') return setMsg('Listo: el pedido ya puede volver a intentar la activación.')
    setData(r.data)
    if (accion === 'liberar') setMsg('Listo: se liberaron los dispositivos. La compra se puede activar de nuevo.')
    if (accion === 'registrar') setMsg('Listo: la compra quedó registrada. Ya se puede activar con ese email y número de pedido.')
  }

  function back() {
    history.replaceState(null, '', location.pathname)
    go('select')
  }

  return (
    <main className="screen page fade">
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title" style={{ fontSize: 30, textAlign: 'center', marginBottom: 16 }}>
        Administración
      </h1>
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault()
          void run('ver')
        }}
      >
        <div className="field">
          <label htmlFor="adm-clave">Clave de administración</label>
          <input id="adm-clave" className="input" type="password" autoComplete="off" value={clave} onChange={(e) => setClave(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="adm-pedido">Número de pedido</label>
          <input id="adm-pedido" className="input" inputMode="numeric" autoComplete="off" value={pedido} onChange={(e) => setPedido(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="adm-email">Email de la compra (opcional, para verificar)</label>
          <input id="adm-email" className="input" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="btn primary" type="submit" disabled={busy}>
          Ver estado
        </button>
      </form>

      {error && (
        <p className="error" role="alert" style={{ marginTop: 12, fontSize: 15 }}>
          {error}
        </p>
      )}
      {msg && (
        <p className="banner" role="status" style={{ marginTop: 12 }}>
          {msg}
        </p>
      )}

      {data && data.estado && (
        <section className="box" style={{ marginTop: 18 }} aria-label="Estado de la compra">
          <h2 className="caps">Pedido {data.pedido}</h2>
          <p>
            Estado: <strong>{ESTADO[data.estado] ?? data.estado}</strong>
            {data.prueba ? ' (compra de prueba)' : ''}
          </p>
          <p>Mazos: {data.mazos?.join(', ') || '—'}</p>
          <p>Registrada: {fecha(data.creada)}</p>
          {data.emailCoincide !== undefined && <p>Email: {data.emailCoincide ? 'coincide con la compra' : 'NO coincide con la compra'}</p>}
          <p>
            Dispositivos: <strong>{data.dispositivos?.length ?? 0} de {data.maxDispositivos ?? 4}</strong>
          </p>
          {data.dispositivos?.map((d, i) => (
            <p key={i} className="small muted">
              {i + 1}. Activado {fecha(d.alta)} · último uso {fecha(d.ultimo)}
            </p>
          ))}
          <button className="btn outline" disabled={busy || !data.dispositivos?.length} onClick={() => setConfirm(true)}>
            Liberar dispositivos
          </button>
        </section>
      )}

      <div className="center" style={{ marginTop: 12 }}>
        <button className="btn-text" disabled={busy} onClick={() => void run('reintentos')}>
          Borrar el freno de intentos de este pedido
        </button>
      </div>

      <section className="box" style={{ marginTop: 18 }} aria-labelledby="reg-h">
        <h2 id="reg-h" className="caps">
          Registrar una compra a mano
        </h2>
        <p className="small">
          Solo si Impultienda no avisó la compra (no aparece al tocar «Ver estado») y verificaron en Impultienda que está <strong>pagada</strong>.
          Usa el número de pedido y el email de arriba.
        </p>
        <button className="btn outline" disabled={busy} onClick={() => setConfirmReg(true)}>
          Registrar compra
        </button>
      </section>
      <div className="spacer-top" />
      <div className="actions single">
        <button className="btn primary" onClick={back}>
          Volver
        </button>
      </div>

      {confirmReg && (
        <Sheet title="¿Registramos la compra?" onClose={() => setConfirmReg(false)}>
          <p className="muted">
            Pedido <strong>{pedido.trim() || '—'}</strong> con el email <strong>{email.trim() || '—'}</strong>, mazo Parejas. Confirmen en
            Impultienda que la compra está pagada y que el email es el de la compra. Si después llega el aviso de Impultienda, se suma a este
            registro; si hay un reembolso, se revoca igual.
          </p>
          <button className="btn primary" onClick={() => void run('registrar')}>
            Sí, registrar
          </button>
          <button className="btn-text" onClick={() => setConfirmReg(false)}>
            Cancelar
          </button>
        </Sheet>
      )}
      {confirm && (
        <Sheet title="¿Liberamos los dispositivos?" onClose={() => setConfirm(false)}>
          <p className="muted">
            La compra se va a poder activar de nuevo. Los dispositivos que ya la tenían vuelven a la muestra gratis en su próximo control
            (hasta 7 días) y tienen que activarla otra vez. Sus favoritas e historial no se borran.
          </p>
          <button className="btn primary" onClick={() => void run('liberar')}>
            Sí, liberar
          </button>
          <button className="btn-text" onClick={() => setConfirm(false)}>
            Cancelar
          </button>
        </Sheet>
      )}
    </main>
  )
}
