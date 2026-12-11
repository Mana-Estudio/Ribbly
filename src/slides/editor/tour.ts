/**
 * El tutorial por pasos del maquetador: oscurece la pantalla y va señalando
 * cada parte con un globo (driver.js). Las partes se marcan en el editor con
 * `data-tour="<parte>"` (InlineWorkspace.tsx y Editor.tsx).
 *
 * Los pasos cuya parte no está a la vista se saltean: la vista previa solo
 * existe en el celular, «Más opciones» solo en las pantallas que tienen campos
 * fuera del diseño y los lápices solo en las pantallas con algo para cambiar.
 */

export type TourTarget =
  | 'pantalla'
  | 'lapiz'
  | 'estilo'
  | 'navegar'
  | 'mas-opciones'
  | 'progreso'
  | 'vista-previa'
  | 'regalar'

export interface TourStepDef {
  /** La parte que señala; sin parte, el globo va en el centro. */
  target: TourTarget | null
  title: string
  description: string
}

export const TOUR_STEPS: readonly TourStepDef[] = [
  {
    target: null,
    title: 'Así armás tu Ribbly',
    description:
      'Te mostramos en 30 segundos dónde se cambia cada cosa. Lo podés saltear cuando quieras.',
  },
  {
    target: 'pantalla',
    title: 'Esto es lo que va a ver',
    description:
      'Cada pantalla es una parte del regalo, tal cual la va a recibir. Tocá lo que tenga el lápiz para cambiarlo.',
  },
  {
    target: 'lapiz',
    title: 'Tocá para cambiarlo',
    description:
      'Acá cambiás el texto o subís una foto. Lo que falta completar se marca con «Falta».',
  },
  {
    target: 'estilo',
    title: 'El estilo de la pantalla',
    description: 'Colores, tipografía y decoración de esta pantalla.',
  },
  {
    target: 'navegar',
    title: 'Pasá de una pantalla a otra',
    description: 'Deslizá la pantalla a los costados, usá las flechas o elegila de la lista.',
  },
  {
    target: 'mas-opciones',
    title: 'Más opciones',
    description: 'Textos y detalles de esta pantalla que no se tocan sobre el diseño.',
  },
  {
    target: 'progreso',
    title: 'Qué te falta',
    description:
      'Acá ves cuántas partes completaste. Tocá lo que falta y te llevamos directo a esa pantalla.',
  },
  {
    target: 'vista-previa',
    title: 'Mirala como la va a recibir',
    description: 'Abrí la vista previa para recorrerla entera, con la música y las animaciones.',
  },
  {
    target: 'regalar',
    title: 'Cuando esté lista, regalala',
    description: 'Revisás todo y la regalás. Mientras tanto, lo que cambiás se guarda solo.',
  },
]

/** Se ve en la página (no está oculta con display: none ni sin tamaño). */
export function isShown(el: Element): boolean {
  const rect = el.getBoundingClientRect()
  if (rect.width < 2 || rect.height < 2) return false
  const style = getComputedStyle(el)
  return style.visibility !== 'hidden' && style.display !== 'none'
}

function inViewport(el: Element): boolean {
  const r = el.getBoundingClientRect()
  return r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth
}

/**
 * La parte a señalar entre las que llevan la marca. Si hay varias (el botón
 * de regalar está arriba, en el panel y en la barra del celular), la que ya
 * está en pantalla. De los lápices, uno mediano: ni el fondo entero ni un
 * detalle chiquito.
 */
export function pickTarget(root: ParentNode, target: TourTarget): Element | null {
  const all = [...root.querySelectorAll(`[data-tour="${target}"]`)].filter(isShown)
  if (!all.length) return null
  if (target === 'lapiz') {
    const stage = root.querySelector('[data-tour="pantalla"]')
    const stageArea = stage ? area(stage) : 0
    const medium = stageArea
      ? all.find((el) => {
          const share = area(el) / stageArea
          return share > 0.02 && share < 0.4
        })
      : undefined
    return medium ?? all.reduce((a, b) => (area(b) < area(a) ? b : a))
  }
  return all.find(inViewport) ?? all[0]!
}

function area(el: Element): number {
  const r = el.getBoundingClientRect()
  return r.width * r.height
}

export interface ResolvedStep {
  def: TourStepDef
  /** Se vuelve a elegir al llegar al paso: el scroll cambia cuál está en pantalla. */
  element?: () => Element
}

/** Los pasos que se pueden mostrar ahora (sin los que no tienen su parte a la vista). */
export function resolveSteps(root: ParentNode = document): ResolvedStep[] {
  return TOUR_STEPS.flatMap((def): ResolvedStep[] => {
    if (!def.target) return [{ def }]
    const target = def.target
    const found = pickTarget(root, target)
    if (!found) return []
    return [{ def, element: () => pickTarget(root, target) ?? found }]
  })
}

/**
 * Espera a que la pantalla del maquetador tenga lápices (se miden después de
 * montar y al cambiar de pantalla). Devuelve si aparecieron a tiempo.
 */
export function waitForPencil(timeoutMs: number, cancelled: () => boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const since = Date.now()
    const tick = () => {
      if (cancelled()) return resolve(false)
      if (document.querySelector('[data-tour="lapiz"]')) return resolve(true)
      if (Date.now() - since > timeoutMs) return resolve(false)
      setTimeout(tick, 150)
    }
    tick()
  })
}

export const TOUR_SEEN_KEY = 'ribbly:tutorial-editor'

export function tourSeen(): boolean {
  try {
    return localStorage.getItem(TOUR_SEEN_KEY) === '1'
  } catch {
    // Sin localStorage (modo privado estricto): no insistir.
    return true
  }
}

export function markTourSeen(): void {
  try {
    localStorage.setItem(TOUR_SEEN_KEY, '1')
  } catch {
    // Sin lugar o sin permiso: se vuelve a ofrecer la próxima vez, no pasa nada.
  }
}

export interface TourHandle {
  destroy(): void
}

/**
 * Arranca el tutorial. driver.js se carga recién acá, así no pesa en el
 * editor de quien ya lo vio.
 */
export async function startEditorTour(): Promise<TourHandle | null> {
  const steps = resolveSteps()
  if (steps.length < 2) return null
  const { runTour } = await import('./tour-driver')
  return runTour(steps, { onEnd: markTourSeen })
}
