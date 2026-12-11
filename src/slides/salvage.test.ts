import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { buyerPropsFor } from './config'
import { salvageContent } from './salvage'
import { slideDefinitions } from './schemas'

const quiz = slideDefinitions['game.quiz'].buyerSchema as z.ZodType

const question = (over: Record<string, unknown> = {}) => ({
  question: '¿Dónde fue nuestra primera cita?',
  options: ['En el cine', 'En una plaza', 'En un café', 'En la playa'],
  correct: 3,
  hint: '',
  comment: '',
  ...over,
})

describe('salvageContent', () => {
  it('lo válido pasa igual', () => {
    const content = { questions: [question()], prize: 'Una merienda' }
    expect(salvageContent(quiz, content)).toEqual(content)
  })

  it('un dato fuera de regla toma su valor por defecto y el resto queda (la trivia se rompía)', () => {
    const out = salvageContent(quiz, {
      questions: [question({ correct: 5 }), question({ question: 'Otra', correct: 2 })],
      prize: 'Una merienda',
    })
    expect(out.prize).toBe('Una merienda')
    const questions = out.questions as { question: string; correct: number }[]
    expect(questions).toHaveLength(2)
    expect(questions[0]).toMatchObject({ question: '¿Dónde fue nuestra primera cita?', correct: 1 })
    expect(questions[1]).toMatchObject({ question: 'Otra', correct: 2 })
  })

  it('un texto de más se corta al quedar inválido sin perder la lista', () => {
    const out = salvageContent(quiz, {
      questions: [question({ question: 'x'.repeat(200) }), question()],
      prize: '',
    })
    const questions = out.questions as { question: string }[]
    expect(questions).toHaveLength(2)
    expect(questions[0]!.question).toBe('')
    expect(questions[1]!.question).toBe('¿Dónde fue nuestra primera cita?')
  })

  it('una lista con ítems de más se recorta a su máximo', () => {
    const out = salvageContent(quiz, {
      questions: Array.from({ length: 7 }, (_, i) => question({ question: `P${i + 1}` })),
    })
    expect((out.questions as unknown[]).length).toBe(5)
  })

  it('basura o nada da los valores por defecto (nunca un objeto sin sus listas)', () => {
    for (const raw of [undefined, null, 'hola', 42, { questions: 'no' }]) {
      const out = salvageContent(quiz, raw)
      expect(Array.isArray(out.questions)).toBe(true)
      expect(typeof out.prize).toBe('string')
    }
  })

  it('buyerPropsFor usa el mismo rescate (el regalo no pierde la slide entera)', () => {
    const props = buyerPropsFor('game.quiz', {
      questions: [question({ correct: 9 })],
      prize: 'Cine',
    })
    expect(props.prize).toBe('Cine')
    expect(props.questions[0]!.correct).toBe(1)
  })
})
