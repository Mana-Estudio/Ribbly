import { howItWorks, type HowItWorksIcon } from '@/content/site'
import type { IconName } from '@/domain/icons'
import { Icon } from '@/ui/Icon'
import { SectionHeading } from './primitives'

const ICONS: Record<HowItWorksIcon, IconName> = {
  bag: 'compras',
  mail: 'carta-de-amor',
  pen: 'escribir',
  gift: 'regalo',
}

/** Los pasos, de la compra al regalo. */
export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-title"
      className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20"
    >
      <SectionHeading title={<span id="como-funciona-title">Cómo funciona</span>} />
      <ol className="mx-auto grid max-w-6xl gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {howItWorks.map((step, i) => (
          <li key={step.title} className="flex gap-4 lg:flex-col lg:gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white ring-1 ring-black/5">
              <Icon name={ICONS[step.icon]} size={34} />
            </span>
            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                {i + 1}. {step.title}
              </h3>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-ink/70">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
