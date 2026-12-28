import type { SlideKind } from '@/slides/schemas'

/**
 * Cómo se llama cada pantalla del regalo para quien compra (la comparación
 * de planes de /precios y la galería). Las de apertura y cierre van en todos
 * los planes y no se listan. Un tipo nuevo sin entrada usa el nombre del panel.
 *
 * Hay dos generaciones de pantallas (las `story.dedication`… y las de Ribbly,
 * `story.card`…): si para quien compra son lo mismo, llevan el mismo nombre.
 */
export const SCREEN_NAMES: Partial<Record<SlideKind, { emoji: string; label: string }>> = {
  'story.intro': { emoji: 'destellos', label: 'Stickers de bienvenida' },
  'story.dedication': { emoji: 'carta-de-amor', label: 'Dedicatoria' },
  'story.card': { emoji: 'carta-de-amor', label: 'Dedicatoria' },
  'media.song': { emoji: 'musica', label: 'Su canción' },
  'media.video': { emoji: 'musica', label: 'Su canción' },
  'story.moments': { emoji: 'cuadro', label: 'Fotos de momentos' },
  'story.reasons': { emoji: 'corazon-brillo', label: 'Las razones' },
  'story.wishes': { emoji: 'destellos', label: 'Lista de deseos' },
  'connector.gamer': { emoji: 'juego', label: 'Pantalla de juego' },
  'game.trivia': { emoji: 'trivia', label: 'Trivia' },
  'game.quiz': { emoji: 'trivia', label: 'Trivia' },
  'game.jackpot': { emoji: 'tragamonedas', label: 'Tragamonedas' },
  'game.slots': { emoji: 'tragamonedas', label: 'Tragamonedas' },
  'game.coupons': { emoji: 'entrada', label: 'Cuponera' },
  'game.vouchers': { emoji: 'entrada', label: 'Cuponera' },
  'game.pinata': { emoji: 'cotillon', label: 'Piñata' },
  'game.fortune': { emoji: 'galletita', label: 'Galleta de la fortuna' },
  'game.cookie': { emoji: 'galletita', label: 'Galleta de la fortuna' },
  'story.editorial': { emoji: 'revista', label: 'Tapa de revista' },
  'story.magazine': { emoji: 'revista', label: 'Tapa de revista' },
  'story.magazine-love': { emoji: 'revista', label: 'Tapa de revista' },
  'story.anecdote': { emoji: 'camara', label: 'Anécdota con foto' },
  'story.memory': { emoji: 'camara', label: 'Anécdota con foto' },
  'outro.summary': { emoji: 'pelicula', label: 'Resumen final' },
  'outro.recap': { emoji: 'pelicula', label: 'Resumen final' },
  'media.playlists': { emoji: 'auriculares', label: 'Playlists' },
  'media.mix': { emoji: 'auriculares', label: 'Playlists' },
  'connector.cinema': { emoji: 'claqueta', label: 'Función de cine' },
  'connector.premiere': { emoji: 'claqueta', label: 'Función de cine' },
  'media.streaming': { emoji: 'pochoclos', label: 'Pelis y series' },
  'media.poster': { emoji: 'pochoclos', label: 'Pelis y series' },
  'reflect.gratitude': { emoji: 'gracias', label: 'Gratitud' },
  'reflect.pause': { emoji: 'gracias', label: 'Gratitud' },
  'reflect.journal': { emoji: 'diario', label: 'Diario' },
  'reflect.diary': { emoji: 'diario', label: 'Diario' },
  'reflect.candles': { emoji: 'torta', label: 'Velitas' },
  'reflect.capsule': { emoji: 'cuenta-regresiva', label: 'Cápsula del tiempo' },
  // El prólogo y los capítulos se muestran como una sola fila.
  'story.thread': { emoji: 'regalo', label: 'Historia por capítulos' },
}

export function screenName(kind: SlideKind, fallbackLabel: string) {
  return (
    SCREEN_NAMES[kind] ?? {
      emoji: 'destellos',
      label: fallbackLabel.split('·').pop()?.trim() || fallbackLabel,
    }
  )
}
