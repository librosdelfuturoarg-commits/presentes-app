import { useEffect } from 'react'
import { useApp } from './store/useApp'
import { Logo, Toasts } from './components/ui'
import { Recover, Select, Welcome } from './screens/Start'
import { Config } from './screens/Config'
import { Game } from './screens/Game'
import { Favorites } from './screens/Favorites'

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

export default function App() {
  const ready = useApp((s) => s.ready)
  const screen = useApp((s) => s.screen)
  const contentError = useApp((s) => s.contentError)
  const init = useApp((s) => s.init)
  const updateReady = useApp((s) => s.updateReady)
  const session = useApp((s) => s.session)
  const saved = useApp((s) => s.saved)

  useEffect(() => {
    void init()
  }, [init])

  // Actualizaciones solo fuera de un encuentro activo o guardado (AT-58).
  useEffect(() => {
    if (ready && updateReady && !session && !saved && (screen === 'welcome' || screen === 'select')) updateReady()
  }, [ready, updateReady, session, saved, screen])

  if (!ready) return null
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
      <Toasts />
    </>
  )
}
