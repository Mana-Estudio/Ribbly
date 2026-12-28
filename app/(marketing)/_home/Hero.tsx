'use client'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import type { Occasion } from '@/content/home'
import type { Showcase } from '@/slides/showcase'
import { Icon } from '@/ui/Icon'
import { ease } from '@/ui/motion'
import { HeroBuilder } from './HeroBuilder'
import { HeroPreview } from './HeroPreview'
import type { HomeTheme } from './theme-look'

const rise = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } },
}

/**
 * La portada: titular, un armador en vivo (elegís la temática, escribís el
 * nombre y el celular de al lado lo muestra; HeroBuilder.tsx) y el llamado a
 * comprar con el precio a la vista.
 */
export function Hero({
  themes,
  salesPaused,
  userName,
  hasPreviousPurchases,
  draft,
  showcase = null,
  occasions = [],
}: {
  themes: HomeTheme[]
  salesPaused: boolean
  userName?: string | null
  hasPreviousPurchases?: boolean
  draft?: { id: string; recipientName: string; editUrl: string } | null
  /** Las pantallas de verdad que pasan en el celular (src/slides/showcase.ts). */
  showcase?: Showcase | null
  /** Los momentos para regalarla, al lado del celular. */
  occasions?: Occasion[]
}) {
  const [slug, setSlug] = useState(themes[0]?.slug ?? 'pareja')
  const [name, setName] = useState('')
  // Hasta que eligen una temática, el celular intercala lo mejor de cada Ribbly.
  const [chosen, setChosen] = useState(false)
  const theme = themes.find((t) => t.slug === slug) ?? themes[0]
  const choose = (next: string) => {
    setSlug(next)
    setChosen(true)
  }

  if (!theme) return null

  const short = name.trim()

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(12.84deg,#F44E63_-14.02%,rgba(255,255,255,0)_38.2%)] pt-[96px] pb-14 sm:pt-[104px] lg:flex lg:min-h-dvh lg:items-center lg:pt-[88px] lg:pb-6"
    >
      <Image
        src="/brand/ribbly-mark.png"
        alt=""
        aria-hidden
        width={418}
        height={516}
        priority
        className="pointer-events-none absolute top-[90px] left-[6%] -z-10 h-auto w-[min(480px,110vw)] opacity-20 md:top-auto md:right-[-60px] md:bottom-[-80px] md:left-auto md:w-[560px] md:opacity-45"
      />

      <motion.div
        // grid-cols-1 (minmax(0, 1fr)): nada de adentro puede ensanchar la grilla más que la pantalla.
        className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-x-10 gap-y-7 px-4 [grid-template-areas:'phone'_'copy'_'builder'] min-[380px]:px-5 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-y-5 lg:[grid-template-areas:'copy_phone'_'builder_phone']"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      >
        <div className="flex min-w-0 flex-col items-center gap-4 text-center [grid-area:copy] lg:items-start lg:self-end lg:text-left">
          {draft && (
            <motion.a
              href={draft.editUrl}
              data-reveal=""
              variants={rise}
              className="flex w-full items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left transition-colors hover:border-amber-300 hover:bg-amber-100"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-amber-100">
                <Icon name="escribir" size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-amber-900">
                  Tenés un regalo sin terminar
                </span>
                <span className="block truncate text-xs text-amber-700">
                  Para {draft.recipientName} · Tocá para continuar
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-amber-600" aria-hidden />
            </motion.a>
          )}

          {userName && (
            <p className="max-w-full truncate text-sm font-semibold text-ink/70">
              ¡Hola de nuevo, {userName.split(' ')[0]}!
            </p>
          )}

          <h1
            id="hero-title"
            className="text-[2.4rem] leading-[1.02] font-extrabold tracking-tight text-ink min-[380px]:text-[2.75rem] sm:text-6xl lg:text-[3.1rem] xl:text-[3.4rem] lg:[@media(max-height:760px)]:text-[2.75rem]"
          >
            Regalá una{' '}
            <span className="block font-display text-[3.4rem] leading-[1.05] text-brand min-[380px]:text-[3.9rem] sm:text-7xl lg:text-[4.75rem] xl:text-[5.2rem] lg:[@media(max-height:760px)]:text-[4.2rem]">
              RIBBLY
            </span>
          </h1>

          <p className="max-w-xl text-base font-medium text-pretty text-ink/75 min-[380px]:text-[17px] xl:text-lg">
            Un regalo digital con sus fotos, su canción, tu dedicatoria y juegos. Lo armás desde el
            celular y se lo mandás por WhatsApp.
          </p>
        </div>

        <motion.div
          data-reveal=""
          variants={rise}
          className="w-full max-w-xl min-w-0 justify-self-center [grid-area:builder] lg:self-start lg:justify-self-start"
        >
          <HeroBuilder
            themes={themes}
            theme={theme}
            name={name}
            onName={setName}
            onChoose={choose}
            salesPaused={salesPaused}
            hasPreviousPurchases={hasPreviousPurchases ?? false}
          />
        </motion.div>

        {/* En una columna el celular va arriba de todo y se ve la parte de arriba
            (--peek), que se difumina hacia abajo (HeroPreview.tsx): así el título
            entra en la primera pantalla. */}
        <div className="relative min-w-0 [--peek:300px] [grid-area:phone] sm:[--peek:380px] lg:py-2">
          {/* Ya invisible donde termina el difuminado, se corta ahí (lo de abajo no se
              toca ni ocupa lugar); arriba y a los costados flota libre. */}
          <div className="max-lg:h-[calc(var(--peek)+8px)] max-lg:pt-2 max-lg:[clip-path:inset(-200px_-100vw_0_-100vw)]">
            <HeroPreview
              theme={theme}
              themes={themes}
              name={name}
              showcase={showcase}
              occasions={occasions}
              mix={!chosen && !short}
              onPickTheme={choose}
            />
          </div>
        </div>
      </motion.div>
    </section>
  )
}
