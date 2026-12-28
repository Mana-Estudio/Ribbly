import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'

/**
 * El encabezado de las páginas del sitio: título y bajada. Deja lugar para la
 * barra de navegación fija.
 */
export function PageIntro({
  title,
  text,
  children,
  className,
}: {
  title: ReactNode
  text?: ReactNode
  /** Lo que va debajo de la bajada (un buscador, botones). */
  children?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('px-5 pt-[112px] pb-8 sm:px-8 sm:pt-[132px] sm:pb-12', className)}>
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-[2.2rem] leading-[1.08] font-bold text-balance text-ink sm:text-5xl">
          {title}
        </h1>
        {text && (
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-ink/70">
            {text}
          </p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </header>
  )
}
