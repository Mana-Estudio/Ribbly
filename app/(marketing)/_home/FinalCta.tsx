'use client'

import { AnimatePresence, motion } from 'framer-motion'
import type { Route } from 'next'
import { useState } from 'react'
import { ButtonLink } from '@/ui/Button'
import { ConfettiBurst } from '@/ui/ConfettiBurst'
import { useCurrency } from '@/ui/currency/CurrencyContext'
import { EmojiText, Icon } from '@/ui/Icon'
import { spring, useCalm } from '@/ui/motion'

const HEARTS = [
  { x: -54, size: 20, delay: 0 },
  { x: -18, size: 14, delay: 0.35 },
  { x: 16, size: 24, delay: 0.15 },
  { x: 48, size: 16, delay: 0.55 },
  { x: -34, size: 12, delay: 0.8 },
  { x: 32, size: 13, delay: 1 },
]

/** El cierre: una caja de regalo que se abre al tocarla (con confeti) y el último llamado. */
export function FinalCta({ priceCents, editorHref }: { priceCents: number; editorHref: Route }) {
  const { formatPrice } = useCurrency()
  const [open, setOpen] = useState(false)
  const [bursts, setBursts] = useState(0)

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next) setBursts((b) => b + 1)
  }

  return (
    <section id="cierre" aria-labelledby="cierre-title" className="bg-white px-4 pb-24 sm:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 overflow-hidden rounded-[32px] bg-ink px-6 pt-20 pb-12 text-white sm:px-12 sm:pb-16 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16 lg:px-20 lg:pt-16">
        <GiftBox open={open} bursts={bursts} onToggle={toggle} />

        <div className="text-center lg:text-left">
          <h2
            id="cierre-title"
            className="font-display text-3xl leading-[1.1] font-bold text-balance sm:text-[2.6rem]"
          >
            ¿Armamos la tuya?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-white/70 lg:mx-0">
            Desde {formatPrice(priceCents)}, pago único. Si querés verla antes, el editor se prueba
            gratis.
          </p>
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <ButtonLink href="/galeria" size="lg" block className="sm:w-auto">
              Elegir mi Ribbly
            </ButtonLink>
            <ButtonLink href={editorHref} variant="white" size="lg" block className="sm:w-auto">
              Probar el editor gratis
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

function GiftBox({ open, bursts, onToggle }: { open: boolean; bursts: number; onToggle(): void }) {
  const calm = useCalm()
  return (
    <div className="relative mx-auto flex flex-col items-center">
      {/* Un anillo que late detrás invita a tocar; la caja se queda quieta. */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-6 left-1/2 size-48 -translate-x-1/2 rounded-full border-2 border-brand/50 motion-reduce:hidden"
        animate={
          calm || open
            ? { opacity: 0 }
            : { opacity: [0.6, 0], transform: ['scale(0.85)', 'scale(1.25)'] }
        }
        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
      />

      <motion.button
        type="button"
        onClick={onToggle}
        aria-pressed={open}
        aria-label={open ? 'Cerrar la caja de regalo' : 'Abrir la caja de regalo'}
        className="relative block h-56 w-56 rounded-3xl outline-offset-4"
        initial="rest"
        animate={open ? 'open' : 'rest'}
        whileHover={open ? undefined : 'hover'}
        whileTap={{ scale: 0.95 }}
        transition={spring.snappy}
      >
        {bursts > 0 && (
          <ConfettiBurst key={bursts} count={60} seed={bursts * 7} className="top-20" />
        )}

        <AnimatePresence>
          {open &&
            HEARTS.map((h, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute bottom-24 left-1/2"
                style={{ marginLeft: h.x }}
                initial={{ opacity: 0, y: 0 }}
                animate={
                  calm
                    ? { opacity: 1, y: -90 }
                    : { opacity: [0, 1, 0], transform: ['translateY(0px)', 'translateY(-130px)'] }
                }
                exit={{ opacity: 0 }}
                transition={{
                  duration: 2.2,
                  repeat: calm ? 0 : Infinity,
                  delay: h.delay,
                  ease: 'easeOut',
                }}
              >
                <Icon name="corazon" size={h.size + 4} />
              </motion.span>
            ))}
        </AnimatePresence>

        {/* Luz que sale de la caja abierta */}
        <motion.span
          aria-hidden
          className="absolute bottom-24 left-1/2 h-28 w-36 -translate-x-1/2 rounded-full bg-gold/50 blur-2xl"
          variants={{
            rest: { opacity: 0, scale: 0.6 },
            hover: { opacity: 0.25 },
            open: { opacity: 1, scale: 1 },
          }}
          transition={spring.soft}
        />

        {/* Cuerpo */}
        <span className="absolute bottom-2 left-1/2 h-28 w-40 -translate-x-1/2 rounded-t-md rounded-b-2xl bg-[linear-gradient(180deg,#f44e63,#c92f45)] shadow-[0_24px_40px_-12px_rgba(0,0,0,0.5)]">
          <span className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gold" />
        </span>

        {/* Tapa con moño */}
        <motion.span
          className="absolute bottom-[7.25rem] left-1/2 h-10 w-44 -translate-x-1/2"
          variants={{
            rest: { y: 0, rotate: 0, x: 0 },
            hover: { y: -12, rotate: -5, x: 0 },
            open: { y: -78, rotate: -20, x: -26 },
          }}
          transition={spring.bouncy}
        >
          <span className="absolute inset-0 rounded-lg bg-[linear-gradient(180deg,#ff6b7e,#f44e63)] shadow-md" />
          <span className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gold" />
          <motion.span
            aria-hidden
            className="absolute -top-7 left-1/2 flex -translate-x-1/2 items-end"
            animate={calm || open ? undefined : { rotate: [0, -6, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}
          >
            <span className="block h-8 w-9 -rotate-[28deg] rounded-[50%_50%_40%_60%] border-[6px] border-gold" />
            <span className="block h-8 w-9 rotate-[28deg] rounded-[50%_50%_60%_40%] border-[6px] border-gold" />
          </motion.span>
        </motion.span>
      </motion.button>

      <p className="mt-3 text-sm font-semibold text-white/60" aria-hidden>
        <EmojiText text={open ? '¡Sorpresa! 🎉' : 'Tocá la caja 👆'} />
      </p>
    </div>
  )
}
