import { useState } from 'react'
import { Logo } from '../components/ui'
import { useApp } from '../store/useApp'
import { ACCESS_MESSAGES } from '../services/accessApi'
import { androidChromeIntent, detectInApp } from '../utils/inAppBrowser'

/** Activar el mazo completo con el email de la compra y el número de pedido (docs/ACCESO_PAGO.md §3). */
export function Activate() {
  const go = useApp((s) => s.go)
  const activateAccess = useApp((s) => s.activateAccess)
  const content = useApp((s) => s.content)
  const support = content?.deck.supportEmail
  const supportUrl = content?.deck.supportUrl
  const buyUrl = content?.sample ? content?.deck.buyUrl : null
  const [email, setEmail] = useState('')
  const [pedido, setPedido] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [msg, setMsg] = useState<string | null>(null)
  const [inApp] = useState(() => detectInApp())
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  function back() {
    if (location.hash === '#activar') history.replaceState(null, '', location.pathname + location.search)
    go('select')
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) || !pedido.trim()) {
      setMsg(ACCESS_MESSAGES.datos_invalidos)
      return
    }
    setState('sending')
    setMsg(null)
    const r = await activateAccess(email, pedido)
    if (r.ok) {
      setState('done')
      return
    }
    setState('idle')
    let m = ACCESS_MESSAGES[r.error]
    if (r.error === 'limite_dispositivos')
      m += support ? ` Si cambiaron de celular, escríbannos a ${support} y lo resolvemos.` : ' Si cambiaron de celular, escríbannos y lo resolvemos.'
    setMsg(m)
  }

  if (state === 'done')
    return (
      <main className="screen panel fade">
        <div className="logo-row">
          <Logo />
        </div>
        <h1 className="title">¡Listo!</h1>
        <p className="lead muted">Ya tienen {content?.deck.name ?? 'el mazo'} completo en este dispositivo. Pueden jugarlo también sin conexión.</p>
        <button className="btn primary" onClick={() => (back(), go('config'))}>
          Jugar
        </button>
      </main>
    )

  return (
    <main className="screen fade" style={{ gap: 24 }}>
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Activen su mazo.</h1>
      {inApp && (
        <section className="banner" role="note" aria-label="Abrir en el navegador" style={{ display: 'grid', gap: 10 }}>
          <p>
            <strong>Están dentro de {inApp.app}.</strong> Para no perder el acceso, abran Presentes en {inApp.ios ? 'Safari' : inApp.android ? 'Chrome' : 'su navegador'} y actívenlo ahí: lo que se activa dentro de {inApp.app} queda guardado aparte.
          </p>
          {inApp.android ? (
            <a className="btn primary" href={androidChromeIntent(location.href)}>
              Abrir en Chrome
            </a>
          ) : (
            <p className="small">
              Toquen <strong>···</strong> (arriba a la derecha) y elijan <strong>«Abrir en el navegador»</strong> o <strong>«Abrir en Safari»</strong>.
            </p>
          )}
          <button className="btn-text" onClick={() => void copyLink()}>
            {copied ? 'Link copiado: péguenlo en su navegador' : 'Copiar el link'}
          </button>
        </section>
      )}
      <p className="muted">Usen el email con el que compraron y el número de pedido que figura en el mail de la compra.</p>
      {buyUrl && (
        <p className="small">
          ¿Todavía no lo compraron?{' '}
          <a href={buyUrl} target="_blank" rel="noopener" style={{ fontWeight: 600 }}>
            Comprar el mazo completo
          </a>
        </p>
      )}
      <form className="stack" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="ac-email">Email de la compra</label>
          <input id="ac-email" className="input" type="email" inputMode="email" autoComplete="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ac-pedido">Número de pedido</label>
          <input id="ac-pedido" className="input" inputMode="text" autoComplete="off" maxLength={40} value={pedido} onChange={(e) => setPedido(e.target.value)} />
        </div>
        {msg && (
          <p className="small" role="alert" style={{ color: '#b3261e' }}>
            {msg}
          </p>
        )}
        <button className="btn primary" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Activando…' : 'Activar'}
        </button>
        <button className="btn-text" type="button" onClick={back}>
          Volver
        </button>
      </form>
      {supportUrl && !support && (
        <p className="small">
          ¿No pueden activar?{' '}
          <a href={supportUrl} target="_blank" rel="noopener" style={{ fontWeight: 600 }}>
            Escríbannos desde el formulario de contacto
          </a>{' '}
          y lo resolvemos.
        </p>
      )}
      <p className="small muted" style={{ marginTop: 'auto' }}>
        Solo usamos estos datos para confirmar la compra. Lo que juegan no sale de su dispositivo.
      </p>
    </main>
  )
}
