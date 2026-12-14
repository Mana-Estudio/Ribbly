import { NextResponse } from 'next/server'
import { z } from 'zod'
import { site } from '@/content/site'
import { parseAttributionPayload } from '@/domain/marketing/attribution'
import { getPublicSettings } from '@/server/catalog'
import { quoteCheckout } from '@/server/checkout'
import { serviceDb, unwrap } from '@/server/db/client'
import { env, siteUrl } from '@/server/env'
import { log } from '@/server/log'
import { marketingRepo } from '@/server/marketing/repo'
import { createPreference, toMpDate } from '@/server/mercadopago'
import { applyPaymentNotice } from '@/server/payments'
import { clientIp, rateLimit } from '@/server/rate-limit'

/**
 * La preferencia de MP vence a las 48 h: una orden pendiente no se puede pagar
 * meses después al precio (o con el cupón) de entonces. Un pago en efectivo ya
 * generado sigue su propio vencimiento y el webhook lo aplica igual.
 */
const PREFERENCE_TTL_MS = 48 * 60 * 60 * 1000

const Body = z.object({
  tematica: z.string().regex(/^[a-z0-9-]{1,60}$/),
  cupon: z.string().max(40).optional().nullable(),
  nombre: z.string().min(2).max(120),
  email: z.string().email().max(254),
  telefono: z.string().max(40).optional().nullable(),
  plan: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional()
    .nullable(),
  // El origen de la visita (se valida aparte: si no sirve, la compra sigue igual).
  atribucion: z.unknown().optional(),
  // La casilla de los Términos (el checkout no deja pagar sin tildarla). Opcional
  // para no frenar a una pestaña abierta antes del deploy que todavía no la manda:
  // esa orden queda sin versión, como las anteriores.
  terminos: z.literal(true).optional(),
})

/** Guarda de dónde vino la orden. Nunca frena el pago. */
async function saveAttribution(orderId: string, raw: unknown) {
  const payload = parseAttributionPayload(raw)
  if (!payload) return
  try {
    await (await marketingRepo()).saveAttribution(orderId, payload)
  } catch (error) {
    log.warn('No se pudo guardar el origen de la orden', {
      orderId,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

/**
 * Crea una orden en la base y una preferencia en Mercado Pago (o aprueba directo en modo fake).
 * Devuelve la URL a la que redirigir al comprador.
 */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 })
  }

  if (
    !rateLimit(`preference:${clientIp(request.headers)}`, { limit: 10, windowMs: 10 * 60 * 1000 })
  ) {
    return NextResponse.json(
      { error: 'Demasiados intentos. Esperá unos minutos.' },
      { status: 429 },
    )
  }

  const { tematica, cupon, nombre, email, telefono, plan, atribucion, terminos } = parsed.data

  try {
    const result = await quoteCheckout(tematica, cupon, plan)
    if (!result) return NextResponse.json({ error: 'Esa temática no existe.' }, { status: 404 })
    if ((await getPublicSettings()).salesPaused) {
      return NextResponse.json(
        { error: 'Las ventas están pausadas por un rato. Probá más tarde.' },
        { status: 409 },
      )
    }

    const { theme, quote } = result
    const provider = env().PAYMENTS_PROVIDER

    // El cupón ya viene validado en la cotización (con su id).
    const couponId = quote.coupon?.id ?? null
    const couponCode = quote.coupon?.code ?? null

    // Crear la orden (estado 'pending'; se actualiza a 'paid' cuando llegue el aviso).
    const order = unwrap(
      await serviceDb()
        .from('orders')
        .insert({
          theme_id: theme.id,
          theme_version_id: theme.versionId,
          currency: 'ARS',
          list_price_cents: quote.listPriceCents,
          discount_cents: quote.discountCents,
          amount_cents: quote.totalCents,
          coupon_id: couponId,
          coupon_code: couponCode,
          buyer_name: nombre,
          buyer_email: email,
          buyer_phone: telefono ?? null,
          payment_provider: provider === 'fake' ? 'fake' : 'mercadopago',
          // Qué Términos aceptó y cuándo (cláusula 3.5; migración 20261214120000).
          ...(terminos
            ? {
                terms_version: site.legal.termsVersion,
                terms_accepted_at: new Date().toISOString(),
              }
            : {}),
          // Solo con planes (la columna llega con la migración del panel).
          ...(result.plan ? { plan_id: result.plan.id } : {}),
        })
        .select('id')
        .single(),
      'crear orden',
    )
    await saveAttribution(order.id, atribucion)

    // Bypass para órdenes gratuitas (cupón 100% OFF u otro descuento total):
    // Mercado Pago no acepta unit_price=0, así que procesamos directo como "free".
    if (quote.totalCents === 0) {
      const payment = await applyPaymentNotice({
        orderId: order.id,
        provider: 'free',
        paymentId: `free-${order.id}`,
        status: 'approved',
        amountCents: 0,
        currency: 'ARS',
        source: 'checkout',
      })
      if (!payment.created || !payment.links) {
        // El cupón se quedó sin cupo entre la cotización y la compra (u otro rechazo).
        log.warn('Orden gratuita no entregada', { orderId: order.id, outcome: payment.outcome })
        return NextResponse.json(
          {
            error:
              payment.outcome === 'coupon_exhausted'
                ? 'Ese cupón ya alcanzó su límite de usos.'
                : 'No pudimos completar la compra. Probá de nuevo.',
          },
          { status: 409 },
        )
      }
      return NextResponse.json({ initPoint: payment.links.editor })
    }

    // Bypass de desarrollo: si PAYMENTS_PROVIDER=fake, aprobamos la orden directo.
    if (provider === 'fake') {
      const payment = await applyPaymentNotice({
        orderId: order.id,
        provider: 'fake',
        paymentId: `fake-${Date.now()}`,
        status: 'approved',
        amountCents: quote.totalCents,
        currency: 'ARS',
        source: 'checkout',
      })
      return NextResponse.json({ initPoint: payment.links?.editor || siteUrl('/editor') })
    }

    // Crear la preferencia en Mercado Pago.
    const returnBase = siteUrl('/api/checkout/return')
    const isHttps = returnBase.startsWith('https://')

    const preference = await createPreference({
      items: [
        {
          id: result.plan ? `${theme.slug}:${result.plan.slug}` : theme.slug,
          title: `Ribbly ${theme.name}${result.plan ? ` · ${result.plan.name}` : ''}`,
          description: 'Regalo digital interactivo',
          category_id: 'others',
          quantity: 1,
          // MP trabaja en pesos (no centavos).
          unit_price: quote.totalCents / 100,
          currency_id: 'ARS',
        },
      ],
      payer: {
        name: nombre,
        email,
        ...(telefono ? { phone: { number: telefono } } : {}),
      },
      // Mercado Pago bloquea URLs HTTP y dominios locales (localhost/127.0.0.1) en Checkout Pro.
      // Solo se envían si la URL base es HTTPS (por ejemplo con ngrok o en staging/producción).
      ...(isHttps
        ? {
            back_urls: {
              success: returnBase,
              failure: returnBase,
              pending: returnBase,
            },
            auto_return: 'approved' as const,
            notification_url: siteUrl('/api/webhooks/mercadopago'),
          }
        : {}),
      external_reference: order.id,
      statement_descriptor: 'RIBBLY',
      expires: true,
      expiration_date_from: toMpDate(new Date(Date.now() - 60_000)),
      expiration_date_to: toMpDate(new Date(Date.now() + PREFERENCE_TTL_MS)),
    })

    // Guardar el preference_id para trazabilidad.
    await serviceDb().from('orders').update({ mp_preference_id: preference.id }).eq('id', order.id)

    // Siempre init_point: las credenciales de prueba actuales (APP_USR- de un usuario de
    // prueba) pagan en el checkout normal y en el sandbox fallan. sandbox_init_point es el
    // flujo viejo de los tokens TEST-: solo con MP_SANDBOX=true.
    const initPoint =
      env().MP_SANDBOX === 'true'
        ? preference.sandbox_init_point || preference.init_point
        : preference.init_point

    return NextResponse.json({ initPoint })
  } catch (error) {
    log.error('No se pudo crear la preferencia de pago', error)
    return NextResponse.json(
      { error: 'No pudimos crear el pago. Intentá de nuevo en unos segundos.' },
      { status: 500 },
    )
  }
}
