/**
 * Cuántas fotos ocupa una Ribbly para el tope de su plan.
 *
 * Cada foto que sube el comprador queda registrada (media_assets) y las que
 * reemplaza o quita recién se borraban al regalar. Contarlas a todas dejaba
 * sin lugar a quien cambiaba fotos: con el plan de 5, después de unos cambios
 * no se podía subir ni la segunda. Ahora cuentan las que usa el contenido
 * guardado y las recién subidas que todavía no llegaron a guardarse; la foto
 * que se está reemplazando, no (si no, con el tope lleno no se podía cambiar
 * ninguna).
 */

/** Una foto recién subida entra al borrador a los segundos (el autoguardado espera 1,2 s). */
export const PENDING_PHOTO_MS = 2 * 60_000
/** Una foto sin usar más vieja que esto ya se reemplazó o se quitó: se puede borrar. */
export const STALE_PHOTO_MS = 15 * 60_000

export interface StoredPhoto {
  id: string
  createdAt: string | Date
}

export function photoQuota<T extends StoredPhoto>(
  photos: readonly T[],
  inUse: Iterable<string>,
  { now, replacing }: { now: Date; replacing?: string | null },
): {
  /** Las que ocupan lugar en el tope del plan. */
  counted: T[]
  /** Las reemplazadas o quitadas hace rato: se borran. */
  stale: T[]
} {
  const used = new Set(inUse)
  const age = (p: T) => now.getTime() - new Date(p.createdAt).getTime()
  const counted: T[] = []
  const stale: T[] = []
  for (const photo of photos) {
    if (photo.id === replacing) continue
    if (used.has(photo.id) || age(photo) < PENDING_PHOTO_MS) counted.push(photo)
    else if (age(photo) >= STALE_PHOTO_MS) stale.push(photo)
  }
  return { counted, stale }
}

/** El aviso cuando ya no entra otra foto. */
export function photoLimitMessage(planName: string | null, max: number): string {
  const which = planName ? `Tu plan ${planName} permite` : 'Esta Ribbly permite'
  return `${which} hasta ${max} ${max === 1 ? 'foto' : 'fotos'} y ya las usaste. Quitá o cambiá una para sumar otra.`
}

/** El aviso al regalar si la Ribbly tiene más fotos que su plan (no debería pasar). */
export function overPhotoLimitMessage(planName: string | null, max: number, used: number) {
  const which = planName ? `Tu plan ${planName} permite` : 'Esta Ribbly permite'
  const extra = used - max
  return `${which} hasta ${max} ${max === 1 ? 'foto' : 'fotos'} y tenés ${used}. Quitá ${extra} para regalarla.`
}
