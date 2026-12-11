export const MAX_NAME = 25

export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME)
}

/** Ambos vacíos → genéricos; iguales → se numeran. */
export function normalizeNames(raw: [string, string]): [string, string] {
  const a = cleanName(raw[0])
  const b = cleanName(raw[1])
  if (!a && !b) return ['Jugador 1', 'Jugador 2']
  if (a.toLocaleLowerCase('es') === b.toLocaleLowerCase('es')) return [`${a} 1`, `${b} 2`]
  return [a, b]
}

/** Validación de la regla «ambos completos o ambos vacíos». */
export function namesValid(raw: [string, string]): boolean {
  const a = cleanName(raw[0])
  const b = cleanName(raw[1])
  return (a === '' && b === '') || (a !== '' && b !== '')
}
