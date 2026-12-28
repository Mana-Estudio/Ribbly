'use client'

import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import type { Route } from 'next'
import { useEffect, useRef, useState } from 'react'
import type { Occasion } from '@/content/home'
import { cn } from '@/ui/cn'
import { Emoji } from '@/ui/Icon'
import { spring } from '@/ui/motion'
import { SectionHeading } from './primitives'
import type { HomeTheme } from './theme-look'
import { usePriceText } from '@/ui/currency/CurrencyContext'

/**
 * Las temáticas. Elegir una ocasión destaca la Ribbly que mejor le va (las
 * otras se apagan un poco) y corre el carrusel hasta ella. El carrusel tiene
 * imán: con el dedo en el celular, con flechas en la computadora cuando hay
 * más de las que entran (el panel publica las que quiera).
 */
export function ThemeShowcase({
  themes,
  occasions,
}: {
  themes: HomeTheme[]
  occasions: Occasion[]
}) {
  const [occasion, setOccasion] = useState<Occasion | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [overflow, setOverflow] = useState(false)
  const { scrollXProgress } = useScroll({ container: scroller })

  useMotionValueEvent(scrollXProgress, 'change', (p) => {
    setActive(Math.round(p * Math.max(themes.length - 1, 0)))
  })

  // ¿Entran todas? Sin desborde no hay flechas ni puntos (y el centrado es el normal).
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const observer = new ResizeObserver(() => setOverflow(el.scrollWidth > el.clientWidth + 2))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const goTo = (i: number) => {
    const el = scroller.current
    const card = el?.children[i] as HTMLElement | undefined
    if (!el || !card || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({
      left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2,
      behavior: 'smooth',
    })
  }

  const step = (delta: number) =>
    goTo(Math.min(Math.max(active + delta, 0), Math.max(themes.length - 1, 0)))

  const choose = (o: Occasion) => {
    const next = occasion?.id === o.id ? null : o
    setOccasion(next)
    if (next) goTo(themes.findIndex((t) => t.slug === next.theme))
  }

  return (
    <section
      id="emocionar"
      aria-labelledby="emocionar-title"
      className="relative z-10 scroll-mt-20 bg-white pt-14 pb-14 sm:pt-20"
    >
      <div className="px-5">
        <SectionHeading
          title={<span id="emocionar-title">¿Para qué ocasión es?</span>}
          text="Cada temática ya viene armada. Vos le ponés las fotos, la canción y tus palabras."
          className="mb-6 sm:mb-8"
        />
      </div>

      <div
        role="group"
        aria-label="Ocasión"
        className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 pb-2 sm:flex-wrap sm:justify-center [&::-webkit-scrollbar]:hidden"
      >
        {occasions.map((o) => {
          const selected = occasion?.id === o.id
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(o)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-200',
                selected ? 'bg-ink text-white' : 'bg-paper/70 text-ink hover:bg-paper',
              )}
            >
              <Emoji value={o.emoji} size={20} />
              {o.label}
            </button>
          )
        })}
      </div>

      <p
        className="mx-auto mt-3 mb-2 min-h-[3rem] max-w-xl px-5 text-center text-base text-ink/70 sm:min-h-[1.75rem]"
        aria-live="polite"
      >
        {occasion?.pitch}
      </p>

      <div className="relative mx-auto max-w-[1400px]">
        <div
          ref={scroller}
          className="flex snap-x snap-mandatory [scrollbar-width:none] justify-center-safe gap-5 overflow-x-auto overscroll-x-contain px-6 pt-2 pb-8 sm:px-10 [&::-webkit-scrollbar]:hidden"
        >
          {themes.map((theme, i) => (
            <ThemeTile
              key={theme.slug}
              theme={theme}
              priority={i === 0}
              dimmed={occasion !== null && occasion.theme !== theme.slug}
            />
          ))}
        </div>

        {overflow && (
          <>
            <CarouselArrow
              side="left"
              disabled={active === 0}
              onClick={() => step(-1)}
              label="Temática anterior"
            />
            <CarouselArrow
              side="right"
              disabled={active >= themes.length - 1}
              onClick={() => step(1)}
              label="Temática siguiente"
            />
          </>
        )}
      </div>

      {overflow && themes.length > 1 && (
        <div className="-mt-2 mb-6 flex justify-center gap-2" aria-hidden>
          {themes.map((theme, i) => (
            <motion.button
              key={theme.slug}
              type="button"
              tabIndex={-1}
              onClick={() => goTo(i)}
              className="h-2 rounded-full"
              initial={false}
              animate={{
                width: i === active ? 28 : 8,
                backgroundColor: i === active ? '#2a2433' : 'rgba(42, 36, 51, 0.2)',
              }}
              transition={spring.snappy}
            />
          ))}
        </div>
      )}

      <p className="text-center">
        <Link
          href="/galeria"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-ink underline-offset-4 hover:underline"
        >
          Ver todas en la galería <ArrowRight className="size-4" aria-hidden />
        </Link>
      </p>
    </section>
  )
}

/** Flecha del carrusel (solo con mouse: en el celular se desliza con el dedo). */
function CarouselArrow({
  side,
  disabled,
  onClick,
  label,
}: {
  side: 'left' | 'right'
  disabled: boolean
  onClick(): void
  label: string
}) {
  const Arrow = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      className={cn(
        'absolute top-[calc(50%-1rem)] z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_12px_30px_rgba(42,36,51,0.18)] ring-1 ring-black/5 transition-[opacity,color] duration-200 hover:text-brand disabled:pointer-events-none disabled:opacity-0 md:grid',
        side === 'left' ? 'left-3 lg:left-6' : 'right-3 lg:right-6',
      )}
    >
      <Arrow className="size-6" aria-hidden />
    </button>
  )
}

function ThemeTile({
  theme,
  priority,
  dimmed,
}: {
  theme: HomeTheme
  priority: boolean
  dimmed: boolean
}) {
  const priceText = usePriceText()
  const light = theme.tone === 'light'

  return (
    <Link
      href={`/tematicas/${theme.slug}` as Route}
      aria-label={`Ribbly de ${theme.name}: ${priceText(theme.price)}`}
      className={cn(
        'group flex w-[min(292px,calc(100vw-3.5rem))] shrink-0 snap-center flex-col overflow-hidden rounded-[28px] shadow-[0_10px_30px_rgba(42,36,51,0.12)] transition-[opacity,box-shadow] duration-300 hover:shadow-[0_20px_44px_rgba(42,36,51,0.2)] sm:w-[312px]',
        dimmed && 'opacity-45',
      )}
      style={{ backgroundColor: theme.color }}
    >
      <div className="relative h-[210px] w-full overflow-hidden sm:h-[230px]">
        <Image
          src={theme.images[0]!}
          alt={`Regalo digital de ${theme.name}`}
          fill
          sizes="312px"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-3 left-4 rounded-full bg-white px-3 py-1 font-display text-lg font-bold text-ink">
          {priceText(theme.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 text-left sm:p-6">
        <h3 className="flex items-center gap-2 font-display text-[26px] leading-tight font-bold text-ink sm:text-[28px]">
          <span className="min-w-0">{theme.name}</span>
          <Emoji value={theme.emoji} size={28} />
        </h3>
        <p className={cn('mt-1 text-base font-medium', light ? 'text-white' : 'text-ink/85')}>
          {theme.description}
        </p>
        <ul
          className={cn('mt-4 mb-6 space-y-1.5 text-sm', light ? 'text-white/95' : 'text-ink/80')}
        >
          {theme.features.slice(0, 3).map((f) => (
            <li key={f} className="flex items-start gap-2">
              <Check
                className={cn('mt-0.5 size-4 shrink-0', light ? 'text-white' : 'text-ink')}
                strokeWidth={3}
                aria-hidden
              />
              {f}
            </li>
          ))}
        </ul>
        <span
          className={cn(
            'mt-auto inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-bold',
            light ? 'bg-white text-brand' : 'bg-ink text-white',
          )}
        >
          Elegir esta Ribbly <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>
    </Link>
  )
}
