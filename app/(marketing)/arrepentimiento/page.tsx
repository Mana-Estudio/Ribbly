import type { Metadata } from 'next'
import { LegalRequestPage } from '../_components/LegalRequestPage'

export const metadata: Metadata = {
  title: 'Botón de arrepentimiento',
  description:
    'Arrepentite de tu compra dentro de los 10 días corridos, sin cuenta ni registro. Te damos el código del trámite en el momento.',
  alternates: { canonical: '/arrepentimiento' },
}

export default function ArrepentimientoPage() {
  return <LegalRequestPage request="arrepentimiento" />
}
