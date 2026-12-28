'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Check, Eye, Gift } from 'lucide-react'
import type { Route } from 'next'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { couponDiscount } from '@/domain/coupons'
import { shortRecipient } from '@/domain/recipient'
import { ButtonLink } from '@/ui/Button'
import { cn } from '@/ui/cn'
import { Icon } from '@/ui/Icon'
import { useCurrency } from '@/ui/currency/CurrencyContext'
import { ease, spring } from '@/ui/motion'
import { useBottomBar } from '@/ui/use-bottom-bar'

/** Un plan tal como lo muestra la ficha (lo que incluye en esta temática). */
export interface BuyPlan {
  slug: string
  name: string
  tagline: string
  priceCents: number
  compareAtCents: number | null
  highlighted: boolean
  /** "14 pantallas · 5 para personalizar · 3 juegos". */
  summary: string
  days: number
}

interface Props {
  slug: string
  name: string
  priceCents: number
  offer: {
    code: string
    label: string
    delaySeconds: number
    kind: 'percent' | 'fixed'
    value: number
  } | null
  /** Planes a la venta (vacío = un solo precio, como antes). */
  plans?: BuyPlan[]
  /** El plan que viene elegido (de la home o /precios: ?plan=). */
  initialPlan?: string | null
  /** Para quién es (lo escribieron en la home): viaja al checkout. */
  recipient?: string
  /** La fecha de esta temática, si se acerca (del calendario comercial). */
  occasion?: { name: string; daysUntil: number } | null
  /** Lo que va entre el precio y el botón (la lista de características). */
  children?: ReactNode
}

/**
 * Precio y botón de compra. A los N segundos aparece la oferta de urgencia:
 * el monto que se muestra es el del cupón real, y el cupón viaja al checkout,
 * donde el servidor lo vuelve a validar (acá solo se muestra).
 *
 * En el celular, cuando el botón queda fuera de la pantalla, aparece una
 * barra fija abajo para comprar sin volver a subir.
 */
export function BuyBox({
  slug,
  name,
  priceCents: basePrice,
  offer,
  plans = [],
  initialPlan = null,
  recipient = '',
  occasion = null,
  children,
}: Props) {
  const [showOffer, setShowOffer] = useState(false)
  const [planSlug, setPlanSlug] = useState(
    () =>
      (
        plans.find((p) => p.slug === initialPlan) ??
        plans.find((p) => p.highlighted) ??
        plans[Math.floor(plans.length / 2)]
      )?.slug ?? null,
  )
  const plan = plans.find((p) => p.slug === planSlug) ?? null
  const priceCents = plan ? plan.priceCents : basePrice
  const cta = useRef<HTMLDivElement>(null)
  const ctaHidden = useOutOfView(cta)
  const bar = useRef<HTMLDivElement>(null)
  useBottomBar(bar, ctaHidden)
  const { formatPrice } = useCurrency()

  const delay = offer?.delaySeconds
  useEffect(() => {
    if (delay === undefined) return
    const timer = setTimeout(() => setShowOffer(true), delay * 1000)
    return () => clearTimeout(timer)
  }, [delay])

  const active = showOffer && offer
  const href =
    `/checkout?tematica=${slug}${plan ? `&plan=${plan.slug}` : ''}${active ? `&cupon=${offer.code}` : ''}${recipient ? `&para=${encodeURIComponent(recipient)}` : ''}` as Route
  const short = shortRecipient(recipient)
  const label = active
    ? `Quiero ${short ? `la Ribbly de ${short}` : 'mi Ribbly'} con descuento`
    : short
      ? `Quiero la Ribbly de ${short}`
      : 'Quiero mi Ribbly'
  const offerPrice = offer ? priceCents - couponDiscount(offer, priceCents) : priceCents
  const price = active ? offerPrice : priceCents

  return (
    <>
      {plans.length > 1 && (
        <PlanPicker plans={plans} value={planSlug} onChange={setPlanSlug} slug={slug} />
      )}
      <div className="mt-1 mb-3 flex min-h-12 flex-wrap items-baseline gap-x-3" aria-live="polite">
        <motion.span
          layout="position"
          className={cn(
            'relative font-display font-bold transition-[color,font-size] duration-500',
            active ? 'text-lg text-neutral-400' : 'text-[32px] text-ink',
          )}
          transition={spring.soft}
        >
          {formatPrice(priceCents)}
          <motion.span
            aria-hidden
            className="absolute top-1/2 left-0 h-0.5 w-full origin-left rounded-full bg-neutral-400"
            initial={false}
            animate={{ scaleX: active ? 1 : 0 }}
            transition={{ duration: 0.45, ease: ease.out, delay: active ? 0.15 : 0 }}
          />
        </motion.span>
        <AnimatePresence>
          {active && (
            <motion.span
              className="font-display text-[34px] font-bold text-brand"
              initial={{ opacity: 0, scale: 0.5, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ ...spring.bouncy, delay: 0.25 }}
            >
              {formatPrice(offerPrice)}
            </motion.span>
          )}
        </AnimatePresence>
        {!active && plans.length === 1 && plan?.compareAtCents && (
          <s className="text-lg text-neutral-400">{formatPrice(plan.compareAtCents)}</s>
        )}
      </div>
      {plans.length === 1 && plan && (
        <p className="-mt-2 mb-4 text-sm text-neutral-500">
          {plan.summary} · online {plan.days} días
        </p>
      )}

      {children}

      {occasion && (
        <p className="mb-3 flex items-start gap-2 rounded-2xl bg-canvas px-3.5 py-2.5 text-sm text-neutral-700">
          <Icon name="calendario" size={20} className="mt-px" />
          <span>
            <b className="text-ink">
              {occasion.daysUntil === 0
                ? `Hoy es ${occasion.name}`
                : occasion.daysUntil === 1
                  ? `${occasion.name} es mañana`
                  : `${occasion.name} en ${occasion.daysUntil} días`}
            </b>
            . Se manda al instante, así que llegás aunque la armes el mismo día.
          </span>
        </p>
      )}

      <div className="w-full" ref={cta}>
        <AnimatePresence initial={false}>
          {active && (
            <motion.div
              initial={{ opacity: 0, height: 0, scale: 0.9 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0 }}
              transition={spring.bouncy}
              className="origin-bottom"
            >
              <div className="mb-3 flex items-center gap-3 rounded-2xl border border-amber-300 bg-[#FFFBEA] p-3 text-left text-[#5d4037] shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
                <Icon name="regalo" size={28} />
                <p className="text-sm leading-tight">
                  Te sumamos un <strong>{offer.label}</strong>. Ya está aplicado al precio.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="relative">
          <ButtonLink
            href={href}
            block
            className="h-auto rounded-2xl py-4 text-center font-display text-lg leading-tight text-balance whitespace-normal"
          >
            <Gift className="size-5" aria-hidden /> {label}
          </ButtonLink>
        </div>
      </div>

      <AnimatePresence>
        {ctaHidden && (
          <motion.div
            ref={bar}
            className="fixed inset-x-3 z-30 lg:hidden"
            style={{ bottom: 'calc(var(--dock) + 12px)' }}
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={spring.gentle}
          >
            <div className="mx-auto flex max-w-md items-center gap-3 rounded-[22px] bg-white/95 p-2 pl-4 shadow-[0_18px_50px_rgba(42,36,51,0.22)] ring-1 ring-black/5 backdrop-blur">
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-xs font-semibold text-neutral-500">
                  Ribbly {name}
                  {plan ? ` · ${plan.name}` : ''}
                </p>
                <p className="font-display text-xl font-bold text-ink">{formatPrice(price)}</p>
              </div>
              <ButtonLink href={href} size="md" className="px-5">
                <Gift className="size-4" aria-hidden /> Quiero la mía
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/**
 * Elegir el plan: cada uno con lo que incluye en esta temática. La marca se
 * desliza al plan elegido y el precio de abajo lo acompaña.
 */
function PlanPicker({
  plans,
  value,
  onChange,
  slug,
}: {
  plans: BuyPlan[]
  value: string | null
  onChange(slug: string): void
  slug: string
}) {
  const { formatPrice } = useCurrency()
  return (
    <div className="mt-3 mb-4">
      <div role="radiogroup" aria-label="Elegí el plan" className="flex flex-col gap-2">
        {plans.map((p) => {
          const selected = p.slug === value
          return (
            <motion.button
              key={p.slug}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(p.slug)}
              className={cn(
                'relative flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-colors duration-200',
                selected ? 'border-brand' : 'border-neutral-200 hover:border-brand/40',
              )}
              whileTap={{ scale: 0.98 }}
              transition={spring.snappy}
            >
              {selected && (
                <motion.span
                  layoutId={`plan-bg-${slug}`}
                  className="absolute inset-0 rounded-[14px] bg-brand-soft"
                  transition={spring.soft}
                />
              )}
              <span
                className={cn(
                  'relative grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors',
                  selected ? 'border-brand bg-brand text-white' : 'border-neutral-300',
                )}
                aria-hidden
              >
                {selected && <Check className="size-3" strokeWidth={3.5} />}
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  {p.name}
                  {p.highlighted && (
                    <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
                      Recomendado
                    </span>
                  )}
                </span>
                <span className="block text-xs text-neutral-500">
                  {p.summary} · online {p.days} días
                </span>
              </span>
              <span className="relative shrink-0 text-right">
                <span className="block font-display text-lg font-bold text-ink">
                  {formatPrice(p.priceCents)}
                </span>
                {p.compareAtCents && (
                  <span className="block text-xs text-neutral-400 line-through">
                    {formatPrice(p.compareAtCents)}
                  </span>
                )}
              </span>
            </motion.button>
          )
        })}
      </div>
      {value && (
        <Link
          href={`/ejemplo/${slug}?plan=${value}` as Route}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
        >
          <Eye className="size-3.5" aria-hidden /> Ver qué incluye este plan
        </Link>
      )}
    </div>
  )
}

/** true cuando el elemento salió de la pantalla (arranca en false: sin parpadeo al cargar). */
function useOutOfView(ref: RefObject<HTMLElement | null>) {
  const [out, setOut] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setOut(!entry!.isIntersecting), {
      rootMargin: '0px 0px -40px 0px',
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return out
}
