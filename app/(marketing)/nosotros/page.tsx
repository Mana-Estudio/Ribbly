import type { Metadata, Route } from 'next'
import Image from 'next/image'
import { founders } from '@/content/about'
import { getStorefront } from '@/server/storefront'
import { ButtonLink } from '@/ui/Button'
import { PageIntro } from '../_components/PageIntro'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Ribbly es un proyecto argentino de Agustín del Puerto, Santiago Almirón y Damián Coronel. Hacemos regalos digitales con fotos, música y juegos.',
  alternates: { canonical: '/nosotros' },
}

export default async function AboutPage() {
  const sf = await getStorefront()
  const sample = sf.themes[0]?.slug ?? 'pareja'

  return (
    <div className="bg-white pb-24">
      <PageIntro
        title="Quiénes somos"
        text="Ribbly lo hacemos Agustín, Santiago y Damián desde Buenos Aires."
      />

      <ul className="mx-auto grid max-w-3xl gap-4 px-5 sm:grid-cols-3 sm:px-8">
        {founders.map((f) => (
          <li
            key={f.name}
            className="flex items-center gap-4 rounded-3xl bg-paper/50 p-5 sm:flex-col sm:py-7 sm:text-center"
          >
            <span
              aria-hidden
              className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full font-display text-xl font-bold text-ink sm:size-20 sm:text-2xl"
              style={{ backgroundColor: f.color }}
            >
              {f.photo ? (
                <Image src={f.photo} alt="" fill sizes="80px" className="object-cover" />
              ) : (
                f.initials
              )}
            </span>
            <span>
              <span className="block font-display text-lg leading-tight font-bold text-ink">
                {f.name}
              </span>
              <span className="block text-sm text-ink/60">Cofundador</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-12 max-w-2xl space-y-4 px-5 text-lg leading-relaxed text-ink/75 sm:px-8">
        <h2 className="font-display text-2xl font-bold text-ink">Qué hacemos</h2>
        <p>
          Una Ribbly es un regalo que se recorre en el celular, con las fotos, la música y las
          palabras de quien lo manda. Nosotros hacemos las temáticas, los juegos y el editor; lo que
          va adentro lo ponés vos.
        </p>
        <p>
          El chat de ayuda y los mails los contestamos nosotros. Si algo no te funcionó o se te
          ocurre una idea, escribinos.
        </p>
        <div className="flex flex-col gap-3 pt-4 sm:flex-row">
          <ButtonLink href="/contacto" size="lg">
            Escribinos
          </ButtonLink>
          <ButtonLink href={`/ejemplo/${sample}` as Route} variant="white" size="lg">
            Ver una Ribbly de ejemplo
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
