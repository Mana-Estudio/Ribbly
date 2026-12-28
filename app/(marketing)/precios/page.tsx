import { Gift, Wand2 } from 'lucide-react'
import type { Metadata, Route } from 'next'
import { OTHER_GROUP, moduleBlurbs, moduleGroups } from '@/content/pricing'
import { screenName } from '@/content/screens'
import { formatARS } from '@/domain/money'
import { describeLifetime } from '@/domain/plans'
import { sponsorFor } from '@/domain/sponsors'
import { getThemeVersionConfig, listPublicPlans } from '@/server/catalog'
import { getLiveSponsors } from '@/server/sponsors/repo'
import { contentSlides, isStructural, planContents } from '@/slides/plans'
import { isThreadKind } from '@/slides/ribbly/thread'
import { slideDefinitions } from '@/slides/schemas'
import { getStorefront, type Storefront } from '@/server/storefront'
import { ButtonLink } from '@/ui/Button'
import { Money } from '@/ui/currency/Money'
import { Reveal } from '@/ui/motion'
import { SponsorBand } from '@/ui/sponsors/SponsorUnits'
import { PageIntro } from '../_components/PageIntro'
import { SectionHeading } from '../_home/primitives'
import { themeEmoji } from '../_home/theme-look'
import { PlanPromises } from '../_plans/PlanCards'
import { PlanComparison, type ComparisonGroup } from '../_plans/PlanComparison'
import { Faq } from '../ayuda/Faq'
import type { QuotePlan, QuoteTheme } from './builder-types'
import { QuoteBuilder } from './QuoteBuilder'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const sf = await getStorefront()
  const tiered = sf.plans.length > 1
  return {
    title: tiered ? 'Planes y precios' : 'Precio',
    description: tiered
      ? `Los planes de Ribbly, desde ${formatARS(sf.priceFromCents)}, con pago único. Compará pantallas, juegos, fotos y días online de cada uno.`
      : `Una Ribbly sale ${formatARS(sf.priceFromCents)}, con pago único y todo incluido.`,
    alternates: { canonical: '/precios' },
  }
}

/** La tabla: primero las pantallas (desde qué plan viene cada una), después los límites. */
function comparisonOf(sf: Storefront): ComparisonGroup[] {
  const rank = new Map(sf.plans.map((p, i) => [p.slug, i]))
  // Dos tipos de pantalla con el mismo nombre (las dos trivias) son una sola fila: vale el
  // primer plan que trae alguna.
  const screens = new Map<string, { key: string; emoji: string; label: string; from: number }>()
  for (const row of sf.screens) {
    const name = screenName(row.kind, slideDefinitions[row.kind].label)
    const from = rank.get(row.fromPlan) ?? 0
    const same = screens.get(name.label)
    if (same) same.from = Math.min(same.from, from)
    else screens.set(name.label, { key: row.kind, emoji: name.emoji, label: name.label, from })
  }
  return [
    {
      title: 'Pantallas del regalo',
      rows: [...screens.values()].map(({ from, ...row }) => ({
        ...row,
        cells: sf.plans.map((_, i) => i >= from),
      })),
    },
    {
      title: 'Límites y opciones',
      rows: [
        {
          key: 'pantallas',
          label: 'Pantallas en total',
          cells: sf.plans.map((p) => String(p.screens)),
        },
        {
          key: 'modulos',
          label: 'Pantallas que completás vos',
          cells: sf.plans.map((p) => String(p.modules)),
        },
        {
          key: 'fotos',
          emoji: 'cuadro',
          label: 'Fotos propias',
          cells: sf.plans.map((p) => (p.maxPhotos > 0 ? `Hasta ${p.maxPhotos}` : false)),
        },
        {
          key: 'clave',
          emoji: 'candado',
          label: 'Clave para abrirla',
          cells: sf.plans.map((p) => p.allowPassword),
        },
        {
          key: 'dias',
          emoji: 'cuenta-regresiva',
          label: 'Días online',
          cells: sf.plans.map((p) => `${p.days} días`),
        },
      ],
    },
  ]
}

function faqsOf(sf: Storefront) {
  const tiered = sf.plans.length > 1
  const lifetime = describeLifetime(sf.lifetimeDays)
  return [
    ...(tiered
      ? [
          {
            question: '¿Qué cambia entre un plan y otro?',
            answer:
              'La cantidad de pantallas, juegos, fotos y días online. Cada plan incluye todo lo de los anteriores. El precio no cambia según la temática.',
          },
          {
            question: '¿Puedo cambiar de plan después de comprar?',
            answer:
              'El plan se elige al comprar. Si te equivocaste, escribinos por el chat de ayuda antes de bloquear la Ribbly y lo vemos.',
          },
        ]
      : []),
    {
      question: '¿Cuánto tiempo queda online?',
      answer: `${lifetime}${tiered ? ' según el plan' : ''}, contados desde que la bloqueás para regalar.`,
    },
    {
      question: '¿Hay que pagar algo más después?',
      answer:
        'No. Es un pago único con Mercado Pago (tarjeta de crédito, débito o dinero en cuenta). No es una suscripción.',
    },
    ...(sf.welcome
      ? [
          {
            question: '¿Tienen descuentos?',
            answer: `Sí: con el código ${sf.welcome.code} tenés ${sf.welcome.discount} en tu primera Ribbly. Lo cargás en el checkout.`,
          },
        ]
      : []),
  ]
}

export default async function PricingPage({ searchParams }: PageProps<'/precios'>) {
  const [sf, rawPlans, params, sponsors] = await Promise.all([
    getStorefront(),
    listPublicPlans(),
    searchParams,
    getLiveSponsors(),
  ])
  const tiered = sf.plans.length > 1
  const configs = await Promise.all(sf.themes.map((t) => getThemeVersionConfig(t.versionId)))

  // Sin planes, un plan "de la casa" con el precio y los límites de siempre.
  const plans: QuotePlan[] = sf.plans.length
    ? sf.plans.map((p) => ({
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        color: p.color,
        highlighted: p.highlighted,
        priceCents: p.priceCents,
        compareAtCents: p.compareAtCents,
        days: p.days,
        maxPhotos: p.maxPhotos,
        allowPassword: p.allowPassword,
      }))
    : [
        {
          slug: '',
          name: 'Ribbly',
          tagline: '',
          color: '#F44E63',
          highlighted: true,
          priceCents: sf.priceFromCents,
          compareAtCents: null,
          days: sf.lifetimeDays.max,
          maxPhotos: sf.maxPhotos,
          allowPassword: true,
        },
      ]

  const themes: QuoteTheme[] = sf.themes.flatMap((t, i) => {
    const config = configs[i]
    if (!config) return []
    // Qué trae la temática en cada plan (o entera, sin planes).
    const byPlan = rawPlans.length
      ? planContents(config, rawPlans).map((c) => c.slides)
      : [config.slides]
    const seen = new Set<string>()
    const modules = byPlan.flatMap((slides, from) =>
      slides.flatMap((s) => {
        if (
          isStructural(s.kind) ||
          isThreadKind(s.kind) ||
          s.kind.startsWith('connector.') ||
          seen.has(s.kind)
        )
          return []
        seen.add(s.kind)
        const name = screenName(s.kind, slideDefinitions[s.kind].label)
        return [
          {
            kind: s.kind,
            from,
            emoji: name.emoji,
            label: name.label,
            blurb: moduleBlurbs[s.kind] ?? '',
            group: moduleGroups.find((g) => g.kinds.includes(s.kind))?.id ?? OTHER_GROUP.id,
          },
        ]
      }),
    )
    return [
      {
        slug: t.slug,
        name: t.name,
        emoji: themeEmoji(t.slug, t.listing.guide?.emoji),
        color: t.listing.cardColor,
        image: t.listing.images[0] ?? '',
        priceCents: t.priceCents,
        modules,
        screens: byPlan.map((slides) => contentSlides(slides).length),
        games: byPlan.map(
          (slides) =>
            slides.filter(
              (s) => slideDefinitions[s.kind].category === 'game' && s.kind !== 'connector.gamer',
            ).length,
        ),
      },
    ]
  })

  const recommendedIndex = Math.max(
    0,
    plans.findIndex((p) => p.slug === sf.recommended?.slug),
  )
  const sponsor = sponsorFor(sponsors, 'precios')
  const sample = sf.themes[0]?.slug ?? 'pareja'
  const editorHref = `/ejemplo/${sample}/personalizar` as Route
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null

  return (
    <div className="overflow-x-clip bg-paper pb-24">
      <PageIntro
        title={tiered ? 'Planes y precios' : 'Precio'}
        text={
          tiered ? (
            <>
              Marcá lo que querés que traiga y te decimos qué plan necesitás. Pago único, desde{' '}
              <Money cents={sf.priceFromCents} />.
            </>
          ) : (
            <>
              Pago único de <Money cents={sf.priceFromCents} />, con todo incluido. Sale lo mismo en
              cualquier temática.
            </>
          )
        }
      />

      {themes.length > 0 ? (
        <section aria-label="Cotizador" className="px-4 sm:px-8">
          <QuoteBuilder
            themes={themes}
            plans={plans}
            groups={[...moduleGroups, OTHER_GROUP]}
            tiered={tiered}
            recommendedIndex={recommendedIndex}
            initialTheme={one(params.tematica)}
            initialPlan={one(params.plan)}
            welcome={sf.welcome}
            salesPaused={sf.salesPaused}
          />
        </section>
      ) : (
        <Reveal className="mx-auto max-w-md rounded-[30px] bg-white p-8 text-center ring-1 ring-black/5">
          <p className="font-display text-5xl font-bold text-ink">
            <Money cents={sf.priceFromCents} />
          </p>
          <ButtonLink href="/galeria" size="lg" block className="mt-6">
            <Gift className="size-5" aria-hidden /> Elegir mi Ribbly
          </ButtonLink>
        </Reveal>
      )}

      {tiered && sf.screens.length > 0 && (
        <section aria-labelledby="comparar-title" className="px-4 pt-20 sm:px-8 sm:pt-24">
          <SectionHeading
            title={<span id="comparar-title">Qué trae cada plan</span>}
            text="Cada plan incluye todo lo de los anteriores."
          />
          <PlanComparison
            plans={sf.plans}
            groups={comparisonOf(sf)}
            caption="Comparación de los planes de Ribbly: pantallas, fotos, clave y días online"
          />
          <PlanPromises />
        </section>
      )}

      {sponsor && (
        <section aria-label="Publicidad" className="px-4 pt-20 sm:px-8 sm:pt-24">
          <SponsorBand sponsor={sponsor} />
        </section>
      )}

      <section
        aria-labelledby="precios-preguntas"
        className="mx-auto mt-20 grid max-w-6xl grid-cols-1 gap-10 px-5 sm:mt-24 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16"
      >
        <div>
          <SectionHeading
            align="left"
            title={<span id="precios-preguntas">Preguntas frecuentes</span>}
            text="Si te queda alguna otra, escribinos por el chat de ayuda."
            className="lg:mb-8"
          />
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <ButtonLink href="/galeria" size="lg">
              <Gift className="size-5" aria-hidden /> Elegir mi Ribbly
            </ButtonLink>
            <ButtonLink href={editorHref} variant="white" size="lg">
              <Wand2 className="size-5 text-brand" aria-hidden /> Probar gratis
            </ButtonLink>
          </div>
        </div>
        <Faq items={faqsOf(sf)} />
      </section>
    </div>
  )
}
