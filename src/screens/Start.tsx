import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Logo, Sheet } from '../components/ui'
import { useApp } from '../store/useApp'
import { loadDecks } from '../services/content'
import { WaitlistSheet } from './Waitlist'

export function Welcome() {
  const enter = useApp((s) => s.enter)
  return (
    <main className="screen welcome fade">
      <div className="copy">
        <div className="logo-row">
          <Logo size="lg" />
        </div>
        <h1 className="title" style={{ marginTop: 40 }}>
          Un ratito para estar presentes.
        </h1>
        <p className="lead muted">Activen el modo «No molestar», acomódense y compartan algunas historias.</p>
      </div>
      <button className="btn primary" onClick={enter}>
        Comenzar
      </button>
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
    <main className="screen fade" style={{ gap: 24 }}>
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Elijan su próximo encuentro.</h1>
      {!storageOk && (
        <p className="banner">Este navegador no nos deja guardar datos. Pueden jugar igual, pero el progreso no se va a conservar.</p>
      )}
      <div className="stack">
        {active.map((d) => (
          <section key={d.id} className="deck active">
            <span className="tag">{isSample ? 'Muestra gratis' : 'Disponible'}</span>
            <h2 className="name">{d.name}</h2>
            {d.description && <p>{d.description}</p>}
            {isSample ? (
              <>
                <button className="btn yellow" onClick={() => go('config')}>
                  Probar gratis · 5 preguntas
                </button>
                {d.buyUrl && (
                  <a className="btn outline" style={{ borderColor: 'var(--cream)', color: 'var(--cream)', textDecoration: 'none' }} href={d.buyUrl} target="_blank" rel="noopener">
                    Comprar el mazo completo
                  </a>
                )}
                <button className="btn-text" style={{ color: 'var(--cream)' }} onClick={() => go('activar')}>
                  Ya lo compré: activar
                </button>
              </>
            ) : (
              <button className="btn yellow" onClick={() => go('config')}>
                Jugar
              </button>
            )}
          </section>
        ))}
      </div>
      <button className="btn outline" onClick={() => go('favorites')}>
        <Heart size={18} aria-hidden="true" /> Nuestras favoritas
      </button>
      <div className="stack">
        {future.map((d) => (
          <section key={d.id} className="deck future">
            <div className="row">
              <div>
                <h2 className="name">{d.name}</h2>
                {d.subtitle && <p className="small muted">{d.subtitle}</p>}
              </div>
              <span className="tag muted">Próximamente</span>
            </div>
            <button className="btn-text" style={{ justifySelf: 'start', paddingLeft: 0 }} onClick={() => setInfo({ id: d.id, name: d.name })}>
              Quiero saber más
            </button>
          </section>
        ))}
      </div>
      <footer className="small muted" style={{ display: 'grid', gap: 6, paddingTop: 8 }}>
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
