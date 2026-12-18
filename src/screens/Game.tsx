import { useEffect, useState } from 'react'
import { ArrowRight, ChevronDown, Heart, Share2 } from 'lucide-react'
import { Logo, Quotes, Sheet } from '../components/ui'
import { useApp } from '../store/useApp'
import { availableLevels, canSkipNext, eligible, levelHasQuestions, NEXT_LOCK_MS, type EngineContext, type SessionState } from '../engine/engine'
import { LEVEL_LABEL, LEVEL_ORDER, type FontSize, type LevelId } from '../types'
import { SharePreview } from './Share'

const NEXT_SIZE: Record<FontSize, FontSize> = { pequeno: 'medio', medio: 'grande', grande: 'pequeno' }
const SIZE_LABEL: Record<FontSize, string> = { pequeno: 'normal', medio: 'mediano', grande: 'grande' }

function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false
    const acquire = async () => {
      try {
        if (document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen')
      } catch {
        /* best effort */
      }
    }
    const onVis = () => !cancelled && document.visibilityState === 'visible' && acquire()
    void acquire()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVis)
      void lock?.release().catch(() => {})
    }
  }, [active])
}

function useLeaveGuard(active: boolean) {
  useEffect(() => {
    if (!active) return
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [active])
}

export function Game() {
  const session = useApp((s) => s.session)
  const content = useApp((s) => s.content)
  const dispatch = useApp((s) => s.dispatch)
  const inPlay = !!session && session.phase !== 'closing'
  useWakeLock(!!session)
  useLeaveGuard(inPlay)
  if (!session || !content) return null

  const base = session.phase === 'confirmFinish' ? session.prevPhase : session.phase
  return (
    <>
      {base === 'transition' && <Transition session={session} />}
      {base === 'question' && <Card session={session} />}
      {base === 'levelExhausted' && <LevelExhausted session={session} />}
      {base === 'deckExhausted' && <DeckExhausted />}
      {base === 'progressiveComplete' && <ProgressiveComplete />}
      {base === 'closing' && <Closing session={session} />}
      {session.phase === 'confirmFinish' && (
        <Sheet title="¿Finalizamos el encuentro?" onClose={() => dispatch({ type: 'cancelFinish' })}>
          <button className="btn primary" onClick={() => dispatch({ type: 'confirmFinish' })}>
            Sí, finalizar
          </button>
          <button className="btn-text" onClick={() => dispatch({ type: 'cancelFinish' })}>
            Seguir jugando
          </button>
        </Sheet>
      )}
    </>
  )
}

function nameSize(name: string) {
  const n = name.length
  return n <= 7 ? 76 : n <= 11 ? 58 : n <= 18 ? 44 : 36
}

function Transition({ session }: { session: SessionState }) {
  const dispatch = useApp((s) => s.dispatch)
  const content = useApp((s) => s.content)!
  const name = session.players[session.turn].name
  const other = session.players[session.turn === 0 ? 1 : 0].name
  const level = content.questions.find((q) => q.id === session.questionId)?.levelId ?? 'descubrir'
  return (
    <main className={`screen page transition fade lvc-${level}`} key={session.questionId}>
      <Quotes variant="transition" />
      <div className="logo-row">
        <Logo />
      </div>
      <div className="who">
        <h1 style={{ fontWeight: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <span className="label">Le toca preguntar a</span>
          <span className="name-wrap">
            <span className="name" style={{ fontSize: `clamp(32px, ${(nameSize(name) / 3.9).toFixed(1)}vw, ${nameSize(name)}px)` }}>
              {name}
            </span>
            <svg width="200" height="12" viewBox="0 0 200 12" aria-hidden="true" focusable="false" style={{ maxWidth: '100%' }}>
              <path d="M4 7c55-6 130-6 192-2" fill="none" style={{ stroke: 'var(--lv-line)' }} strokeWidth="6" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p className="pass">(contesta {other})</p>
      </div>
      <div className="actions single clear">
        <button className="btn primary" onClick={() => dispatch({ type: 'continue' })}>
          Continuar <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </main>
  )
}

function Card({ session }: { session: SessionState }) {
  const content = useApp((s) => s.content)!
  const dispatch = useApp((s) => s.dispatch)
  const favorites = useApp((s) => s.favorites)
  const toggleFavorite = useApp((s) => s.toggleFavorite)
  const [, setTick] = useState(0)
  const [levelSheet, setLevelSheet] = useState(false)
  const [sharing, setSharing] = useState(false)

  const question = content.questions.find((q) => q.id === session.questionId)!
  const name = session.players[session.turn].name
  const other = session.players[session.turn === 0 ? 1 : 0].name
  const isFav = favorites.some((f) => f.questionId === question.id)
  const unlocked = canSkipNext(session, Date.now())
  const manual = session.mode.type === 'manual'
  const level = question.levelId
  const pending = manual && session.pendingLevel && session.pendingLevel !== level ? session.pendingLevel : null

  useEffect(() => {
    if (unlocked || session.visibleAt === null) return
    const t = window.setTimeout(() => setTick((n) => n + 1), Math.max(0, session.visibleAt + NEXT_LOCK_MS - Date.now()) + 20)
    return () => window.clearTimeout(t)
  }, [unlocked, session.visibleAt])

  const levelLabel = (
    <>
      <span className="sr-only">Nivel </span>
      {LEVEL_LABEL[level]}
    </>
  )
  return (
    <main className={`screen page m32 card fade fs-${session.fontSize} lvc-${level}`} key={question.id}>
      <Quotes variant="card" />
      <div className="logo-row">
        <Logo />
      </div>
      <p className="turn caps">
        Le toca a <strong>{name}</strong> <span className="answers">(contesta {other})</span>
      </p>

      <div className="question-area">
        <div className="center-v">
          <h1 className="question" aria-live="polite">
            {question.text}
          </h1>
        </div>
      </div>

      <div className="card-tools">
        {manual ? (
          <button
            className={`level-pill ${level}`}
            onClick={() => setLevelSheet(true)}
            aria-label={`Nivel ${LEVEL_LABEL[level]}. Tocar para cambiar el nivel de la próxima pregunta`}
          >
            {LEVEL_LABEL[level]} <ChevronDown size={16} aria-hidden="true" />
          </button>
        ) : (
          <span className={`level-pill ${level}`}>{levelLabel}</span>
        )}
        {pending && <span className="pending">sigue {LEVEL_LABEL[pending]}</span>}
        <span className="grow" />
        <button
          className="circle"
          aria-label={`Tamaño de letra: ${SIZE_LABEL[session.fontSize]}. Cambiar`}
          onClick={() => dispatch({ type: 'setFontSize', size: NEXT_SIZE[session.fontSize] })}
        >
          Aa
        </button>
        <button
          className={`circle ${isFav ? 'fav-on' : ''}`}
          aria-pressed={isFav}
          aria-label={isFav ? 'Quitar de favoritas' : 'Guardar en favoritas'}
          onClick={() => toggleFavorite(question.id)}
        >
          <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
        </button>
        <button className="circle" aria-label="Compartir pregunta" onClick={() => setSharing(true)}>
          <Share2 size={20} />
        </button>
      </div>
      <div className="actions">
        <button className="btn primary" disabled={!unlocked} aria-describedby={unlocked ? undefined : 'next-wait'} onClick={() => dispatch({ type: 'next' })}>
          Siguiente pregunta <ArrowRight size={18} aria-hidden="true" />
        </button>
        {!unlocked && (
          <span id="next-wait" className="sr-only">
            Disponible en unos segundos.
          </span>
        )}
        <button className="btn-text" onClick={() => dispatch({ type: 'requestFinish' })}>
          Finalizar encuentro
        </button>
      </div>

      {levelSheet && (
        <Sheet title="¿Qué nivel sigue?" onClose={() => setLevelSheet(false)}>
          <p className="muted">El cambio se aplica en la próxima pregunta.</p>
          <div className="stack" style={{ gap: 10 }}>
            {LEVEL_ORDER.map((l) => {
              const ctx = ctxFor()
              const empty = !levelHasQuestions(ctx, l)
              const exhausted = !empty && eligible(session, ctx, l).length === 0
              return (
                <button
                  key={l}
                  className="mode"
                  role="radio"
                  aria-checked={(session.pendingLevel ?? level) === l}
                  disabled={empty}
                  style={empty ? { opacity: 0.5 } : undefined}
                  onClick={() => {
                    void dispatch({ type: 'selectLevel', level: l })
                    setLevelSheet(false)
                  }}
                >
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`sw lv-${l}`} aria-hidden="true" />
                    {LEVEL_LABEL[l]}
                  </strong>
                  {empty && <span>Todavía no tiene preguntas.</span>}
                  {exhausted && <span>Ya jugaron todas sus preguntas: podrán volver a empezarlo.</span>}
                </button>
              )
            })}
          </div>
        </Sheet>
      )}
      {sharing && <SharePreview text={question.text} onClose={() => setSharing(false)} />}
    </main>
  )
}

function ctxFor(): EngineContext {
  const s = useApp.getState()
  const c = s.content!
  return { levels: c.deck.levels, questions: c.questions, closing: c.closing, shownOnDevice: s.shown, closingUsed: s.closingUsed, now: Date.now() }
}

function Panel({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <main className="screen panel fade">
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">{title}</h1>
      {text && <p className="lead muted">{text}</p>}
      <div className="stack" style={{ gap: 10 }}>
        {children}
      </div>
    </main>
  )
}

function FinishLink() {
  const dispatch = useApp((s) => s.dispatch)
  return (
    <button className="btn-text" onClick={() => dispatch({ type: 'requestFinish' })}>
      Finalizar encuentro
    </button>
  )
}

function SampleDone() {
  const unlock = useApp((s) => s.unlockFromSample)
  return (
    <Panel title="Jugaron las 5 preguntas de la muestra." text="El mazo completo tiene 30 preguntas en tres niveles para seguir descubriéndose.">
      <button className="btn primary" onClick={() => void unlock()}>
        Quiero el mazo completo
      </button>
      <FinishLink />
    </Panel>
  )
}

function LevelExhausted({ session }: { session: SessionState }) {
  const dispatch = useApp((s) => s.dispatch)
  const content = useApp((s) => s.content)!
  if (content.sample) return <SampleDone />
  const level = session.exhaustedLevel as LevelId
  const empty = !content.questions.some((q) => q.levelId === level)
  const others = availableLevels(session, ctxFor()).filter((l) => l !== level)
  const mode = session.mode.type
  const nextIdx = session.progressive ? session.progressive.levelIndex + 1 : -1
  const nextLevel = nextIdx >= 0 ? content.deck.levels[nextIdx] : undefined

  return (
    <Panel
      title={empty ? `${LEVEL_LABEL[level]} todavía no tiene preguntas.` : `Ya jugaron todas las preguntas de ${LEVEL_LABEL[level]}.`}
      text={empty ? 'Pueden seguir con otra opción.' : '¿Cómo quieren seguir?'}
    >
      {mode === 'progresivo' && (
        <button className="btn primary" onClick={() => dispatch({ type: 'advanceLevel' })}>
          {nextLevel ? `Pasar a ${LEVEL_LABEL[nextLevel]}` : 'Completar el recorrido'}
        </button>
      )}
      {mode === 'manual' &&
        others.map((l) => (
          <button key={l} className="btn outline" onClick={() => dispatch({ type: 'changeLevel', level: l })}>
            Seguir con {LEVEL_LABEL[l]}
          </button>
        ))}
      {!empty && (
        <button className={mode === 'fijo' ? 'btn primary' : 'btn outline'} onClick={() => dispatch({ type: 'repeatLevel' })}>
          Volver a jugar {LEVEL_LABEL[level]}
        </button>
      )}
      <FinishLink />
    </Panel>
  )
}

function DeckExhausted() {
  const dispatch = useApp((s) => s.dispatch)
  return (
    <Panel title="Ya jugaron todas las preguntas del mazo." text="Pueden empezar un nuevo recorrido o dejarlo acá por hoy.">
      <button className="btn primary" onClick={() => dispatch({ type: 'repeatDeck' })}>
        Empezar un nuevo recorrido
      </button>
      <FinishLink />
    </Panel>
  )
}

function ProgressiveComplete() {
  const dispatch = useApp((s) => s.dispatch)
  return (
    <Panel title="Completaron el encuentro de hoy." text="¿Quieren continuar o lo damos por finalizado?">
      <button className="btn primary" onClick={() => dispatch({ type: 'continueProgressive' })}>
        Continuar
      </button>
      <button className="btn-text" onClick={() => dispatch({ type: 'finishFromProgressive' })}>
        Finalizar
      </button>
    </Panel>
  )
}

function Closing({ session }: { session: SessionState }) {
  const content = useApp((s) => s.content)!
  const dispatch = useApp((s) => s.dispatch)
  const phrase = content.closing.find((c) => c.id === session.closingId)
  return (
    <div className="full-bg closing-bg">
      <main className="screen page m32 closing fade">
        <Quotes variant="closing" />
        <div className="logo-row">
          <Logo tone="cream" />
        </div>
        <div className="body">
          <span className="gap" aria-hidden="true" />
          {phrase && <p className="reflection">{phrase.text}</p>}
          <span className="gap" aria-hidden="true" />
          <p className="tagline">Siempre hay algo más por descubrir…</p>
          <span className="gap" aria-hidden="true" />
        </div>
        <div className="actions single clear">
          <button className="btn yellow" onClick={() => dispatch({ type: 'completeClosing' })}>
            Hasta el próximo encuentro
          </button>
        </div>
      </main>
    </div>
  )
}
