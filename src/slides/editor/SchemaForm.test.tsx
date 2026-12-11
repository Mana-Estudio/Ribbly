import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { slideDefinitions } from '../schemas'
import type { MediaAdapter } from './PhotoField'
import { SchemaForm } from './SchemaForm'

/**
 * El formulario sale del schema: estos tests renderizan los de las slides
 * reales del comprador y verifican lo que tiene que aparecer, sin escribir
 * ningún formulario a mano.
 */

const PHOTO = { assetId: '5a5a5a5a-1111-4111-8111-111111111111' }
const media: MediaAdapter = {
  upload: async () => ({ ok: false, error: 'no en tests' }),
  resolve: (ref) => (ref ? `https://fotos.test/${ref.assetId}.webp` : undefined),
}

function render(kind: keyof typeof slideDefinitions, value: unknown, withMedia = true) {
  const schema = slideDefinitions[kind].buyerSchema as z.ZodType
  return renderToStaticMarkup(
    <SchemaForm
      schema={schema}
      value={value}
      onChange={() => {}}
      idPrefix="t"
      media={withMedia ? media : undefined}
    />,
  )
}

describe('SchemaForm', () => {
  it('dedicatoria: mensaje con contador y foto obligatoria', () => {
    const html = render('story.dedication', { text: 'Hola', photo: null })
    expect(html).toContain('Mensaje')
    expect(html).toContain('maxLength="250"')
    expect(html).toContain('4/250')
    expect(html).toContain('Foto de la dedicatoria')
    expect(html).toContain('aria-label="obligatorio"')
    expect(html).toContain('Subir foto')
  })

  it('una foto cargada se ve con su miniatura y se puede cambiar', () => {
    const html = render('story.dedication', { text: '', photo: PHOTO })
    expect(html).toContain('✓ Foto cargada')
    expect(html).toContain(`src="https://fotos.test/${PHOTO.assetId}.webp"`)
    expect(html).toContain('Cambiar')
  })

  it('10 razones: un campo por razón y sin botón de agregar cuando está completa', () => {
    const reasons = Array.from({ length: 10 }, (_, i) => `Razón ${i + 1}`)
    const html = render('story.reasons', { reasons })
    for (let n = 1; n <= 10; n++) expect(html).toContain(`aria-label="Razón #${n}"`)
    expect(html).toContain('10/10')
    expect(html).not.toContain('Agregar')
  })

  it('cuponera: cada vale es un grupo con sus campos y se pueden agregar más', () => {
    const html = render('game.coupons', { coupons: [{ title: 'Cena', detail: '' }] })
    expect(html).toContain('Vale 1')
    expect(html).toContain('Detalle (opcional)')
    expect(html).toContain('Agregar vale')
    expect(html).toContain('aria-label="Quitar Vale 1"')
  })

  it('canción: link de YouTube con vista previa cuando es válido', () => {
    const html = render('media.song', { youtubeUrl: 'https://youtu.be/450p7goxZqg', songTitle: '' })
    expect(html).toContain('i.ytimg.com/vi/450p7goxZqg')
    expect(html).toContain('Video de YouTube listo')
  })

  it('sin forma de subir fotos, lo avisa en vez de mostrar el botón', () => {
    const html = render('story.anecdote', {}, false)
    expect(html).toContain('Las fotos se cargan desde el editor')
  })
})

describe('SchemaForm · trivia y tragamonedas', () => {
  const question = {
    question: '¿Dónde fue nuestra primera cita?',
    options: ['En el cine', 'En una plaza', 'En un café', ''],
    correct: 3,
    hint: '',
    comment: '',
  }

  it('con varias preguntas, arrancan plegadas con su resumen', () => {
    const html = render('game.quiz', {
      questions: [question, { ...question, question: '¿Mi comida favorita?' }],
      prize: '',
    })
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('¿Mi comida favorita?')
    expect(html).not.toContain('Tocá el círculo de la respuesta correcta')
  })

  it('la correcta se marca tocando su círculo, sin número ni flechas en las opciones', () => {
    const html = render('game.quiz', { questions: [question], prize: '' })
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Tocá el círculo de la respuesta correcta')
    expect(html).toMatch(/role="radio" aria-checked="true" aria-label="Correcta: Opción 3"/)
    expect(html).toMatch(/role="radio" aria-checked="false" aria-label="Correcta: Opción 1"/)
    // La opción vacía no se puede marcar.
    expect(html).toMatch(/aria-label="Correcta: Opción 4" disabled=""/)
    // Un grupo de radios: solo la marcada es parada de Tab (las flechas pasan a las otras).
    expect(html).toMatch(/aria-label="Correcta: Opción 3" tabindex="0"/)
    expect(html).toMatch(/aria-label="Correcta: Opción 1" tabindex="-1"/)
    expect(html).not.toContain('Subir Opción')
    expect(html).not.toContain('Opción correcta')
    expect(html).not.toContain('type="number"')
  })

  it('avisa si la correcta marcada quedó vacía', () => {
    const html = render('game.quiz', { questions: [{ ...question, correct: 4 }], prize: '' })
    expect(html).toContain('Falta marcar cuál es la correcta.')
  })

  it('tragamonedas: el premio que sale también se marca con su círculo', () => {
    const html = render('game.slots', { prizes: ['Pizza', 'Karaoke', 'Shopping'], winner: 2 })
    expect(html).toMatch(/aria-checked="true" aria-label="Sale este: Premio 2"/)
    expect(html).toContain('Subir Premio 2')
  })
})

describe('SchemaForm · íconos de la temática', () => {
  function renderTheme(value: unknown) {
    const schema = slideDefinitions['connector.cinema'].themeSchema as z.ZodType
    return renderToStaticMarkup(
      <SchemaForm schema={schema} value={value} onChange={() => {}} idPrefix="t" />,
    )
  }

  it('un emoji guardado se muestra con su ícono propio', () => {
    const html = renderTheme({ emoji: '🍿', secondEmoji: '🎬' })
    expect(html).toContain('src="/icons/sm/pochoclos.webp"')
    expect(html).toContain('Pochoclos')
    expect(html).toContain('src="/icons/sm/claqueta.webp"')
  })

  it('también acepta el nombre del ícono', () => {
    const html = renderTheme({ emoji: 'cohete', secondEmoji: '' })
    expect(html).toContain('src="/icons/sm/cohete.webp"')
    expect(html).toContain('Sin ícono')
  })
})
