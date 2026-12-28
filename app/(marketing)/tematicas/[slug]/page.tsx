import { Check, Play, Wand2 } from 'lucide-react'
import type { Metadata } from 'next'
import type { Route } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { describePlanContents, planContents } from '@/slides/plans'
import { upcomingEvents } from '@/domain/marketing/calendar'
import { cleanRecipient } from '@/domain/recipient'
import {
  getPublishedTheme,
  getThemeVersionConfig,
  getUrgencyOffer,
  listPublicPlans,
  listPublishedThemes,
} from '@/server/catalog'
import { HoverZoom, LiftLink } from '@/ui/LiftLink'
import { Reveal, Stagger, StaggerItem } from '@/ui/motion'
import { BuyBox } from './BuyBox'
import { ProductGallery } from './ProductGallery'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: PageProps<'/tematicas/[slug]'>): Promise<Metadata> {
  const theme = await getPublishedTheme((await params).slug)
  if (!theme) return { title: 'Temática no encontrada' }
  const title = `${theme.listing.title} ${theme.listing.highlight}`
  return {
    title,
    description: theme.listing.subtitle || theme.description,
    openGraph: { title, description: theme.listing.subtitle, images: [theme.listing.images[0]!] },
  }
}

export default async function ThemePage({ params, searchParams }: PageProps<'/tematicas/[slug]'>) {
  const { slug } = await params
  const { plan: planParam, para } = await searchParams
  // El nombre que escribieron en la home ("¿Para quién es?").
  const recipient = cleanRecipient(para)
  const [theme, all, offer, plans] = await Promise.all([
    getPublishedTheme(slug),
    listPublishedThemes(),
    getUrgencyOffer(),
    listPublicPlans(),
  ])
  if (!theme) notFound()

  // Qué incluye cada plan en esta temática (las pantallas dependen de la temática).
  const config = plans.length ? await getThemeVersionConfig(theme.versionId) : null
  const contents = config ? planContents(config, plans) : []
  const buyPlans = plans.map((p) => {
    const c = contents.find((x) => x.planSlug === p.slug)
    return {
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      priceCents: p.priceCents,
      compareAtCents: p.compareAtCents,
      highlighted: p.highlighted,
      summary: c ? describePlanContents(c) : p.tagline,
      days: p.limits.giftLifetimeDays,
    }
  })

  const others = all.filter((t) => t.id !== theme.id)

  // La fecha de esta temática, si ya se está acercando.
  const event = upcomingEvents(new Date(), 45).find(
    (e) => e.theme === theme.slug && e.daysUntil <= e.leadDays + 7,
  )
  const occasion = event ? { name: event.name, daysUntil: event.daysUntil } : null

  return (
    <div className="bg-[#f8f9fa]">
      <div className="flex w-full justify-center px-2.5 pt-[92px] lg:px-5 lg:pt-[116px]">
        <div className="flex w-full max-w-[980px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)] lg:flex-row">
          <ProductGallery images={theme.listing.images} alt={theme.listing.highlight} />

          <Stagger
            immediate
            delay={0.15}
            step={0.07}
            className="flex w-full flex-col justify-center gap-1 p-6 sm:p-8 lg:w-1/2 lg:px-10 lg:py-9"
          >
            <StaggerItem y={14}>
              <h1 className="mb-1.5 font-display text-[30px] leading-tight font-bold text-ink">
                {theme.listing.title} <span className="text-brand">{theme.listing.highlight}</span>
              </h1>
              {theme.listing.subtitle && (
                <p className="text-[0.95rem] text-neutral-500">{theme.listing.subtitle}</p>
              )}
              {recipient && (
                <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1.5 text-sm font-semibold text-brand-dark">
                  <span className="truncate">La Ribbly de {recipient}</span>
                </p>
              )}
            </StaggerItem>

            <StaggerItem y={14}>
              <BuyBox
                key={theme.slug}
                slug={theme.slug}
                name={theme.name}
                priceCents={theme.priceCents}
                plans={buyPlans}
                initialPlan={typeof planParam === 'string' ? planParam : null}
                recipient={recipient}
                occasion={occasion}
                offer={
                  offer
                    ? {
                        code: offer.code,
                        label: offer.label,
                        delaySeconds: offer.delaySeconds,
                        kind: offer.kind,
                        value: offer.value,
                      }
                    : null
                }
              >
                {theme.listing.features.length > 0 && (
                  <ul className="mt-1 mb-6 flex flex-col gap-2.5">
                    {theme.listing.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-3 text-[0.92rem] leading-snug text-neutral-700"
                      >
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                          <Check className="size-3.5" strokeWidth={3} aria-hidden />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
              </BuyBox>
            </StaggerItem>

            <StaggerItem y={14} className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <LiftLink
                href={`/ejemplo/${theme.slug}`}
                lift={3}
                className="group flex items-center gap-2.5 rounded-2xl border border-neutral-200 p-3 text-left text-sm leading-tight font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Play className="size-3.5 translate-x-px fill-current" aria-hidden />
                </span>
                <span>Ver cómo queda una Ribbly {theme.name}</span>
              </LiftLink>
              <LiftLink
                href={`/ejemplo/${theme.slug}/personalizar`}
                lift={3}
                className="group flex items-center gap-2.5 rounded-2xl border border-neutral-200 p-3 text-left text-sm leading-tight font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-white">
                  <Wand2 className="size-4" aria-hidden />
                </span>
                <span>Probá cómo se personaliza</span>
              </LiftLink>
            </StaggerItem>
          </Stagger>
        </div>
      </div>

      {others.length > 0 && (
        <section className="w-full px-5 pt-12 pb-20 text-center">
          <Reveal as="h2" className="mb-6 font-display text-2xl font-bold text-ink">
            Otras temáticas
          </Reveal>
          <Stagger className="flex flex-wrap justify-center gap-5" step={0.1}>
            {others.map((t) => (
              <StaggerItem key={t.id} y={30}>
                <LiftLink
                  href={`/tematicas/${t.slug}` as Route}
                  className="group relative block h-[220px] w-[165px] overflow-hidden rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(0,0,0,0.16)]"
                >
                  <HoverZoom className="absolute inset-0">
                    <Image
                      src={t.listing.images[0]!}
                      alt={t.listing.highlight}
                      fill
                      sizes="165px"
                      className="object-cover"
                    />
                  </HoverZoom>
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/75 to-transparent p-3 pt-10 text-left">
                    <h3 className="font-display text-base font-bold text-white">
                      {t.listing.highlight}
                    </h3>
                  </div>
                </LiftLink>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </div>
  )
}
