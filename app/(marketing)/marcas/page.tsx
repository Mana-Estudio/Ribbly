import type { Metadata } from 'next'
import { partnershipFormats } from '@/content/brands'
import { site } from '@/content/site'
import { SPONSOR_KIND_LABELS } from '@/domain/sponsors'
import { getLiveSponsors } from '@/server/sponsors/repo'
import { Emoji } from '@/ui/Icon'
import { SponsorMark } from '@/ui/sponsors/SponsorUnits'
import { PageIntro } from '../_components/PageIntro'
import { SectionHeading } from '../_home/primitives'
import { LeadForm } from './LeadForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Ribbly para marcas',
  description:
    'Publicidad en el sitio, una Ribbly con tu marca, campañas por fecha y regalos para empresas. Contanos de tu negocio y te pasamos una propuesta.',
  alternates: { canonical: '/marcas' },
}

export default async function BrandsPage() {
  const sponsors = await getLiveSponsors()
  const allies = sponsors.filter((s) => s.placements.includes('marcas'))

  return (
    <div className="bg-white pb-24">
      <PageIntro
        title="Ribbly para marcas"
        text="Si tenés un negocio o una marca, podemos hacer una Ribbly con vos. Estas son las formas en las que trabajamos."
      />

      <ul className="mx-auto grid max-w-5xl gap-4 px-5 sm:grid-cols-2 sm:px-8">
        {partnershipFormats.map((f) => (
          <li key={f.id} className="flex gap-4 rounded-3xl bg-paper/50 p-5 sm:p-6">
            <Emoji value={f.emoji} size={40} className="shrink-0" />
            <div>
              <h2 className="font-display text-xl leading-tight font-bold text-ink">{f.title}</h2>
              <p className="mt-1.5 leading-relaxed text-ink/70">{f.text}</p>
            </div>
          </li>
        ))}
      </ul>

      {allies.length > 0 && (
        <section
          id="aliados"
          aria-labelledby="aliados-title"
          className="scroll-mt-20 px-5 pt-16 sm:px-8"
        >
          <SectionHeading title={<span id="aliados-title">Marcas que ya están en Ribbly</span>} />
          <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-4">
            {allies.map((a) => (
              <li
                key={a.id}
                className="flex w-full items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-black/10 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]"
              >
                <SponsorMark sponsor={a} size={60} />
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-ink">
                    {a.url ? (
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="hover:text-brand"
                      >
                        {a.name}
                      </a>
                    ) : (
                      a.name
                    )}
                  </p>
                  <p className="text-sm text-ink/60">
                    {SPONSOR_KIND_LABELS[a.kind]}
                    {a.city && ` · ${a.city}`}
                  </p>
                  {a.offer && <p className="mt-1 text-sm text-ink/70">{a.offer}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        id="sumate"
        aria-labelledby="sumate-title"
        className="mx-auto max-w-3xl scroll-mt-20 px-5 pt-16 sm:px-8"
      >
        <SectionHeading
          title={<span id="sumate-title">Contanos de tu negocio</span>}
          text={
            <>
              Te respondemos por mail con una propuesta. También podés escribirnos a{' '}
              <a
                className="font-semibold text-brand underline-offset-4 hover:underline"
                href={`mailto:${site.emails.marketing}`}
              >
                {site.emails.marketing}
              </a>
              .
            </>
          }
        />
        <div className="rounded-[28px] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(42,36,51,0.4)] ring-1 ring-black/10 sm:p-9">
          <LeadForm />
        </div>
      </section>
    </div>
  )
}
