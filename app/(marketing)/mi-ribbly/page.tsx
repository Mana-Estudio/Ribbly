import type { Metadata } from 'next'
import type { IconName } from '@/domain/icons'
import { Icon } from '@/ui/Icon'
import { Reveal, Stagger, StaggerItem } from '@/ui/motion'
import { SupportButton } from '@/ui/SupportButton'
import { PageIntro } from '../_components/PageIntro'
import { RecoverForm } from './RecoverForm'

export const metadata: Metadata = {
  title: 'Entrar a mi regalo',
  description:
    'Recuperá el link para editar tu regalo o el de la entrega: te lo mandamos al mail con el que compraste.',
  alternates: { canonical: '/mi-ribbly' },
}

const STEPS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'carta-de-amor',
    title: 'Buscá el mail de la compra',
    text: 'Te llega apenas se acredita el pago, con el asunto "¡Gracias por tu compra!".',
  },
  {
    icon: 'escribir',
    title: 'Tocá "Personalizar mi regalo"',
    text: 'El link es personal: se abre en cualquier dispositivo, sin usuario ni clave.',
  },
  {
    icon: 'buscar',
    title: '¿No lo encontrás?',
    text: 'Pedilo de nuevo acá con tu mail y te mandamos uno nuevo.',
  },
]

/**
 * Acceso del comprador. El editor se abre con el link personal que llega por
 * mail después de pagar (ya no hay "ID + clave" como en el prototipo); si se
 * perdió, se pide de nuevo con el mail de la compra.
 */
export default function MyRibblyPage() {
  return (
    <div className="overflow-x-clip bg-paper/40 pb-24">
      <PageIntro
        title="Entrar a mi regalo"
        text="Tu regalo se edita con el link personal que te mandamos por mail. Si lo perdiste, te lo reenviamos."
      />

      <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <Stagger as="ol" className="space-y-4" step={0.08}>
          {STEPS.map(({ icon, title, text }, i) => (
            <StaggerItem
              as="li"
              key={title}
              className="flex items-start gap-4 rounded-3xl bg-white p-5 ring-1 ring-black/5"
            >
              <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft">
                <Icon name={icon} size={28} />
                <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <span>
                <span className="block font-semibold text-ink">{title}</span>
                <span className="mt-0.5 block text-sm text-ink/60">{text}</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="space-y-5">
          <Reveal y={30} className="rounded-[30px] bg-white p-6 ring-1 ring-black/5 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-ink">Pedir el link de nuevo</h2>
            <p className="mt-1 mb-5 text-sm text-ink/60">
              Te mandamos el acceso de tus regalos vigentes: el link para editar los que todavía
              armás y el de los que ya bloqueaste.
            </p>
            <RecoverForm />
          </Reveal>
          <Reveal
            delay={0.1}
            className="flex flex-col gap-4 rounded-3xl bg-ink p-6 text-white sm:flex-row sm:items-center"
          >
            <Icon name="ayuda" size={40} />
            <p className="flex-1 text-sm text-white/75">
              <strong className="block text-base text-white">¿Algo no funciona?</strong>
              Escribinos por el chat y te ayuda una persona del equipo.
            </p>
            <SupportButton size="sm" detail={{ topic: 'boxie' }}>
              Necesito ayuda
            </SupportButton>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
