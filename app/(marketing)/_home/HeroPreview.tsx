'use client'

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  type MotionValue,
} from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import type { Occasion } from '@/content/home'
import type { Showcase, ShowcaseSlide, ShowcaseTheme } from '@/slides/showcase'
import { cn } from '@/ui/cn'
import { Emoji } from '@/ui/Icon'
import { SLIDE_SPRING } from '@/slides/player/motion'
import { ease, spring, useCalm } from '@/ui/motion'
import {
  CoverScene,
  LetterScene,
  PhotosScene,
  SongScene,
  SurpriseScene,
  TriviaScene,
  type SceneProps,
} from './hero-scenes'
import { PhoneFrame } from './primitives'
import { lookOf, type HomeTheme } from './theme-look'

/**
 * Las pantallas de verdad se cargan aparte (registro de pantallas y sus
 * estilos): mientras tanto se ve la portada, que no las necesita.
 */
const loadReel = () => import('./HeroReel')
const HeroReel = dynamic(() => loadReel().then((m) => m.HeroReel), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(170deg,#ff8a9a,#f44e63)]">
      <span className="size-10 animate-pulse rounded-full bg-white/40" />
    </div>
  ),
})

/** Una pantalla de la Ribbly que pasa en el celular. */
interface BaseItem {
  id: string
  /** Cómo se llama (lo anuncia el lector de pantalla al pasarla a mano). */
  label: string
  /** Cuánto dura cuando pasa sola. */
  seconds: number
  /** Fondo claro: la barrita de arriba va oscura. */
  light: boolean
}

type HandmadeScene = 'fotos' | 'dedicatoria' | 'cancion' | 'trivia' | 'sorpresa'

type Item = BaseItem &
  (
    | { type: 'cover' }
    | { type: 'scene'; scene: HandmadeScene }
    | { type: 'real'; theme: ShowcaseTheme; slide: ShowcaseSlide }
  )

/** La portada de la Ribbly de muestra: la temática y el nombre del armador. */
const COVER: Item = {
  type: 'cover',
  id: 'portada',
  label: 'Portada',
  seconds: 4.2,
  light: false,
}

/**
 * Las pantallas dibujadas a mano para la portada: quedan por si una temática
 * no tiene ninguna pantalla para la vidriera (src/slides/showcase.ts).
 */
const HANDMADE: Item[] = [
  COVER,
  {
    type: 'scene',
    scene: 'fotos',
    id: 'fotos',
    label: 'Fotos',
    seconds: 4.8,
    light: false,
  },
  {
    type: 'scene',
    scene: 'dedicatoria',
    id: 'dedicatoria',
    label: 'Dedicatoria',
    seconds: 6.2,
    light: true,
  },
  {
    type: 'scene',
    scene: 'cancion',
    id: 'cancion',
    label: 'Su canción',
    seconds: 5.2,
    light: false,
  },
  {
    type: 'scene',
    scene: 'trivia',
    id: 'trivia',
    label: 'Trivia',
    seconds: 6.4,
    light: true,
  },
  {
    type: 'scene',
    scene: 'sorpresa',
    id: 'sorpresa',
    label: 'Sorpresa',
    seconds: 6.8,
    light: false,
  },
]

// Las etiquetas apenas pisan el borde del celular para no tapar la pantalla
// (entre lg y xl la columna es angosta: ahí son más chicas para no cortarse).
// En el teléfono el lugar al costado es poco: pisan un poco más, la de la
// derecha más que la de la izquierda (el celular está girado y arriba la corre
// para afuera). En los de menos de 360 px ni así entran: no van.
const LEFT = 'right-[calc(100%-36px)] sm:right-[calc(100%-18px)]'
const RIGHT = 'left-[calc(100%-48px)] sm:left-[calc(100%-18px)]'

/**
 * Dónde van las etiquetas alrededor del celular (de arriba abajo). En una
 * columna (celulares y tablets) se ve solo la parte de arriba del celular: van
 * dos. En escritorio, cuatro; entre lg y xl las de la derecha no entran entre
 * el celular y el borde de la pantalla y quedan solo las de la izquierda.
 */
const CHIP_SPOTS: { className: string }[] = [
  { className: `${LEFT} top-[12%] lg:block` },
  { className: `${RIGHT} top-[13%] block max-[359px]:hidden lg:top-[27%] lg:hidden xl:block` },
  { className: `${LEFT} top-[29%] block max-[359px]:hidden lg:top-[45%]` },
  { className: `${RIGHT} top-[61%] xl:block` },
]

/** Segundos sin tocar nada para que la Ribbly vuelva a pasar sola. */
const RESUME_SECONDS = 9

/** La parte de la izquierda de la pantalla que vuelve atrás (como en las historias). */
const BACK_ZONE = 0.3

/**
 * Ancho (px) con el que se diseñaron las pantallas. En los celulares más
 * chicos se achica todo junto (`--s`), así se ve igual en cualquier tamaño.
 */
const CANVAS = 286

/** Lo que se toca dentro de una pantalla (no pasa ni vuelve: se juega). */
const CONTROL =
  '[data-hero-interactive], [data-hero-reel] :is(button, a, input, textarea, select, label, [role="button"])'

/** Las flechas: abajo y a la derecha siguen, arriba y a la izquierda vuelven. */
const STEP_KEYS: Record<string, 1 | -1> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
}

type Hint = 'open' | 'next' | 'back' | 'again' | 'paused' | 'play'

const HINTS: Record<Hint, string> = {
  open: 'Abrir',
  next: 'Seguir',
  back: 'Volver',
  again: 'De nuevo',
  paused: 'En pausa',
  play: 'Tocá',
}

/** El resorte del maquetador, y el lugar en el mazo (arriba o abajo) sin animarse. */
const DECK = { default: SLIDE_SPRING, zIndex: { duration: 0 } }

/**
 * Como en el maquetador: la pantalla que sigue sube desde abajo tapando a la
 * actual, que se achica y se oscurece atrás; al volver, la de adelante baja y
 * deja ver la anterior. Sin dirección (cambió el armador), aparece.
 */
const deck = {
  enter: (dir: number) =>
    dir > 0
      ? { y: '100%', scale: 1, opacity: 1, filter: 'brightness(1)', borderRadius: 30, zIndex: 2 }
      : dir < 0
        ? {
            y: '-28%',
            scale: 0.9,
            opacity: 1,
            filter: 'brightness(0.5)',
            borderRadius: 30,
            zIndex: 1,
          }
        : { y: '0%', scale: 1.03, opacity: 0, filter: 'brightness(1)', borderRadius: 0, zIndex: 2 },
  center: {
    y: '0%',
    scale: 1,
    opacity: 1,
    filter: 'brightness(1)',
    borderRadius: 0,
    transition: DECK,
  },
  exit: (dir: number) =>
    dir > 0
      ? {
          y: '-28%',
          scale: 0.9,
          filter: 'brightness(0.5)',
          borderRadius: 30,
          zIndex: 1,
          transition: DECK,
        }
      : dir < 0
        ? { y: '100%', borderRadius: 30, zIndex: 2, transition: DECK }
        : { opacity: 0, zIndex: 1, transition: { duration: 0.35, ease: ease.out } },
}

/** Las pantallas que pasan: la portada y las de la vidriera (o las dibujadas a mano). */
function itemsOf(showcase: Showcase | null, slug: string, mix: boolean): Item[] {
  if (!showcase) return HANDMADE
  const byslug = new Map(showcase.themes.map((t) => [t.slug, t]))
  const picked =
    mix && showcase.mix.length
      ? showcase.mix.flatMap(({ theme, index }) => {
          const source = byslug.get(theme)
          const slide = source?.slides[index]
          return source && slide ? [{ theme: source, slide }] : []
        })
      : (byslug.get(slug)?.slides.map((slide) => ({ theme: byslug.get(slug)!, slide })) ?? [])
  if (!picked.length) return HANDMADE
  return [
    COVER,
    ...picked.map(({ theme, slide }): Item => ({
      type: 'real',
      id: slide.id,
      label: slide.label,
      seconds: slide.seconds,
      light: slide.light,
      theme,
      slide,
    })),
  ]
}

/**
 * Los momentos para regalarla, repartidos entre los lugares de alrededor (cada
 * uno va pasando los suyos). Se intercalan por temática: arrancan uno de cada una.
 */
function spotsOf(occasions: Occasion[]): Occasion[][] {
  const byTheme = new Map<string, Occasion[]>()
  for (const o of occasions) byTheme.set(o.theme, [...(byTheme.get(o.theme) ?? []), o])
  const groups = [...byTheme.values()]
  const mixed: Occasion[] = []
  for (let i = 0; mixed.length < occasions.length; i++) {
    for (const group of groups) if (group[i]) mixed.push(group[i]!)
  }
  return CHIP_SPOTS.map((_, i) => mixed.filter((_, k) => k % CHIP_SPOTS.length === i))
}

/**
 * Una Ribbly de muestra que se abre en el celular de la portada y pasa sola
 * como una historia: primero la portada con el nombre del armador y después
 * pantallas de verdad, las mismas del regalo (la torta que se sopla, el
 * tragamonedas, la piñata…). Mientras no se elige temática ni se escribe un
 * nombre, intercala lo mejor de cada Ribbly; después, las de la elegida.
 *
 * Se puede tocar: la izquierda vuelve, la derecha sigue, mantener apretado
 * pausa y los juegos se juegan de verdad (si nadie los toca, se juegan solos).
 * Alrededor van los momentos para regalarla (tocarlos elige esa temática).
 */
export function HeroPreview({
  theme,
  themes,
  name,
  showcase,
  occasions,
  mix,
  onPickTheme,
}: {
  theme: HomeTheme
  themes: HomeTheme[]
  name: string
  showcase: Showcase | null
  /** Los momentos para regalarla (las etiquetas de alrededor). */
  occasions: Occasion[]
  /** Intercalar lo mejor de cada Ribbly (todavía no eligieron temática). */
  mix: boolean
  onPickTheme(slug: string): void
}) {
  const calm = useCalm()
  const look = lookOf(theme.slug)
  const typed = name.trim()
  const phone = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const inView = useInView(phone, { amount: 0.35 })
  // Con apenas un pedacito a la vista, la pantalla sigue animada.
  const visible = useInView(phone)

  const items = itemsOf(showcase, theme.slug, mix)
  const spots = spotsOf(occasions)
  const hasReal = items.some((i) => i.type === 'real')

  // La pantalla que se ve y de qué lado entró (1 adelante, -1 atrás, 0 sin deslizar).
  const signature = `${mix ? 'mezcla' : theme.slug}|${typed}`
  const [view, setView] = useState({ index: 0, dir: 0, signature })
  const [auto, setAuto] = useState(true)
  const [touches, setTouches] = useState(0)
  const [held, setHeld] = useState(false)
  const [nameIndex, setNameIndex] = useState(0)
  // De qué lado del celular está el mouse (null: afuera); `control`: sobre algo que se toca.
  const [zone, setZone] = useState<'back' | 'forward' | 'control' | null>(null)
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([])
  const [warm, setWarm] = useState(false)
  const progress = useMotionValue(0)

  // Cambiaron la temática o el nombre en el armador: vuelve a la portada para mostrarlo.
  if (view.signature !== signature) {
    setView({ index: 0, dir: 0, signature })
    setAuto(true)
  }
  const index = Math.min(view.index, items.length - 1)
  const { dir } = view
  const item = items[index]!
  const last = items.length - 1
  const running = auto && !held && inView && !calm

  const go = (next: number) => {
    setView((v) => ({
      ...v,
      index: (next + items.length) % items.length,
      dir: next > v.index ? 1 : -1,
    }))
  }
  const touch = () => {
    setAuto(false)
    setTouches((n) => n + 1)
  }

  // Cada pantalla (o cada cambio en el armador) arranca con la barrita vacía.
  useEffect(() => {
    progress.set(0)
  }, [index, signature, progress])

  // Pasa sola: la barrita de la pantalla se llena y sigue con la próxima.
  useEffect(() => {
    if (!running) return
    const controls = animate(progress, 1, {
      duration: item.seconds * (1 - progress.get()),
      ease: 'linear',
      onComplete: () => setView((v) => ({ ...v, index: (v.index + 1) % items.length, dir: 1 })),
    })
    return () => controls.stop()
  }, [running, index, signature, item.seconds, items.length, progress])

  // Si la tocaron y la dejaron, al rato vuelve a pasar sola.
  useEffect(() => {
    if (auto || calm) return
    const timer = setTimeout(() => setAuto(true), RESUME_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [auto, calm, touches])

  // Sin nombre escrito, en la portada van pasando los de ejemplo.
  useEffect(() => {
    if (calm || typed || index !== 0) return
    const timer = setInterval(() => setNameIndex((i) => i + 1), 2600)
    return () => clearInterval(timer)
  }, [calm, typed, index])

  // Las fotos y las pantallas se piden un rato después de cargar (sin competir con la portada).
  useEffect(() => {
    const timer = setTimeout(() => setWarm(true), 1500)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (warm && hasReal) void loadReel()
  }, [warm, hasReal])

  // ── Mouse y toques ──────────────────────────────────────────────────────

  // Dónde está el mouse sobre el celular (las capas de cada pantalla se corren con él).
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const pointerX = useSpring(px, { stiffness: 140, damping: 20 })
  const pointerY = useSpring(py, { stiffness: 140, damping: 20 })
  const pointer = { x: pointerX, y: pointerY }
  // La etiqueta que sigue al mouse y dice qué hace el toque.
  const cursorX = useSpring(0, { stiffness: 600, damping: 40 })
  const cursorY = useSpring(0, { stiffness: 600, damping: 40 })
  const hold = useRef<{ timer?: ReturnType<typeof setTimeout>; held: boolean }>({ held: false })
  const sparkId = useRef(0)
  // Un toque de demostración (el juego que se juega solo): no cuenta como que la tocaron.
  const demo = useRef(false)
  useEffect(() => () => clearTimeout(hold.current.timer), [])

  /** Una onda en un punto del lienzo. */
  const sparkAt = (x: number, y: number) => {
    if (calm) return
    const id = ++sparkId.current
    setSparks((s) => [...s.slice(-3), { id, x, y }])
    setTimeout(() => setSparks((s) => s.filter((p) => p.id !== id)), 800)
  }

  // Si nadie la toca, el juego de la pantalla se juega solo, con una onda donde "toca".
  const demoTap = useEffectEvent((selector: string) => {
    const root = canvas.current
    const target = root?.querySelector<HTMLElement>(
      `[data-reel-item="${CSS.escape(item.id)}"] ${selector}`,
    )
    if (!root || !target || target.matches(':disabled')) return
    const r = root.getBoundingClientRect()
    const t = target.getBoundingClientRect()
    const scale = r.width / CANVAS
    sparkAt((t.left + t.width / 2 - r.left) / scale, (t.top + t.height / 2 - r.top) / scale)
    // Un juego que se juega solo no hace vibrar el celular de quien mira (la
    // piñata vibra con cada golpe): durante el toque, vibrar no hace nada.
    const vibrate = Object.getOwnPropertyDescriptor(navigator, 'vibrate')
    Object.defineProperty(navigator, 'vibrate', { value: () => false, configurable: true })
    demo.current = true
    try {
      target.click()
    } finally {
      demo.current = false
      if (vibrate) Object.defineProperty(navigator, 'vibrate', vibrate)
      else Reflect.deleteProperty(navigator, 'vibrate')
    }
  })
  const taps = item.type === 'real' ? item.slide.taps : undefined
  useEffect(() => {
    if (!running || !taps?.length) return
    const elapsed = progress.get() * item.seconds
    const timers = taps
      .filter(([, at]) => at >= elapsed)
      .map(([selector, at]) => setTimeout(() => demoTap(selector), (at - elapsed) * 1000))
    return () => timers.forEach(clearTimeout)
  }, [running, taps, item.id, item.seconds, progress])

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    if (!calm) {
      px.set(x - 0.5)
      py.set((e.clientY - r.top) / r.height - 0.5)
    }
    // Recién aparece: salta al mouse en vez de venir volando desde la esquina.
    const move = zone ? 'set' : 'jump'
    cursorX[move](e.clientX - r.left)
    cursorY[move](e.clientY - r.top)
    const target = e.target as Element | null
    const onControl = target?.closest?.(CONTROL)
    // Las pantallas dibujadas a mano no avisan de sus botones: ahí no se muestra nada.
    setZone(
      onControl
        ? target?.closest('[data-hero-reel]')
          ? 'control'
          : null
        : x < BACK_ZONE
          ? 'back'
          : 'forward',
    )
  }
  const onPointerLeave = () => {
    px.set(0)
    py.set(0)
    setZone(null)
    release()
  }

  const press = () => {
    clearTimeout(hold.current.timer)
    hold.current.held = false
    hold.current.timer = setTimeout(() => {
      hold.current.held = true
      setHeld(true)
    }, 260)
  }
  const release = () => {
    clearTimeout(hold.current.timer)
    setHeld(false)
  }

  /** La onda donde se tocó. */
  const spark = (e: MouseEvent) => {
    const el = canvas.current
    if (!el || e.detail === 0) return
    const r = el.getBoundingClientRect()
    const scale = r.width / CANVAS
    sparkAt((e.clientX - r.left) / scale, (e.clientY - r.top) / scale)
  }

  const tap = (e: MouseEvent<HTMLButtonElement>, step: 1 | -1) => {
    // Soltar después de mantener apretado solo despausa.
    if (hold.current.held) {
      hold.current.held = false
      return
    }
    spark(e)
    touch()
    go(index + step)
  }

  // Tocaron algo de una pantalla de verdad (un botón, la torta, la piñata): se
  // juega y la Ribbly espera un rato antes de seguir sola.
  const onCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    if (demo.current) return
    const target = e.target as Element | null
    if (!target?.closest('[data-hero-reel]')) return
    spark(e)
    touch()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = STEP_KEYS[e.key]
    if (!step) return
    e.preventDefault()
    touch()
    go(index + step)
  }

  const example = look.names[nameIndex % look.names.length]!
  const shownName = typed || example
  const props: SceneProps = {
    theme,
    story: look.story,
    name: shownName,
    auto: running,
    pointer,
    onInteract: touch,
    onRestart: () => {
      touch()
      go(0)
    },
  }
  // Lo que dice la etiqueta del mouse depende de la pantalla que se ve ahora.
  const shownHint: Hint | null = held
    ? 'paused'
    : !zone
      ? null
      : zone === 'control'
        ? 'play'
        : index === 0
          ? 'open'
          : zone === 'back'
            ? 'back'
            : index === last
              ? 'again'
              : 'next'

  // En la mezcla, de qué Ribbly es la pantalla que se ve.
  const source =
    mix && item.type === 'real' ? themes.find((t) => t.slug === item.theme.slug) : undefined

  return (
    <motion.div
      ref={phone}
      // En escritorio con poca altura (laptops de 768 px), el celular es un poco más chico: entra entero.
      className="relative mx-auto w-[224px] [--s:0.7343] sm:w-[270px] sm:[--s:0.8951] lg:w-[300px] lg:[--s:1] lg:[@media(max-height:800px)]:w-[264px] lg:[@media(max-height:800px)]:[--s:0.8741]"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring.gentle}
    >
      {/* En una columna el celular se difumina hacia abajo hasta --peek (Hero.tsx).
          La máscara recorta todo lo que sale de esta caja: se agranda 40 px para
          cada lado (y arriba) para que el celular flote y tenga sombra sin cortarse. */}
      <div className="max-lg:-mx-10 max-lg:-mt-10 max-lg:[mask-image:linear-gradient(to_bottom,#000_calc(var(--peek)-90px),transparent_calc(var(--peek)+30px))] max-lg:px-10 max-lg:pt-10">
        <div className="relative" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
          {/* En una columna, la sombra larga de abajo no entra en la caja de la máscara
                (se cortaría en seco a los costados): una corta, que entra. */}
          <PhoneFrame className="max-lg:shadow-[0_0_34px_-14px_rgba(42,36,51,0.5)]">
            <div
              role="region"
              aria-roledescription="vista previa"
              aria-label={`Ribbly de muestra para ${shownName}`}
              onKeyDown={onKeyDown}
              onClickCapture={onCanvasClick}
              ref={canvas}
              className="absolute top-0 left-0 w-[286px] origin-top-left select-none [-webkit-touch-callout:none]"
              style={{ transform: 'scale(var(--s))', height: 'calc(100% / var(--s))' }}
            >
              {warm && (
                <div aria-hidden className="invisible absolute inset-0 -z-10">
                  {theme.images.slice(0, 2).map((src, i) => (
                    <Image
                      key={src}
                      src={src}
                      alt=""
                      fill
                      sizes={i === 0 ? '320px' : '120px'}
                      loading="eager"
                    />
                  ))}
                </div>
              )}

              {/* Los toques: la izquierda vuelve, el resto sigue (en la portada, todo abre). */}
              <div className="absolute inset-0 flex">
                {(
                  [
                    [index === 0 ? 1 : -1, index === 0 ? 'Abrir Ribbly' : 'Pantalla anterior'],
                    [
                      1,
                      index === 0
                        ? 'Abrir Ribbly'
                        : index === last
                          ? 'Ver de nuevo'
                          : 'Pantalla siguiente',
                    ],
                  ] as const
                ).map(([step, label], i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={label}
                    className={cn(
                      'h-full cursor-pointer outline-none focus-visible:bg-white/10',
                      i === 0 ? 'w-[30%]' : 'flex-1',
                    )}
                    onPointerDown={press}
                    onPointerUp={release}
                    onPointerCancel={release}
                    onContextMenu={(e) => e.preventDefault()}
                    onClick={(e) => tap(e, step)}
                  />
                ))}
              </div>

              <div className="pointer-events-none absolute inset-0 z-10">
                <AnimatePresence initial={false} custom={dir}>
                  <motion.div
                    key={item.id}
                    className="absolute inset-0 overflow-hidden shadow-[0_-10px_40px_rgba(0,0,0,0.22)]"
                    custom={dir}
                    variants={deck}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    {item.type === 'cover' ? (
                      <CoverScene theme={theme} typed={typed} example={example} pointer={pointer} />
                    ) : item.type === 'scene' ? (
                      <Scene id={item.scene} {...props} />
                    ) : (
                      <HeroReel
                        theme={item.theme}
                        item={item.slide}
                        order={index}
                        canvas={CANVAS}
                        name={shownName}
                        active={visible}
                        onNext={() => go(index + 1)}
                        onRestart={() => go(0)}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="pointer-events-none absolute inset-x-3 top-8 z-20 flex gap-[3px]">
                {items.map((s, i) => (
                  <span
                    key={s.id}
                    className={cn(
                      'h-[3px] flex-1 overflow-hidden rounded-full transition-colors duration-500',
                      item.light ? 'bg-ink/15' : 'bg-white/35',
                    )}
                  >
                    <Fill
                      progress={progress}
                      state={i < index ? 'done' : i === index ? 'current' : 'next'}
                      className={item.light ? 'bg-ink/75' : 'bg-white'}
                    />
                  </span>
                ))}
              </div>

              {sparks.map((s) => (
                <span
                  key={s.id}
                  aria-hidden
                  className="pointer-events-none absolute z-30"
                  style={{ left: s.x, top: s.y }}
                >
                  <motion.span
                    className="absolute -top-5 -left-5 size-10 rounded-full border-2 border-white shadow-[0_0_12px_rgba(255,255,255,0.6)]"
                    initial={{ scale: 0.2, opacity: 0.9 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    transition={{ duration: 0.5, ease: ease.out }}
                  />
                </span>
              ))}

              <p className="sr-only" aria-live="polite">
                {auto ? '' : `Pantalla ${index + 1} de ${items.length}: ${item.label}`}
              </p>
            </div>
          </PhoneFrame>

          <AnimatePresence>
            {shownHint && (
              <motion.span
                key="cursor"
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 z-50"
                style={{ x: cursorX, y: cursorY }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={spring.snappy}
              >
                <span className="mt-4 ml-4 block rounded-full bg-ink/85 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(42,36,51,0.3)] backdrop-blur">
                  {HINTS[shownHint]}
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {spots.map((list, i) => (
        <OccasionChip
          key={i}
          className={CHIP_SPOTS[i]!.className}
          list={list}
          offset={i * 1.3}
          running={inView && !calm}
          onPick={(o) => {
            if (themes.some((t) => t.slug === o.theme)) onPickTheme(o.theme)
          }}
        />
      ))}

      {/* En la mezcla: de qué Ribbly es lo que se ve, y un toque para armar esa
          (en una columna, sobre el difuminado del celular; Hero.tsx da --peek). */}
      <div className="absolute top-[calc(100%+22px)] left-1/2 z-10 -translate-x-1/2 max-lg:top-[calc(var(--peek)-46px)]">
        <AnimatePresence mode="wait" initial={false}>
          {source && (
            <motion.button
              key={source.slug}
              type="button"
              onClick={() => onPickTheme(source.slug)}
              className="group flex cursor-pointer items-center gap-1.5 rounded-full bg-white/90 py-1.5 pr-2 pl-3 text-xs font-bold whitespace-nowrap text-ink shadow-[0_10px_26px_rgba(42,36,51,0.16)] ring-1 ring-black/5 backdrop-blur transition-colors hover:bg-white"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.9, transition: { duration: 0.18 } }}
              transition={spring.snappy}
              whileTap={{ scale: 0.94 }}
            >
              <Emoji value={source.emoji} size={16} />
              Ribbly de {source.name}
              <span className="ml-0.5 grid size-5 place-items-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-3" aria-hidden />
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function Scene({ id, ...props }: SceneProps & { id: HandmadeScene }) {
  switch (id) {
    case 'fotos':
      return <PhotosScene {...props} />
    case 'dedicatoria':
      return <LetterScene {...props} />
    case 'cancion':
      return <SongScene {...props} />
    case 'trivia':
      return <TriviaScene {...props} />
    case 'sorpresa':
      return <SurpriseScene {...props} />
  }
}

/** El relleno de un segmento de la barrita de arriba. */
function Fill({
  progress,
  state,
  className,
}: {
  progress: MotionValue<number>
  state: 'done' | 'current' | 'next'
  className: string
}) {
  // La actual sigue a la barrita (con "reducir movimiento" no avanza sola y queda vacía).
  const scaleX = state === 'current' ? progress : state === 'next' ? 0 : 1
  return (
    <motion.span
      className={cn(
        'block h-full origin-left rounded-full transition-colors duration-500',
        className,
      )}
      style={{ scaleX }}
    />
  )
}

/** Cada cuánto cambia lo que dice una etiqueta (con varias cosas para decir). */
const CHIP_EVERY = 5.2

/** Lo que va cambiando en una etiqueta: el índice, cada CHIP_EVERY segundos. */
function useRotation(count: number, running: boolean, offset: number, start = 0) {
  const [index, setIndex] = useState(start)
  useEffect(() => {
    if (!running || count < 2) return
    let interval: ReturnType<typeof setInterval> | undefined
    const first = setTimeout(
      () => {
        setIndex((i) => i + 1)
        interval = setInterval(() => setIndex((i) => i + 1), CHIP_EVERY * 1000)
      },
      (CHIP_EVERY + offset) * 1000,
    )
    return () => {
      clearTimeout(first)
      clearInterval(interval)
    }
  }, [count, running, offset])
  return count ? index % count : 0
}

/** Un momento para regalarla ("Para su cumple"): tocarlo elige esa temática en el armador. */
function OccasionChip({
  className,
  list,
  offset,
  running,
  onPick,
}: {
  className: string
  list: Occasion[]
  /** Segundos de más antes del primer cambio (así no cambian todas juntas). */
  offset: number
  running: boolean
  onPick(occasion: Occasion): void
}) {
  const occasion = list[useRotation(list.length, running, offset)]
  if (!occasion) return null
  return (
    <div className={cn('absolute z-10 hidden', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.button
          key={occasion.id}
          type="button"
          onClick={() => onPick(occasion)}
          // En el teléfono, chiquitas y en dos renglones: no entran más anchas al costado del celular.
          className="flex cursor-pointer items-center gap-1 rounded-full bg-white px-2 py-1.5 text-left text-[11px] leading-tight font-semibold text-ink shadow-[0_8px_22px_rgba(42,36,51,0.14)] transition-colors hover:bg-brand-soft sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm sm:whitespace-nowrap lg:px-3 lg:py-1.5 lg:text-xs xl:px-3.5 xl:py-2 xl:text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Emoji value={occasion.emoji} size="1.35em" className="shrink-0" />
          {/* w-max: anclada a un costado, sin ancho propio se partiría palabra por palabra. */}
          <span className="w-max max-w-[4rem] text-balance sm:max-w-none">
            {occasion.moment ?? occasion.label}
          </span>
        </motion.button>
      </AnimatePresence>
    </div>
  )
}
