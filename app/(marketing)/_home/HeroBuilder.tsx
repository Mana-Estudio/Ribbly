'use client'

import { motion } from 'framer-motion'
import { ArrowRight, PauseCircle, Play } from 'lucide-react'
import type { Route } from 'next'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ButtonLink } from '@/ui/Button'
import { cn } from '@/ui/cn'
import { Emoji } from '@/ui/Icon'
import { MercadoPagoLogo } from '@/ui/MercadoPagoLogo'
import { spring } from '@/ui/motion'
import { rememberRecipient } from '@/ui/recipient'
import { lookOf, type HomeTheme } from './theme-look'
import { usePriceText } from '@/ui/currency/CurrencyContext'

/** El texto sobre el color de una temática: blanco o tinta, según su tarjeta. */
const inkOn = (theme: HomeTheme) => (theme.tone === 'light' ? '#ffffff' : '#2a2433')

/**
 * El armador de la portada: elegís la ocasión, escribís el nombre y el
 * celular de al lado lo muestra en vivo.
 */
export function HeroBuilder({
  themes,
  theme,
  name,
  onName,
  onChoose,
  salesPaused,
  hasPreviousPurchases,
}: {
  themes: HomeTheme[]
  theme: HomeTheme
  name: string
  onName(name: string): void
  onChoose(slug: string): void
  salesPaused: boolean
  hasPreviousPurchases: boolean
}) {
  const router = useRouter()
  const priceText = usePriceText()
  const short = name.trim()

  // El nombre viaja a la ficha, al checkout y al editor: no se vuelve a pedir.
  const para = short ? `?para=${encodeURIComponent(short)}` : ''
  const href = `/tematicas/${theme.slug}${para}` as Route
  const base = hasPreviousPurchases ? 'Crear otra Ribbly' : 'Crear mi Ribbly'
  const cta = short && short.length <= 10 ? `Crear la Ribbly de ${short}` : base

  return (
    <>
      <form
        id="armador"
        className="rounded-[28px] bg-white p-4 shadow-[0_24px_60px_-28px_rgba(42,36,51,0.4)] ring-1 ring-black/5 sm:p-5"
        onSubmit={(e) => {
          e.preventDefault()
          rememberRecipient(short)
          router.push(href)
        }}
      >
        <p className="mb-1.5 text-sm font-bold text-ink">¿Qué festejan?</p>
        <ThemePicker themes={themes} value={theme.slug} onChange={onChoose} />

        <label className="mt-3 block">
          <span className="mb-1.5 block text-sm font-bold text-ink">¿Para quién es?</span>
          <input
            type="text"
            value={name}
            onChange={(e) => onName(e.target.value.slice(0, 16))}
            maxLength={16}
            autoComplete="off"
            enterKeyHint="go"
            placeholder={`Ej: ${lookOf(theme.slug).names[0]}`}
            className="h-12 w-full rounded-2xl border border-ink/15 bg-white px-4 text-base font-semibold text-ink transition-[border-color,box-shadow] duration-200 outline-none placeholder:font-medium placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/15"
          />
        </label>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <ButtonLink
            href={href}
            onClick={() => rememberRecipient(short)}
            size="lg"
            block
            className="h-12 min-w-0 px-6 text-base sm:flex-1 sm:text-[17px]"
          >
            <span className="truncate">{cta}</span>
            <ArrowRight className="size-5 shrink-0" aria-hidden />
          </ButtonLink>
          <ButtonLink
            href={`/ejemplo/${theme.slug}${para}` as Route}
            onClick={() => rememberRecipient(short)}
            variant="white"
            size="lg"
            block
            className="h-12 px-5 text-base sm:w-auto"
          >
            <Play className="size-4 fill-current text-brand" aria-hidden />
            Ver ejemplo
          </ButtonLink>
        </div>

        {salesPaused ? (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <PauseCircle className="size-4 shrink-0" aria-hidden />
            Pausamos las ventas por un rato: podés armarla y probarla igual.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-ink/10 pt-3 sm:justify-between">
            <p className="flex items-baseline gap-1.5 text-sm text-ink/60">
              <span className="font-display text-lg font-bold text-ink">
                {priceText(theme.price)}
              </span>
              · pago único
            </p>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink/60">
              <MercadoPagoLogo className="size-[18px] text-[#00B1EA]" />
              Pagás con Mercado Pago
            </p>
          </div>
        )}
      </form>

      <p className="mt-3 text-center text-[13px] font-medium text-ink/70 lg:text-left">
        Llega al instante y no hay que instalar nada.
      </p>
    </>
  )
}

/**
 * Las temáticas del armador: cada una con su color. La elegida se llena del
 * color de su tarjeta (el resaltado se desliza de una a otra). Con varias,
 * es una fila que se desliza con el dedo, con los bordes difuminados y la
 * elegida siempre a la vista.
 */
function ThemePicker({
  themes,
  value,
  onChange,
}: {
  themes: HomeTheme[]
  value: string
  onChange(slug: string): void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: true })

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const update = () =>
      setEdges({
        start: el.scrollLeft > 4,
        end: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])

  // La temática elegida (o la que eligió otra sección) queda centrada.
  useEffect(() => {
    const el = scroller.current
    const selected = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!el || !selected || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({
      left: selected.offsetLeft - (el.clientWidth - selected.offsetWidth) / 2,
      behavior: 'smooth',
    })
  }, [value])

  const fade = 28
  const mask = `linear-gradient(to right, ${edges.start ? 'transparent' : '#000'} 0, #000 ${fade}px, #000 calc(100% - ${fade}px), ${edges.end ? 'transparent' : '#000'} 100%)`

  return (
    <div
      ref={scroller}
      role="group"
      aria-label="Temática"
      className="-mx-1 flex snap-x snap-proximity scroll-px-2 [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [&::-webkit-scrollbar]:hidden"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {themes.map((t) => {
        const selected = t.slug === value
        return (
          <motion.button
            key={t.slug}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(t.slug)}
            className={cn(
              'relative shrink-0 snap-center rounded-2xl py-1 pr-3 pl-1 text-sm font-semibold transition-[color,box-shadow] duration-200',
              selected
                ? ''
                : 'bg-white text-ink/75 shadow-[0_2px_8px_rgba(42,36,51,0.06)] ring-1 ring-black/5 hover:text-ink hover:ring-black/10',
            )}
            style={selected ? { color: inkOn(t) } : undefined}
            whileTap={{ scale: 0.96 }}
            transition={spring.snappy}
          >
            {selected && (
              <motion.span
                layoutId="hero-theme"
                aria-hidden
                className="absolute inset-0 rounded-2xl"
                style={{
                  backgroundColor: t.color,
                  boxShadow: `0 10px 22px -10px ${t.color}`,
                }}
                transition={spring.snappy}
              />
            )}
            <span className="relative flex items-center gap-2 whitespace-nowrap">
              <span
                aria-hidden
                className="grid size-7 place-items-center rounded-xl"
                style={{
                  backgroundColor: selected
                    ? 'rgba(255,255,255,0.38)'
                    : `color-mix(in srgb, ${t.color} 24%, white)`,
                }}
              >
                <Emoji value={t.emoji} size={18} />
              </span>
              {t.name}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
