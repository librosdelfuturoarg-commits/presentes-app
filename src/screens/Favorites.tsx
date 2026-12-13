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

  const all = favorites
    .map((f) => content.questions.find((q) => q.id === f.questionId))
    .filter((q): q is NonNullable<typeof q> => !!q)
  const items = all.filter((q) => filter === 'todas' || q.levelId === filter)

  return (
    <main className="screen page favorites fade">
      <div className="logo-row">
        <Logo />
      </div>
      <header className="fav-head">
        <h1 className="title">Nuestras cartas favoritas</h1>
        <p>Las preguntas que guardaron, para volver a ellas cuando quieran.</p>
      </header>

      {all.length === 0 ? (
        <div className="fav-empty">
          <Heart size={40} color="#ff7859" strokeWidth={1.6} aria-hidden="true" />
          <p className="t">Todavía no guardaron ninguna pregunta.</p>
          <p className="s">Tóquenle el corazón a las que quieran volver a ver.</p>
        </div>
      ) : (
        <>
          {/* «Todas» es neutro; los niveles van en su color y, si se elige uno, los demás se atenúan. */}
          <div className="chips" role="group" aria-label="Filtrar por nivel">
            <button className="chip" aria-pressed={filter === 'todas'} onClick={() => setFilter('todas')}>
              Todas
            </button>
            {LEVEL_ORDER.map((l) => (
              <button
                key={l}
                className={`lv-pill ${l} ${filter !== 'todas' && filter !== l ? 'dim' : ''}`}
                aria-pressed={filter === l}
                onClick={() => setFilter(l)}
              >
                {LEVEL_LABEL[l]}
              </button>
            ))}
          </div>
          {items.length === 0 ? (
            <p className="lead muted" style={{ padding: '24px 0', textAlign: 'center' }}>
              No hay favoritas en este nivel.
            </p>
          ) : (
            <ul className="fav-list">
              {items.map((q) => (
                <li key={q.id} className="fav">
                  <span className={`q-mark c-${q.levelId}`} aria-hidden="true">
                    “
                  </span>
                  <p>
                    <span className="sr-only">{LEVEL_LABEL[q.levelId]}: </span>
                    {q.text}
                  </p>
                  <button className="icon-btn" aria-label="Compartir pregunta" onClick={() => setSharing(q.text)}>
                    <Share2 size={20} aria-hidden="true" />
                  </button>
                  <button className="icon-btn" aria-label="Quitar de favoritas" onClick={() => remove(q.id)}>
                    <Heart size={22} fill="#ff7859" color="#ff7859" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <div className="spacer-top" />
      <div className="actions single">
        <button className="btn primary" onClick={() => go('select')}>
          Volver
        </button>
      </div>
      {sharing && <SharePreview text={sharing} onClose={() => setSharing(null)} />}
    </main>
  )
}
