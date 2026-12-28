/**
 * Datos institucionales en un solo lugar. El dominio principal del proyecto
 * es ribbly.com.ar.
 */

export const site = {
  name: 'Ribbly',
  shortName: 'Ribbly',
  tagline: 'Regalos digitales con fotos, música y juegos, que se mandan por WhatsApp.',
  location: 'Buenos Aires, Argentina',
  instagramHandle: '@ribbly.app',
  emails: {
    /** Envíos automáticos: entrega de regalos, links de edición, avisos de apertura y cupones anuales */
    gifts: 'regalos@ribbly.com.ar',

    /** Atención al cliente y soporte: dudas con fotos, pagos, consultas de compradores y agasajados */
    help: 'ayuda@ribbly.com.ar',

    /** Contacto general e institucional: consultas de marcas, colaboraciones, empresas y prensa */
    hello: 'hola@ribbly.com.ar',

    /** Defensa del consumidor: obligatorio por ley en Argentina para botón de arrepentimiento y reclamos formales */
    complaints: 'reclamos@ribbly.com.ar',

    /** Marketing y creadoras: alianzas comerciales, afiliadas, influencers y sponsors */
    marketing: 'marketing@ribbly.com.ar',

    /** Búsquedas laborales y talento del equipo */
    jobs: 'rrhh@ribbly.com.ar',
  },
  social: {
    instagram: 'https://instagram.com/ribbly.app',
  },
  /**
   * Datos del responsable para los textos legales (Términos v2.0, 12/12/2026).
   * El domicilio fiscal completo no se publica: va en la factura y en la Data
   * Fiscal de ARCA (cláusula 1 de los Términos).
   */
  legal: {
    companyName: 'Agustín Ignacio Del Puerto',
    cuit: '20-42075149-5',
    taxStatus: 'Monotributo — Régimen Simplificado (Ley 24.977)',
    tradeNames: 'Ribbly · Boxie',
    jurisdiction: 'Provincia de Buenos Aires, República Argentina',
    /**
     * Versión vigente de los Términos: la muestra /legales/terminos y la
     * nombra el mail de compra (cláusula 3.5). Al cambiarla, actualizar
     * también el párrafo inicial de los Términos en legal.tsx.
     */
    termsVersion: '2.0',
    termsUpdated: '2026-12-12',
    /** Horario de atención (art. 6 de la Disposición 954/2025). */
    supportHours: 'de lunes a viernes, de 9:00 a 18:00 (hora de la República Argentina)',
    /** Link al formulario de Data Fiscal de ARCA (ex AFIP). Vacío = no se muestra. */
    dataFiscalUrl: '',
    dataFiscalImage: '',
  },
  consumerDefenseUrl: 'https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario',
} as const

/** URL pública del sitio (metadatos, links absolutos y datos estructurados). */
export function siteUrl(): string {
  // `||` y no `??`: una variable definida pero vacía también cae al valor por defecto.
  const url =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000')
  // Sin barra final: si la variable la trae, el sitemap armaba "//galeria".
  return url.replace(/\/+$/, '')
}

/** Cómo funciona una Ribbly, de la compra al regalo (home y checkout). */
export const howItWorks = [
  {
    icon: 'bag',
    title: 'Elegís y comprás',
    text: 'Elegís la temática, completás tus datos y pagás con Mercado Pago.',
  },
  {
    icon: 'mail',
    title: 'Recibís el acceso',
    text: 'Entrás al editor y te llega un mail con tu link para volver cuando quieras.',
  },
  {
    icon: 'pen',
    title: 'Personalizás',
    text: 'Cargás las fotos, la carta, su canción y los juegos. Vas viendo cómo queda.',
  },
  {
    icon: 'gift',
    title: 'Regalás',
    text: 'La bloqueás y le mandás el link por WhatsApp.',
  },
] as const

export type HowItWorksIcon = (typeof howItWorks)[number]['icon']

export type ContactArea = 'ayuda' | 'marketing' | 'comercial' | 'reclamos' | 'rrhh' | 'general'

export const contactAreas: { value: ContactArea; label: string; email: string }[] = [
  { value: 'ayuda', label: 'Ayuda con mi Ribbly', email: site.emails.help },
  { value: 'marketing', label: 'Publicidad y prensa', email: site.emails.marketing },
  { value: 'comercial', label: 'Ventas y empresas', email: site.emails.marketing },
  { value: 'reclamos', label: 'Reclamos y problemas técnicos', email: site.emails.complaints },
  { value: 'rrhh', label: 'Trabajar en Ribbly', email: site.emails.jobs },
  { value: 'general', label: 'Otra consulta', email: site.emails.hello },
]
