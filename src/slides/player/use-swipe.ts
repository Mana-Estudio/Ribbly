import { animate, type MotionValue } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { SLIDE_SPRING } from './motion'

/**
 * Navegación vertical tipo historias.
 *
 * El dedo mueve directamente `position` (un valor de movimiento: la slide
 * "actual" como número continuo, 2.3 = un 30% camino a la 3). No hay estado
 * de React en el medio, así que arrastrar no re-renderiza el player y va a la
 * par del dedo aunque el teléfono sea modesto. Al soltar decide por distancia
 * o por velocidad (un "flick" corto también pasa de slide) y el resorte sigue
 * con la inercia del gesto.
 *
 * Además:
 *  · scroll anidado: en las slides que son listas (playlists, cuponera,
 *    revista) el dedo primero scrollea la lista y recién en el borde pasa de
 *    slide; en el prototipo las dos cosas pasaban a la vez.
 *  · rueda del mouse y teclado, para escritorio.
 *  · un arrastre no dispara el click del botón donde empezó.
 *
 * En el editor (`axis: 'x'`) se pasa deslizando a los costados: arriba y
 * abajo quedan para bajar la página, que en el celular se trababa porque
 * cada intento de scroll cambiaba de slide. Ahí el mazo no sigue al dedo:
 * al soltar, si el gesto fue horizontal y largo (o rápido), pasa de slide.
 */

/** Cuánto hay que arrastrar (en slides) para pasar sin velocidad. */
const DISTANCE = 0.14
/** Velocidad (slides por segundo) que alcanza para pasar con un flick. */
const FLICK = 0.55
/** Resistencia más allá de la primera/última slide. */
const RUBBER = 0.28
const WHEEL_COOLDOWN_MS = 650
/** Deslizar a los costados (editor): distancia, o distancia corta con velocidad (px/ms). */
const SIDE_DISTANCE = 56
const SIDE_FLICK_DISTANCE = 24
const SIDE_FLICK_SPEED = 0.45

function isEditable(el: Element | null): boolean {
  return !!el?.closest('input, textarea, select, [contenteditable="true"]')
}

type Axis = 'x' | 'y'

function scrollableAncestor(
  target: Element | null,
  root: Element,
  axis: Axis = 'y',
): HTMLElement | null {
  let el = target as HTMLElement | null
  while (el && el !== root) {
    const style = getComputedStyle(el)
    const overflow = axis === 'y' ? style.overflowY : style.overflowX
    const room = axis === 'y' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth
    if (/(auto|scroll)/.test(overflow) && room > 1) return el
    el = el.parentElement
  }
  return null
}

/** ¿El contenedor puede scrollear en la dirección del gesto? delta > 0 = el dedo baja (ir hacia atrás). */
function canScroll(el: HTMLElement, delta: number, axis: Axis = 'y'): boolean {
  if (axis === 'x') {
    return delta > 0 ? el.scrollLeft > 0 : el.scrollLeft + el.clientWidth < el.scrollWidth - 1
  }
  return delta > 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1
}

export function useSwipe(
  ref: RefObject<HTMLElement | null>,
  {
    index,
    count,
    position,
    onChange,
    axis = 'y',
  }: {
    index: number
    count: number
    position: MotionValue<number>
    onChange: (next: number) => void
    /** 'x': a los costados, sin arrastrar el mazo (el editor). */
    axis?: Axis
  },
) {
  // Lo que cambia entre renders se lee de acá: los listeners se enganchan una
  // sola vez y un re-render en medio de un arrastre no lo corta.
  const state = useRef({ index, count, onChange })
  useLayoutEffect(() => {
    state.current = { index, count, onChange }
  }, [index, count, onChange])

  const go = useCallback((delta: number) => {
    const { index: i, count: n, onChange: change } = state.current
    const next = Math.max(0, Math.min(n - 1, i + delta))
    if (next !== i) change(next)
  }, [])

  useEffect(() => {
    const root = ref.current
    if (!root) return

    let startY = 0
    let startX = 0
    let startAt = 0
    let lastX = 0
    let from = 0
    let height = 1
    let mode: 'undecided' | 'slide' | 'scroll' | 'ignore' = 'ignore'
    let scroller: HTMLElement | null = null
    let moved = false
    let lastWheel = 0

    const begin = (x: number, y: number, target: EventTarget | null) => {
      if (isEditable(target as Element)) {
        mode = 'ignore'
        return
      }
      startX = x
      startY = y
      lastX = x
      startAt = performance.now()
      moved = false
      mode = 'undecided'
      scroller = scrollableAncestor(target as Element, root, axis)
    }

    // A los costados (editor): arriba/abajo es de la página; el mazo no se arrastra.
    const moveSide = (x: number, y: number, event: Event) => {
      if (mode === 'ignore' || mode === 'scroll') return
      const dx = x - startX
      const dy = y - startY
      if (mode === 'undecided') {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return
        if (Math.abs(dy) >= Math.abs(dx)) {
          mode = 'ignore'
          return
        }
        mode = scroller && canScroll(scroller, dx, 'x') ? 'scroll' : 'slide'
        if (mode === 'scroll') return
      }
      if (event.cancelable) event.preventDefault()
      lastX = x
      moved = moved || Math.abs(dx) > 10
    }

    const endSide = () => {
      if (mode === 'slide') {
        const dx = lastX - startX
        const speed = Math.abs(dx) / Math.max(performance.now() - startAt, 1)
        const far = Math.abs(dx) > SIDE_DISTANCE
        const flick = Math.abs(dx) > SIDE_FLICK_DISTANCE && speed > SIDE_FLICK_SPEED
        if (far || flick) go(dx < 0 ? 1 : -1)
      }
      mode = 'ignore'
    }

    const move = (x: number, y: number, event: Event) => {
      if (axis === 'x') return moveSide(x, y, event)
      if (mode === 'ignore' || mode === 'scroll') return
      if (mode === 'undecided') {
        const dy = y - startY
        const dx = x - startX
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return
        if (Math.abs(dx) > Math.abs(dy)) {
          mode = 'ignore'
          return
        }
        mode = scroller && canScroll(scroller, dy) ? 'scroll' : 'slide'
        if (mode === 'scroll') return
        // Se agarra el mazo donde esté (aunque venga animándose) y sin salto.
        position.stop()
        from = position.get()
        height = root.clientHeight || window.innerHeight
        startY = y
      }
      if (event.cancelable) event.preventDefault()
      const dy = y - startY
      moved = moved || Math.abs(dy) > 10
      const { index: i, count: n } = state.current
      const min = Math.max(0, i - 1)
      const max = Math.min(n - 1, i + 1)
      let next = from - dy / height
      if (next < min) next = min - (min - next) * RUBBER
      if (next > max) next = max + (next - max) * RUBBER
      position.set(next)
    }

    const end = () => {
      if (axis === 'x') return endSide()
      if (mode === 'slide') {
        const { index: i, count: n, onChange: change } = state.current
        const offset = position.get() - i
        const velocity = position.getVelocity()
        let target = i
        if (offset > DISTANCE || (velocity > FLICK && offset > 0.02)) target = i + 1
        else if (offset < -DISTANCE || (velocity < -FLICK && offset < -0.02)) target = i - 1
        target = Math.max(0, Math.min(n - 1, target))
        // Si cambia de slide, el player anima hacia la nueva; si no, vuelve.
        if (target !== i) change(target)
        else animate(position, i, SLIDE_SPRING)
      }
      mode = 'ignore'
    }

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) begin(t.clientX, t.clientY, e.target)
    }
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) move(t.clientX, t.clientY, e)
    }
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      begin(e.clientX, e.clientY, e.target)
      if (mode === 'undecided') scroller = null // con mouse, la lista se scrollea con la rueda
    }
    const onMouseMove = (e: MouseEvent) => move(e.clientX, e.clientY, e)
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.stopPropagation()
        e.preventDefault()
        moved = false
      }
    }
    const onWheel = (e: WheelEvent) => {
      if (axis === 'x') {
        // La rueda baja la página; el gesto a los costados del trackpad pasa de slide.
        if (Math.abs(e.deltaX) < 12 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
        const side = scrollableAncestor(e.target as Element, root, 'x')
        if (side && canScroll(side, -e.deltaX, 'x')) return
        const now = Date.now()
        if (now - lastWheel < WHEEL_COOLDOWN_MS) return
        lastWheel = now
        go(e.deltaX > 0 ? 1 : -1)
        return
      }
      if (Math.abs(e.deltaY) < 12) return
      const target = scrollableAncestor(e.target as Element, root)
      if (target && canScroll(target, -e.deltaY)) return
      const now = Date.now()
      if (now - lastWheel < WHEEL_COOLDOWN_MS) return
      lastWheel = now
      go(e.deltaY > 0 ? 1 : -1)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(document.activeElement)) return
      if (axis === 'x' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault()
        go(e.key === 'ArrowRight' ? 1 : -1)
      } else if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault()
        go(1)
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        go(-1)
      }
    }

    root.addEventListener('touchstart', onTouchStart, { passive: true })
    root.addEventListener('touchmove', onTouchMove, { passive: false })
    root.addEventListener('touchend', end)
    root.addEventListener('touchcancel', end)
    root.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', end)
    root.addEventListener('click', onClickCapture, true)
    root.addEventListener('wheel', onWheel, { passive: true })
    root.addEventListener('keydown', onKeyDown)
    return () => {
      root.removeEventListener('touchstart', onTouchStart)
      root.removeEventListener('touchmove', onTouchMove)
      root.removeEventListener('touchend', end)
      root.removeEventListener('touchcancel', end)
      root.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', end)
      root.removeEventListener('click', onClickCapture, true)
      root.removeEventListener('wheel', onWheel)
      root.removeEventListener('keydown', onKeyDown)
    }
  }, [ref, go, position, axis])

  return { go }
}
