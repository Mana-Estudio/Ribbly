'use client'

import { LifeBuoy, RotateCw } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/ui/Button'
import { Icon } from '@/ui/Icon'
import { SupportButton } from '@/ui/SupportButton'

/**
 * El editor se rompió fuera de una slide (las slides tienen su SlideGuard).
 *
 * «Recargar» recarga la página entera a propósito: reintentar sin recargar
 * volvía a montar el editor con el borrador que había al abrir la página, y
 * el siguiente guardado automático pisaba lo que se había armado después.
 * Recargando, el editor arranca con lo último que se guardó.
 */
export function EditorCrash({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[linear-gradient(180deg,#fff0f3_0%,#ffffff_55%)] px-5 py-16 text-center">
      <Icon name="verguenza" size={80} />
      <h1 className="mt-5 max-w-lg font-display text-3xl leading-tight font-bold text-balance text-ink">
        Uy, el editor se trabó
      </h1>
      <p className="mt-3 max-w-md text-lg text-ink/65">
        Lo que ya se guardó está a salvo. Recargá para seguir desde ahí.
      </p>
      {error.digest && <p className="mt-2 font-mono text-xs text-ink/40">Código: {error.digest}</p>}
      <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
        <Button size="lg" onClick={() => window.location.reload()}>
          <RotateCw className="size-5" aria-hidden /> Recargar el editor
        </Button>
        <SupportButton
          variant="ghost"
          size="lg"
          detail={{
            topic: 'error',
            message: `El editor se trabó${error.digest ? ` (código ${error.digest})` : ''}.`,
          }}
        >
          <LifeBuoy className="size-5" aria-hidden /> Reportar el error
        </SupportButton>
      </div>
    </div>
  )
}
