'use client'

import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { describeDaysUntil } from '@/domain/gallery'
import { useCurrency } from '@/ui/currency/CurrencyContext'
import { longDate, themeHref } from './helpers'
import type { GalleryPlan, GallerySeason, GalleryTheme } from './types'

/**
 * Arriba de la galería: el título y, si se acerca una fecha (Día de la Madre,
 * San Valentín…), una tira con la temática que le va.
 */
export function GalleryHeader({
  themes,
  plans,
  plan,
  season,
}: {
  themes: GalleryTheme[]
  plans: GalleryPlan[]
  plan: string | null
  season: GallerySeason | null
}) {
  const { formatPrice } = useCurrency()
  const seasonTheme = season ? themes.find((t) => t.slug === season.slug) : undefined
  const chosen = plans.length > 1 ? plans.find((p) => p.slug === plan) : undefined

  return (
    <header className="px-5 pt-[112px] pb-7 sm:px-8 sm:pt-[132px] sm:pb-9">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-[2.2rem] leading-[1.08] font-bold text-ink sm:text-5xl">
          Elegí la temática
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-ink/70">
          Todas se personalizan con tus fotos, tu dedicatoria y su canción.
        </p>
        {plans.length > 1 && (
          <p className="mt-3 text-sm text-ink/60">
            {chosen
              ? `Estás viendo el plan ${chosen.name} (${formatPrice(chosen.priceCents)}). `
              : 'El precio depende del plan, no de la temática. '}
            <Link
              href="/precios"
              className="font-bold text-brand underline-offset-4 hover:underline"
            >
              Comparar planes
            </Link>
          </p>
        )}
      </div>

      {season && seasonTheme && (
        <Link
          href={themeHref(seasonTheme.slug, plan)}
          className="mx-auto mt-7 flex max-w-xl items-center gap-4 rounded-3xl bg-ink p-2.5 pr-5 text-left text-white transition-colors hover:bg-ink/90"
        >
          <span
            className="relative size-16 shrink-0 overflow-hidden rounded-2xl"
            style={{ backgroundColor: seasonTheme.color }}
          >
            {seasonTheme.images[0] && (
              <Image
                src={seasonTheme.images[0]}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-lg leading-tight font-bold">
              {season.name}, {describeDaysUntil(season.daysUntil)}
            </span>
            <span className="block truncate text-sm text-white/70">
              {longDate(season.date)} · Ribbly {seasonTheme.name}
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0" aria-hidden />
        </Link>
      )}
    </header>
  )
}
