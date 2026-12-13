import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Logo, Sheet } from '../components/ui'
import { useApp } from '../store/useApp'
import { loadDecks } from '../services/content'
import { WaitlistSheet } from './Waitlist'

export function Welcome() {
  const enter = useApp((s) => s.enter)
  return (
    <main className="screen page m28 welcome fade">
      <svg className="bubble" viewBox="0 0 210 160" aria-hidden="true" focusable="false">
        <path d="M110 6c55 0 100 26 100 62s-45 62-100 62c-14 0-27-2-39-5L22 150l20-40C21 98 10 84 10 68 10 32 55 6 110 6z" fill="#ffca48" />
      </svg>
      <div className="logo-row">
        <Logo />
      </div>
      <div className="copy">
        <span className="big-quote" aria-hidden="true">
          “
        </span>
        <h1>
          Un ratito para
          <br />
          estar presentes.
        </h1>
        <p className="lead">
          <strong>
            <em>Activen el modo “No molestar” en su celu</em>
          </strong>
          , acomódense y compartan algunas historias.
        </p>
      </div>
      <div className="actions single clear">
        <button className="btn primary" onClick={enter}>
          Empezar
        </button>
      </div>
    </main>
  )
}

export function Recover() {
  const resume = useApp((s) => s.resumeSaved)
  const discard = useApp((s) => s.discardSaved)
  const [confirm, setConfirm] = useState(false)
  return (
    <main className="screen panel fade">
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Tienen un encuentro sin terminar.</h1>
      <p className="lead muted">Pueden retomarlo justo donde lo dejaron.</p>
      <button className="btn primary" onClick={resume}>
        Retomar encuentro
      </button>
      <button className="btn-text" onClick={() => setConfirm(true)}>
        Empezar uno nuevo
      </button>
      {confirm && (
        <Sheet title="¿Empezamos de nuevo?" onClose={() => setConfirm(false)}>
          <p className="muted">El encuentro guardado se va a descartar. Sus favoritas e historial no se tocan.</p>
          <button className="btn primary" onClick={discard}>
            Sí, empezar uno nuevo
          </button>
          <button className="btn-text" onClick={() => setConfirm(false)}>
            Volver
          </button>
        </Sheet>
      )}
    </main>
  )
}

export function Select() {
  const go = useApp((s) => s.go)
  const storageOk = useApp((s) => s.storageOk)
  const offline = useApp((s) => s.offline)
  const installEvent = useApp((s) => s.installEvent)
  const installDismissed = useApp((s) => s.installDismissed)
  const install = useApp((s) => s.install)
  const standalone = typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches
  const decks = loadDecks()
  const active = decks.filter((d) => d.status === 'publicado')
  const future = decks.filter((d) => d.status === 'proximamente')
  const [info, setInfo] = useState<{ id: string; name: string } | null>(null)
  const [about, setAbout] = useState(false)
  const content = useApp((s) => s.content)
  const access = useApp((s) => s.access)
  const isSample = !!content?.sample

  return (
    <main className="screen page select fade">
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title select-title">Elijan su próximo encuentro.</h1>
      {!storageOk && (
        <p className="banner" style={{ marginBottom: 12 }}>
          Este navegador no nos deja guardar datos. Pueden jugar igual, pero el progreso no se va a conservar.
        </p>
      )}
      <ul className="decks" aria-label="Sus mazos">
        {active.map((d) => (
          <li key={d.id} className="deck-row owned">
            <span className="q" aria-hidden="true">
              “
            </span>
            <div className="info">
              <h2 className="name">{d.name}</h2>
              {isSample ? <span className="sub">Muestra gratis</span> : d.description && <span className="sub">{d.description}</span>}
            </div>
            <button className="cta" onClick={() => go('config')} aria-label={isSample ? `Probar gratis ${d.name}: 5 preguntas` : `Jugar ${d.name}`}>
              {isSample ? 'Probar gratis' : 'Jugar'}
            </button>
          </li>
        ))}
      </ul>
      {isSample && (
        <div className="deck-extra">
          {active[0]?.buyUrl && (
            <a className="btn-text" href={active[0].buyUrl} target="_blank" rel="noopener" style={{ color: 'var(--ink)', display: 'inline-flex', alignItems: 'center' }}>
              Comprar el mazo completo
            </a>
          )}
          <button className="btn-text" onClick={() => go('activar')}>
            Ya lo compré: activar
          </button>
        </div>
      )}
      <p className="caps muted others-label">Otros mazos disponibles</p>
      <ul className="decks" aria-label="Próximos mazos">
        {future.map((d) => (
          <li key={d.id} className="deck-row">
            <span className="q" aria-hidden="true">
              “
            </span>
            <div className="info">
              <h2 className="name">{d.name}</h2>
              {d.subtitle && <span className="sub">{d.subtitle}</span>}
              <span className="soon">Próximamente</span>
            </div>
            <button className="cta" onClick={() => setInfo({ id: d.id, name: d.name })} aria-label={`Quiero saber más sobre ${d.name}`}>
              Quiero saber más
            </button>
          </li>
        ))}
      </ul>
      <footer className="small muted select-footer">
        {installEvent && !installDismissed && !standalone && (
          <button className="btn-text" style={{ justifySelf: 'start', paddingLeft: 0 }} onClick={install}>
            Instalar Presentes en este dispositivo
          </button>
        )}
        {offline === 'ready' && <p>Listo para jugar sin conexión.</p>}
        {offline === 'preparing' && <p>Preparando todo para que puedan jugar sin conexión…</p>}
        {offline === 'failed' && <p>No pudimos preparar el modo sin conexión. Pueden jugar con internet.</p>}
        <button className="btn-text small" style={{ justifySelf: 'start', paddingLeft: 0, fontWeight: 600 }} onClick={() => setAbout(true)}>
          Información
        </button>
      </footer>
      <div className="spacer-top" />
      <div className="actions single fade-top">
        <button className="btn primary" onClick={() => go('favorites')}>
          <Heart size={20} fill="#ff7859" color="#ff7859" aria-hidden="true" /> Nuestras cartas favoritas
        </button>
      </div>
      {about && (
        <Sheet title="Información" onClose={() => setAbout(false)}>
          <div className="stack" style={{ gap: 10 }}>
            <p>Presentes es un universo de excusas para contarnos historias.</p>
            <p className="muted">
              No guardamos sus respuestas ni sus conversaciones. Sus nombres, favoritas e historial de preguntas se guardan solo
              en este dispositivo, sin cuentas ni servidores.
            </p>
            <p className="muted">Si borran los datos del navegador, también se borran sus favoritas y su historial.</p>
            <p className="muted">
              {access ? `Mazo completo activado en este dispositivo (pedido ${access.pedido}).` : 'En este dispositivo está la muestra gratis.'}
            </p>
            <p className="small muted">
              Versión {__APP_VERSION__} · contenido {content?.contentVersion}
              {offline === 'ready' ? ' · disponible sin conexión' : ''}
            </p>
          </div>
          <button className="btn outline" onClick={() => go('feedback')}>
            Cuéntennos cómo les fue
          </button>
          <button className="btn-text" onClick={() => setAbout(false)}>
            Cerrar
          </button>
        </Sheet>
      )}
      {info && <WaitlistSheet deckId={info.id} deckName={info.name} onClose={() => setInfo(null)} />}
    </main>
  )
}
