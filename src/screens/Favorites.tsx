import { useState } from 'react'
import { Heart, Share2 } from 'lucide-react'
import { Logo } from '../components/ui'
import { useApp } from '../store/useApp'
import { LEVEL_LABEL, LEVEL_ORDER, type LevelId } from '../types'
import { SharePreview } from './Share'

export function Favorites() {
  const favorites = useApp((s) => s.favorites)
  const content = useApp((s) => s.content)!
  const remove = useApp((s) => s.removeFavorite)
  const go = useApp((s) => s.go)
  const [filter, setFilter] = useState<LevelId | 'todas'>('todas')
  const [sharing, setSharing] = useState<string | null>(null)

  const items = favorites
    .map((f) => content.questions.find((q) => q.id === f.questionId))
    .filter((q): q is NonNullable<typeof q> => !!q)
    .filter((q) => filter === 'todas' || q.levelId === filter)

  return (
    <main className="screen fade" style={{ gap: 20 }}>
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Nuestras favoritas</h1>
      <div className="chips" role="group" aria-label="Filtrar por nivel">
        {(['todas', ...LEVEL_ORDER] as const).map((l) => (
          <button key={l} className="chip" aria-pressed={filter === l} onClick={() => setFilter(l)}>
            {l === 'todas' ? 'Todas' : LEVEL_LABEL[l]}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="lead muted" style={{ padding: '24px 0' }}>
          {favorites.length === 0
            ? 'Todavía no guardaron preguntas. Durante el juego, toquen el corazón para tenerlas acá.'
            : 'No hay favoritas en este nivel.'}
        </p>
      ) : (
        <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
          {items.map((q) => (
            <li key={q.id} className="fav">
              <span className={`q-mark c-${q.levelId}`} aria-hidden="true">
                “
              </span>
              <p>{q.text}</p>
              <div className="row">
                <span className="small muted">{LEVEL_LABEL[q.levelId]}</span>
                <div className="circles">
                  <button className="circle" aria-label="Compartir pregunta" onClick={() => setSharing(q.text)}>
                    <Share2 size={18} />
                  </button>
                  <button className="circle on" aria-label="Quitar de favoritas" onClick={() => remove(q.id)}>
                    <Heart size={18} fill="currentColor" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button className="btn-text" style={{ marginTop: 'auto' }} onClick={() => go('select')}>
        Volver
      </button>
      {sharing && <SharePreview text={sharing} onClose={() => setSharing(null)} />}
    </main>
  )
}
