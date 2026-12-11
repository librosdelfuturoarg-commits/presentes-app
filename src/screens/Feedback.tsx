import { useState } from 'react'
import { Logo } from '../components/ui'
import { useApp } from '../store/useApp'
import { submitForm, SUBMIT_MESSAGES } from '../services/forms'

/** Feedback voluntario de la prueba (Master §3, contenido y validación). Nunca pide respuestas privadas. */
const MODES = ['Nivel fijo', 'Progresivo', 'Aleatorio', 'Manual']
const SCALE = ['1', '2', '3', '4', '5']
const SNT = ['Sí', 'Tal vez', 'No']
const RITMO = ['Muy lento', 'Justo', 'Muy rápido']

function Choice({ label, options, value, onChange, hint }: { label: string; options: string[]; value: string; onChange: (v: string) => void; hint?: [string, string] }) {
  const id = label.replace(/\W+/g, '-')
  return (
    <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend id={id} style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>
        {label}
      </legend>
      <div className="choices" role="radiogroup" aria-labelledby={id} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(value === o ? '' : o)}>
            {o}
          </button>
        ))}
      </div>
      {hint && (
        <div className="row small muted" style={{ marginTop: 4 }}>
          <span>{hint[0]}</span>
          <span>{hint[1]}</span>
        </div>
      )}
    </fieldset>
  )
}

export function Feedback() {
  const go = useApp((s) => s.go)
  const [modos, setModos] = useState<string[]>([])
  const [f, setF] = useState({ conversaciones: '', facilidad: '', ritmo: '', frustraciones: '', volverian: '', recomendarian: '', pagarian: '', comentario: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [msg, setMsg] = useState<string | null>(null)
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const empty = modos.length === 0 && Object.values(f).every((v) => v.trim() === '')

  function back() {
    if (location.hash === '#feedback') history.replaceState(null, '', location.pathname + location.search)
    go('select')
  }

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    if (empty) {
      setMsg('Respondan al menos una pregunta.')
      return
    }
    setState('sending')
    setMsg(null)
    const r = await submitForm('feedback', { ...f, modos: modos.join(', '), version: __APP_VERSION__ })
    if (r === 'ok') setState('done')
    else {
      setState('idle')
      setMsg(SUBMIT_MESSAGES[r])
    }
  }

  if (state === 'done')
    return (
      <main className="screen panel fade">
        <div className="logo-row">
          <Logo />
        </div>
        <h1 className="title">¡Gracias!</h1>
        <p className="lead muted">Lo que nos contaron nos ayuda muchísimo a mejorar Presentes.</p>
        <button className="btn primary" onClick={back}>
          Volver
        </button>
      </main>
    )

  return (
    <main className="screen fade" style={{ gap: 24 }}>
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Cuéntennos cómo les fue.</h1>
      <p className="muted">
        Queremos saber cómo fue la experiencia, no lo que respondieron: sus conversaciones son de ustedes. Todo es opcional.
      </p>
      <form className="stack" style={{ gap: 24 }} onSubmit={send} noValidate>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>¿Qué formas de jugar probaron?</legend>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className="chip"
                aria-pressed={modos.includes(m)}
                onClick={() => setModos(modos.includes(m) ? modos.filter((x) => x !== m) : [...modos, m])}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>
        <Choice label="¿Las preguntas abrieron buenas conversaciones?" options={SCALE} value={f.conversaciones} onChange={set('conversaciones')} hint={['Para nada', 'Muchísimo']} />
        <Choice label="¿Qué tan fácil fue usar la app?" options={SCALE} value={f.facilidad} onChange={set('facilidad')} hint={['Muy difícil', 'Muy fácil']} />
        <Choice label="El ritmo del juego fue…" options={RITMO} value={f.ritmo} onChange={set('ritmo')} />
        <div className="field">
          <label htmlFor="fb-frus">¿Algo los frustró o no se entendió?</label>
          <textarea id="fb-frus" className="input textarea" maxLength={1000} rows={3} value={f.frustraciones} onChange={(e) => set('frustraciones')(e.target.value)} />
        </div>
        <Choice label="¿Volverían a jugar?" options={SNT} value={f.volverian} onChange={set('volverian')} />
        <Choice label="¿Se la recomendarían a otra pareja?" options={SNT} value={f.recomendarian} onChange={set('recomendarian')} />
        <Choice label="¿Pagarían por nuevos mazos?" options={SNT} value={f.pagarian} onChange={set('pagarian')} />
        <div className="field">
          <label htmlFor="fb-com">¿Algo más que quieran contarnos?</label>
          <p id="fb-com-note" className="small muted">
            Cuéntennos cómo fue la experiencia de jugar. No hace falta que compartan las respuestas a las preguntas ni nada de lo que conversaron: eso queda entre ustedes.
          </p>
          <textarea id="fb-com" className="input textarea" maxLength={1000} rows={3} aria-describedby="fb-com-note" value={f.comentario} onChange={(e) => set('comentario')(e.target.value)} />
        </div>
        {msg && (
          <p className="small" role="alert" style={{ color: '#b3261e' }}>
            {msg}
          </p>
        )}
        <div className="stack" style={{ gap: 8 }}>
          <button className="btn primary" type="submit" disabled={state === 'sending'}>
            {state === 'sending' ? 'Enviando…' : 'Enviar comentarios'}
          </button>
          <button className="btn-text" type="button" onClick={back}>
            Volver
          </button>
        </div>
      </form>
    </main>
  )
}
