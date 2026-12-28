'use client'

import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { ChevronDown, ChevronUp, Volume2, VolumeX, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { buyerStyle, type ParsedSlide, type ParsedThemeConfig } from '../config'
import { placementCss, readLayout } from '../layout'
import { STORY_H, STORY_W } from '../ribbly/love-art'
import { SlideStyleContext } from '../style-context'
import type { BuyerPhoto } from '../fields'
import { slideComponents } from '../registry'
import { slideSummary } from '../labels'
import { buildVars } from '../ribbly/vars'
import { slideDefinitions } from '../schemas'
import type { SlideContext } from '../types'
import { ConfettiLayer, FloatingParticles, GradientDrift } from './effects'
import { ease, SLIDE_SPRING, spring } from './motion'
import { youtubeId } from '../fields'
import { startMusic } from './music'
import { themeTune } from './music-scores'
import { playSound } from './sound'
import { SoundProvider, useMuted } from './use-sound'
import { salvageContent } from '../salvage'
import { SlideGuard } from './SlideGuard'
import { useSwipe } from './use-swipe'
import './player.css'

export interface PlayerData {
  recipientName: string
  senderName: string
  /** Contenido del comprador por clave de slide. */
  content: Record<string, Record<string, unknown>>
  /** assetId → URL servible (firmada) de las fotos del comprador. */
  media: Record<string, string>
}

export interface PlayerProps {
  config: ParsedThemeConfig
  data: PlayerData
  /** overlay: pantalla completa (el regalo). embedded: ocupa su contenedor (editor, constructor). */
  variant?: 'overlay' | 'embedded'
  /** Vista previa: el botón de cerrar aparece y nada se registra. */
  preview?: boolean
  onClose?: () => void
  onSlideChange?: (index: number) => void
  initialSlide?: number
  /**
   * Slide a mostrar, controlada desde afuera (la vista previa del editor la
   * mueve al módulo que se está editando). Si cambia, el player va hasta ahí
   * con la misma transición que al deslizar.
   */
  slide?: number
  /** Entrar y salir animado (cuando se abre encima de otra pantalla). */
  animateIn?: boolean
  /** Algo fijo debajo del teléfono (la barra de la Ribbly de ejemplo). */
  footer?: ReactNode
  logoUrl?: string
  /** Editor directo: las slides marcan lo que se edita tocándolo (SlideContext.editing). */
  editing?: boolean
}

/** La clase del fondo de cada slide (también la usa la vidriera de la portada). */
export const BACKGROUND_CLASS: Record<string, string> = {
  intro: 'bx-bg-intro',
  salmon: 'bx-bg-salmon',
  white: 'bx-bg-white',
  dark: 'bx-bg-dark',
  full: 'bx-bg-full',
  cream: 'bx-bg-cream',
  party: 'bx-bg-party',
  none: '',
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function Player({
  config,
  data,
  variant = 'overlay',
  preview = false,
  onClose,
  onSlideChange,
  initialSlide = 0,
  slide,
  animateIn = false,
  footer,
  logoUrl = '/brand/ribbly-logo.png',
  editing = false,
}: PlayerProps) {
  const count = config.slides.length
  // Para acotar las reglas de la maqueta a este reproductor (puede haber dos en la página).
  const uid = useId().replace(/[^\w-]/g, '')
  const [selected, setSelected] = useState(() => Math.max(slide ?? initialSlide, 0))
  // Controlado: si la slide que manda el editor cambia, se la sigue.
  const [lastSlide, setLastSlide] = useState(slide)
  if (slide !== undefined && slide !== lastSlide) {
    setLastSlide(slide)
    setSelected(slide)
  }
  // Si la temática cambia en vivo (constructor) y quedan menos slides, no salirse del rango.
  const current = clamp(selected, 0, count - 1)

  // Un salto de varias slides (el editor abre un módulo lejano) se ve como
  // un solo paso: la slide de origen se queda puesta al lado de la de destino.
  const [previous, setPrevious] = useState(current)
  const [jumpFrom, setJumpFrom] = useState<number | null>(null)
  if (previous !== current) {
    setPrevious(current)
    setJumpFrom(Math.abs(current - previous) > 1 ? previous : null)
  }

  const phoneRef = useRef<HTMLDivElement>(null)
  /** La slide actual como número continuo: el dedo y los resortes mueven esto. */
  const position = useMotionValue(current)

  const change = useCallback(
    (next: number) => {
      setSelected(next)
      onSlideChange?.(next)
    },
    [onSlideChange],
  )

  useEffect(() => {
    const from = position.get()
    const direction = Math.sign(current - from)
    if (Math.abs(current - from) > 1) position.set(current - direction)
    const controls = animate(position, current, {
      ...SLIDE_SPRING,
      onComplete: () => setJumpFrom(null),
    })
    return () => controls.stop()
  }, [current, position])

  // En el editor se pasa a los costados: arriba y abajo bajan la página.
  const { go } = useSwipe(phoneRef, {
    index: current,
    count,
    position,
    onChange: change,
    axis: editing ? 'x' : 'y',
  })

  // Sonidos: siempre, salvo en el editor directo (ahí los toques son para editar).
  const sounds = !editing
  const heard = useRef(current)
  useEffect(() => {
    if (heard.current === current) return
    heard.current = current
    if (sounds) playSound('swish')
  }, [current, sounds])

  // La música de fondo, solo a pantalla completa (el regalo, el ejemplo, la
  // vista previa grande): en el editor y el panel sería ruido. Se calla en la
  // pantalla de su canción, para que se escuche esa.
  const here = config.slides[current]
  const songHere =
    (here?.kind === 'media.video' || here?.kind === 'media.song') &&
    !!youtubeId(String(data.content[here.key]?.youtubeUrl ?? ''))
  const music = sounds && variant === 'overlay' && !songHere
  const tune = themeTune(config)
  useEffect(() => (music ? startMusic(tune) : undefined), [music, tune])

  const summaries = useMemo(
    () =>
      config.slides.flatMap((s) => {
        const summary = slideSummary(s)
        return summary ? [{ key: s.key, ...summary }] : []
      }),
    [config.slides],
  )

  const vars = useMemo(() => buildVars(config, data), [config, data])
  const slideList = useMemo(
    () => config.slides.map((s) => ({ key: s.key, kind: s.kind as string })),
    [config.slides],
  )

  const resolveMedia = useCallback(
    (ref: BuyerPhoto | string | null | undefined) => {
      if (!ref) return undefined
      if (typeof ref === 'string') return ref || undefined
      return data.media[ref.assetId]
    },
    [data.media],
  )

  // Qué slides están montadas y en qué lugar del mazo: la actual y sus
  // vecinas; en un salto, la de origen ocupa el lugar de la vecina.
  const mounted: { index: number; slot: number }[] = []
  const jumpSlot = jumpFrom === null ? null : current + (jumpFrom > current ? 1 : -1)
  for (let index = current - 1; index <= current + 1; index++) {
    if (index < 0 || index >= count || index === jumpSlot) continue
    mounted.push({ index, slot: index })
  }
  if (jumpFrom !== null && jumpSlot !== null) mounted.push({ index: jumpFrom, slot: jumpSlot })

  const style = {
    '--bx-primary': config.palette.primary,
    '--bx-ink': config.palette.ink,
    '--bx-accent': config.palette.accent,
    ...(footer ? { '--bx-footer': '84px' } : {}),
  } as CSSProperties

  const overlay = variant === 'overlay'

  return (
    <motion.div
      className={`bx-player bx-overlay ${overlay ? '' : 'bx-embedded'}`}
      style={style}
      initial={animateIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={overlay ? { opacity: 0, transition: { duration: 0.3, delay: 0.1 } } : undefined}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        ref={phoneRef}
        className={`bx-phone ${config.slides[current]?.frame.chrome === 'dark' ? 'bx-chrome-dark' : ''} ${editing ? 'bx-swipe-x' : ''}`}
        tabIndex={0}
        role="region"
        aria-roledescription="presentación"
        aria-label={`Ribbly para ${data.recipientName || 'vos'}`}
        initial={animateIn ? { y: 60, scale: 0.94, opacity: 0 } : false}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={
          overlay
            ? { y: 50, scale: 0.95, opacity: 0, transition: { duration: 0.28, ease: ease.out } }
            : undefined
        }
        transition={spring.gentle}
      >
        <Progress count={count} position={position} keys={config.slides.map((s) => s.key)} />

        {preview && onClose && (
          <motion.button
            type="button"
            onClick={onClose}
            className="bx-close"
            aria-label="Cerrar vista previa"
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={spring.snappy}
          >
            <X size={20} />
          </motion.button>
        )}

        {sounds && <SoundToggle beside={preview && !!onClose} />}

        {/* En el editor directo sobran (tiene sus flechas abajo) y se pisaban con los lápices. */}
        {!editing && (
          <div className="bx-nav-hint">
            <NavButton label="Slide anterior" disabled={current === 0} onClick={() => go(-1)}>
              <ChevronUp size={18} />
            </NavButton>
            <NavButton
              label="Slide siguiente"
              disabled={current === count - 1}
              onClick={() => go(1)}
              nudge={current === 0}
            >
              <ChevronDown size={18} />
            </NavButton>
          </div>
        )}

        {mounted.map(({ index, slot }) => {
          const slideConfig = config.slides[index]!
          const active = index === current
          const style = buyerStyle(config, slideConfig, data.content[slideConfig.key])
          const layout = readLayout(data.content[slideConfig.key])
          const scope = `${uid}-${index}`
          const ctx: SlideContext = {
            recipientName: data.recipientName,
            senderName: data.senderName,
            palette: config.palette,
            active,
            preview,
            resolveMedia,
            buyerContent: (key) => data.content[key],
            summaries,
            goTo: change,
            logoUrl,
            slideKey: slideConfig.key,
            index,
            slides: slideList,
            next: () => change(Math.min(index + 1, count - 1)),
            vars,
            editing,
            style,
            noPhotos: layout.sinFotos,
          }
          return (
            <SlideFrame
              key={slideConfig.key}
              slide={slideConfig}
              index={index}
              slot={slot}
              current={current}
              position={position}
              scope={scope}
              noPhotos={layout.sinFotos}
            >
              {Object.keys(layout.piezas).length > 0 && (
                <style>
                  {placementCss(`[data-maqueta="${scope}"]`, layout.piezas, {
                    w: STORY_W,
                    h: STORY_H,
                  })}
                </style>
              )}
              <SlideStyleContext.Provider value={style}>
                <SoundProvider enabled={sounds}>
                  <SlideGuard kind={slideConfig.kind} watch={data.content[slideConfig.key]}>
                    <SlideBody
                      slide={slideConfig}
                      buyer={data.content[slideConfig.key]}
                      ctx={ctx}
                    />
                  </SlideGuard>
                </SoundProvider>
              </SlideStyleContext.Provider>
            </SlideFrame>
          )
        })}
      </motion.div>
      {footer && <div className="bx-footer">{footer}</div>}
    </motion.div>
  )
}

/** Prender o apagar la música y los sonidos (queda elegido en el dispositivo de quien mira). */
function SoundToggle({ beside }: { beside: boolean }) {
  const [muted, setMuted] = useMuted()
  return (
    <motion.button
      type="button"
      className={`bx-sound ${beside ? 'is-beside' : ''}`}
      onClick={() => {
        setMuted(!muted)
        if (muted) playSound('tap')
      }}
      aria-label={muted ? 'Activar música y sonidos' : 'Silenciar música y sonidos'}
      aria-pressed={!muted}
      whileTap={{ scale: 0.88 }}
      transition={spring.snappy}
    >
      {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
    </motion.button>
  )
}

/** Segmentos de arriba: se van llenando a medida que se desliza. */
function Progress({
  count,
  position,
  keys,
}: {
  count: number
  position: MotionValue<number>
  keys: string[]
}) {
  return (
    <div className="bx-progress" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <Segment key={keys[i] ?? i} index={i} position={position} />
      ))}
    </div>
  )
}

function Segment({ index, position }: { index: number; position: MotionValue<number> }) {
  const fill = useTransform(position, (p) => clamp(p - index + 1, 0, 1))
  const glow = useTransform(position, (p) => (Math.abs(p - index) < 0.5 ? 1 : 0))
  return (
    <div className="bx-progress-segment">
      <motion.span className="bx-progress-fill" style={{ scaleX: fill }} />
      <motion.span className="bx-progress-glow" style={{ opacity: glow }} />
    </div>
  )
}

function NavButton({
  label,
  disabled,
  onClick,
  nudge = false,
  children,
}: {
  label: string
  disabled: boolean
  onClick(): void
  /** En la primera slide, la flecha de "siguiente" invita a seguir. */
  nudge?: boolean
  children: ReactNode
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      animate={{ opacity: disabled ? 0.25 : 1 }}
      whileHover={disabled ? undefined : { scale: 1.1 }}
      whileTap={disabled ? undefined : { scale: 0.88 }}
      transition={spring.snappy}
    >
      <motion.span
        className="grid place-items-center"
        animate={
          nudge
            ? { transform: ['translateY(0px)', 'translateY(3px)', 'translateY(0px)'] }
            : { transform: 'translateY(0px)' }
        }
        transition={
          nudge ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }
        }
      >
        {children}
      </motion.span>
    </motion.button>
  )
}

/** El componente de la slide con el contenido del comprador ya validado contra su schema. */
export function SlideBody({
  slide,
  buyer,
  ctx,
}: {
  slide: ParsedSlide
  buyer: unknown
  ctx: SlideContext
}) {
  const Component = slideComponents[slide.kind] as (props: {
    theme: unknown
    buyer: unknown
    ctx: SlideContext
  }) => ReactNode
  const definition = slideDefinitions[slide.kind]
  // Un dato fuera de regla no deja la slide sin contenido (se rompía al leer sus listas).
  const buyerProps = definition.buyerSchema ? salvageContent(definition.buyerSchema, buyer) : {}
  return <Component theme={slide.props} buyer={buyerProps} ctx={ctx} />
}

/**
 * Cada slide del mazo. Su lugar sale de `position`: la que viene entra desde
 * abajo tapando a la actual, y la que queda atrás se achica y se oscurece
 * (profundidad). Todo con valores de movimiento: nada se re-renderiza al
 * deslizar.
 */
function SlideFrame({
  slide,
  index,
  slot,
  current,
  position,
  scope,
  noPhotos,
  children,
}: {
  slide: ParsedSlide
  index: number
  /** Lugar en el mazo (en un salto, la slide de origen se muestra al lado de la de destino). */
  slot: number
  current: number
  position: MotionValue<number>
  /** Para las reglas de la maqueta (lo que el comprador movió y agrandó). */
  scope: string
  noPhotos: boolean
  children: ReactNode
}) {
  const { frame } = slide
  const active = index === current
  const rest = frame.fullScreen ? 0 : 30
  const y = useTransform(position, (p) => {
    const d = slot - p
    return d >= 0 ? `${d * 100}%` : `${d * 28}%`
  })
  const scale = useTransform(position, (p) => {
    const d = slot - p
    return d >= 0 ? 1 : Math.max(0.9, 1 + d * 0.08)
  })
  const shade = useTransform(position, (p) => {
    const d = slot - p
    return d >= 0 ? 0 : Math.min(-d, 1) * 0.5
  })
  const radius = useTransform(position, (p) => {
    const moving = Math.min(Math.abs(slot - p) * 5, 1)
    return rest + (30 - rest) * moving
  })

  return (
    <motion.section
      className={`bx-slide ${BACKGROUND_CLASS[frame.background] ?? ''} ${active ? 'is-active' : ''}`}
      aria-hidden={!active}
      inert={!active}
      data-maqueta={scope}
      data-sin-fotos={noPhotos || undefined}
      style={{
        y,
        scale,
        borderRadius: radius,
        zIndex: 20 + (slot - current),
        padding: frame.fullScreen ? 0 : 20,
        overflow: 'hidden',
      }}
    >
      {frame.background === 'intro' && (
        <GradientDrift colors={['#fdfbfb', '#ffe4e6', '#fdf2f3', '#ffe4e6']} />
      )}
      {frame.particles !== 'none' && (
        <FloatingParticles type={frame.particles} seed={index + 1} active={active} />
      )}
      {frame.confetti && <ConfettiLayer seed={index + 11} active={active} />}
      <div className="bx-slide-content">{children}</div>
      <motion.div className="bx-slide-shade" style={{ opacity: shade }} aria-hidden />
    </motion.section>
  )
}
