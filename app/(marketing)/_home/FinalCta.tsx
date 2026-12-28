'use client'

import type { Route } from 'next'
import { ButtonLink } from '@/ui/Button'
import { useCurrency } from '@/ui/currency/CurrencyContext'

/** El cierre: el último llamado, con el precio a la vista. */
export function FinalCta({ priceCents, editorHref }: { priceCents: number; editorHref: Route }) {
  const { formatPrice } = useCurrency()
  return (
    <section id="cierre" aria-labelledby="cierre-title" className="bg-white px-4 pb-24 sm:px-8">
      <div className="mx-auto max-w-6xl rounded-[32px] bg-ink px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <h2
          id="cierre-title"
          className="font-display text-3xl leading-[1.1] font-bold text-balance sm:text-[2.6rem]"
        >
          ¿Armamos la tuya?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-lg text-white/70">
          Desde {formatPrice(priceCents)}, pago único. Si querés verla antes, el editor se prueba
          gratis.
        </p>
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <ButtonLink href="/galeria" size="lg" block className="sm:w-auto">
            Elegir mi Ribbly
          </ButtonLink>
          <ButtonLink href={editorHref} variant="white" size="lg" block className="sm:w-auto">
            Probar el editor gratis
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
