import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pickTarget, resolveSteps, TOUR_STEPS, type TourTarget } from './tour'

// Sin DOM en los tests (environment: node): elementos y página de mentira.
interface Box {
  x?: number
  y?: number
  w: number
  h: number
  hidden?: boolean
}

function fakeElement(tour: string, box: Box) {
  const { x = 0, y = 0, w, h } = box
  return {
    tour,
    hidden: !!box.hidden,
    getBoundingClientRect: () => ({
      left: x,
      top: y,
      right: x + w,
      bottom: y + h,
      width: w,
      height: h,
    }),
  }
}

function fakePage(parts: Record<string, Box[]>) {
  const elements = Object.entries(parts).flatMap(([tour, boxes]) =>
    boxes.map((box) => fakeElement(tour, box)),
  )
  const matching = (selector: string) => {
    const tour = /data-tour="([^"]+)"/.exec(selector)?.[1]
    return elements.filter((el) => el.tour === tour)
  }
  return {
    elements,
    root: {
      querySelectorAll: (selector: string) => matching(selector),
      querySelector: (selector: string) => matching(selector)[0] ?? null,
    } as unknown as ParentNode,
  }
}

beforeEach(() => {
  vi.stubGlobal('window', { innerWidth: 400, innerHeight: 800 })
  vi.stubGlobal('getComputedStyle', (el: { hidden: boolean }) => ({
    visibility: 'visible',
    display: el.hidden ? 'none' : 'block',
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const targets = (steps: ReturnType<typeof resolveSteps>) => steps.map((s) => s.def.target)

describe('tutorial del maquetador', () => {
  it('tiene los 9 pasos acordados, en orden', () => {
    expect(TOUR_STEPS.map((s) => s.target)).toEqual([
      null,
      'pantalla',
      'lapiz',
      'estilo',
      'navegar',
      'mas-opciones',
      'progreso',
      'vista-previa',
      'regalar',
    ])
  })

  it('saltea los pasos cuya parte no está a la vista', () => {
    // En la computadora no hay botón de vista previa y esta pantalla no tiene «Más opciones».
    const { root } = fakePage({
      pantalla: [{ w: 400, h: 780 }],
      lapiz: [{ w: 200, h: 60 }],
      estilo: [{ w: 40, h: 40 }],
      navegar: [{ y: 790, w: 400, h: 40 }],
      progreso: [{ y: 900, w: 300, h: 20 }],
      'vista-previa': [{ w: 200, h: 44, hidden: true }],
      regalar: [{ w: 120, h: 40 }],
    })
    expect(targets(resolveSteps(root))).toEqual([
      null,
      'pantalla',
      'lapiz',
      'estilo',
      'navegar',
      'progreso',
      'regalar',
    ])
  })

  it('de los lápices señala uno mediano, no el fondo entero', () => {
    const { root, elements } = fakePage({
      pantalla: [{ w: 400, h: 800 }],
      lapiz: [
        { w: 400, h: 800 }, // el fondo
        { w: 10, h: 10 }, // un detalle
        { w: 300, h: 80 }, // el título
      ],
    })
    expect(pickTarget(root, 'lapiz')).toBe(elements[3])
  })

  it('si hay varios botones iguales, el que ya está en pantalla', () => {
    // «Regalar» en el panel (abajo, fuera de la pantalla) y en la barra fija del celular.
    const { root, elements } = fakePage({
      regalar: [
        { y: 1400, w: 300, h: 48 },
        { y: 740, w: 160, h: 44 },
      ],
    })
    expect(pickTarget(root, 'regalar' as TourTarget)).toBe(elements[1])
  })

  it('sin nada para señalar no arranca (solo quedaría la bienvenida)', () => {
    const { root } = fakePage({})
    expect(targets(resolveSteps(root))).toEqual([null])
  })
})
