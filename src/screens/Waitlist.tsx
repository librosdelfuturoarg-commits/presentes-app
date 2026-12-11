import { useState } from 'react'
import { Sheet } from '../components/ui'
import { EMAIL_RE, submitForm, SUBMIT_MESSAGES } from '../services/forms'

type State = 'idle' | 'sending' | 'done'

export function WaitlistSheet({ deckName, deckId, onClose }: { deckName: string; deckId: string; onClose: () => void }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>('idle')
  const [msg, setMsg] = useState<string | null>(null)

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    const value = email.trim()
    if (!EMAIL_RE.test(value)) {
      setMsg('Revisen el email: parece incompleto.')
      return
    }
    setState('sending')
    setMsg(null)
    const r = await submitForm('lista-espera', { mazo: deckId, email: value, version: __APP_VERSION__ })
    if (r === 'ok') setState('done')
    else {
      setState('idle')
      setMsg(SUBMIT_MESSAGES[r])
    }
  }

  if (state === 'done')
    return (
      <Sheet title="¡Listo!" onClose={onClose}>
        <p className="muted">Les vamos a avisar cuando {deckName} esté disponible.</p>
        <button className="btn primary" onClick={onClose}>
          Volver
        </button>
      </Sheet>
    )

  return (
    <Sheet title={`${deckName}, muy pronto.`} onClose={onClose}>
      <form className="stack" style={{ gap: 12 }} onSubmit={send} noValidate>
        <p className="muted">Estamos preparando este mazo. Déjennos un email y les avisamos cuando esté listo.</p>
        <div className="field">
          <label htmlFor="wl-email">Email</label>
          <input
            id="wl-email"
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby="wl-note"
          />
        </div>
        <p id="wl-note" className="small muted">
          Lo usamos solo para avisarles de este mazo. Nada de lo que juegan sale de su dispositivo.
        </p>
        {msg && (
          <p className="small" role="alert" style={{ color: '#b3261e' }}>
            {msg}
          </p>
        )}
        <button className="btn primary" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Enviando…' : 'Avisarme'}
        </button>
        <button className="btn-text" type="button" onClick={onClose}>
          Ahora no
        </button>
      </form>
    </Sheet>
  )
}
