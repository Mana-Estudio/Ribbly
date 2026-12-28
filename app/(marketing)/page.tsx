import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { experiences, homeFaqs, occasions, type FaqItem, type Occasion } from '@/content/home'
import { site, siteUrl } from '@/content/site'
import { formatARS } from '@/domain/money'
import { describeLifetime } from '@/domain/plans'
import { sponsorFor } from '@/domain/sponsors'
import type { SlideKind } from '@/slides/schemas'
import { buildShowcase } from '@/slides/showcase'
import { getThemeVersionConfig } from '@/server/catalog'
import { getCustomerHeroContext } from '@/server/customer/data'
import { getCustomerSession } from '@/server/customer/session'
import { getLiveSponsors } from '@/server/sponsors/repo'
import { getStorefront, type Storefront } from '@/server/storefront'
import { SponsorBand } from '@/ui/sponsors/SponsorUnits'
import { FinalCta } from './_home/FinalCta'
import { Hero } from './_home/Hero'
import { HowItWorks } from './_home/HowItWorks'
import { InsideRibbly } from './_home/InsideRibbly'
import { Pricing } from './_home/Pricing'
import { SectionHeading } from './_home/primitives'
import { StickyBuyBar } from './_home/StickyBuyBar'
import { themeEmoji, type HomeTheme } from './_home/theme-look'
import { ThemeShowcase } from './_home/ThemeShowcase'
import { Faq } from './ayuda/Faq'

export const dynamic = 'force-dynamic'

const TITLE = 'Ribbly · Regalo digital personalizado con fotos, música y juegos'

/** "desde $ 3.490" si hay planes; si no, el precio. */
function priceText(sf: Storefront) {
  const price = formatARS(sf.priceFromCents)
  return sf.plans.length > 1 ? `desde ${price}` : price
}

function faqsOf(sf: Storefront): FaqItem[] {
  return homeFaqs({
    price: priceText(sf),
    lifetime: describeLifetime(sf.lifetimeDays),
    plans: sf.plans.length > 1,
    passwordByPlan: sf.plans.some((p) => !p.allowPassword),
  })
}

/**
 * Las ocasiones del catálogo: las de la home cuya temática está publicada y
 * una por cada temática que el panel publicó y no tiene ocasión propia.
 */
function occasionsOf(themes: Storefront['themes']): Occasion[] {
  const published = new Set(themes.map((t) => t.slug))
  const covered = new Set(occasions.map((o) => o.theme))
  return [
    ...occasions.filter((o) => published.has(o.theme)),
    ...themes
      .filter((t) => !covered.has(t.slug))
      .map((t) => ({
        id: `tematica-${t.slug}`,
        emoji: themeEmoji(t.slug, t.listing.guide?.emoji),
        label: t.name,
        theme: t.slug,
        pitch: t.listing.subtitle || t.listing.guide?.text || t.description,
      })),
  ]
}

export async function generateMetadata(): Promise<Metadata> {
  const sf = await getStorefront()
  const description = `Un regalo digital con sus fotos, su canción, tu dedicatoria y juegos. Lo armás desde el celular y lo mandás por WhatsApp. Desde ${formatARS(sf.priceFromCents)}, pago único.`
  return {
    title: { absolute: TITLE },
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title: TITLE,
      description,
      url: '/',
      type: 'website',
      images: [
        {
          url: '/brand/ribbly-social.png',
          width: 1200,
          height: 630,
          alt: 'Ribbly, regalos digitales',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: TITLE,
      description,
      images: ['/brand/ribbly-social.png'],
    },
  }
}

/** Datos estructurados: la marca, el producto con su precio y las preguntas frecuentes. */
function structuredData(sf: Storefront, faqs: FaqItem[]) {
  const url = siteUrl()
  const absolute = (path: string) => (path.startsWith('http') ? path : `${url}${path}`)
  const prices = sf.plans.length
    ? sf.plans.map((p) => p.priceCents / 100)
    : sf.themes.map((t) => t.priceCents / 100)
  const low = prices.length ? Math.min(...prices) : sf.priceFromCents / 100
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${url}/#organizacion`,
        name: sf.business.name,
        url,
        logo: absolute('/brand/ribbly-logo.png'),
        email: site.emails.hello,
        sameAs: [sf.business.instagram?.url ?? site.social.instagram],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: sf.business.supportEmail,
          availableLanguage: 'es',
          ...(sf.business.whatsapp && { url: sf.business.whatsapp.url }),
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${url}/#sitio`,
        url,
        name: sf.business.name,
        inLanguage: 'es-AR',
        publisher: { '@id': `${url}/#organizacion` },
      },
      {
        '@type': 'Product',
        name: 'Ribbly · Regalo digital personalizado',
        description:
          'Regalo digital personalizado con fotos, dedicatoria, música y juegos. Se manda con un link y se abre desde el celular.',
        brand: { '@type': 'Brand', name: site.shortName },
        image: sf.themes.map((t) => absolute(t.listing.images[0]!)),
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'ARS',
          lowPrice: low,
          highPrice: prices.length ? Math.max(...prices) : low,
          offerCount: Math.max(sf.plans.length || sf.themes.length, 1),
          availability: sf.salesPaused
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
          url: absolute('/galeria'),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  }
}

export default async function HomePage() {
  const sf = await getStorefront()
  const session = await getCustomerSession()
  const [sponsors, heroCtx, configs] = await Promise.all([
    getLiveSponsors(),
    session ? getCustomerHeroContext(session.email) : Promise.resolve(null),
    // Ya las pidió el catálogo (getStorefront): salen de la caché del pedido.
    Promise.all(
      sf.themes.map(async (t) => ({
        slug: t.slug,
        config: await getThemeVersionConfig(t.versionId),
      })),
    ),
  ])
  // Las pantallas de verdad que pasan en el celular de la portada.
  const showcase = buildShowcase(configs)
  const homeOccasions = occasionsOf(sf.themes)
  const byPlans = sf.plans.length > 1
  const sample = sf.themes[0]
  const exampleHref = `/ejemplo/${sample?.slug ?? 'pareja'}` as Route
  const editorHref = `/ejemplo/${sample?.slug ?? 'pareja'}/personalizar` as Route
  const faqs = faqsOf(sf)

  const homeThemes: HomeTheme[] = sf.themes.map((t) => {
    // Con planes, cada temática se vende desde el plan más barato.
    return {
      slug: t.slug,
      name: t.name,
      description: t.description,
      color: t.listing.cardColor,
      tone: t.listing.cardTone,
      images: t.listing.images,
      features: t.listing.features,
      emoji: themeEmoji(t.slug, t.listing.guide?.emoji),
      // Sin formatear: lo muestra cada componente en la moneda elegida (ARS/USD).
      price: { cents: byPlans ? sf.priceFromCents : t.priceCents, from: byPlans },
    }
  })

  // Tres fotos para la demo de la galería: primero la principal de cada temática.
  const photos = [
    ...sf.themes.map((t) => t.listing.images[0]!),
    ...sf.themes.flatMap((t) => t.listing.images.slice(1)),
  ].slice(0, 3)

  // Las sorpresas que ninguna temática trae en el plan más simple llevan "Desde {plan}".
  const inCatalog = new Set(sf.screens.map((row) => row.kind))
  const fromPlan = Object.fromEntries(
    experiences.flatMap((e) => {
      const kinds = (e.kinds as readonly SlideKind[]).filter((k) => inCatalog.has(k))
      const tiers = kinds.map((k) => sf.kindFromPlan[k])
      return tiers.length && tiers.every((plan) => plan) ? [[e.id, tiers[0]!]] : []
    }),
  )
  const sponsor = sponsorFor(sponsors, 'home')

  const jsonLd = JSON.stringify(structuredData(sf, faqs)).replace(/</g, '\\u003c')

  return (
    <div className="overflow-x-clip bg-paper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <Hero
        themes={homeThemes}
        salesPaused={sf.salesPaused}
        userName={session?.name ?? null}
        hasPreviousPurchases={heroCtx?.hasPreviousPurchases ?? false}
        draft={heroCtx?.draft ?? null}
        showcase={showcase}
        occasions={homeOccasions}
      />
      <ThemeShowcase themes={homeThemes} occasions={homeOccasions} />
      <InsideRibbly
        photos={photos}
        exampleHref={exampleHref}
        maxScreens={sf.maxScreens}
        fromPlan={fromPlan}
      />
      <HowItWorks
        price={{ cents: sf.priceFromCents, from: byPlans }}
        sample={{
          name: homeThemes[0]?.name ?? 'Pareja',
          emoji: homeThemes[0]?.emoji ?? 'corazon-flechado',
        }}
      />
      <Pricing
        priceCents={sf.priceFromCents}
        lifetimeDays={sf.lifetimeDays.max}
        maxScreens={sf.maxScreens}
        plans={sf.plans}
        welcome={sf.welcome}
        editorHref={editorHref}
        salesPaused={sf.salesPaused}
      />
      {sponsor && (
        <section aria-label="Publicidad" className="bg-white px-4 pb-12 sm:px-8">
          <SponsorBand sponsor={sponsor} />
        </section>
      )}

      <section
        id="preguntas"
        aria-labelledby="preguntas-title"
        className="scroll-mt-20 bg-white px-5 pt-4 pb-16 sm:px-8 sm:pb-20"
      >
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={<span id="preguntas-title">Preguntas frecuentes</span>} />
          <Faq items={faqs} />
          <p className="mt-6 text-center text-ink/70">
            ¿Otra duda? Está en el{' '}
            <Link href="/ayuda" className="font-bold text-brand underline-offset-4 hover:underline">
              centro de ayuda
            </Link>{' '}
            o nos escribís por el chat.
          </p>
        </div>
      </section>

      <FinalCta priceCents={sf.priceFromCents} editorHref={editorHref} />
      <StickyBuyBar
        price={{ cents: sf.priceFromCents, from: byPlans }}
        salesPaused={sf.salesPaused}
        editorHref={editorHref}
      />
    </div>
  )
}
