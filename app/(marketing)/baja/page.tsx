import type { Metadata } from 'next'
import { LegalRequestPage } from '../_components/LegalRequestPage'

export const metadata: Metadata = {
  title: 'Botón de baja de servicio',
  description:
    'Pedí la baja de tu Ribbly sin cuenta ni registro. Ribbly no tiene suscripciones: cada compra es un pago único.',
  alternates: { canonical: '/baja' },
}

export default function BajaPage() {
  return <LegalRequestPage request="baja" />
}
