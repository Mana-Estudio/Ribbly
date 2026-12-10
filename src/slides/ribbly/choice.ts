/**
 * Una opción elegida por su número en la lista del comprador («Opción
 * correcta (1 a 4)» en la trivia, «¿Cuál sale? (1 a 3)» en el tragamonedas).
 *
 * Las pantallas muestran solo las opciones cargadas. Si el número se aplicara
 * sobre esa lista ya filtrada, un casillero vacío antes de la elegida la
 * correría: con las opciones «A», «», «C», «D» y la 3 como correcta, la
 * trivia daba por buena la «D».
 */
export function filledWithChoice<T>(
  list: readonly T[],
  /** El número que eligió el comprador, desde 1. */
  choice: number,
  filled: (item: T) => boolean,
): {
  /** Las opciones cargadas, en orden. */
  items: T[]
  /** La elegida dentro de `items`; -1 si el comprador eligió un casillero vacío. */
  chosen: number
} {
  const items: T[] = []
  let chosen = -1
  list.forEach((item, i) => {
    if (!filled(item)) return
    if (i === choice - 1) chosen = items.length
    items.push(item)
  })
  return { items, chosen }
}
