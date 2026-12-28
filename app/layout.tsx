import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { siteUrl } from '@/content/site'
import { AttributionTracker } from '@/ui/marketing/AttributionTracker'
import { MetaPixel } from '@/ui/marketing/MetaPixel'
import { MotionProvider, NoScriptReveal } from '@/ui/motion'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { fontVariables } from './fonts'
import './globals.css'

/** La "tarjeta social" del manual de marca: el logo, la frase y Rib. */
const SHARE_IMAGE = '/brand/ribbly-social.png'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Ribbly · Regalos digitales personalizados',
    template: '%s · Ribbly',
  },
  description:
    'Un regalo digital con tus fotos, tu dedicatoria, una canción y juegos. Lo armás vos y lo mandás por WhatsApp.',
  applicationName: 'Ribbly',
  openGraph: {
    siteName: 'Ribbly',
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: SHARE_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Ribbly · Regalos digitales que emocionan',
      },
    ],
  },
  twitter: { card: 'summary_large_image', images: [SHARE_IMAGE] },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#F44E63',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-AR" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <NoScriptReveal />
        <MotionProvider>{children}</MotionProvider>
        <Suspense fallback={null}>
          <AttributionTracker />
        </Suspense>
        <MetaPixel />
        <SpeedInsights />
      </body>
    </html>
  )
}
