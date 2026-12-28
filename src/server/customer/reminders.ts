import 'server-only'
import type { User } from '@supabase/supabase-js'
import { serviceDb } from '../db/client'
import { log } from '../log'
import { sendMail } from '../mail/send'
import { specialDateReminderEmail } from '../mail/templates'
import { siteUrl } from '../env'

export interface SpecialDateRecord {
  id: string
  recipientName: string
  occasion: string
  day: number
  month: number
  year?: number
  notes?: string
  createdAt: string
  lastNotifiedYear?: number
}

export interface CustomerSpecialDate extends SpecialDateRecord {
  daysUntil: number
  /** Año en que cae la próxima (en diciembre, el 5 de enero es del año que viene). */
  nextYear: number
  nextDateFormatted: string
  status: 'today' | 'urgent' | 'soon' | 'later'
}

const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/**
 * Calcula los días faltantes para la próxima ocurrencia de la fecha anual
 * tomando como referencia la hora oficial de Argentina.
 */
export function calculateNextOccurrence(
  day: number,
  month: number,
  now = new Date(),
): {
  daysUntil: number
  nextYear: number
  nextDateFormatted: string
  status: 'today' | 'urgent' | 'soon' | 'later'
} {
  // Ajustar a hora argentina (UTC-3)
  const arOffsetMs = -3 * 60 * 60 * 1000
  const arNow = new Date(now.getTime() + arOffsetMs + now.getTimezoneOffset() * 60000)

  const currentYear = arNow.getFullYear()
  const todayAtMidnight = new Date(currentYear, arNow.getMonth(), arNow.getDate())

  let target = new Date(currentYear, month - 1, day)
  if (target < todayAtMidnight) {
    target = new Date(currentYear + 1, month - 1, day)
  }

  const diffMs = target.getTime() - todayAtMidnight.getTime()
  const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24))

  const monthName = MONTH_NAMES[month - 1] ?? ''
  const nextDateFormatted = `${day} de ${monthName}`

  let status: 'today' | 'urgent' | 'soon' | 'later' = 'later'
  if (daysUntil === 0) status = 'today'
  else if (daysUntil <= 10) status = 'urgent'
  else if (daysUntil <= 30) status = 'soon'

  return { daysUntil, nextYear: target.getFullYear(), nextDateFormatted, status }
}

/**
 * Topes de las fechas especiales. Viven en `user_metadata`, que el propio
 * usuario puede escribir desde el navegador con la clave pública: el servidor
 * no puede confiar en lo que haya ahí. Sin topes, alguien cargaba miles de
 * fechas y el cron le mandaba miles de mails (cuota de Resend y reputación
 * del dominio).
 */
export const MAX_SPECIAL_DATES = 30
const MAX_REMINDERS_PER_USER_PER_RUN = 3
const MAX_NAME = 80
const MAX_OCCASION = 40

/** Obtiene las fechas especiales del usuario ordenadas por cercanía */
export function getCustomerSpecialDates(user?: User | null): CustomerSpecialDate[] {
  if (!user || !user.user_metadata) return []

  const rawList = user.user_metadata.special_dates
  if (!Array.isArray(rawList)) return []

  const dates: CustomerSpecialDate[] = []

  for (const item of rawList.slice(0, MAX_SPECIAL_DATES)) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.id !== 'string' ||
      typeof item.recipientName !== 'string' ||
      typeof item.day !== 'number' ||
      typeof item.month !== 'number'
    ) {
      continue
    }

    const { daysUntil, nextYear, nextDateFormatted, status } = calculateNextOccurrence(
      item.day,
      item.month,
    )

    dates.push({
      id: item.id,
      recipientName: item.recipientName.slice(0, MAX_NAME),
      occasion:
        typeof item.occasion === 'string' ? item.occasion.slice(0, MAX_OCCASION) : 'Cumpleaños',
      day: item.day,
      month: item.month,
      year: typeof item.year === 'number' ? item.year : undefined,
      notes: typeof item.notes === 'string' ? item.notes.slice(0, 500) : '',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      lastNotifiedYear:
        typeof item.lastNotifiedYear === 'number' ? item.lastNotifiedYear : undefined,
      daysUntil,
      nextYear,
      nextDateFormatted,
      status,
    })
  }

  // Ordenar por las más próximas primero
  return dates.sort((a, b) => a.daysUntil - b.daysUntil)
}

/** Lo que se guarda de una fecha: sin las cuentas que dependen del día de hoy. */
function toRecord(d: CustomerSpecialDate): SpecialDateRecord {
  return {
    id: d.id,
    recipientName: d.recipientName,
    occasion: d.occasion,
    day: d.day,
    month: d.month,
    year: d.year,
    notes: d.notes,
    createdAt: d.createdAt,
    lastNotifiedYear: d.lastNotifiedYear,
  }
}

/** Días de cada mes (febrero, 29: hay cumpleaños del 29 de febrero). */
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** ¿Existe ese día? El formulario dejaba guardar un 31 de febrero (se avisaba en marzo). */
export function isValidDate(day: number, month: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= (DAYS_IN_MONTH[month - 1] ?? 0)
}

/** Agrega una nueva fecha especial a la cuenta del usuario */
export async function addCustomerSpecialDate(
  userId: string,
  userEmail: string,
  input: {
    recipientName: string
    occasion: string
    day: number
    month: number
    year?: number
    notes?: string
  },
): Promise<SpecialDateRecord> {
  const db = serviceDb()
  const { data, error } = await db.auth.admin.getUserById(userId)

  if (error || !data.user) {
    throw new Error('No se pudo encontrar al usuario para registrar la fecha')
  }

  const currentList = Array.isArray(data.user.user_metadata?.special_dates)
    ? (data.user.user_metadata.special_dates as SpecialDateRecord[])
    : []

  if (currentList.length >= MAX_SPECIAL_DATES) {
    throw new Error(`Podés guardar hasta ${MAX_SPECIAL_DATES} fechas.`)
  }

  const newRecord: SpecialDateRecord = {
    id: crypto.randomUUID(),
    recipientName: input.recipientName.trim().slice(0, MAX_NAME),
    occasion: input.occasion.trim().slice(0, MAX_OCCASION) || 'Cumpleaños',
    day: Math.max(1, Math.min(31, Math.round(input.day))),
    month: Math.max(1, Math.min(12, Math.round(input.month))),
    year: input.year ? Math.round(input.year) : undefined,
    notes: (input.notes ?? '').slice(0, 500),
    createdAt: new Date().toISOString(),
  }

  const updatedList = [...currentList, newRecord]

  const updateResult = await db.auth.admin.updateUserById(userId, {
    user_metadata: {
      ...data.user.user_metadata,
      special_dates: updatedList,
    },
  })

  if (updateResult.error) {
    log.error('No se pudo guardar una fecha', updateResult.error, { userId })
    throw new Error('No pudimos guardar la fecha. Probá de nuevo.')
  }

  // Si la tabla customer_reminders existe en Postgres, registrar también ahí
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).from('customer_reminders').insert({
      id: newRecord.id,
      customer_email: userEmail.toLowerCase().trim(),
      recipient_name: newRecord.recipientName,
      occasion: newRecord.occasion,
      day: newRecord.day,
      month: newRecord.month,
      year: newRecord.year ?? null,
      notes: newRecord.notes ?? '',
      created_at: newRecord.createdAt,
    })
  } catch {
    // Si la tabla opcional aún no está creada, ignorar silenciosamente
  }

  return newRecord
}

/** Elimina una fecha especial de la cuenta del usuario */
export async function deleteCustomerSpecialDate(userId: string, dateId: string): Promise<void> {
  const db = serviceDb()
  const { data, error } = await db.auth.admin.getUserById(userId)

  if (error || !data.user) {
    throw new Error('Usuario no encontrado')
  }

  const currentList = Array.isArray(data.user.user_metadata?.special_dates)
    ? (data.user.user_metadata.special_dates as SpecialDateRecord[])
    : []

  const updatedList = currentList.filter((item) => item.id !== dateId)

  const updateResult = await db.auth.admin.updateUserById(userId, {
    user_metadata: {
      ...data.user.user_metadata,
      special_dates: updatedList,
    },
  })

  if (updateResult.error) {
    log.error('No se pudo borrar una fecha', updateResult.error, { userId })
    throw new Error('No pudimos borrar la fecha. Probá de nuevo.')
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).from('customer_reminders').delete().eq('id', dateId)
  } catch {
    // ignorar
  }
}

/**
 * Escanea los recordatorios de todos los clientes y envía el correo con cupón 15% OFF
 * a aquellos cuya fecha ocurra en los próximos 10 días (y que no se hayan notificado este año).
 */
export async function processAnnualReminders(): Promise<{ sent: number; checked: number }> {
  const db = serviceDb()
  const base = siteUrl()
  let sent = 0
  let checked = 0

  // Todas las páginas de usuarios (antes solo se leían los primeros 1000).
  const users: User[] = []
  for (let page = 1; page <= 100; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 })
    if (error || !data?.users) {
      log.error('Error al listar usuarios para recordatorios anuales', error)
      if (page === 1) return { sent: 0, checked: 0 }
      break
    }
    users.push(...data.users)
    if (data.users.length < 1000) break
  }

  for (const user of users) {
    // Solo a casillas verificadas: un recordatorio no se manda a un mail que nadie confirmó.
    if (!user.email || !user.email_confirmed_at) continue
    const dates = getCustomerSpecialDates(user)
    if (dates.length === 0) continue
    let sentToUser = 0

    let hasUpdates = false
    const updatedRecords: SpecialDateRecord[] = []

    for (const d of dates) {
      checked++
      // Si faltan entre 0 y 10 días y esa fecha no se avisó: enviar. Se guarda el año de la
      // fecha, no el de hoy: un cumple del 5 de enero se avisaba en diciembre y otra vez en enero.
      if (
        d.daysUntil <= 10 &&
        d.daysUntil >= 0 &&
        d.lastNotifiedYear !== d.nextYear &&
        sentToUser < MAX_REMINDERS_PER_USER_PER_RUN
      ) {
        try {
          await sendMail({
            to: user.email,
            tag: 'date-reminder',
            ...specialDateReminderEmail({
              recipientName: d.recipientName,
              occasion: d.occasion,
              daysUntil: d.daysUntil,
              couponCode: 'RECORDAR15',
              discountPercent: 15,
              storeUrl: `${base}/galeria`,
            }),
          })

          sent++
          sentToUser++
          hasUpdates = true
          updatedRecords.push({ ...toRecord(d), lastNotifiedYear: d.nextYear })

          log.info('Recordatorio anual enviado', { userId: user.id, daysUntil: d.daysUntil })
        } catch (err) {
          log.error('No se pudo mandar un recordatorio anual', err, { userId: user.id })
          updatedRecords.push(toRecord(d))
        }
      } else {
        updatedRecords.push(toRecord(d))
      }
    }

    if (hasUpdates) {
      const { error } = await db.auth.admin.updateUserById(user.id, {
        user_metadata: { ...user.user_metadata, special_dates: updatedRecords },
      })
      // Sin la marca guardada, mañana se le manda de nuevo.
      if (error) {
        log.error('No se guardó que el recordatorio ya salió', error, { userId: user.id })
      }
    }
  }

  return { sent, checked }
}
