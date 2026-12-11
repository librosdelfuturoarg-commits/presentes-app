import { useEffect, useState } from 'react'
import { Sheet } from '../components/ui'
import { renderShareImage, shareImage } from '../services/share'

const MESSAGES = {
  offline: 'Para compartir necesitan conexión a internet.',
  unsupported: 'Este dispositivo no permite compartir imágenes desde el navegador.',
  error: 'No pudimos compartir la imagen. Prueben de nuevo.',
} as const

export function SharePreview({ text, onClose }: { text: string; onClose: () => void }) {
  const [blob, setBlob] = useState<Blob | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let u: string | null = null
    renderShareImage(text)
      .then((b) => {
        setBlob(b)
        u = URL.createObjectURL(b)
        setUrl(u)
      })
      .catch(() => setMsg(MESSAGES.error))
    return () => {
      if (u) URL.revokeObjectURL(u)
    }
  }, [text])

  async function share() {
    if (!blob || busy) return
    setBusy(true)
    setMsg(null)
    const r = await shareImage(blob)
    setBusy(false)
    if (r === 'shared' || r === 'cancelled') onClose()
    else setMsg(MESSAGES[r])
  }

  return (
    <Sheet title="Compartir pregunta" onClose={onClose}>
      {url ? <img className="share-preview" src={url} alt={`Vista previa: ${text}`} /> : <p className="muted">Preparando la imagen…</p>}
      {msg && (
        <p className="small" role="alert">
          {msg}
        </p>
      )}
      <button className="btn primary" onClick={share} disabled={!blob || busy}>
        {msg && msg !== MESSAGES.unsupported ? 'Reintentar' : 'Compartir'}
      </button>
      <button className="btn-text" onClick={onClose}>
        Cancelar
      </button>
    </Sheet>
  )
}
