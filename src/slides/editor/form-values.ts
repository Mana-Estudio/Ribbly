/**
 * Cuentas chicas del formulario (SchemaForm), aparte para poder probarlas.
 */

/**
 * Lo que se escribió en un campo numérico, dentro de su regla: entero si lo
 * pide y entre su mínimo y su máximo. Vacío = sin valor (toma el de por
 * defecto); algo que no es un número deja el valor que había.
 */
export function cleanNumber(
  raw: string,
  { min, max, int }: { min?: number; max?: number; int: boolean },
  previous: unknown,
): number | undefined {
  if (raw.trim() === '') return undefined
  let n = Number(raw)
  if (!Number.isFinite(n)) return typeof previous === 'number' ? previous : undefined
  if (int) n = Math.round(n)
  if (min !== undefined) n = Math.max(min, n)
  if (max !== undefined) n = Math.min(max, n)
  return n
}

/**
 * El elegido de una lista (desde 0) después de quitar el ítem `removed`: los
 * de abajo suben uno; si se quitó el elegido, queda el que pasa a su lugar (o
 * el último, si era el último).
 */
export function chosenAfterRemove(chosen: number, removed: number, length: number): number {
  const next = chosen > removed ? chosen - 1 : chosen
  return clampIndex(next, length - 1)
}

/** El elegido (desde 0) después de mover un ítem de `from` a `to`: sigue siendo el mismo. */
export function chosenAfterMove(chosen: number, from: number, to: number, length: number): number {
  if (to < 0 || to >= length || from === to) return chosen
  if (chosen === from) return to
  if (from < chosen && to >= chosen) return chosen - 1
  if (from > chosen && to <= chosen) return chosen + 1
  return chosen
}

function clampIndex(i: number, last: number): number {
  return Math.min(Math.max(i, 0), Math.max(last, 0))
}
