/**
 * Dónde poner un botón flotante de la slide (el de compartir en Instagram)
 * para que se vea sin tapar nada: se prueban varios lugares y gana el que
 * menos pisa el contenido (textos, fotos) y nada de los botones fijos del
 * reproductor (flechas, sonido, cerrar, barra de progreso). A igual
 * puntaje, el primero de la lista.
 */

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface SpotCandidate {
  name: string
  /** Dónde va la esquina de arriba a la izquierda del botón, en px del escenario. */
  left: number
  top: number
}

/** Lo que pisa el botón en ese lugar: más alto, peor. */
export function overlapArea(a: Box, b: Box): number {
  const x = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)
  const y = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top)
  return x > 0 && y > 0 ? x * y : 0
}

/** Pisar un botón del reproductor es mucho peor que rozar un texto. */
const CHROME_WEIGHT = 50

export function pickSpot(
  candidates: readonly SpotCandidate[],
  size: { width: number; height: number },
  stage: { width: number; height: number },
  content: readonly Box[],
  chrome: readonly Box[],
): SpotCandidate | null {
  let best: { spot: SpotCandidate; score: number } | null = null
  for (const spot of candidates) {
    const box = { left: spot.left, top: spot.top, ...size }
    // Fuera del escenario no sirve: se cortaría.
    if (box.left < 0 || box.top < 0) continue
    if (box.left + box.width > stage.width || box.top + box.height > stage.height) continue
    let score = 0
    for (const c of content) score += overlapArea(box, c)
    for (const c of chrome) score += overlapArea(box, c) * CHROME_WEIGHT
    if (!best || score < best.score - 1) best = { spot, score }
  }
  return best?.spot ?? null
}

/**
 * Los lugares que se prueban, en orden de preferencia: abajo al centro (donde
 * se espera), abajo a la izquierda (lejos de las flechas), una fila más
 * arriba y, si abajo está todo ocupado, arriba a la izquierda debajo de la
 * barra de progreso.
 */
export function spotCandidates(
  stage: { width: number; height: number },
  size: { width: number; height: number },
  { bottom, side, top }: { bottom: number; side: number; top: number },
): SpotCandidate[] {
  const low = stage.height - size.height - bottom
  const center = (stage.width - size.width) / 2
  const row = size.height + 12
  return [
    { name: 'abajo', left: center, top: low },
    { name: 'abajo-izquierda', left: side, top: low },
    { name: 'arriba-de-abajo', left: center, top: low - row },
    { name: 'arriba-de-abajo-izquierda', left: side, top: low - row },
    { name: 'arriba-izquierda', left: side, top },
  ]
}
