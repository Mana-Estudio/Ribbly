import Link from 'next/link'
import type { ReactNode } from 'react'
import { site } from '@/content/site'
import type { SupportRequest } from '@/domain/support'
import { LegalRequestForm } from './LegalRequestForm'
import { PageIntro } from './PageIntro'

const help = site.emails.help

const COPY: Record<
  SupportRequest,
  { title: string; text: string; points: ReactNode[]; clause: string }
> = {
  arrepentimiento: {
    title: 'Botón de arrepentimiento',
    text: 'Tenés 10 días corridos desde la compra para arrepentirte, sin explicar por qué y sin costo. No hace falta cuenta ni registrarte.',
    points: [
      <>
        <strong>Si todavía no entraste al editor</strong> de la Ribbly que compraste, te devolvemos
        el 100% por el mismo medio de pago. Usar el editor de prueba gratis no cuenta.
      </>,
      <>
        <strong>Si ya entraste al editor o la bloqueaste</strong>, la Ribbly se considera
        personalizada y ya entregada, y la ley no obliga a reintegrarla (art. 1116 del Código Civil
        y Comercial). Igual podés mandar el pedido: lo revisamos.
      </>,
      <>
        Apenas lo enviás te damos el <strong>código de identificación del trámite</strong> en
        pantalla y por mail.
      </>,
    ],
    clause: 'cláusula 11',
  },
  baja: {
    title: 'Botón de baja de servicio',
    text: 'Ribbly no tiene suscripciones ni cobros que se renueven: cada compra es un pago único y no se te va a volver a cobrar. Si igual querés pedir la baja, hacelo acá, sin cuenta ni registro.',
    points: [
      <>
        Si querés que borremos tu Ribbly y sus fotos antes de que venza, también lo podés pedir acá.
        Quien la recibió deja de poder abrirla.
      </>,
      <>
        Si compraste hace 10 días o menos y querés que te devolvamos la plata, usá el{' '}
        <Link href="/arrepentimiento">botón de arrepentimiento</Link>.
      </>,
      <>
        Apenas lo enviás te damos el <strong>código de identificación del trámite</strong> en
        pantalla y por mail.
      </>,
    ],
    clause: 'cláusulas 10.6 y 11.9',
  },
}

/** Las páginas de los botones de arrepentimiento y de baja (Disposición 954/2025). */
export function LegalRequestPage({ request }: { request: SupportRequest }) {
  const copy = COPY[request]
  return (
    <div className="overflow-x-clip bg-[linear-gradient(180deg,#fff0f3_0%,#ffffff_45%)] pb-24">
      <PageIntro eyebrow="Trámites" title={copy.title} text={copy.text} />

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
        <div className="space-y-4">
          <ul className="space-y-3">
            {copy.points.map((point, i) => (
              <li
                key={i}
                className="rounded-3xl bg-white p-5 text-[0.95rem] leading-relaxed text-ink/75 ring-1 ring-black/5 [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_strong]:text-ink"
              >
                {point}
              </li>
            ))}
          </ul>
          <p className="px-1 text-sm leading-relaxed text-ink/60">
            También podés pedirlo por el chat del sitio o escribiendo a{' '}
            <a href={`mailto:${help}`} className="font-semibold break-all text-brand underline">
              {help}
            </a>
            . Detalle en los{' '}
            <Link href="/legales/terminos" className="font-semibold text-brand underline">
              Términos y Condiciones
            </Link>{' '}
            ({copy.clause}).
          </p>
        </div>

        <div className="rounded-[24px] bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/5 sm:p-8">
          <LegalRequestForm request={request} />
        </div>
      </div>
    </div>
  )
}
