/**
 * Textos de la home. El precio de la Ribbly NO vive acá: sale del catálogo (el
 * mismo que cobra el checkout).
 */

/**
 * Ocasiones que se eligen arriba de las temáticas. `theme` es el slug recomendado. Las temáticas que el panel publica y no están acá suman su
 * propia ocasión (con el emoji y la bajada de su ficha).
 */
export interface Occasion {
  id: string
  emoji: string
  label: string
  theme: string
  pitch: string
  /** El momento para regalarla, como lo dice la etiqueta al lado del celular de la portada. */
  moment?: string
}

export const occasions: readonly Occasion[] = [
  {
    id: 'aniversario',
    emoji: 'corazon-flechado',
    label: 'Aniversario',
    theme: 'pareja',
    moment: 'Para su aniversario',
    pitch: 'Fotos de ustedes, su canción y una carta que se abre como un sobre.',
  },
  {
    id: 'san-valentin',
    emoji: 'rosa',
    label: 'San Valentín',
    theme: 'pareja',
    moment: 'En San Valentín',
    pitch: 'Fotos, vales para canjear y una dedicatoria, listos para el 14 de febrero.',
  },
  {
    id: 'distancia',
    emoji: 'viaje',
    label: 'Amor a distancia',
    theme: 'pareja',
    moment: 'Aunque esté lejos',
    pitch: 'Le mandás el link y lo abre desde su celular, en otra ciudad o en otro país.',
  },
  {
    id: 'cumpleanos',
    emoji: 'torta',
    label: 'Cumpleaños',
    theme: 'cumpleanos',
    moment: 'Para su cumple',
    pitch: 'Una torta para soplar, deseos, juegos y sus fotos.',
  },
  {
    id: 'grupal',
    emoji: 'cotillon',
    label: 'Saludo grupal',
    theme: 'cumpleanos',
    moment: 'De parte de todos',
    pitch: 'Juntá fotos y mensajes de todos en un solo regalo.',
  },
  {
    id: 'amigo',
    emoji: 'acuerdo',
    label: 'Día del Amigo',
    theme: 'amistad',
    moment: 'Por el Día del Amigo',
    pitch: 'Selfies, anécdotas y ese tema que cantan a los gritos.',
  },
  {
    id: 'gracias',
    emoji: 'gracias',
    label: 'Para agradecer',
    theme: 'amistad',
    moment: 'Para decir gracias',
    pitch: 'Para decirle gracias a alguien que está siempre.',
  },
]

/**
 * Lo que trae una Ribbly (las pestañas con demos jugables). `kinds` son las
 * pantallas del regalo que la muestran (cambian según la temática): con
 * planes, la home dice desde qué plan viene.
 */
export const experiences = [
  {
    id: 'dedicatoria',
    kinds: ['story.dedication', 'story.card'],
    emoji: 'carta-de-amor',
    label: 'Dedicatoria',
    title: 'Una carta que se abre como un sobre',
    text: 'La escribís vos y puede llevar una foto. Se abre tocando el sobre.',
  },
  {
    id: 'fotos',
    kinds: ['story.dedication', 'story.moments'],
    emoji: 'camara',
    label: 'Fotos',
    title: 'Sus fotos, en polaroids',
    text: 'Las subís desde el celular y le ponés un texto a cada una.',
  },
  {
    id: 'cancion',
    kinds: ['media.song', 'media.mix'],
    emoji: 'musica',
    label: 'Su canción',
    title: 'La canción de ustedes',
    text: 'Pegás el link de YouTube del tema y suena adentro del regalo.',
  },
  {
    id: 'trivia',
    kinds: ['game.trivia', 'game.quiz'],
    emoji: 'trivia',
    label: 'Trivia',
    title: '¿Cuánto me conocés?',
    text: 'Las preguntas las escribís vos. Si acierta, gana el premio que elegiste.',
  },
  {
    id: 'jackpot',
    kinds: ['game.jackpot', 'game.slots'],
    emoji: 'tragamonedas',
    label: 'Tragamonedas',
    title: 'Un tragamonedas que siempre gana',
    text: 'Tira de la palanca y sale el premio que decidiste: una cena, una salida, lo que quieras.',
  },
  {
    id: 'cuponera',
    kinds: ['game.coupons', 'game.vouchers'],
    emoji: 'entrada',
    label: 'Cuponera',
    title: 'Vales para canjear',
    text: 'Un masaje, el desayuno en la cama, elegir la peli: los canjea cuando quiere.',
  },
] as const

export type ExperienceId = (typeof experiences)[number]['id']

/**
 * Cupón de bienvenida de la sección de precio. El descuento que se muestra
 * sale del cupón real (`getStorefront`): si en el panel se pausa, vence o se
 * borra, la home deja de ofrecerlo.
 *
 * Se ofrece el primero que esté vigente: RIBBLY10 apenas exista en el panel,
 * y mientras tanto el BOXIE10 de antes de la marca nueva (pausarlo cuando
 * RIBBLY10 ya esté creado).
 */
export const welcomeCoupon = { codes: ['RIBBLY10', 'BOXIE10'] } as const

export interface FaqItem {
  question: string
  answer: string
}

/** Lo que las respuestas necesitan saber del catálogo (lo decide el panel). */
export interface FaqContext {
  /** "desde $ 3.490" o "$ 4.990". */
  price: string
  /** "30 a 120 días" o "60 días". */
  lifetime: string
  /** Hay más de un plan a la venta. */
  plans: boolean
  /** Algún plan no permite ponerle clave al regalo. */
  passwordByPlan: boolean
}

/** Preguntas frecuentes de la home (también van como datos estructurados FAQPage). */
export function homeFaqs(ctx: FaqContext): FaqItem[] {
  const byPlan = ctx.plans && ctx.lifetime.includes(' a ')
  return [
    {
      question: '¿Qué es una Ribbly?',
      answer:
        'Es un regalo digital que se recorre como una historia: tiene fotos, una dedicatoria, su canción y juegos como trivia, tragamonedas y cuponera. Lo armás vos y se lo mandás con un link que se abre en el celular.',
    },
    {
      question: '¿Cuánto cuesta?',
      answer: ctx.plans
        ? `Hay planes ${ctx.price}. Es un pago único con Mercado Pago, sin suscripción ni costo de envío. Cada plan suma pantallas, juegos o días online.`
        : `${ctx.price.charAt(0).toUpperCase()}${ctx.price.slice(1)}, con todo incluido. Es un pago único con Mercado Pago, sin suscripción ni costo de envío.`,
    },
    {
      question: '¿Cómo se envía?',
      answer:
        'Cuando se acredita el pago entrás al editor y la personalizás. Al terminar la bloqueás y te damos un link para mandar por WhatsApp, por mail o por donde quieras.',
    },
    {
      question: '¿Sirve si la persona vive en otro país?',
      answer: `Sí. Solo necesita el link y conexión a internet (y la clave, si le pusiste una${ctx.passwordByPlan ? ': viene en los planes que la incluyen' : ''}).`,
    },
    {
      question: '¿Hay que descargar una app o crear una cuenta?',
      answer: 'No. Se arma y se abre desde el navegador, en el celular o en la computadora.',
    },
    {
      question: '¿Puedo probarla antes de comprar?',
      answer:
        'Sí. Podés ver un regalo de ejemplo completo y usar el editor gratis con tus textos y tus fotos.',
    },
    {
      question: '¿Puedo editarla después de pagar?',
      answer: `Sí, todas las veces que quieras hasta que la bloquees para regalar. Desde ese momento queda online ${ctx.lifetime}${byPlan ? ' (según el plan)' : ''} y la puede abrir cuantas veces quiera.`,
    },
  ]
}
