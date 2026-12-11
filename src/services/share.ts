/** Imagen 9:16 local, sin datos personales (Canvas API + Web Share API, AT-63). */
const W = 1080
const H = 1920
const CREAM = '#FFF8ED'
const BLUE = '#2346BE'
const YELLOW = '#FFCA48'
const INK = '#101521'

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

export async function renderShareImage(question: string): Promise<Blob> {
  await Promise.all([
    document.fonts.load('400 96px "DM Serif Display"'),
    document.fonts.load('600 28px "DM Sans"'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, W, H)

  // Logo provisorio: «presentes» + dos puntos amarillos (reemplazar por SVG definitivo).
  ctx.font = '400 84px "DM Serif Display"'
  ctx.fillStyle = BLUE
  ctx.textBaseline = 'alphabetic'
  const logo = 'presentes'
  const lw = ctx.measureText(logo).width
  const lx = (W - lw - 30) / 2
  ctx.fillText(logo, lx, 230)
  ctx.fillStyle = YELLOW
  ctx.beginPath()
  ctx.arc(lx + lw + 18, 180, 9, 0, Math.PI * 2)
  ctx.arc(lx + lw + 18, 218, 9, 0, Math.PI * 2)
  ctx.fill()

  // Pregunta: tipografía adaptativa independiente del tamaño elegido en el juego.
  const margin = 110
  const maxW = W - margin * 2
  let size = 96
  let lines: string[] = []
  for (; size >= 52; size -= 4) {
    ctx.font = `400 ${size}px "DM Serif Display"`
    lines = wrap(ctx, question, maxW)
    if (lines.length * size * 1.18 <= 900) break
  }
  const lh = size * 1.18
  const blockH = lines.length * lh
  let y = (H - blockH) / 2 + size * 0.85
  ctx.fillStyle = INK
  for (const l of lines) {
    ctx.fillText(l, margin, y)
    y += lh
  }

  // Pie
  ctx.font = '600 26px "DM Sans"'
  ctx.fillStyle = INK
  ctx.fillText('UN UNIVERSO DE EXCUSAS', margin, H - 150)
  ctx.fillText('PARA CONTARNOS HISTORIAS', margin, H - 112)
  ctx.font = '400 28px "DM Sans"'
  ctx.textAlign = 'right'
  ctx.fillText('www.presentes.com.ar', W - margin, H - 112)

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('canvas'))), 'image/png'),
  )
}

export type ShareOutcome = 'shared' | 'cancelled' | 'offline' | 'unsupported' | 'error'

export async function shareImage(blob: Blob): Promise<ShareOutcome> {
  if (!navigator.onLine) return 'offline'
  const file = new File([blob], 'presentes.png', { type: 'image/png' })
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) return 'unsupported'
  try {
    await navigator.share({ files: [file] })
    return 'shared'
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    return 'error'
  }
}
