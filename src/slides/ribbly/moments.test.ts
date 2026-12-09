import { describe, expect, it } from 'vitest'
import { cumpleMomentsScene } from './cumple-art'
import { momentsScene, roughMeasure } from './love-art'
import { momentSlots, type MomentLike } from './moments'

const empty = (): MomentLike => ({ photo: undefined, caption: '', year: '' })
const photo = (name: string): MomentLike => ({ photo: { assetId: name }, caption: '', year: '' })
const indexes = (slots: { index: number }[]) => slots.map((s) => s.index)
const names = (slots: { item?: MomentLike }[]) =>
  slots.map((s) => (s.item?.photo as { assetId: string } | undefined)?.assetId ?? '·')

describe('momentSlots: los lugares de la grilla de momentos', () => {
  it('sin nada cargado, cuatro lugares vacíos (en el editor y al recibirla)', () => {
    for (const editing of [false, true]) {
      const { loaded, grid, next } = momentSlots([], { editing })
      expect(loaded).toEqual([])
      expect(indexes(grid)).toEqual([0, 1, 2, 3])
      expect(next).toBeNull()
    }
  })

  it('en el editor, con una foto quedan lugares libres para sumar más', () => {
    // El error de la slide 5: con una foto la grilla tenía una sola polaroid y,
    // al tocarla de nuevo, la segunda foto pisaba a la primera.
    const { grid } = momentSlots([photo('a')], { editing: true })
    expect(names(grid)).toEqual(['a', '·', '·', '·'])
    expect(indexes(grid)).toEqual([0, 1, 2, 3])
  })

  it('al recibirla no hay lugares vacíos: solo las fotos cargadas', () => {
    const { grid } = momentSlots([photo('a'), photo('b')])
    expect(names(grid)).toEqual(['a', 'b'])
  })

  it('cada polaroid edita el momento que muestra, aunque haya vacíos en el medio', () => {
    // Se cargó la 3ª polaroid primero: la lista queda [vacío, vacío, foto].
    const list = [empty(), empty(), photo('a')]
    const { grid } = momentSlots(list, { editing: true })
    expect(names(grid)).toEqual(['a', '·', '·', '·'])
    // La foto (que se ve primera) edita moments.2; los vacíos reusan los libres.
    expect(indexes(grid)).toEqual([2, 0, 1, 3])
    // Al recibirla se ve igual, sin los vacíos.
    expect(names(momentSlots(list).grid)).toEqual(['a'])
  })

  it('una foto nueva nunca cae sobre otra: los lugares libres no repiten momentos', () => {
    const list = [photo('a'), empty(), photo('b')]
    const { grid } = momentSlots(list, { editing: true })
    expect(indexes(grid)).toEqual([0, 2, 1, 3])
    expect(new Set(indexes(grid)).size).toBe(grid.length)
  })

  it('con la grilla llena, el editor ofrece sumar el 5º momento en adelante', () => {
    const four = ['a', 'b', 'c', 'd'].map(photo)
    expect(momentSlots(four, { editing: true }).next).toBe(4)
    expect(momentSlots(four).next).toBeNull()
    const ten = 'abcdefghij'.split('').map(photo)
    expect(momentSlots(ten, { editing: true }).next).toBeNull()
    expect(names(momentSlots(ten, { editing: true }).grid)).toEqual(['a', 'b', 'c', 'd'])
    expect(momentSlots(ten, { editing: true }).loaded).toHaveLength(10)
  })

  it('sin fotos (lo eligió quien regala), cuentan el año o el pie', () => {
    const list = [photo('a'), { photo: undefined, caption: '', year: '2019' }]
    const { loaded } = momentSlots(list, { noPhotos: true })
    expect(indexes(loaded)).toEqual([1])
  })
})

describe('escenas de momentos: el campo que edita cada polaroid', () => {
  const data = { photos: ['a', undefined], kicker: 'K', title: 'T', phrase: 'F', days: '' }
  const edits = (fg: ReturnType<typeof momentsScene>['fg']) =>
    fg.flatMap((n) => (n.type === 'group' && n.id?.startsWith('polaroid-') ? [n.edit] : []))

  it('Pareja y Cumpleaños usan los campos que les pasa la slide', () => {
    const love = momentsScene({ ...data, edits: ['moments.2', 'moments.0'] }, roughMeasure)
    expect(edits(love.fg)).toEqual(['moments.2', 'moments.0'])
    const cumple = cumpleMomentsScene(
      { ...data, variant: 'celeste', edits: ['moments.2', 'moments.0'] },
      roughMeasure,
    )
    expect(edits(cumple.fg)).toEqual(['moments.2', 'moments.0'])
  })

  it('sin campos, cada una edita el de su posición', () => {
    expect(edits(momentsScene(data, roughMeasure).fg)).toEqual(['moments.0', 'moments.1'])
  })
})
