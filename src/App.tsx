import { useEffect } from 'react'
import { useApp } from './store/useApp'
import { Toasts } from './components/ui'
import { Recover, Select, Welcome } from './screens/Start'
import { Config } from './screens/Config'
import { Game } from './screens/Game'
import { Favorites } from './screens/Favorites'

export default function App() {
  const ready = useApp((s) => s.ready)
  const screen = useApp((s) => s.screen)
  const contentError = useApp((s) => s.contentError)
  const init = useApp((s) => s.init)

  useEffect(() => {
    void init()
  }, [init])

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
      <Toasts />
    </>
  )
}
