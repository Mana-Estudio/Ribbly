'use client'

import { RotateCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Button, ButtonLink } from '@/ui/Button'

/** La cuenta no pudo leer los datos: se dice, en vez de mostrar que no hay regalos. */
export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-5 py-16 text-center">
      <h1 className="font-display text-3xl font-bold text-ink">No pudimos cargar tu cuenta</h1>
      <p className="mt-3 max-w-md text-neutral-600">
        Tus regalos siguen guardados. Probá de nuevo; si sigue pasando, escribinos.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-neutral-500">Código: {error.digest}</p>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={() => reset()}>
          <RotateCcw className="size-4" aria-hidden /> Reintentar
        </Button>
        <ButtonLink href="/soporte" variant="secondary">
          Escribir a soporte
        </ButtonLink>
      </div>
    </div>
  )
}
