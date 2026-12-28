import type { FaqItem } from './home'

/**
 * El centro de ayuda (/ayuda): preguntas por tema. Las respuestas que
 * dependen de lo que se decide en el panel (planes, días online, fotos,
 * clave, cupón) reciben esos datos: nunca prometen un número fijo.
 */

export interface HelpContext {
  /** "desde $ 3.490" o "$ 4.990". */
  price: string
  /** Hay más de un plan a la venta. */
  plans: boolean
  /** "30 a 120 días" o "60 días". */
  lifetime: string
  /** Sin bloquear, días que se puede editar desde la compra. */
  editWindowDays: number
  /** Tope de fotos del plan más completo. */
  maxPhotos: number
  /** Algún plan no permite clave. */
  passwordByPlan: boolean
  /** El cupón de bienvenida vigente ("RIBBLY10 · 10% OFF"), si hay. */
  welcome: { code: string; discount: string } | null
}

export interface HelpCategory {
  id: string
  emoji: string
  title: string
  items: FaqItem[]
}

export function helpCategories(ctx: HelpContext): HelpCategory[] {
  const byPlan = ctx.plans && ctx.lifetime.includes(' a ')
  return [
    {
      id: 'comprar',
      emoji: 'compras',
      title: 'Comprar',
      items: [
        {
          question: '¿Qué es una Ribbly?',
          answer:
            'Es un regalo digital que se ve como las historias de Instagram: pantallas con tus fotos, tu dedicatoria, una canción y juegos. La armás vos y se la mandás con un link que se abre desde el celular.',
        },
        {
          question: '¿Cuánto cuesta?',
          answer: ctx.plans
            ? `Hay planes ${ctx.price}, con pago único. Cambian las pantallas, los juegos, las fotos y los días online. Los comparás en "Precios".`
            : `Sale ${ctx.price} en cualquier temática, con pago único y todo incluido.`,
        },
        {
          question: '¿Cómo se paga? ¿Es seguro?',
          answer:
            'Pagás con Mercado Pago: tarjeta de crédito, débito o dinero en cuenta. El pago se hace en su sitio: nosotros no vemos los datos de tu tarjeta.',
        },
        {
          question: '¿Tienen descuentos?',
          answer: ctx.welcome
            ? `Sí: con el código ${ctx.welcome.code} tenés ${ctx.welcome.discount} en tu primera Ribbly. Lo cargás en el checkout.`
            : 'Por ahora no hay ninguno vigente. Si tenés un cupón, lo cargás en el checkout.',
        },
        {
          question: '¿Puedo probarla antes de comprar?',
          answer:
            'Sí. Podés ver un ejemplo completo y probar el editor gratis, con tus textos y tus fotos. Lo que cargues en la prueba queda guardado en tu navegador.',
        },
      ],
    },
    {
      id: 'personalizar',
      emoji: 'escribir',
      title: 'Personalizar',
      items: [
        {
          question: '¿Cómo recibo el acceso después de pagar?',
          answer:
            'Apenas se acredita el pago entrás directo al editor, y además te llega un mail con tu link personal de edición. Si lo perdiste, pedilo de nuevo en "Ya compré: entrar a mi Ribbly" con el mail que usaste al comprar.',
        },
        {
          question: '¿Puedo editarla después de pagar?',
          answer: `Sí, todas las veces que quieras hasta que la bloquees para regalar. Se guarda sola mientras escribís. Tenés ${ctx.editWindowDays} días desde la compra para terminarla.`,
        },
        {
          question: '¿Cuántas fotos puedo subir?',
          answer: ctx.plans
            ? `Hasta ${ctx.maxPhotos} en el plan más completo; cada plan tiene su tope.`
            : `Hasta ${ctx.maxPhotos}.`,
        },
        {
          question: '¿Puedo seguir desde otro dispositivo?',
          answer: 'Sí. Abrí el link de tu mail en el otro dispositivo y seguís donde quedaste.',
        },
      ],
    },
    {
      id: 'regalar',
      emoji: 'regalo',
      title: 'Regalar',
      items: [
        {
          question: '¿Cómo se la mando?',
          answer:
            'Cuando está lista, la bloqueás para regalar y te damos un link único para mandarle por WhatsApp, mail o donde quieras.',
        },
        {
          question: '¿La persona que la recibe necesita una clave?',
          answer: ctx.passwordByPlan
            ? 'No hace falta: el link es único y no se puede adivinar. En los planes que la incluyen, podés agregarle una clave opcional y pasársela vos.'
            : 'No hace falta: el link es único y no se puede adivinar. Si querés, podés agregarle una clave opcional desde el editor y pasársela vos.',
        },
        {
          question: '¿Sirve como regalo a distancia?',
          answer: 'Sí. La puede abrir desde cualquier lugar: solo necesita el link e internet.',
        },
        {
          question: '¿Hay que descargar una app o crear una cuenta?',
          answer: 'No. Se arma y se abre desde el navegador, en el celular o en la computadora.',
        },
      ],
    },
    {
      id: 'despues',
      emoji: 'cuenta-regresiva',
      title: 'Después de regalarla',
      items: [
        {
          question: '¿Cuánto tiempo queda disponible el regalo?',
          answer: `${ctx.lifetime}${byPlan ? ' según el plan' : ''}, contados desde que la bloqueás para regalar (no desde la compra). Mientras tanto la puede abrir todas las veces que quiera.`,
        },
        {
          question: '¿Puedo cambiar algo después de bloquearla?',
          answer:
            'No desde el editor. Si se te pasó un error importante (un nombre mal escrito, por ejemplo), escribinos por el chat de ayuda y lo revisamos.',
        },
      ],
    },
    {
      id: 'problemas',
      emoji: 'ayuda',
      title: 'Problemas',
      items: [
        {
          question: 'Perdí el link para editar mi regalo',
          answer:
            'Entrá a "Ya compré: entrar a mi Ribbly", poné el mail con el que compraste y te mandamos un link nuevo (el anterior deja de funcionar, por seguridad).',
        },
        {
          question: 'Pagué pero no me llegó el mail',
          answer:
            'Revisá spam y promociones. Si en unos minutos no aparece, pedilo de nuevo en "Ya compré: entrar a mi Ribbly" o abrí el chat de ayuda con el mail de la compra y lo resolvemos.',
        },
        {
          question: 'El regalo no abre o pide una clave',
          answer:
            'Fijate que el link esté completo (a veces se corta al copiarlo). Si tiene clave, te la tiene que pasar quien te la regaló. Si sigue sin abrir, escribinos por el chat de ayuda con el código de tu regalo.',
        },
        {
          question: 'Encontré un error en el sitio',
          answer:
            'Abrí el chat de ayuda, elegí "Encontré un error" y contanos qué pasó. Nos llega con la página y el dispositivo desde donde escribís.',
        },
      ],
    },
    {
      id: 'privacidad',
      emoji: 'candado',
      title: 'Privacidad',
      items: [
        {
          question: '¿Quién puede ver mi regalo?',
          answer:
            'Solo quien tenga el link del regalo, que no se puede adivinar ni aparece en buscadores. El link para editarla es otro: no se lo pases a nadie.',
        },
        {
          question: '¿Qué hacen con mis fotos?',
          answer:
            'Se guardan en un almacenamiento privado y solo se muestran dentro de tu regalo. No las usamos para nada más. El detalle está en la Política de Privacidad.',
        },
      ],
    },
  ]
}
