import type { Metadata, Route } from 'next'
import { MessageCard } from '@/ui/MessageCard'
import { ResultActions } from '../ResultActions'

export const metadata: Metadata = {
  title: 'Estado del pago',
  robots: { index: false },
}

interface Result {
  /** Nombre de ícono (src/domain/icons.ts). */
  emoji: string
  title: string
  text: string
  primary: { href: Route; label: string }
  support: { label: string; message: string }
}

const RETRY = { href: '/galeria' as Route, label: 'Volver a elegir mi Ribbly' }

/** Mercado Pago dijo que no: seguro que no se cobró. */
const REJECTED: Result = {
  emoji: 'pago',
  title: 'El pago no se completó',
  text: 'Mercado Pago rechazó el pago. Podés intentarlo de nuevo con otra tarjeta o medio de pago.',
  primary: RETRY,
  support: { label: '¿Te cobraron igual? Escribinos', message: 'Mi pago figura rechazado.' },
}

/** Volvió de Mercado Pago sin haber pagado. */
const UNFINISHED: Result = {
  emoji: 'pago',
  title: 'No terminaste el pago',
  text: 'Volviste de Mercado Pago sin completar la compra, así que no se cobró nada. Cuando quieras, la retomás.',
  primary: RETRY,
  support: { label: '¿Te cobraron igual? Escribinos', message: 'Intenté pagar y no se completó.' },
}

/**
 * No lo pudimos confirmar (falló la consulta a Mercado Pago o el pago necesita
 * revisión): puede estar cobrado, así que nunca se invita a pagar de nuevo.
 */
const UNCONFIRMED: Result = {
  emoji: 'cuenta-regresiva',
  title: 'Estamos confirmando tu pago',
  text: 'Todavía no pudimos confirmarlo con Mercado Pago. No vuelvas a pagar: si el cobro se hizo, en unos minutos te llega un mail con el link para armar tu Ribbly. Si en una hora no llegó, escribinos y lo resolvemos.',
  primary: { href: '/mi-ribbly', label: 'Buscar mi Ribbly' },
  support: {
    label: 'Escribirnos por este pago',
    message: 'Pagué y no me llegó el link de mi Ribbly.',
  },
}

function resultOf(reason: string | string[] | undefined): Result {
  if (reason === 'pago-rechazado') return REJECTED
  if (reason === undefined || reason === 'sin-datos') return UNFINISHED
  return UNCONFIRMED
}

export default async function ErrorPage({ searchParams }: PageProps<'/checkout/error'>) {
  const result = resultOf((await searchParams).razon)

  return (
    <div className="flex justify-center bg-[linear-gradient(180deg,#fff0f3_0%,#ffffff_45%)] px-5 pt-[130px] pb-24">
      <MessageCard emoji={result.emoji} title={result.title}>
        <p className="leading-relaxed text-ink/70">{result.text}</p>
        <ResultActions primary={result.primary} support={{ topic: 'pago', ...result.support }} />
      </MessageCard>
    </div>
  )
}
