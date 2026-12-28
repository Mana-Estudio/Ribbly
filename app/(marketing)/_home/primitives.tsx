import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'

/** Encabezado de sección: título y bajada. */
export function SectionHeading({
  title,
  text,
  dark = false,
  align = 'center',
  className,
}: {
  title: ReactNode
  text?: ReactNode
  dark?: boolean
  align?: 'center' | 'left'
  className?: string
}) {
  return (
    <div
      className={cn(
        'mb-8 max-w-2xl sm:mb-10',
        align === 'center' ? 'mx-auto text-center' : 'text-center lg:text-left',
        className,
      )}
    >
      <h2
        className={cn(
          'font-display text-3xl leading-[1.1] font-bold text-balance sm:text-[2.6rem]',
          dark ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {text && (
        <p
          className={cn(
            'mt-3 text-base leading-relaxed text-pretty sm:text-lg',
            dark ? 'text-white/70' : 'text-ink/70',
          )}
        >
          {text}
        </p>
      )}
    </div>
  )
}

/** Un celular: el marco de las vistas previas de Ribbly. */
export function PhoneFrame({
  children,
  className,
  label,
}: {
  children: ReactNode
  className?: string
  /** Si es solo una imagen (no se puede tocar), su descripción. */
  label?: string
}) {
  return (
    <div
      className={cn(
        'relative isolate aspect-[9/19] overflow-hidden rounded-[44px] border-[7px] border-[#16131a] bg-ink shadow-[0_50px_90px_-25px_rgba(42,36,51,0.55)]',
        className,
      )}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <span
        aria-hidden
        className="absolute top-2 left-1/2 z-40 h-[18px] w-[74px] -translate-x-1/2 rounded-full bg-[#16131a]"
      />
      {children}
    </div>
  )
}
