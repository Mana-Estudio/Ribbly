import type { z } from 'zod'
import { arrayElement, objectShape, unwrap } from './fields'

/**
 * Lo que cargó el comprador, pasado por el schema de su slide sin tirar lo
 * que está bien.
 *
 * Antes, un solo dato fuera de regla (la «Opción correcta» de una pregunta de
 * la trivia en 5) invalidaba la slide entera: el reproductor le pasaba `{}` y
 * la pantalla se rompía al leer sus listas, y el borrador volvía a los valores
 * por defecto. Acá cada campo se valida por su cuenta: el que no cumple toma
 * su valor por defecto, el ítem de una lista que no se puede rescatar se saca,
 * y lo demás queda como estaba.
 */
export function salvage(
  schema: z.core.$ZodType,
  value: unknown,
): { ok: true; data: unknown } | { ok: false } {
  const s = schema as z.ZodType
  const direct = s.safeParse(value)
  if (direct.success) return { ok: true, data: direct.data }

  const shape = objectShape(s)
  if (shape && isRecord(value)) {
    const fixed: Record<string, unknown> = {}
    for (const [key, field] of Object.entries(shape)) {
      const r = salvage(field, value[key])
      if (r.ok) fixed[key] = r.data
    }
    const again = s.safeParse(fixed)
    if (again.success) return { ok: true, data: again.data }
  }

  const element = arrayElement(s)
  if (element && Array.isArray(value)) {
    let items = value.flatMap((item) => {
      const r = salvage(element, item)
      return r.ok ? [r.data] : []
    })
    const max = maxLength(s)
    if (max !== undefined) items = items.slice(0, max)
    const again = s.safeParse(items)
    if (again.success) return { ok: true, data: again.data }
  }

  const fallback = s.safeParse(undefined)
  if (fallback.success) return { ok: true, data: fallback.data }
  if (shape) {
    const empty = s.safeParse({})
    if (empty.success) return { ok: true, data: empty.data }
  }
  return { ok: false }
}

/** El contenido de una slide para mostrarla: lo rescatable, o los valores por defecto. */
export function salvageContent(schema: z.core.$ZodType, value: unknown): Record<string, unknown> {
  const r = salvage(schema, value ?? {})
  if (r.ok && isRecord(r.data)) return r.data
  const empty = (schema as z.ZodType).safeParse({})
  return empty.success && isRecord(empty.data) ? empty.data : {}
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function maxLength(schema: z.core.$ZodType): number | undefined {
  const def = unwrap(schema)._zod.def as {
    checks?: { _zod: { def: { check: string; maximum?: number } } }[]
  }
  for (const c of def.checks ?? []) {
    if (c._zod.def.check === 'max_length') return c._zod.def.maximum
  }
  return undefined
}
