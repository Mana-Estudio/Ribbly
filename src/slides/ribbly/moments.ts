/**
 * Los lugares de la grilla de «Mejores momentos» (rb-story-moments-love.tsx).
 *
 * La grilla muestra los momentos cargados en orden y saltea los vacíos. En el
 * editor, cada polaroid tiene que editar el momento que muestra, no el de su
 * posición: si la 2ª polaroid editara siempre `moments.1`, al saltear un vacío
 * la grilla se corre y una foto nueva pisa a la que ya estaba. Y como la
 * grilla dibuja una polaroid por foto, con una sola cargada no quedaba lugar
 * para sumar otra: en el editor se completan los lugares vacíos hasta 4.
 */

/** Lo que hace falta de un momento para saber si está cargado. */
export interface MomentLike {
  photo?: unknown
  caption: string
  year: string
}

export interface MomentSlot<T> {
  /** El momento que muestra; sin él, es un lugar vacío. */
  item?: T
  /** Su posición en la lista del comprador: el campo que edita (`moments.<index>`). */
  index: number
}

/** Igual que el máximo de la lista en el schema de `story.moments`. */
export const MOMENTS_MAX = 10
/** Polaroids en la grilla de 2 × 2. */
export const GRID_SIZE = 4

export function isLoadedMoment(moment: MomentLike, noPhotos: boolean): boolean {
  return (!!moment.photo && !noPhotos) || !!moment.caption.trim() || !!moment.year.trim()
}

export function momentSlots<T extends MomentLike>(
  list: readonly T[],
  { editing = false, noPhotos = false }: { editing?: boolean; noPhotos?: boolean } = {},
): {
  /** Todos los cargados, en orden (el recorrido al agrandar una foto). */
  loaded: MomentSlot<T>[]
  /** Los lugares de la grilla, hasta 4. */
  grid: MomentSlot<T>[]
  /** En el editor, con la grilla llena: el próximo momento libre, para sumar otro. */
  next: number | null
} {
  const loaded = list.flatMap((item, index) =>
    isLoadedMoment(item, noPhotos) ? [{ item, index }] : [],
  )
  // Los momentos libres: primero los vacíos que ya hay en la lista, después los nuevos.
  const free = list.flatMap((item, index) => (isLoadedMoment(item, noPhotos) ? [] : [index]))
  for (let index = list.length; free.length < GRID_SIZE + 1; index++) free.push(index)

  const grid: MomentSlot<T>[] = loaded.slice(0, GRID_SIZE)
  // Sin nada cargado, cuatro lugares vacíos para ver cómo queda (también al recibirla).
  // En el editor, además, los que faltan hasta 4: ahí se suman las fotos que siguen.
  if (!loaded.length || editing) {
    for (const index of free) {
      if (grid.length >= GRID_SIZE) break
      grid.push({ index })
    }
  }
  const nextFree = free[0]!
  const next =
    editing && loaded.length >= GRID_SIZE && loaded.length < MOMENTS_MAX && nextFree < MOMENTS_MAX
      ? nextFree
      : null
  return { loaded, grid, next }
}
