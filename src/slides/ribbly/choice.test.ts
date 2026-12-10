import { describe, expect, it } from 'vitest'
import { filledWithChoice } from './choice'

const filled = (s: string) => !!s.trim()

describe('filledWithChoice', () => {
  it('sin vacíos, es la posición de siempre', () => {
    expect(filledWithChoice(['A', 'B', 'C', 'D'], 2, filled)).toEqual({
      items: ['A', 'B', 'C', 'D'],
      chosen: 1,
    })
  })

  it('un vacío antes de la elegida no la corre (antes la trivia daba por buena la «D»)', () => {
    const { items, chosen } = filledWithChoice(['A', '', 'C', 'D'], 3, filled)
    expect(items).toEqual(['A', 'C', 'D'])
    expect(items[chosen]).toBe('C')
  })

  it('el tragamonedas con el primer premio vacío saca el elegido', () => {
    const { items, chosen } = filledWithChoice(['', 'Una cena', 'Un masaje'], 2, filled)
    expect(items[chosen]).toBe('Una cena')
  })

  it('si eligió un casillero vacío o fuera de la lista, no hay elegida', () => {
    expect(filledWithChoice(['A', '', 'C'], 2, filled).chosen).toBe(-1)
    expect(filledWithChoice(['A', 'B'], 4, filled).chosen).toBe(-1)
  })
})
