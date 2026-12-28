'use client'

import { ArrowRight, Check, Copy, PauseCircle } from 'lucide-react'
import Link from 'next/link'
import type { Route } from 'next'
import { useEffect, useRef, useState } from 'react'
import { ButtonLink } from '@/ui/Button'
import { cn } from '@/ui/cn'
import { Icon } from '@/ui/Icon'
import { useCurrency } from '@/ui/currency/CurrencyContext'
import { PlanCards, PlanPromises, type PlanCardData } from '../_plans/PlanCards'
import { SectionHeading } from './primitives'

/** Un plan como lo muestra la home (lo que incluye, en la temática más completa). */
export type HomePlan = PlanCardData

/** El cupón de bienvenida, ya validado contra la base. */
export interface WelcomeCoupon {
  code: string
  /** "10% OFF". */
  discount: string
}

/** Cada plan lleva a la galería con ese plan elegido (viaja hasta la ficha). */
export function galleryHrefs(plans: { slug: string }[]): Record<string, Route> {
  return Object.fromEntries(plans.map((p) => [p.slug, `/galeria?plan=${p.slug}` as Route]))
}

function includedFor(plan: HomePlan): string[] {
  return [
    `Hasta ${plan.screens} pantallas interactivas`,
    plan.maxPhotos > 0
      ? `Hasta ${plan.maxPhotos} fotos, dedicatoria y su canción`
      : 'Dedicatoria y su canción',
    ...(plan.games > 1
      ? ['Trivia, tragamonedas, cuponera y más juegos']
      : plan.games === 1
        ? ['Un juego para jugar juntos']
        : []),
    'Un link para mandar por WhatsApp o mail',
    ...(plan.allowPassword ? ['Clave opcional para abrirla'] : []),
    `Online ${plan.days} días desde que la regalás`,
    ...plan.features,
  ]
}

/**
 * Precio. Si la tienda vende por planes (se cargan en el panel), cada plan es
 * una tarjeta con lo que incluye y su botón; si no, una sola tarjeta con todo
 * lo incluido. Abajo, el cupón de bienvenida, solo si está vigente en la base.
 */
export function Pricing({
  priceCents: basePrice,
  lifetimeDays,
  maxScreens,
  plans = [],
  welcome,
  editorHref,
  salesPaused = false,
}: {
  priceCents: number
  lifetimeDays: number
  maxScreens: number
  plans?: HomePlan[]
  welcome: WelcomeCoupon | null
  /** El editor de prueba (gratis). */
  editorHref: Route
  salesPaused?: boolean
}) {
  const { formatPrice } = useCurrency()
  const recommended = plans.find((p) => p.highlighted) ?? plans[Math.floor(plans.length / 2)]
  const cheapest = plans.length ? Math.min(...plans.map((p) => p.priceCents)) : basePrice

  if (plans.length > 1 && recommended) {
    return (
      <section
        id="precio"
        aria-labelledby="precio-title"
        className="scroll-mt-20 bg-white px-5 py-16 sm:px-8 sm:py-20"
      >
        <SectionHeading
          title={<span id="precio-title">Planes y precios</span>}
          text={`Un solo pago con Mercado Pago, desde ${formatPrice(cheapest)}. No hay suscripción ni costo de envío.`}
          className="mb-4 sm:mb-6"
        />
        {salesPaused && <PausedNote className="mb-2" />}

        <PlanCards plans={plans} hrefs={galleryHrefs(plans)} />
        <PlanPromises />
        <p className="mt-5 text-center">
          <Link
            href="/precios"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand underline-offset-4 hover:underline"
          >
            Comparar los planes pantalla por pantalla <ArrowRight className="size-4" aria-hidden />
          </Link>
        </p>

        <div className="mx-auto mt-10 flex max-w-xl flex-col items-center gap-5">
          <ButtonLink href={editorHref} variant="white" size="md">
            Probar el editor gratis
          </ButtonLink>
          {welcome && <CouponTicket welcome={welcome} className="w-full" />}
        </div>
      </section>
    )
  }

  const single = plans[0]
  const priceCents = single?.priceCents ?? basePrice
  const included = single
    ? includedFor(single)
    : [
        `${maxScreens} pantallas interactivas para personalizar`,
        'Fotos, dedicatoria y su canción',
        'Trivia, tragamonedas, cuponera y más juegos',
        'Link único para mandar por WhatsApp o mail',
        'Clave opcional para que solo la abra quien vos quieras',
        `Online ${lifetimeDays} días: la abre las veces que quiera`,
        'La editás todas las veces que quieras hasta regalarla',
      ]

  return (
    <section
      id="precio"
      aria-labelledby="precio-title"
      className="scroll-mt-20 bg-white px-5 py-16 sm:px-8 sm:py-20"
    >
      <SectionHeading
        title={<span id="precio-title">Precio</span>}
        text={`Un solo pago de ${formatPrice(priceCents)} con Mercado Pago. No hay suscripción ni costo de envío.`}
      />
      {salesPaused && <PausedNote className="mb-8" />}

      <div className="mx-auto max-w-xl">
        <PriceCard
          title={single ? `Plan ${single.name}` : 'Ribbly completa'}
          tagline={single?.tagline || 'El precio es el mismo en todas las temáticas.'}
          priceCents={priceCents}
          compareAtCents={single?.compareAtCents ?? null}
          included={included}
          welcome={welcome}
        />
      </div>
    </section>
  )
}

function PausedNote({ className }: { className?: string }) {
  return (
    <p
      role="status"
      className={cn(
        'mx-auto flex max-w-xl items-center justify-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-900 ring-1 ring-amber-200',
        className,
      )}
    >
      <PauseCircle className="size-4 shrink-0" aria-hidden />
      Pausamos las ventas por un rato. Mientras tanto podés probar el editor gratis.
    </p>
  )
}

function PriceCard({
  title,
  tagline,
  priceCents,
  compareAtCents,
  included,
  welcome,
}: {
  title: string
  tagline: string
  priceCents: number
  compareAtCents: number | null
  included: string[]
  welcome: WelcomeCoupon | null
}) {
  const { formatPrice, currency } = useCurrency()
  return (
    <div className="flex flex-col rounded-[28px] bg-white p-7 shadow-[0_24px_60px_-34px_rgba(42,36,51,0.45)] ring-1 ring-black/10 sm:p-9">
      <h3 className="font-display text-2xl font-bold text-ink">{title}</h3>
      <p className="mt-1 text-sm text-ink/60">{tagline}</p>

      <p className="mt-5 flex flex-wrap items-end gap-x-2">
        <span className="font-display text-5xl leading-none font-bold text-ink sm:text-6xl">
          {formatPrice(priceCents)}
        </span>
        <span className="mb-1 text-sm font-semibold text-ink/50">{currency}</span>
        {compareAtCents && (
          <span className="mb-1 text-base text-ink/40 line-through">
            {formatPrice(compareAtCents)}
          </span>
        )}
      </p>

      <ul className="mt-6 space-y-2.5 border-t border-black/10 pt-6">
        {included.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[0.95rem] text-ink/80">
            <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden />
            {item}
          </li>
        ))}
      </ul>

      <ButtonLink href="/galeria" size="lg" block className="mt-8">
        Elegir mi Ribbly <ArrowRight className="size-5" aria-hidden />
      </ButtonLink>
      <p className="mt-3 text-center text-xs text-ink/55">
        Con tarjeta, débito o dinero en cuenta de Mercado Pago.
      </p>

      {welcome && <CouponTicket welcome={welcome} className="mt-6" />}
    </div>
  )
}

function CouponTicket({ welcome, className }: { welcome: WelcomeCoupon; className?: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(welcome.code)
    } catch {
      // Sin permiso para el portapapeles: el código queda a la vista igual.
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2200)
  }

  return (
    <div
      className={cn(
        'relative flex items-center gap-3 rounded-2xl border-2 border-dashed border-brand/35 bg-brand-soft p-3 pl-4',
        className,
      )}
    >
      <Icon name="regalo" size={32} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="text-sm font-bold text-ink">{welcome.discount} en tu primera Ribbly</p>
        <p className="text-xs text-ink/60">
          Usá el código <strong className="font-mono text-brand">{welcome.code}</strong> al pagar
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        className={cn(
          'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-white transition-colors duration-200',
          copied ? 'bg-green-700' : 'bg-ink hover:bg-ink/90',
        )}
        aria-live="polite"
      >
        {copied ? (
          <>
            <Check className="size-3.5" strokeWidth={3} aria-hidden /> Copiado
          </>
        ) : (
          <>
            <Copy className="size-3.5" aria-hidden /> Copiar
          </>
        )}
      </button>
    </div>
  )
}
