import { describe, expect, it } from 'vitest'
import {
  overPhotoLimitMessage,
  PENDING_PHOTO_MS,
  photoLimitMessage,
  photoQuota,
  STALE_PHOTO_MS,
} from './photo-quota'

const now = new Date('2026-12-10T12:00:00Z')
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString()
const photo = (id: string, msAgo: number) => ({ id, createdAt: ago(msAgo) })
const ids = (list: { id: string }[]) => list.map((p) => p.id)

describe('photoQuota', () => {
  it('no cuenta las fotos reemplazadas o quitadas (el bug del plan de 5)', () => {
    // Una foto puesta y cuatro que se cambiaron antes: antes contaba 5 y no dejaba subir otra.
    const photos = [
      photo('puesta', 60 * 60_000),
      photo('vieja-1', 50 * 60_000),
      photo('vieja-2', 40 * 60_000),
      photo('vieja-3', 30 * 60_000),
      photo('vieja-4', 20 * 60_000),
    ]
    const { counted, stale } = photoQuota(photos, ['puesta'], { now })
    expect(ids(counted)).toEqual(['puesta'])
    expect(ids(stale)).toEqual(['vieja-1', 'vieja-2', 'vieja-3', 'vieja-4'])
  })

  it('cuenta las recién subidas que todavía no se guardaron', () => {
    const photos = [photo('puesta', 60 * 60_000), photo('subiendo', 10_000)]
    expect(ids(photoQuota(photos, ['puesta'], { now }).counted)).toEqual(['puesta', 'subiendo'])
  })

  it('la que se reemplaza no cuenta: con el tope lleno se puede cambiar una foto', () => {
    const photos = ['a', 'b', 'c', 'd', 'e'].map((id) => photo(id, 60 * 60_000))
    const all = ['a', 'b', 'c', 'd', 'e']
    expect(photoQuota(photos, all, { now }).counted).toHaveLength(5)
    expect(ids(photoQuota(photos, all, { now, replacing: 'c' }).counted)).toEqual([
      'a',
      'b',
      'd',
      'e',
    ])
  })

  it('la que se reemplaza tampoco se borra todavía (sigue en el borrador hasta que llegue la nueva)', () => {
    const photos = [photo('vieja', 60 * 60_000)]
    expect(photoQuota(photos, [], { now, replacing: 'vieja' }).stale).toEqual([])
  })

  it('una sin usar entre los dos plazos ni cuenta ni se borra todavía', () => {
    const between = (PENDING_PHOTO_MS + STALE_PHOTO_MS) / 2
    const { counted, stale } = photoQuota([photo('quitada', between)], [], { now })
    expect(counted).toEqual([])
    expect(stale).toEqual([])
  })

  it('una foto en uso nunca se borra, por vieja que sea', () => {
    const { counted, stale } = photoQuota([photo('tapa', 30 * 86_400_000)], ['tapa'], { now })
    expect(ids(counted)).toEqual(['tapa'])
    expect(stale).toEqual([])
  })
})

describe('avisos del tope', () => {
  it('dice el plan y qué hacer', () => {
    expect(photoLimitMessage('Esencial', 5)).toBe(
      'Tu plan Esencial permite hasta 5 fotos y ya las usaste. Quitá o cambiá una para sumar otra.',
    )
    expect(photoLimitMessage(null, 1)).toMatch(/^Esta Ribbly permite hasta 1 foto /)
    expect(overPhotoLimitMessage('Esencial', 5, 7)).toBe(
      'Tu plan Esencial permite hasta 5 fotos y tenés 7. Quitá 2 para regalarla.',
    )
  })
})
