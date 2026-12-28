import 'server-only'
import { cache } from 'react'
import { giftAvailability, type GiftAvailability } from '@/domain/boxie'
import {
  collectAssetIds,
  parseBuyerContent,
  readThemeConfig,
  salvageBuyerContent,
  type ParsedThemeConfig,
} from '@/slides/config'
import { applyPlan, planOfOrder } from './boxie-plan'
import { serviceDb, unwrap, unwrapMaybe } from './db/client'
import { env, siteUrl } from './env'
import { log } from './log'
import { sendMail } from './mail/send'
import { giftOpenedEmail } from './mail/templates'
import { toLifecycle } from './mappers'
import { signedMediaUrls } from './media'
import { verifyPassword } from './security/password'
import { expiresIn, sign, verify, type SignedPayload } from './security/signed'
import { hashToken, isWellFormedToken } from './security/tokens'

/**
 * El regalo: /g/<token>. El token es la credencial (docs/ARQUITECTURA.md
 * §3.3) y se resuelve siempre en el servidor. En el prototipo el link buscaba
 * la Ribbly en el localStorage del destinatario, donde nunca estaba.
 */

/** Las fotos del regalo se firman por unas horas: alcanza para recorrerlo entero. */
const GIFT_MEDIA_TTL_SECONDS = 6 * 60 * 60

export interface Gift {
  boxieId: string
  availability: GiftAvailability
  recipientName: string
  senderName: string
  expiresAt: string
  themeName: string
  versionId: string
  /** La orden (de ahí sale el plan: qué pantallas incluye el regalo). */
  orderId: string
  passwordHash: string | null
}

/** Cacheado por request: lo piden la página, su metadata y la imagen de Open Graph. */
export const findGift = cache(async (token: string): Promise<Gift | null> => {
  if (!isWellFormedToken(token)) return null
  const row = unwrapMaybe(
    await serviceDb()
      .from('boxies')
      .select(
        'id, order_id, status, locked_at, expires_at, recipient_name, sender_name, theme_version_id, gift_password_hash, order:orders(theme:themes(name))',
      )
      .eq('gift_token_hash', hashToken(token))
      .maybeSingle(),
    'regalo por token',
  )
  if (!row) return null
  return {
    boxieId: row.id,
    availability: giftAvailability(toLifecycle(row), new Date()),
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    expiresAt: row.expires_at,
    themeName: row.order?.theme?.name ?? 'Ribbly',
    versionId: row.theme_version_id,
    orderId: row.order_id,
    passwordHash: row.gift_password_hash,
  }
})

export interface GiftContent {
  config: ParsedThemeConfig
  data: {
    recipientName: string
    senderName: string
    content: Record<string, Record<string, unknown>>
    media: Record<string, string>
  }
}

export async function giftContent(gift: Gift): Promise<GiftContent> {
  const [version, rows, plan] = await Promise.all([
    serviceDb()
      .from('theme_versions')
      .select('config')
      .eq('id', gift.versionId)
      .single()
      .then((r) => unwrap(r, 'versión de la temática')),
    serviceDb()
      .from('boxie_content')
      .select('slide_key, props')
      .eq('boxie_id', gift.boxieId)
      .then((r) => unwrap(r, 'contenido del regalo')),
    planOfOrder(gift.orderId),
  ])
  const config = applyPlan(readThemeConfig(version.config), plan)
  const saved = {
    recipientName: gift.recipientName,
    senderName: gift.senderName,
    slides: Object.fromEntries(rows.map((r) => [r.slide_key, r.props])),
  }
  const parsed = parseBuyerContent(config, saved)
  if (!parsed.success) {
    // Un solo campo fuera de regla dejaba el regalo entero en blanco: se rescata
    // pantalla por pantalla y queda el aviso (sin el contenido: es privado).
    log.error('Un regalo tiene contenido que no valida: se muestra lo rescatable', undefined, {
      boxieId: gift.boxieId,
      campos: parsed.issues.map((issue) => issue.split(':')[0]).slice(0, 10),
    })
  }
  const content = parsed.success ? parsed.data : salvageBuyerContent(config, saved)
  const media = await signedMediaUrls(
    gift.boxieId,
    GIFT_MEDIA_TTL_SECONDS,
    collectAssetIds(content),
  )
  return {
    config,
    data: {
      recipientName: content.recipientName,
      senderName: content.senderName,
      content: content.slides,
      media,
    },
  }
}

export async function registerGiftOpen(boxieId: string): Promise<void> {
  const db = serviceDb()

  // 1. Consultar estado previo para saber si es la primera apertura
  const { data: boxie } = await db
    .from('boxies')
    .select(
      'id, first_opened_at, open_count, recipient_name, orders!inner(buyer_email, buyer_name)',
    )
    .eq('id', boxieId)
    .maybeSingle()

  const isFirstOpen =
    boxie && !boxie.first_opened_at && (boxie.open_count === 0 || boxie.open_count === null)

  // 2. Registrar en la base de datos
  unwrapMaybe(await db.rpc('register_gift_open', { p_boxie_id: boxieId }), 'apertura del regalo')

  // 3. Si es la primera apertura, notificar al comprador por correo en vivo
  if (isFirstOpen && boxie) {
    try {
      const order = Array.isArray(boxie.orders) ? boxie.orders[0] : boxie.orders
      const buyerEmail = (order as { buyer_email?: string } | null)?.buyer_email

      if (buyerEmail) {
        await sendMail({
          to: buyerEmail,
          tag: 'gift-opened',
          ...giftOpenedEmail({
            recipientName: boxie.recipient_name || 'Tu agasajado/a',
            accountUrl: siteUrl('/cuenta'),
          }),
        })

        log.info('Notificación de regalo abierto enviada al comprador', { boxieId })
      }
    } catch (err) {
      log.error('No se pudo enviar la notificación de apertura al comprador', err, { boxieId })
    }
  }
}

// ── Clave opcional ──────────────────────────────────────────────────────────
// Quien sabe la clave recibe una cookie firmada para esa Ribbly; si el
// comprador cambia la clave, la cookie deja de valer.

const ACCESS_MAX_AGE_SECONDS = 30 * 24 * 60 * 60

interface GiftAccess extends SignedPayload {
  purpose: 'gift'
  boxieId: string
  fp: string
}

const passwordFingerprint = (hash: string) => hash.slice(-16)

export function giftCookieName(boxieId: string): string {
  return `bx_gift_${boxieId.replace(/-/g, '').slice(0, 12)}`
}

export function giftCookieOptions() {
  return {
    httpOnly: true,
    secure: siteUrl().startsWith('https://'),
    sameSite: 'lax' as const,
    path: '/g',
    maxAge: ACCESS_MAX_AGE_SECONDS,
  }
}

export function hasGiftAccess(gift: Gift, cookieValue: string | undefined): boolean {
  if (!gift.passwordHash) return true
  const access = verify<GiftAccess>(cookieValue, 'gift', env().SESSION_SECRET)
  return access?.boxieId === gift.boxieId && access.fp === passwordFingerprint(gift.passwordHash)
}

/** Verifica la clave; si es correcta, devuelve el valor de la cookie de acceso. */
export async function unlockGift(gift: Gift, password: string): Promise<string | null> {
  if (!gift.passwordHash) return null
  if (!(await verifyPassword(password, gift.passwordHash))) return null
  return sign<GiftAccess>(
    {
      purpose: 'gift',
      boxieId: gift.boxieId,
      fp: passwordFingerprint(gift.passwordHash),
      exp: expiresIn(ACCESS_MAX_AGE_SECONDS),
    },
    env().SESSION_SECRET,
  )
}
