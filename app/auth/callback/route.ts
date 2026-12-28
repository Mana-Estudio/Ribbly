import { NextResponse } from 'next/server'
import { createCustomerSupabase } from '@/server/customer/session'
import { safeNextPath } from '../../cuenta/login/safe-next'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createCustomerSupabase()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${safeNextPath(searchParams.get('next'))}`)
    }
  }

  // Si falló el intercambio de código, volvemos al login con error
  return NextResponse.redirect(`${origin}/cuenta/login?error=auth_callback_failed`)
}
