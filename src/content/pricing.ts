import type { SlideKind } from '@/slides/schemas'

/**
 * Textos del cotizador de /precios: cómo se agrupan las pantallas y qué hace
 * cada una, en una línea. Las de apertura, cierre y transición no se eligen
 * (van solas con el regalo) y no figuran acá. Un tipo nuevo sin grupo va a
 * "Más pantallas" con el nombre del panel.
 */

export interface ModuleGroup {
  id: string
  label: string
  emoji: string
  kinds: SlideKind[]
}

export const moduleGroups: ModuleGroup[] = [
  {
    id: 'mensajes',
    label: 'Mensajes y fotos',
    emoji: 'carta-de-amor',
    kinds: [
      'story.intro',
      'story.dedication',
      'story.card',
      'story.moments',
      'story.reasons',
      'story.wishes',
      'story.anecdote',
      'story.memory',
      'story.editorial',
      'story.magazine',
      'story.magazine-love',
      'outro.summary',
      'outro.recap',
    ],
  },
  {
    id: 'juegos',
    label: 'Juegos',
    emoji: 'juego',
    kinds: [
      'game.trivia',
      'game.quiz',
      'game.jackpot',
      'game.slots',
      'game.coupons',
      'game.vouchers',
      'game.fortune',
      'game.cookie',
      'game.pinata',
    ],
  },
  {
    id: 'pantalla',
    label: 'Música y cine',
    emoji: 'claqueta',
    kinds: [
      'media.song',
      'media.video',
      'media.playlists',
      'media.mix',
      'media.streaming',
      'media.poster',
    ],
  },
  {
    id: 'escribir',
    label: 'Para que escriba quien la recibe',
    emoji: 'diario',
    kinds: [
      'reflect.gratitude',
      'reflect.pause',
      'reflect.journal',
      'reflect.diary',
      'reflect.candles',
      'reflect.capsule',
    ],
  },
]

export const OTHER_GROUP = { id: 'otros', label: 'Más pantallas', emoji: 'destellos' }

/** Qué hace cada pantalla, para quien está armando su Ribbly. */
export const moduleBlurbs: Partial<Record<SlideKind, string>> = {
  'story.intro': 'Stickers animados al empezar.',
  'story.dedication': 'Tu carta, con una foto.',
  'story.card': 'Tu carta, adentro de un sobre.',
  'media.song': 'El video de YouTube de la canción que elijas.',
  'media.video': 'El video de YouTube de la canción que elijas.',
  'story.moments': 'Hasta diez fotos, como polaroids.',
  'story.reasons': 'Una lista de lo que te gusta de esa persona.',
  'story.wishes': 'Tus deseos, en notitas de colores.',
  'game.trivia': 'Preguntas que escribís vos.',
  'game.quiz': 'Preguntas que escribís vos.',
  'game.jackpot': 'Sale siempre el premio que elegís.',
  'game.slots': 'Sale siempre el premio que elegís.',
  'game.coupons': 'Vales para canjear: un desayuno, elegir la peli…',
  'game.vouchers': 'Vales para canjear: un desayuno, elegir la peli…',
  'game.fortune': 'Se rompe y adentro está tu mensaje.',
  'game.cookie': 'Se rompe y adentro está tu mensaje.',
  'game.pinata': 'Se rompe a los golpes, tocando la pantalla.',
  'story.anecdote': 'Una historia de ustedes, con su foto.',
  'story.memory': 'Una historia de ustedes, con su foto.',
  'story.editorial': 'Su foto en la tapa de una revista.',
  'story.magazine': 'Su foto en la tapa de una revista.',
  'story.magazine-love': 'Una foto de ustedes en la tapa de una revista.',
  'outro.summary': 'Lo que trajo la Ribbly, en una sola pantalla.',
  'outro.recap': 'Lo que trajo la Ribbly, en una sola pantalla.',
  'media.playlists': 'Playlists para escuchar.',
  'media.mix': 'Playlists para escuchar.',
  'media.streaming': 'Pelis y series para ver.',
  'media.poster': 'Pelis y series para ver.',
  'reflect.gratitude': 'Un momento para pensar qué agradece.',
  'reflect.pause': 'Tres preguntas para frenar un rato.',
  'reflect.journal': 'Una página para escribir lo que quiera.',
  'reflect.diary': 'Una página para escribir lo que quiera.',
  'reflect.candles': 'Escribe sus deseos y sopla las velitas.',
  'reflect.capsule': 'Se escribe una carta para leer dentro de un año.',
}
