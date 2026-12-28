import 'server-only'
import { Resend } from 'resend'
import { env } from '../env'
import { log } from '../log'
import type { MailContent } from './templates'

/**
 * Envío de mails. Con RESEND_API_KEY se manda por Resend; sin ella (desarrollo
 * y tests) queda en una bandeja en memoria (`devOutbox`).
 */

export interface OutgoingMail extends MailContent {
  to: string
  /**
   * Remitente opcional para segmentar por sector.
   * Ejemplos recomendados:
   *  - Regalos y compras: "Ribbly Regalos <regalos@ribbly.com.ar>"
   *  - Soporte y consultas: "Soporte Ribbly <ayuda@ribbly.com.ar>"
   *  - Contacto institucional: "Ribbly <hola@ribbly.com.ar>"
   *
   * Si no se especifica, toma automáticamente MAIL_FROM de las variables de entorno.
   */
  from?: string
  replyTo?: string
  /** Etiqueta para buscar el envío en el panel de Resend. */
  tag: string
}

export interface OutboxEntry extends OutgoingMail {
  sentAt: string
}

const globalOutbox = globalThis as unknown as { __boxieOutbox?: OutboxEntry[] }

export function devOutbox(): OutboxEntry[] {
  globalOutbox.__boxieOutbox ??= []
  return globalOutbox.__boxieOutbox
}

/**
 * Normaliza el remitente para cumplir con la API de Resend ("Nombre <email@dominio.com>" o "email@dominio.com").
 * Tolera comillas externas y agrega los signos <> si faltaron en las variables de entorno.
 */
function normalizeFrom(raw: string): string {
  const clean = raw
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim()
  if (clean.includes('<') && clean.includes('>')) return clean
  const match = clean.match(/^(.*?)\s+([^\s@]+@[^\s@]+\.[^\s@]+)$/)
  if (match && match[1] && match[2]) {
    return `${match[1].trim()} <${match[2].trim()}>`
  }
  return clean
}

let client: Resend | undefined

export async function sendMail(mail: OutgoingMail): Promise<{ id: string | null }> {
  const { RESEND_API_KEY, MAIL_FROM, MAIL_REPLY_TO } = env()

  if (!RESEND_API_KEY) {
    const outbox = devOutbox()
    outbox.unshift({ ...mail, sentAt: new Date().toISOString() })
    outbox.length = Math.min(outbox.length, 50)
    // En producción un mail que no sale es una compra sin link del editor: avisa.
    if (env().VERCEL_ENV === 'production') {
      log.error('Falta RESEND_API_KEY: el mail NO se mandó', undefined, { tag: mail.tag })
    } else {
      log.info('Mail sin mandar (sin RESEND_API_KEY)', { subject: mail.subject, tag: mail.tag })
    }
    return { id: null }
  }

  const fromAddress = normalizeFrom(mail.from ?? MAIL_FROM)
  client ??= new Resend(RESEND_API_KEY)
  const { data, error } = await client.emails.send({
    from: fromAddress,
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    replyTo: mail.replyTo ?? MAIL_REPLY_TO,
    tags: [{ name: 'type', value: mail.tag }],
  })
  if (error) throw new Error(`Resend: ${error.message}`)
  return { id: data?.id ?? null }
}
