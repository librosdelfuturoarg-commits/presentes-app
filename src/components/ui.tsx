import { useEffect, useRef, type ReactNode } from 'react'
import { useApp } from '../store/useApp'

/** Logo de la app: «presentes» con un punto amarillo a cada lado (referencia aprobada en el lienzo). */
export function Logo({ size = 'sm', tone = 'ink' }: { size?: 'sm' | 'lg'; tone?: 'ink' | 'cream' }) {
  return (
    <span className={`logo ${size === 'lg' ? 'lg' : ''} ${tone === 'cream' ? 'cream' : ''}`} aria-label="presentes" role="img">
      <i aria-hidden="true" />
      <span aria-hidden="true">presentes</span>
      <i aria-hidden="true" />
    </span>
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
