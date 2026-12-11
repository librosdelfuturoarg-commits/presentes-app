/** Isotipo provisorio: la P de DM Serif Display como trazo (reemplazar por el SVG aprobado). */
export const ISOTIPO_VIEWBOX = '22 -660 525 660'
export const ISOTIPO_PATH = 'M22 0V10L42 17Q62 23 68.5 35.0Q75 47 75 67V591Q75 611 68.0 623.0Q61 635 41 642L22 650V660H265Q414 660 480.5 605.5Q547 551 547 462Q547 405 519.5 357.5Q492 310 429.0 282.0Q366 254 259 254H225V70Q225 31 264 19L294 10V0ZM225 274H263Q312 274 343.0 290.0Q374 306 389.0 346.0Q404 386 404 457Q404 529 387.5 569.0Q371 609 339.0 624.5Q307 640 259 640H225Z'

export function Isotipo({ size = 110, color = '#FFCA48' }: { size?: number; color?: string }) {
  return (
    <svg viewBox={ISOTIPO_VIEWBOX} height={size} aria-hidden="true" focusable="false">
      <path transform="scale(1,-1)" d={ISOTIPO_PATH} fill={color} />
    </svg>
  )
}
