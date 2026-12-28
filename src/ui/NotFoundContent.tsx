import { Gift, Home, LifeBuoy } from 'lucide-react'
import { ButtonLink } from './Button'
import { Icon } from './Icon'
import { SupportButton } from './SupportButton'

/** "No encontramos esa página": las salidas más útiles (inicio, galería y avisar del link roto). */
export function NotFoundContent() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-5 pt-[120px] pb-20 text-center">
      <Icon name="regalo" size={104} large />
      <h1 className="mt-6 max-w-xl font-display text-4xl leading-tight font-bold text-balance text-ink sm:text-5xl">
        No encontramos esa página
      </h1>
      <p className="mt-4 max-w-md text-lg text-ink/70">
        Puede que haya cambiado de lugar. Si llegaste desde el link de un regalo, fijate que esté
        completo.
      </p>
      <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
        <ButtonLink href="/" size="lg">
          <Home className="size-5" aria-hidden /> Ir al inicio
        </ButtonLink>
        <ButtonLink href="/galeria" variant="white" size="lg">
          <Gift className="size-5 text-brand" aria-hidden /> Ver las temáticas
        </ButtonLink>
        <SupportButton
          variant="ghost"
          size="lg"
          detail={{ topic: 'error', message: 'Encontré un link que no funciona.' }}
        >
          <LifeBuoy className="size-5" aria-hidden /> Avisar del link roto
        </SupportButton>
      </div>
    </div>
  )
}
