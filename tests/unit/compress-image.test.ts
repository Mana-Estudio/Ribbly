import { describe, expect, it } from 'vitest'
import { MAX_PHOTO_BYTES } from '@/server/media'
import {
  fitWithin,
  FULL_PHOTO,
  LIGHT_PHOTO,
  MAX_UPLOAD_BYTES,
} from '@/slides/editor/compress-image'

describe('compresión de fotos', () => {
  it('la foto de una Ribbly alcanza para la pantalla entera de un celular 3×', () => {
    // 1170 × 2532 píxeles reales: el lado largo de la foto no tiene que quedar corto.
    expect(FULL_PHOTO.steps[0]!.maxSide).toBeGreaterThanOrEqual(2532)
  })

  it('cada paso achica: si pesa de más, el siguiente es más liviano', () => {
    for (const { steps } of [FULL_PHOTO, LIGHT_PHOTO]) {
      for (let i = 1; i < steps.length; i++) {
        expect(steps[i]!.maxSide).toBeLessThan(steps[i - 1]!.maxSide)
        expect(steps[i]!.quality).toBeLessThanOrEqual(steps[i - 1]!.quality)
      }
    }
  })

  it('nunca manda más de lo que acepta el servidor (y Vercel, 4,5 MB)', () => {
    expect(FULL_PHOTO.target).toBeLessThan(MAX_UPLOAD_BYTES)
    expect(MAX_UPLOAD_BYTES).toBeLessThan(MAX_PHOTO_BYTES)
    expect(MAX_UPLOAD_BYTES).toBeLessThan(4_500_000)
  })

  it('el modo prueba sigue liviano (se guarda en el navegador)', () => {
    expect(LIGHT_PHOTO.steps[0]!.maxSide).toBeLessThanOrEqual(1600)
    expect(LIGHT_PHOTO.target).toBeLessThanOrEqual(1_500_000)
  })

  it('achica sin agrandar nunca', () => {
    expect(fitWithin(4032, 3024, 2560)).toEqual({ width: 2560, height: 1920 })
    expect(fitWithin(800, 600, 2560)).toEqual({ width: 800, height: 600 })
  })
})
