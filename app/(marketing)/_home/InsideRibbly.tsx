'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Play } from 'lucide-react'
import type { Route } from 'next'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { experiences, type ExperienceId } from '@/content/home'
import { ButtonLink } from '@/ui/Button'
import { cn } from '@/ui/cn'
import { Emoji } from '@/ui/Icon'
import { Collapse, Swap, ease, spring } from '@/ui/motion'
import { CouponsDemo, DedicationDemo, JackpotDemo, PhotosDemo, SongDemo, TriviaDemo } from './demos'
import { PhoneFrame, SectionHeading } from './primitives'

/** "Qué trae una Ribbly": pestañas con demos jugables dentro de un celular. */
export function InsideRibbly({
  photos,
  exampleHref,
  maxScreens,
  fromPlan = {},
}: {
  photos: string[]
  exampleHref: Route
  /** Pantallas de la Ribbly más completa (sale del catálogo). */
  maxScreens: number
  /** Las sorpresas que no vienen en el plan más simple: desde qué plan están. */
  fromPlan?: Partial<Record<ExperienceId, string>>
}) {
  const tabList = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  const count = experiences.length
  const current = experiences[active]!

  // En el celular las pestañas son una fila que se desliza: la activa queda a la vista.
  useEffect(() => {
    const list = tabList.current
    const tab = tabs.current[active]
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.clientWidth) / 2,
      behavior: 'smooth',
    })
  }, [active])

  const onKeyDown = (e: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    }
    let next: number | null = null
    if (e.key in moves) next = (active + moves[e.key]! + count) % count
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = count - 1
    if (next === null) return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <section
      id="que-trae"
      aria-labelledby="que-trae-title"
      className="scroll-mt-16 overflow-hidden bg-night py-16 text-white sm:py-20"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          dark
          title={<span id="que-trae-title">Qué trae adentro</span>}
          text={`Una Ribbly tiene hasta ${maxScreens} pantallas. Probá algunas acá mismo.`}
        />

        <div className="grid items-center gap-x-16 gap-y-8 [grid-template-areas:'tabs'_'phone'_'info'] lg:grid-cols-[minmax(0,1fr)_auto] lg:[grid-template-areas:'tabs_phone'_'info_phone']">
          <div
            ref={tabList}
            role="tablist"
            aria-label="Sorpresas de una Ribbly"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="-mx-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1 [grid-area:tabs] lg:mx-0 lg:flex-col lg:gap-1.5 lg:self-end lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {experiences.map((exp, i) => {
              const selected = i === active
              return (
                <button
                  key={exp.id}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  id={`tab-${exp.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="panel-que-trae"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    'group relative shrink-0 rounded-full px-4 py-2.5 text-left transition-colors duration-200 lg:w-full lg:rounded-2xl lg:px-4 lg:py-3',
                    selected ? 'text-white' : 'text-white/60 hover:text-white',
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="inside-tab"
                      className="absolute inset-0 rounded-full bg-white/10 ring-1 ring-white/15 lg:rounded-2xl"
                      transition={spring.soft}
                      aria-hidden
                    />
                  )}
                  <span className="relative flex items-center gap-2.5 lg:gap-3.5">
                    <span
                      aria-hidden
                      className="grid size-7 place-items-center text-lg lg:size-11 lg:text-2xl"
                    >
                      <Emoji value={exp.emoji} size="1.3em" />
                    </span>
                    <span className="font-display text-base font-bold whitespace-nowrap lg:text-xl">
                      {exp.label}
                    </span>
                    {fromPlan[exp.id] && (
                      <PlanTag className="hidden lg:inline-flex">Desde {fromPlan[exp.id]}</PlanTag>
                    )}
                  </span>
                  <div className="hidden lg:block">
                    <Collapse open={selected}>
                      <p className="relative pt-2 pr-2 pl-[3.6rem] text-[0.95rem] leading-relaxed text-white/70">
                        <strong className="block text-white">{exp.title}</strong>
                        {exp.text}
                      </p>
                    </Collapse>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mx-auto [grid-area:phone]">
            <PhoneFrame className="w-[258px] sm:w-[284px]">
              <div
                id="panel-que-trae"
                role="tabpanel"
                aria-labelledby={`tab-${current.id}`}
                className="absolute inset-0"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={current.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: ease.out }}
                  >
                    <Demo id={current.id} photos={photos} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </PhoneFrame>
          </div>

          <div className="flex flex-col items-center gap-6 text-center [grid-area:info] lg:items-start lg:self-start lg:text-left">
            <div className="relative min-h-[8.5rem] max-w-md lg:hidden" aria-live="polite">
              <Swap id={current.id} className="block">
                <strong className="block font-display text-xl text-white">{current.title}</strong>
                <span className="mt-1.5 block text-white/70">{current.text}</span>
                {fromPlan[current.id] && (
                  <PlanTag className="mt-2.5">Desde el plan {fromPlan[current.id]}</PlanTag>
                )}
              </Swap>
            </div>

            <ButtonLink href={exampleHref} size="lg" block className="sm:w-auto">
              <Play className="size-4 fill-current" aria-hidden /> Ver una Ribbly completa
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

/** "Desde Clásica": la sorpresa viene en ese plan y en los de arriba. */
function PlanTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-extrabold tracking-wider whitespace-nowrap text-brand-muted uppercase',
        className,
      )}
    >
      {children}
    </span>
  )
}

function Demo({ id, photos }: { id: ExperienceId; photos: string[] }) {
  switch (id) {
    case 'dedicatoria':
      return <DedicationDemo />
    case 'fotos':
      return <PhotosDemo photos={photos} />
    case 'cancion':
      return <SongDemo />
    case 'trivia':
      return <TriviaDemo />
    case 'jackpot':
      return <JackpotDemo />
    case 'cuponera':
      return <CouponsDemo />
  }
}
