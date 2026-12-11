import { useEffect, useRef, type ReactNode } from 'react'
import { useApp } from '../store/useApp'
import { BRAND, COLON, WORD_D } from './brand'

/** Logo «presentes» con dos puntos amarillos (vectores de la marca). */
export function Logo({ size = 'sm', tone = 'blue' }: { size?: 'sm' | 'lg'; tone?: 'blue' | 'white' | 'cream' | 'ink' }) {
  const fill = tone === 'white' ? '#fff' : tone === 'cream' ? BRAND.cream : tone === 'ink' ? BRAND.ink : BRAND.blue
  const dots = tone === 'white' ? '#fff' : BRAND.yellow
  return (
    <svg className={`logo ${size}`} viewBox="0 0 975 201" role="img" aria-label="presentes">
      <path d={WORD_D} fill={fill} fillRule="evenodd" />
      {COLON.map((c) => (
        <circle key={c.cy} cx={c.cx} cy={c.cy} r={c.r} fill={dots} />
      ))}
    </svg>
  )
}

export function Quotes({ variant }: { variant: 'card' | 'transition' | 'closing' }) {
  return (
    <span className={`quotes ${variant}`} aria-hidden="true">
      “
    </span>
  )
}

export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function Toasts() {
  const toast = useApp((s) => s.toast)
  const lastRemoved = useApp((s) => s.lastRemoved)
  const undo = useApp((s) => s.undoRemove)
  if (lastRemoved)
    return (
      <div className="toast" role="status">
        <span>Quitaron una pregunta de favoritas.</span>
        <button onClick={undo}>Deshacer</button>
      </div>
    )
  if (toast)
    return (
      <div className="toast" role="status">
        <span>{toast}</span>
      </div>
    )
  return null
}
