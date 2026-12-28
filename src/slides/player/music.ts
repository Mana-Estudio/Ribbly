import { SCORES, type Note, type Score, type Tune } from './music-scores'
import { musicOutput } from './sound'

/**
 * La música de fondo de la Ribbly: los instrumentos y el reproductor. Qué toca
 * cada temática está en music-scores.ts. Todo sintetizado y bajito: acompaña,
 * no protagoniza (y baja sola cuando suena un momento importante, ver `duck`
 * en sound.ts).
 *
 * Se programa de a poco con el reloj del audio (no con timers), así no se
 * atrasa aunque la página esté ocupada.
 */

// ── Instrumentos ────────────────────────────────────────────────────────────

const mtof = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

function partial(
  ac: BaseAudioContext,
  dest: AudioNode,
  t: number,
  f: number,
  gain: number,
  decay: number,
  type: OscillatorType = 'sine',
  attack = 0.003,
) {
  const osc = ac.createOscillator()
  osc.type = type
  osc.frequency.value = f
  const g = ac.createGain()
  // En silencio desde ya: si no, el cuadro antes de `t` suena entero (un clic).
  g.gain.value = 0.0001
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  osc.connect(g)
  g.connect(dest)
  osc.start(t)
  osc.stop(t + attack + decay + 0.05)
}

let whiteNoise: AudioBuffer | null = null
function noise(ac: BaseAudioContext): AudioBuffer {
  if (!whiteNoise || whiteNoise.sampleRate !== ac.sampleRate) {
    whiteNoise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
    const data = whiteNoise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return whiteNoise
}

/** Un golpe de ruido filtrado (palmas, shaker). */
function burst(
  ac: BaseAudioContext,
  dest: AudioNode,
  t: number,
  type: BiquadFilterType,
  f: number,
  gain: number,
  decay: number,
) {
  const src = ac.createBufferSource()
  src.buffer = noise(ac)
  const filter = ac.createBiquadFilter()
  filter.type = type
  filter.frequency.value = f
  filter.Q.value = 0.9
  const g = ac.createGain()
  // En silencio desde ya: si no, el cuadro antes de `t` suena entero (un clic).
  g.gain.value = 0.0001
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.002 + decay)
  src.connect(filter)
  filter.connect(g)
  g.connect(dest)
  src.start(t, Math.random() * 0.8)
  src.stop(t + decay + 0.05)
}

/** Marimba: la tabla de madera, con su parcial agudo que golpea y se apaga enseguida. */
function marimba(ac: BaseAudioContext, dest: AudioNode, t: number, midi: number, gain: number) {
  const f = mtof(midi)
  partial(ac, dest, t, f, gain, 0.5, 'sine', 0.002)
  partial(ac, dest, t, f * 3.93, gain * 0.14, 0.06, 'sine', 0.001)
  partial(ac, dest, t, f * 2, gain * 0.08, 0.18, 'sine', 0.002)
}

/** Glockenspiel: chapitas de metal que brillan. */
function glock(ac: BaseAudioContext, dest: AudioNode, t: number, midi: number, gain: number) {
  const f = mtof(midi)
  partial(ac, dest, t, f, gain, 0.9, 'sine', 0.001)
  partial(ac, dest, t, f * 2.76, gain * 0.18, 0.22, 'sine', 0.001)
}

function lowpass(ac: BaseAudioContext, dest: AudioNode, f: number) {
  const filter = ac.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = f
  filter.connect(dest)
  return filter
}

/** Una nota sostenida que crece y se va (`seconds` en total). */
function swell(
  ac: BaseAudioContext,
  dest: AudioNode,
  t: number,
  f: number,
  gain: number,
  seconds: number,
) {
  const osc = ac.createOscillator()
  osc.type = 'triangle'
  osc.frequency.value = f
  const g = ac.createGain()
  g.gain.value = 0
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + seconds * 0.35)
  g.gain.setValueAtTime(gain, t + seconds * 0.6)
  g.gain.linearRampToValueAtTime(0, t + seconds * 1.1)
  osc.connect(g)
  g.connect(dest)
  osc.start(t)
  osc.stop(t + seconds * 1.1 + 0.05)
}

/** Hace sonar una nota en el instante `t` (`seconds`: lo que dura en esta partitura). */
export function playNote(
  ac: BaseAudioContext,
  dest: AudioNode,
  note: Note,
  t: number,
  seconds: number,
) {
  switch (note.part) {
    case 'melody':
      marimba(ac, dest, t, note.midi[0]!, 0.07)
      break
    case 'glock':
      glock(ac, dest, t, note.midi[0]!, 0.022)
      break
    case 'riff':
      marimba(ac, dest, t, note.midi[0]!, 0.05)
      break
    case 'bass': {
      const f = mtof(note.midi[0]!)
      partial(ac, dest, t, f, 0.055, 0.26, 'triangle', 0.004)
      partial(ac, dest, t, f, 0.05, 0.3, 'sine', 0.004)
      break
    }
    case 'pah': {
      // Acordes cortitos, con resorte: el "pa-pá" del vals.
      const soft = lowpass(ac, dest, 2400)
      for (const midi of note.midi) partial(ac, soft, t, mtof(midi), 0.014, 0.1, 'triangle', 0.003)
      break
    }
    case 'kick':
      // Bombo blandito: se siente más de lo que se oye.
      {
        const osc = ac.createOscillator()
        osc.frequency.setValueAtTime(130, t)
        osc.frequency.exponentialRampToValueAtTime(48, t + 0.1)
        const g = ac.createGain()
        g.gain.value = 0.0001
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.08, t + 0.004)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
        osc.connect(g)
        g.connect(dest)
        osc.start(t)
        osc.stop(t + 0.2)
      }
      break
    case 'clap':
      // Palmas: tres chasquidos casi juntos y la cola.
      for (const at of [0, 0.009, 0.018]) burst(ac, dest, t + at, 'bandpass', 1500, 0.03, 0.012)
      burst(ac, dest, t + 0.02, 'bandpass', 1300, 0.02, 0.07)
      break
    case 'box': {
      // Cajita de música: la púa que salta, con el metal agudo encima.
      const f = mtof(note.midi[0]!)
      const ring = 0.7 + note.beats * 0.45
      partial(ac, dest, t, f, 0.055, ring, 'sine', 0.002)
      partial(ac, dest, t, f * 2, 0.012, ring * 0.6, 'sine', 0.002)
      partial(ac, dest, t, f * 4.2, 0.006, 0.12, 'sine', 0.001)
      break
    }
    case 'kalimba': {
      // La lengüeta de metal sobre madera: redonda, con un golpecito al principio.
      const f = mtof(note.midi[0]!)
      partial(ac, dest, t, f, 0.065, 0.55 + note.beats * 0.3, 'sine', 0.003)
      partial(ac, dest, t, f * 2.02, 0.01, 0.25, 'sine', 0.002)
      partial(ac, dest, t, f * 5.4, 0.007, 0.05, 'sine', 0.001)
      break
    }
    case 'keys': {
      // Piano eléctrico, muy atrás.
      const f = mtof(note.midi[0]!)
      partial(ac, dest, t, f, 0.024, 0.9, 'triangle', 0.008)
      partial(ac, dest, t, f * 2, 0.006, 0.4, 'sine', 0.004)
      break
    }
    case 'deep':
      partial(ac, dest, t, mtof(note.midi[0]!), 0.06, 2.2, 'sine', 0.02)
      partial(ac, dest, t, mtof(note.midi[0]! + 12), 0.018, 1.4, 'triangle', 0.02)
      break
    case 'pad': {
      // El colchón: entra y sale despacio, sin que se note dónde empieza.
      const soft = lowpass(ac, dest, 1100)
      for (const midi of note.midi) swell(ac, soft, t, mtof(midi), 0.012, seconds)
      break
    }
    case 'strum': {
      // Ukelele: las cuerdas casi juntas, un rasguido para abajo y otro para arriba.
      const soft = lowpass(ac, dest, 3200)
      const up = note.beat % 1 !== 0
      const strings = up ? [...note.midi].reverse().slice(0, 3) : note.midi
      strings.forEach((midi, i) => {
        partial(ac, soft, t + i * 0.011, mtof(midi), up ? 0.011 : 0.016, 0.22, 'triangle', 0.002)
        partial(ac, soft, t + i * 0.011, mtof(midi) * 2, up ? 0.004 : 0.006, 0.1, 'sine', 0.001)
      })
      break
    }
    case 'shaker':
      // En los contratiempos, un poquito más fuerte: eso es lo que hace bailar.
      burst(ac, dest, t, 'bandpass', 7500, note.midi[0] ? 0.012 : 0.007, 0.03)
      break
  }
}

// ── El reproductor ──────────────────────────────────────────────────────────

/** La que tiene que sonar ahora (null: ninguna). */
let wanted: Tune | null = null
let timer: number | undefined
let run: {
  tune: Tune
  gain: GainNode
  origin: number
  index: number
  loop: number
} | null = null

function fadeOut() {
  if (!run) return
  const { gain } = run
  run = null
  const now = gain.context.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(gain.gain.value, now)
  gain.gain.linearRampToValueAtTime(0, now + 0.8)
  window.setTimeout(() => gain.disconnect(), 1500)
}

/** Programa lo que viene en el próximo tercio de segundo (o se calla si no hay audio). */
function tick() {
  const output = wanted ? musicOutput() : null
  if (!output) {
    // Sin sonido, con la pestaña oculta o porque ya no se quiere: se apaga despacio.
    fadeOut()
    if (wanted === null && timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
    return
  }
  const { ac, input } = output
  const tune = wanted!
  const score: Score = SCORES[tune]
  // Cambió la temática (la vista previa del panel): se va una y entra la otra.
  if (run && run.tune !== tune) fadeOut()
  if (!run) {
    const gain = ac.createGain()
    const now = ac.currentTime
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(score.level, now + 3)
    gain.connect(input)
    // Con levare, la primera vuelta arranca por el final de la anterior.
    const index = score.notes.findIndex((n) => n.beat >= score.start)
    run = { tune, gain, origin: now + 0.2 - score.start * score.beat, index, loop: 0 }
  }
  const horizon = ac.currentTime + 0.35
  for (;;) {
    const note = score.notes[run.index]!
    const at = run.origin + (run.loop * score.loop + note.beat) * score.beat
    if (at > horizon) break
    if (at > ac.currentTime) playNote(ac, run.gain, note, at, note.beats * score.beat)
    run.index++
    if (run.index === score.notes.length) {
      run.index = 0
      run.loop++
    }
  }
}

/**
 * Prende la música (entra despacio apenas el audio está habilitado; si se
 * silencia o se oculta la pestaña, se calla y vuelve a empezar después).
 * Devuelve cómo apagarla.
 */
export function startMusic(tune: Tune): () => void {
  if (typeof window === 'undefined') return () => {}
  wanted = tune
  if (timer === undefined) timer = window.setInterval(tick, 90)
  tick()
  return () => {
    wanted = null
    tick()
  }
}
