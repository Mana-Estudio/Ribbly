import { describe, expect, it } from 'vitest'
import { overlapArea, pickSpot, spotCandidates } from './smart-spot'

const stage = { width: 360, height: 740 }
const size = { width: 180, height: 36 }
const margins = { bottom: 24, side: 16, top: 64 }
const candidates = spotCandidates(stage, size, margins)
// Las flechas del reproductor: abajo a la derecha (player.css).
const arrows = { left: 300, top: 642, width: 36, height: 80 }

describe('dónde va el botón de compartir', () => {
  it('sin nada abajo, queda abajo al centro', () => {
    expect(pickSpot(candidates, size, stage, [], [arrows])?.name).toBe('abajo')
  })

  it('si abajo al centro hay un texto, se corre a un lugar libre', () => {
    const caption = { left: 100, top: 690, width: 160, height: 24 }
    const spot = pickSpot(candidates, size, stage, [caption], [arrows])!
    expect(spot.name).not.toBe('abajo')
    expect(overlapArea({ ...spot, ...size }, caption)).toBe(0)
  })

  it('nunca pisa las flechas, aunque tenga que tapar un poco de contenido', () => {
    const everywhere = candidates.map((c) => ({ left: c.left, top: c.top, width: 20, height: 10 }))
    const spot = pickSpot(candidates, size, stage, everywhere, [arrows])!
    expect(overlapArea({ ...spot, ...size }, arrows)).toBe(0)
  })

  it('si abajo está todo ocupado, sube arriba a la izquierda', () => {
    const bottomBand = { left: 0, top: 560, width: 360, height: 180 }
    expect(pickSpot(candidates, size, stage, [bottomBand], [])?.name).toBe('arriba-izquierda')
  })

  it('no elige lugares que se salen de la pantalla', () => {
    const wide = { width: 400, height: 36 }
    expect(pickSpot(spotCandidates(stage, wide, margins), wide, stage, [], [])).toBeNull()
  })
})
