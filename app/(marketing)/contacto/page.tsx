import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { businessContact } from '@/domain/business'
import { getBusinessInfo } from '@/server/catalog'
import { Icon } from '@/ui/Icon'
import { Reveal, Stagger, StaggerItem } from '@/ui/motion'
import { SupportButton } from '@/ui/SupportButton'
import { PageIntro } from '../_components/PageIntro'
import { ContactForm } from './ContactForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contacto',
  description: 'Escribinos por chat, por mail o con el formulario.',
  alternates: { canonical: '/contacto' },
}

function Channel({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-4 rounded-3xl bg-white p-5 ring-1 ring-black/5">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{title}</p>
        <p className="text-sm text-ink/60">{text}</p>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  )
}

export default async function ContactPage() {
  const contact = businessContact(await getBusinessInfo(), 'Hola Ribbly, tengo una consulta')

  return (
    <div className="overflow-x-clip bg-paper/40 pb-24">
      <PageIntro
        title="Contacto"
        text="Por una compra o un problema con tu Ribbly, lo más rápido es el chat."
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
        <Stagger className="flex flex-col gap-4" step={0.08}>
          <StaggerItem>
            <div className="rounded-3xl bg-ink p-6 text-white">
              <p className="flex items-center gap-2 font-display text-2xl font-bold">
                <Icon name="mensaje" size={30} /> Chat de soporte
              </p>
              <p className="mt-1 text-sm text-white/70">
                Te responde una persona y te avisamos por mail cuando hay respuesta.
              </p>
              <SupportButton className="mt-4 w-full sm:w-auto" size="md">
                Abrir el chat
              </SupportButton>
            </div>
          </StaggerItem>
          {contact.whatsapp && (
            <StaggerItem>
              <Channel
                icon={<Icon name="mensaje" size={28} />}
                title="WhatsApp"
                text="Escribinos desde el celular."
              >
                <a
                  href={contact.whatsapp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand underline-offset-4 hover:underline"
                >
                  {contact.whatsapp.display}
                </a>
              </Channel>
            </StaggerItem>
          )}
          <StaggerItem>
            <Channel
              icon={<Icon name="carta-de-amor" size={28} />}
              title="Mail de soporte"
              text="Si preferís escribirnos por mail."
            >
              <a
                href={`mailto:${contact.supportEmail}`}
                className="font-semibold break-all text-brand underline-offset-4 hover:underline"
              >
                {contact.supportEmail}
              </a>
            </Channel>
          </StaggerItem>
          {contact.instagram && (
            <StaggerItem>
              <Channel
                icon={<Icon name="camara" size={28} />}
                title="Instagram"
                text="También respondemos por mensaje directo."
              >
                <a
                  href={contact.instagram.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand underline-offset-4 hover:underline"
                >
                  {contact.instagram.handle}
                </a>
              </Channel>
            </StaggerItem>
          )}
        </Stagger>

        <Reveal
          y={40}
          scale={0.97}
          delay={0.1}
          className="rounded-[30px] bg-white p-6 ring-1 ring-black/5 sm:p-10"
        >
          <h2 className="font-display text-2xl font-bold text-ink">Dejanos un mensaje</h2>
          <p className="mt-1 mb-6 text-sm text-ink/60">
            Para ventas, publicidad, prensa o cualquier otra consulta.
          </p>
          <ContactForm />
        </Reveal>
      </div>
    </div>
  )
}
