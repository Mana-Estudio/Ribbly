import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { EmojiText } from '@/ui/Icon'
import { useCue, useSound } from '../player/use-sound'
import { SCENES_PAREJA } from '../ribbly/art'
import { cumpleMomentsScene } from '../ribbly/cumple-art'
import { momentsScene, withoutPhotos, type Measure } from '../ribbly/love-art'
import { SceneView, useSceneMeasure, type Entrance } from '../ribbly/scene-svg'
import { momentSlots, type MomentSlot } from '../ribbly/moments'
import { createMeasure, drawScene } from '../ribbly/story-image'
import { SmartSpot } from '../ribbly/SmartSpot'
import { StoryShare } from '../ribbly/StoryShare'
import { editable, Stage, u } from '../ribbly/ui'
import { fill } from '../ribbly/vars'
import { spring } from './motion'
import type { Props } from './shared'

const ENTRANCES: Record<string, Entrance> = {
  balloons: { delay: 0.2, y: 40 },
  confetti: { delay: 0.6, scale: 0.8, pop: true, silent: true },
  candle: { delay: 0.8, scale: 0.6, pop: true, silent: true },
  logo: { y: -10 },
  kicker: { delay: 0.08, y: 10 },
  title: { delay: 0.16, y: 14 },
  doodles: { delay: 0.9, scale: 0.7, pop: true, silent: true },
  // Cada polaroid suena al caer sobre la mesa.
  'polaroid-0': { delay: 0.3, scale: 0.5, rotate: -10, pop: true, cue: 'photo' },
  'polaroid-1': { delay: 0.42, scale: 0.5, rotate: 10, pop: true, cue: 'photo' },
  'polaroid-2': { delay: 0.54, scale: 0.5, rotate: -10, pop: true, cue: 'photo' },
  'polaroid-3': { delay: 0.66, scale: 0.5, rotate: 10, pop: true, cue: 'photo' },
  phrase: { delay: 0.85, y: 16 },
  days: { delay: 1, y: 10 },
}

interface Moment {
  src?: string
  scene: number
  caption: string
  year: string
}

/**
 * 05 · Fotos: cuatro polaroids en una grilla de 2 × 2, la frase en un óvalo y,
 * si hay fecha, el contador de días juntos. En Pareja van pegadas con cinta
 * sobre rosa; en Cumpleaños, con moños dorados y globos, en dos diseños
 * (celeste o crema). Calcadas del diseño en 9:16: se comparten como historia
 * de Instagram. Un toque en una foto la agranda; ahí se pueden recorrer todas.
 */
export function StoryMomentsGrid({ theme, buyer, ctx }: Props<'story.moments'>) {
  const active = ctx.active
  // Sin fotos (lo eligió quien regala): cada polaroid lleva su año grande.
  const noPhotos = !!ctx.noPhotos
  // Los cargados en orden; en el editor, la grilla suma lugares vacíos hasta 4
  // y cada polaroid edita el momento que muestra (ver ribbly/moments.ts).
  const { loaded, grid, next } = momentSlots(buyer.moments, { editing: ctx.editing, noPhotos })
  const toMoment = ({ item }: MomentSlot<(typeof buyer.moments)[number]>, i: number): Moment =>
    item
      ? {
          src: noPhotos ? undefined : ctx.resolveMedia(item.photo),
          scene: i % SCENES_PAREJA.length,
          caption: item.caption.trim() || item.year.trim(),
          year: item.year.trim(),
        }
      : { scene: i % SCENES_PAREJA.length, caption: '', year: '' }
  // Sin nada cargado, los cuatro lugares vacíos (para ver cómo queda).
  const moments: Moment[] = (loaded.length ? loaded : grid).map(toMoment)
  const shown = grid.map(toMoment)
  const [zoom, setZoom] = useState<number | null>(null)

  const cumple = theme.look !== 'pareja'
  const data = {
    variant: buyer.variant,
    photos: shown.map((m) => m.src),
    edits: grid.map((slot) => `moments.${slot.index}`),
    kicker: fill(theme.kicker, ctx.vars),
    title: buyer.title.trim() || fill(theme.title, ctx.vars),
    phrase: buyer.phrase.trim() || fill(theme.phrase, ctx.vars),
    days: ctx.vars.dias_juntos ? fill(theme.daysLabel, ctx.vars) : '',
    style: {
      sujecion: ctx.style.sujecion,
      disposicion: ctx.style.disposicion,
      globos: ctx.style.globos,
      letra: ctx.style.letra,
    },
  }
  const base = cumple ? cumpleMomentsScene : momentsScene
  const build = (d: typeof data, measure: Measure) =>
    noPhotos
      ? withoutPhotos(
          base(d, measure),
          {
            colors: cumple ? ['#FFF6E5', '#FFD27A'] : ['#FFF1F5', '#FFB8CF'],
            ink: cumple ? '#E8743B' : '#E04E7A',
            texts: shown.map((m) => m.year),
          },
          measure,
        )
      : base(d, measure)
  const measure = useSceneMeasure()
  const scene = build(data, measure)

  const picture = (m: Moment) => {
    const Scene = SCENES_PAREJA[m.scene]!
    return m.src ? <img src={m.src} alt={m.caption || 'Recuerdo'} draggable={false} /> : <Scene />
  }
  const play = useSound()
  const step = (by: number) => {
    play('flick')
    setZoom((z) => (z === null ? z : (z + by + moments.length) % moments.length))
  }
  const current = zoom === null ? null : moments[zoom]
  // La polaroid que se agranda: un clic de cámara.
  useCue(!!current, 'shutter')

  return (
    <Stage
      bg={cumple ? (data.variant === 'crema' ? '#F8F2E6' : '#E6F4FB') : '#FCF1F5'}
      className="rb-lm"
    >
      <SceneView
        scene={scene}
        active={active}
        editing={ctx.editing}
        entrances={ENTRANCES}
        onTap={(id) => setZoom(Number(id.replace('polaroid-', '')))}
        label={[data.kicker, data.title, data.phrase, data.days].filter(Boolean).join('. ')}
      />

      <SmartSpot active={active} delay={1.1}>
        <StoryShare
          active={active}
          label={fill(theme.shareLabel, ctx.vars) || 'Compartir en Instagram'}
          fileName="ribbly-momentos.png"
          deps={[
            data.variant,
            ...data.photos.map((p, i) => p ?? `vacia-${i}`),
            data.kicker,
            data.title,
            data.phrase,
            data.days,
            JSON.stringify(data.style),
            noPhotos ? `sin-fotos-${shown.map((m) => m.year).join(',')}` : '',
          ].join('|')}
          draw={(families) => drawScene(build(data, createMeasure(families)), families)}
        />
      </SmartSpot>
      {moments.length > shown.length && (
        <button
          type="button"
          className="rb-lm-more"
          onClick={() => setZoom(shown.length)}
          aria-label={`Ver los ${moments.length} momentos`}
        >
          +{moments.length - shown.length} {noPhotos ? 'más' : 'fotos'}
        </button>
      )}
      {next !== null && (
        // En el editor, con las 4 polaroids ocupadas: el lugar para sumar el 5º momento en adelante.
        <span className="rb-lm-add" {...editable(ctx, `moments.${next}`)}>
          + Sumar {noPhotos ? 'momento' : 'foto'}
        </span>
      )}

      <AnimatePresence>
        {current && (
          <motion.div
            className="rb-zoom"
            onClick={() => setZoom(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <motion.div
              key={zoom}
              initial={{ scale: 0.7, rotate: -6 }}
              animate={{ scale: 1, rotate: -1, transition: spring.bouncy }}
              exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.18 } }}
            >
              <div className="rb-polaroid-photo">{picture(current)}</div>
              <p className="rb-polaroid-caption" style={{ fontSize: u(24), whiteSpace: 'normal' }}>
                <EmojiText text={current.caption || `${(zoom ?? 0) + 1} de ${moments.length}`} />
              </p>
            </motion.div>
            {moments.length > 1 && (
              <div className="rb-lm-zoom-nav">
                <button
                  type="button"
                  aria-label="Foto anterior"
                  onClick={(e) => {
                    e.stopPropagation()
                    step(-1)
                  }}
                >
                  <ChevronLeft size={20} />
                </button>
                <span>
                  {(zoom ?? 0) + 1} / {moments.length}
                </span>
                <button
                  type="button"
                  aria-label="Foto siguiente"
                  onClick={(e) => {
                    e.stopPropagation()
                    step(1)
                  }}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Stage>
  )
}
