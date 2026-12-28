/**
 * Las partituras de la música de fondo. Una por ocasión, para que cada Ribbly
 * suene a lo suyo: el "Cumpleaños feliz" (de dominio público) en los
 * cumpleaños, una cajita de música en las de pareja, un ukelele con palmas en
 * las de amistad y una kalimba tranquila en el resto. Las últimas tres son
 * originales, escritas para Ribbly: no hay derechos de nadie que pagar.
 *
 * Acá solo hay notas; cómo suena cada instrumento está en music.ts.
 */

export type Part =
  // El vals del cumpleaños
  | 'melody'
  | 'glock'
  | 'riff'
  | 'bass'
  | 'pah'
  | 'kick'
  | 'clap'
  | 'shaker'
  // La cajita de música (pareja)
  | 'box'
  | 'keys'
  | 'pad'
  | 'deep'
  // El ukelele (amistad) y la kalimba (el resto)
  | 'strum'
  | 'kalimba'

export interface Note {
  /** En tiempos, desde el principio de la vuelta. */
  beat: number
  part: Part
  midi: number[]
  /** Duración, en tiempos. */
  beats: number
}

export interface Score {
  /** Segundos por tiempo. */
  beat: number
  /** Tiempos de una vuelta. */
  loop: number
  notes: Note[]
  /** Desde qué tiempo de la vuelta arranca la primera vez (el levare). */
  start: number
  /** Volumen general, para que todas suenen igual de fuerte. */
  level: number
}

/** [tiempo, nota MIDI, duración en tiempos]. */
type Line = readonly (readonly [number, number, number])[]

const sorted = (notes: Note[]) => notes.sort((x, y) => x.beat - y.beat)

// ── Cumpleaños ──────────────────────────────────────────────────────────────
//
// Un vals de fiesta con el "Cumpleaños feliz" en marimba. Bombo en el 1, palmas
// en el 2 y el 3, shaker, acordes cortitos y un bajo que salta. Cuatro partes
// para que la vuelta no canse: la canción, un riff propio, la canción con
// glockenspiel y el riff con otro ritmo.

/** Una vuelta: 32 compases de 3/4 (cuatro partes de ocho). */
const BIRTHDAY_LOOP = 96

const CHORDS = {
  C: { pah: [60, 64, 67], bass: [48, 55], riff: [72, 76, 79, 84] },
  G7: { pah: [59, 62, 65], bass: [43, 50], riff: [71, 74, 77, 79] },
  C7: { pah: [58, 64, 67], bass: [48, 55], riff: [70, 72, 76, 79] },
  F: { pah: [60, 65, 69], bass: [41, 48], riff: [69, 72, 77, 81] },
} as const
type Chord = keyof typeof CHORDS

/** El acorde de cada tiempo de los ocho compases (las cuatro partes los repiten). */
const HARMONY: Chord[][] = [
  ['C', 'C', 'C'],
  ['G7', 'G7', 'G7'],
  ['G7', 'G7', 'G7'],
  ['C', 'C', 'C'],
  ['C7', 'C7', 'C7'],
  ['F', 'F', 'F'],
  ['C', 'C', 'G7'],
  ['C', 'C', 'C'],
]

/** La canción: [tiempo, nota MIDI, duración en tiempos], en ocho compases. */
const SONG: Line = [
  [0, 69, 1],
  [1, 67, 1],
  [2, 72, 1],
  [3, 71, 2],
  [5, 67, 0.75],
  [5.75, 67, 0.25],
  [6, 69, 1],
  [7, 67, 1],
  [8, 74, 1],
  [9, 72, 2],
  [11, 67, 0.75],
  [11.75, 67, 0.25],
  [12, 79, 1],
  [13, 76, 1],
  [14, 72, 1],
  [15, 71, 1],
  [16, 69, 1],
  [17, 77, 0.75],
  [17.75, 77, 0.25],
  [18, 76, 1],
  [19, 72, 1],
  [20, 74, 1],
  [21, 72, 3],
]
/** El "Que los" que da pie a la canción (el levare, en el último tiempo de la parte anterior). */
const PICKUP: Line = [
  [-1, 67, 0.75],
  [-0.25, 67, 0.25],
]

/**
 * El riff: por compás, seis corcheas con la nota del acorde que toca (0 a 3,
 * de grave a agudo) o un silencio (-1). Dos ritmos que se alternan.
 */
const RIFFS = {
  bounce: [
    [0, -1, 1, 2, -1, 1],
    [2, 1, -1, 3, -1, 2],
  ],
  offbeat: [
    [-1, 0, 1, -1, 2, 1],
    [3, -1, 2, 1, -1, 0],
  ],
}

function birthdayNotes(): Note[] {
  const notes: Note[] = []
  const add = (beat: number, part: Part, midi: number[], beats = 1) =>
    notes.push({ beat, part, midi, beats })

  // La canción en la primera y la tercera parte (la tercera, con glockenspiel).
  for (const [start, glock] of [
    [0, false],
    [48, true],
  ] as const) {
    for (const [beat, midi, beats] of [...PICKUP, ...SONG]) {
      add(start + beat, 'melody', [midi], beats)
      if (glock) add(start + beat, 'glock', [midi + 12], beats)
    }
  }

  // El riff en la segunda y la cuarta parte.
  for (const [start, riff] of [
    [24, RIFFS.bounce],
    [72, RIFFS.offbeat],
  ] as const) {
    HARMONY.forEach((bar, b) => {
      const at = start + b * 3
      if (b === 7) {
        // Cierra arriba y deja lugar para el "Que los" de la parte siguiente.
        add(at, 'riff', [CHORDS[bar[0]!].riff[0]!], 1)
        add(at + 1, 'riff', [CHORDS[bar[0]!].riff[3]!], 1)
        return
      }
      riff[b % 2]!.forEach((index, i) => {
        if (index < 0) return
        add(at + i * 0.5, 'riff', [CHORDS[bar[Math.floor(i / 2)]!].riff[index]!], 0.5)
      })
    })
  }

  // El acompañamiento: bajo, "pa-pá", bombo, palmas y shaker, en los 32 compases.
  for (let section = 0; section < 4; section++) {
    // La primera vuelta de la canción va más liviana (sin palmas ni bajo que salta).
    const full = section > 0
    HARMONY.forEach((bar, b) => {
      const at = section * 24 + b * 3
      add(at, 'bass', [CHORDS[bar[0]!].bass[0]!])
      if (full) add(at + 2.5, 'bass', [CHORDS[bar[2]!].bass[1]!], 0.5)
      add(at + 1, 'pah', [...CHORDS[bar[1]!].pah])
      add(at + 2, 'pah', [...CHORDS[bar[2]!].pah])
      add(at, 'kick', [])
      if (full) {
        add(at + 1, 'clap', [])
        add(at + 2, 'clap', [])
      }
      for (let i = 0; i < 6; i++) add(at + i * 0.5, 'shaker', [i % 2], 0.5)
    })
  }

  // El levare de la primera parte suena al final de la vuelta.
  return notes
    .map((n) => (n.beat < 0 ? { ...n, beat: n.beat + BIRTHDAY_LOOP } : n))
    .sort((x, y) => x.beat - y.beat)
}

// ── Pareja ──────────────────────────────────────────────────────────────────
//
// Una balada lenta en fa: la melodía en una cajita de música sobre un piano
// eléctrico que va y viene. La segunda pasada suma un colchón de acordes.

/** Un acorde abierto, de grave a agudo: bajo, quinta, octava, tercera y quinta de arriba. */
type Open = readonly [number, number, number, number, number]
const LOVE = {
  F: [41, 53, 60, 65, 69],
  Am: [45, 52, 57, 64, 72],
  Bb: [46, 53, 58, 62, 70],
  C: [48, 55, 60, 64, 67],
  Dm: [50, 57, 62, 65, 69],
} satisfies Record<string, Open>
const LOVE_HARMONY: (keyof typeof LOVE)[] = [
  ...(['F', 'Am', 'Bb', 'C', 'F', 'Dm', 'Bb', 'C'] as const),
  ...(['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'F'] as const),
]
// prettier-ignore
const LOVE_MELODY: Line = [
  [0, 81, 1.5], [1.5, 79, 0.5], [2, 77, 2],
  [4, 76, 1.5], [5.5, 77, 0.5], [6, 72, 2],
  [8, 74, 1.5], [9.5, 77, 0.5], [10, 82, 1], [11, 81, 1],
  [12, 79, 3],
  [16, 81, 1.5], [17.5, 79, 0.5], [18, 77, 1], [19, 81, 1],
  [20, 77, 1.5], [21.5, 76, 0.5], [22, 74, 2],
  [24, 74, 1], [25, 77, 1], [26, 81, 1], [27, 79, 1],
  [28, 79, 1.5], [29.5, 77, 0.5], [30, 76, 2],
  [32, 82, 1.5], [33.5, 81, 0.5], [34, 77, 2],
  [36, 79, 1.5], [37.5, 81, 0.5], [38, 79, 2],
  [40, 84, 1.5], [41.5, 81, 0.5], [42, 76, 2],
  [44, 77, 1], [45, 76, 1], [46, 74, 2],
  [48, 74, 1], [49, 77, 1], [50, 82, 1], [51, 81, 1],
  [52, 79, 1.5], [53.5, 76, 0.5], [54, 79, 2],
  [56, 77, 3],
]
/** El vaivén del piano, en corcheas: qué nota del acorde toca cada una. */
const ROCKING = [1, 2, 3, 4, 3, 2, 3, 2] as const

function loveNotes(): Note[] {
  const notes: Note[] = []
  for (const pass of [0, 1]) {
    const start = pass * 64
    for (const [beat, midi, beats] of LOVE_MELODY) {
      notes.push({ beat: start + beat, part: 'box', midi: [midi], beats })
    }
    LOVE_HARMONY.forEach((name, bar) => {
      const chord = LOVE[name]
      const at = start + bar * 4
      notes.push({ beat: at, part: 'deep', midi: [chord[0]], beats: 4 })
      ROCKING.forEach((voice, i) => {
        notes.push({ beat: at + i * 0.5, part: 'keys', midi: [chord[voice]], beats: 0.5 })
      })
      if (pass === 1) notes.push({ beat: at, part: 'pad', midi: chord.slice(2), beats: 4 })
    })
  }
  return sorted(notes)
}

// ── Amistad ─────────────────────────────────────────────────────────────────
//
// Alegre y con palmas, en do: ukelele rasgueado, bajo que camina y una marimba
// que se cuelga del contratiempo. En la segunda parte la marimba juega sola.

const FRIENDS = {
  C: { strum: [60, 64, 67, 72], bass: [48, 43], riff: [72, 76, 79, 84] },
  G: { strum: [59, 62, 67, 71], bass: [43, 50], riff: [71, 74, 79, 83] },
  Am: { strum: [57, 60, 64, 69], bass: [45, 52], riff: [72, 76, 81, 84] },
  F: { strum: [57, 60, 65, 69], bass: [41, 48], riff: [72, 77, 81, 84] },
  Em: { strum: [59, 64, 67, 71], bass: [40, 47], riff: [71, 76, 79, 83] },
} as const
const FRIENDS_HARMONY: (keyof typeof FRIENDS)[] = [
  ...(['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'] as const),
  ...(['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'] as const),
]
// prettier-ignore
const FRIENDS_MELODY: Line = [
  [0, 76, 0.5], [0.5, 79, 0.5], [1.5, 76, 0.5], [2, 79, 1], [3, 81, 0.5], [3.5, 79, 0.5],
  [4, 74, 0.5], [4.5, 79, 0.5], [5.5, 74, 0.5], [6, 83, 1], [7, 81, 0.5], [7.5, 79, 0.5],
  [8, 76, 0.5], [8.5, 81, 0.5], [9.5, 76, 0.5], [10, 84, 1], [11, 83, 0.5], [11.5, 81, 0.5],
  [12, 81, 1], [13.5, 79, 0.5], [14, 77, 1], [15, 76, 0.5], [15.5, 74, 0.5],
  [16, 76, 0.5], [16.5, 79, 0.5], [17.5, 76, 0.5], [18, 79, 1], [19, 81, 0.5], [19.5, 79, 0.5],
  [20, 74, 0.5], [20.5, 79, 0.5], [21.5, 83, 0.5], [22, 86, 1], [23, 83, 0.5], [23.5, 79, 0.5],
  [24, 81, 0.5], [24.5, 84, 0.5], [25.5, 81, 0.5], [26, 79, 1], [27, 77, 0.5], [27.5, 74, 0.5],
  [28, 76, 1], [29, 72, 2],
]
/** El rasguido: abajo, abajo-arriba, arriba, abajo-arriba. */
const STRUM = [0, 1, 1.5, 2.5, 3, 3.5] as const
/** El juego de la marimba, en corcheas (-1 es silencio). Dos compases que se alternan. */
const PLAY = [
  [0, -1, 1, 2, -1, 1, 3, -1],
  [3, -1, 2, 1, -1, 2, 0, -1],
] as const

function friendsNotes(): Note[] {
  const notes: Note[] = []
  for (const pass of [0, 1]) {
    const start = pass * 64
    for (const [beat, midi, beats] of FRIENDS_MELODY) {
      notes.push({ beat: start + beat, part: 'melody', midi: [midi], beats })
    }
    FRIENDS_HARMONY.forEach((name, bar) => {
      const chord = FRIENDS[name]
      const at = start + bar * 4
      // La primera vez entra liviana: sin palmas hasta el quinto compás.
      const full = pass === 1 || bar >= 4
      notes.push({ beat: at, part: 'kick', midi: [], beats: 1 })
      notes.push({ beat: at, part: 'bass', midi: [chord.bass[0]], beats: 1 })
      notes.push({ beat: at + 1.5, part: 'bass', midi: [chord.bass[0]], beats: 0.5 })
      notes.push({ beat: at + 2, part: 'bass', midi: [chord.bass[1]], beats: 1 })
      for (const beat of STRUM) {
        notes.push({ beat: at + beat, part: 'strum', midi: [...chord.strum], beats: 0.5 })
      }
      if (full) {
        notes.push({ beat: at + 2, part: 'kick', midi: [], beats: 1 })
        notes.push({ beat: at + 1, part: 'clap', midi: [], beats: 1 })
        notes.push({ beat: at + 3, part: 'clap', midi: [], beats: 1 })
      }
      for (let i = 0; i < 8; i++) {
        notes.push({ beat: at + i * 0.5, part: 'shaker', midi: [i % 2], beats: 0.5 })
      }
      // Los dos últimos compases respiran antes de volver a empezar.
      if (bar < 8 || bar === 15) return
      PLAY[bar % 2]!.forEach((voice: number, i) => {
        if (voice < 0) return
        notes.push({
          beat: at + i * 0.5,
          part: 'riff',
          midi: [chord.riff[voice]!],
          beats: 0.5,
        })
      })
    })
  }
  return sorted(notes)
}

// ── Las demás ───────────────────────────────────────────────────────────────
//
// Para cualquier ocasión (mamá, papá, mascotas, un logro): una kalimba en re,
// tranquila y luminosa, con un shaker apenas.

const CALM = {
  D: [38, 57, 62, 66, 69],
  Bm: [35, 54, 59, 62, 66],
  G: [43, 55, 59, 62, 67],
  A: [45, 52, 57, 61, 64],
  Em: [40, 55, 59, 64, 67],
  'F#m': [42, 54, 57, 61, 66],
} satisfies Record<string, Open>
const CALM_HARMONY: (keyof typeof CALM)[] = [
  ...(['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'A'] as const),
  ...(['G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D', 'D'] as const),
]
// prettier-ignore
const CALM_MELODY: Line = [
  [0, 78, 1], [1, 81, 1], [2, 86, 1.5], [3.5, 85, 0.5],
  [4, 83, 1.5], [5.5, 81, 0.5], [6, 78, 2],
  [8, 79, 1], [9, 83, 1], [10, 81, 1], [11, 79, 1],
  [12, 81, 1.5], [13.5, 78, 0.5], [14, 76, 2],
  [16, 78, 1], [17, 81, 1], [18, 86, 1.5], [19.5, 85, 0.5],
  [20, 83, 1.5], [21.5, 85, 0.5], [22, 86, 2],
  [24, 83, 1], [25, 79, 1], [26, 76, 1], [27, 79, 1],
  [28, 81, 1], [29, 79, 1], [30, 76, 2],
  [32, 83, 1.5], [33.5, 81, 0.5], [34, 79, 2],
  [36, 85, 1.5], [37.5, 83, 0.5], [38, 81, 2],
  [40, 81, 1], [41, 78, 1], [42, 85, 1], [43, 81, 1],
  [44, 83, 3],
  [48, 79, 1], [49, 83, 1], [50, 76, 1], [51, 79, 1],
  [52, 81, 1], [53, 79, 1], [54, 78, 1], [55, 76, 1],
  [56, 74, 3],
]
const CALM_ROLL = [1, 3, 2, 4, 3, 2, 4, 3] as const

function calmNotes(): Note[] {
  const notes: Note[] = []
  for (const pass of [0, 1]) {
    const start = pass * 64
    for (const [beat, midi, beats] of CALM_MELODY) {
      notes.push({ beat: start + beat, part: 'kalimba', midi: [midi], beats })
    }
    CALM_HARMONY.forEach((name, bar) => {
      const chord = CALM[name]
      const at = start + bar * 4
      notes.push({ beat: at, part: 'deep', midi: [chord[0]], beats: 4 })
      CALM_ROLL.forEach((voice, i) => {
        notes.push({ beat: at + i * 0.5, part: 'keys', midi: [chord[voice]], beats: 0.5 })
      })
      if (pass === 0 && bar < 8) return
      for (let i = 0; i < 8; i++) {
        notes.push({ beat: at + i * 0.5, part: 'shaker', midi: [i % 2], beats: 0.5 })
      }
    })
  }
  return sorted(notes)
}

// ── Cuál suena ──────────────────────────────────────────────────────────────

export const SCORES = {
  cumple: {
    beat: 60 / 138,
    loop: BIRTHDAY_LOOP,
    notes: birthdayNotes(),
    start: BIRTHDAY_LOOP - 1,
    level: 0.28,
  },
  pareja: { beat: 60 / 76, loop: 128, notes: loveNotes(), start: 0, level: 0.28 },
  amistad: { beat: 60 / 104, loop: 128, notes: friendsNotes(), start: 0, level: 0.28 },
  tranquila: { beat: 60 / 88, loop: 128, notes: calmNotes(), start: 0, level: 0.28 },
} satisfies Record<string, Score>

export type Tune = keyof typeof SCORES

/** La portada dice de qué se trata el regalo: de ahí sale la música. */
const TUNE_OF_COVER: Record<string, Tune> = {
  'cover.cake': 'cumple',
  'cover.birthday': 'cumple',
  'cover.age': 'cumple',
  'cover.gift': 'pareja',
  'cover.edition': 'pareja',
  'cover.friends': 'amistad',
}

/**
 * Qué música le toca a una temática (las del generador y las del panel
 * también): por su portada o, si es una portada de uso general, por el look de
 * pareja de alguna de sus pantallas.
 */
export function themeTune(config: { slides: readonly { kind: string; props?: unknown }[] }): Tune {
  for (const slide of config.slides) {
    const tune = TUNE_OF_COVER[slide.kind]
    if (tune) return tune
  }
  const love = config.slides.some(
    (s) => (s.props as { look?: unknown } | undefined)?.look === 'pareja',
  )
  return love ? 'pareja' : 'tranquila'
}
