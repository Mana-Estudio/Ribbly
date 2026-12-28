import { describe, expect, it } from 'vitest'
import amistad from '../../../supabase/seed/themes/amistad.json'
import cumpleanos from '../../../supabase/seed/themes/cumpleanos.json'
import pareja from '../../../supabase/seed/themes/pareja.json'
import { readThemeConfig } from '../config'
import { startMusic } from './music'
import { SCORES, themeTune } from './music-scores'
import { playSound } from './sound'

describe('sonidos', () => {
  it('cada temática tiene su música', () => {
    expect(themeTune(readThemeConfig(cumpleanos.config))).toBe('cumple')
    expect(themeTune(readThemeConfig(pareja.config))).toBe('pareja')
    expect(themeTune(readThemeConfig(amistad.config))).toBe('amistad')
  })

  it('una temática nueva también suena, aunque no se sepa de qué es', () => {
    expect(themeTune({ slides: [] })).toBe('tranquila')
    expect(themeTune({ slides: [{ kind: 'cover.recipient', props: {} }] })).toBe('tranquila')
    expect(
      themeTune({
        slides: [{ kind: 'cover.recipient' }, { kind: 'x', props: { look: 'pareja' } }],
      }),
    ).toBe('pareja')
  })

  it('sin navegador (servidor) no hace nada ni falla', () => {
    const stop = playSound('fanfare')
    expect(() => stop()).not.toThrow()
    const stopMusic = startMusic('pareja')
    expect(() => stopMusic()).not.toThrow()
  })
})

describe.each(Object.entries(SCORES))('partitura: %s', (_name, score) => {
  it('entra justa en la vuelta, en orden y con notas que existen', () => {
    const { notes, loop, start } = score
    expect(notes.length).toBeGreaterThan(100)
    expect(notes.some((n) => n.beat >= start)).toBe(true)
    let last = 0
    for (const note of notes) {
      expect(note.beat).toBeGreaterThanOrEqual(last)
      expect(note.beat + note.beats).toBeLessThanOrEqual(loop + 0.001)
      last = note.beat
      if (['kick', 'clap', 'shaker'].includes(note.part)) continue
      expect(note.midi.length).toBeGreaterThan(0)
      for (const midi of note.midi) {
        expect(midi).toBeGreaterThanOrEqual(30)
        expect(midi).toBeLessThanOrEqual(100)
      }
    }
  })
})

describe('el vals del cumpleaños', () => {
  const { notes, loop } = SCORES.cumple
  const melody = notes.filter((n) => n.part === 'melody')

  it('la vuelta entra justa: todo dentro de los 32 compases y ordenado', () => {
    expect(loop).toBe(96)
    for (const note of notes) {
      expect(note.beat).toBeGreaterThanOrEqual(0)
      expect(note.beat + note.beats).toBeLessThanOrEqual(loop + 0.001)
    }
    expect(notes.map((n) => n.beat)).toEqual([...notes.map((n) => n.beat)].sort((a, b) => a - b))
  })

  it('canta dos veces el "Cumpleaños feliz", cada una con su levare', () => {
    // El "Que los" de cada vuelta de la canción cierra la parte anterior.
    expect(melody.at(-2)).toMatchObject({ beat: 95, midi: [67] })
    expect(melody.at(-1)).toMatchObject({ beat: 95.75, midi: [67] })
    expect(melody.filter((n) => n.beat === 47 || n.beat === 47.75)).toHaveLength(2)
    expect(melody.slice(0, 3).map((n) => n.midi[0])).toEqual([69, 67, 72])
    expect(melody.filter((n) => n.beat < 24)).toHaveLength(23)
    expect(melody.filter((n) => n.beat >= 48 && n.beat < 72)).toHaveLength(23)
    // Entre una y otra, el riff (sin melodía).
    expect(melody.filter((n) => n.beat >= 24 && n.beat < 47)).toHaveLength(0)
    expect(notes.filter((n) => n.part === 'riff').length).toBeGreaterThan(40)
  })

  it('cada compás tiene su bombo y su bajo en el 1', () => {
    const downbeats = Array.from({ length: 32 }, (_, i) => i * 3)
    expect(notes.filter((n) => n.part === 'kick').map((n) => n.beat)).toEqual(downbeats)
    const bass = notes.filter((n) => n.part === 'bass' && n.beat % 3 === 0).map((n) => n.beat)
    expect(bass).toEqual(downbeats)
  })
})
