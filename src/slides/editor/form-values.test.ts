import { describe, expect, it } from 'vitest'
import { chosenAfterMove, chosenAfterRemove, cleanNumber, nextFilled } from './form-values'

describe('cleanNumber', () => {
  const limits = { min: 1, max: 4, int: true }

  it('deja el número dentro de su regla (un 5 en «1 a 4» rompía la trivia)', () => {
    expect(cleanNumber('5', limits, 2)).toBe(4)
    expect(cleanNumber('0', limits, 2)).toBe(1)
    expect(cleanNumber('-3', limits, 2)).toBe(1)
    expect(cleanNumber('2.6', limits, 2)).toBe(3)
    expect(cleanNumber('3', limits, 2)).toBe(3)
  })

  it('vacío es sin valor y lo que no es número deja el anterior', () => {
    expect(cleanNumber('', limits, 2)).toBeUndefined()
    expect(cleanNumber('  ', limits, 2)).toBeUndefined()
    expect(cleanNumber('abc', limits, 2)).toBe(2)
    expect(cleanNumber('abc', limits, undefined)).toBeUndefined()
  })

  it('sin entero ni límites, el número tal cual', () => {
    expect(cleanNumber('2.5', { int: false }, 0)).toBe(2.5)
  })
})

describe('chosenAfterRemove', () => {
  // Opciones A B C D, la correcta es C (2).
  it('quitar una de arriba corre la elegida para seguir en la misma', () => {
    expect(chosenAfterRemove(2, 0, 3)).toBe(1)
  })

  it('quitar una de abajo no la cambia', () => {
    expect(chosenAfterRemove(2, 3, 3)).toBe(2)
  })

  it('quitar la elegida deja la que pasa a su lugar, o la última', () => {
    expect(chosenAfterRemove(2, 2, 3)).toBe(2)
    expect(chosenAfterRemove(3, 3, 3)).toBe(2)
    expect(chosenAfterRemove(0, 0, 0)).toBe(0)
  })
})

describe('chosenAfterMove', () => {
  it('la elegida sigue siendo la misma al mover cualquier ítem', () => {
    const list = ['A', 'B', 'C', 'D']
    for (let chosen = 0; chosen < 4; chosen++) {
      for (let from = 0; from < 4; from++) {
        for (const to of [from - 1, from + 1]) {
          const moved = [...list]
          if (to >= 0 && to < 4) {
            const [item] = moved.splice(from, 1)
            moved.splice(to, 0, item!)
          }
          expect(moved[chosenAfterMove(chosen, from, to, 4)]).toBe(list[chosen])
        }
      }
    }
  })
})

describe('nextFilled', () => {
  const filled = (item: unknown) => typeof item === 'string' && item.trim() !== ''
  const list = ['A', '', 'C', 'D']

  it('las flechas saltean las opciones vacías', () => {
    expect(nextFilled(list, 0, 1, filled)).toBe(2)
    expect(nextFilled(list, 2, -1, filled)).toBe(0)
  })

  it('dan la vuelta en los extremos', () => {
    expect(nextFilled(list, 3, 1, filled)).toBe(0)
    expect(nextFilled(list, 0, -1, filled)).toBe(3)
  })

  it('desde una vacía o sin elegida (-1) también encuentran la siguiente', () => {
    expect(nextFilled(list, 1, 1, filled)).toBe(2)
    expect(nextFilled(list, -1, 1, filled)).toBe(0)
  })

  it('sin ninguna escrita, -1', () => {
    expect(nextFilled(['', ' '], 0, 1, filled)).toBe(-1)
    expect(nextFilled([], 0, 1, filled)).toBe(-1)
  })
})
