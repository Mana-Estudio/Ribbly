import type { Metadata, Route } from 'next'
import { redirect } from 'next/navigation'
import { getCustomerSession } from '@/server/customer/session'
import { CustomerLoginScreen } from './CustomerLoginScreen'
import { safeNextPath } from './safe-next'

export const metadata: Metadata = {
  title: 'Entrar a mi cuenta',
  robots: { index: false, follow: false },
}

export default async function CustomerLoginPage(props: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const session = await getCustomerSession()
  const searchParams = await props.searchParams
  const next = typeof searchParams.next === 'string' ? searchParams.next : '/cuenta'

  if (session) {
    // `//otro-sitio.com` también empieza con "/": sería una redirección afuera.
    redirect(safeNextPath(next) as Route)
  }

  return (
    <CustomerLoginScreen
      nextUrl={next}
      // El link del mail venció o se abrió en otro navegador (/auth/callback). Antes se volvía
      // a esta pantalla sin decir por qué.
      initialError={
        searchParams.error
          ? 'Ese link ya no sirve o se abrió en otro navegador. Pedí uno nuevo.'
          : null
      }
    />
  )
}
