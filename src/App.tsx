import { useCallback, useEffect, useState } from 'react'
import { useApp } from './store/useApp'
import { Logo, Toasts } from './components/ui'
import { Isotipo } from './components/Isotipo'
import { Recover, Select, Welcome } from './screens/Start'
import { Config } from './screens/Config'
import { Game } from './screens/Game'
import { Favorites } from './screens/Favorites'
import { Feedback } from './screens/Feedback'
import { Activate } from './screens/Activate'
import { Admin } from './screens/Admin'

function OtherTab() {
  const takeOver = useApp((s) => s.takeOver)
  return (
    <main className="screen panel fade">
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Presentes está abierto en otra pestaña o ventana.</h1>
      <p className="lead muted">Para no mezclar el encuentro, se juega en un solo lugar a la vez.</p>
      <button className="btn primary" onClick={takeOver}>
        Usar en esta pestaña
      </button>
    </main>
  )
}

const SPLASH_MS = 2000

function Splash({ onDone }: { onDone: () => void }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  // El HTML ya pintó la P antes de cargar el JavaScript: el splash dura ~2 s desde la carga, no desde React.
  const [remaining] = useState(() => Math.max(reduced ? 300 : 1200, (reduced ? 700 : SPLASH_MS) - performance.now()))
  useEffect(() => {
    const t = window.setTimeout(onDone, remaining)
    return () => window.clearTimeout(t)
  }, [onDone, remaining])
  // Versión provisoria: P → presentes. La animación definitiva está pendiente (Master §2).
  return (
    <main className="splash" aria-label="Presentes" onClick={onDone} style={{ ['--splash-ms' as string]: `${remaining}ms` }}>
      <span className="splash-p">
        <Isotipo />
      </span>
      <span className="splash-logo">
        <Logo size="lg" />
      </span>
    </main>
  )
}

/** Lleva el foco al título de cada pantalla nueva, para lectores de pantalla. */
function useFocusHeading(key: string) {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return
      const h = document.querySelector<HTMLElement>('main h1')
      if (!h) return
      h.tabIndex = -1
      h.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
  }, [key])
}

export default function App() {
  const ready = useApp((s) => s.ready)
  const screen = useApp((s) => s.screen)
  const contentError = useApp((s) => s.contentError)
  const init = useApp((s) => s.init)
  const updateReady = useApp((s) => s.updateReady)
  const session = useApp((s) => s.session)
  const saved = useApp((s) => s.saved)
  const [splash, setSplash] = useState(true)
  const endSplash = useCallback(() => setSplash(false), [])
  useFocusHeading(`${splash}-${screen}-${session?.phase}-${session?.questionId}`)

  useEffect(() => {
    void init()
  }, [init])

  // Link directo al feedback (#feedback) también con la app ya abierta; nunca interrumpe un encuentro en curso.
  useEffect(() => {
    const onHash = () => {
      const st = useApp.getState()
      if (!st.ready || st.screen === 'game' || st.screen === 'otherTab') return
      if (location.hash === '#feedback') st.go('feedback')
      if (location.hash === '#admin') st.go('admin')
      if (location.hash === '#activar' && st.content?.sample) st.go('activar')
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Actualizaciones solo fuera de un encuentro activo o guardado (AT-58).
  useEffect(() => {
    if (ready && updateReady && !session && !saved && (screen === 'welcome' || screen === 'select')) updateReady()
  }, [ready, updateReady, session, saved, screen])

  if (splash || !ready) return <Splash onDone={endSplash} />
  if (contentError)
    return (
      <main className="screen panel">
        <h1 className="title">No pudimos preparar las preguntas.</h1>
        <button className="btn primary" onClick={() => location.reload()}>
          Reintentar
        </button>
      </main>
    )

  return (
    <>
      {screen === 'welcome' && <Welcome />}
      {screen === 'recover' && <Recover />}
      {screen === 'select' && <Select />}
      {screen === 'config' && <Config />}
      {screen === 'game' && <Game />}
      {screen === 'favorites' && <Favorites />}
      {screen === 'otherTab' && <OtherTab />}
      {screen === 'feedback' && <Feedback />}
      {screen === 'activar' && <Activate />}
      {screen === 'admin' && <Admin />}
      <Toasts />
    </>
  )
}
