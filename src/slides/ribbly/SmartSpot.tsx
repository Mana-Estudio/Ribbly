'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Appear } from '../kinds/motion'
import { pickSpot, spotCandidates, type Box } from './smart-spot'

/** Los botones fijos del reproductor (player.css): no se tapan nunca. */
const CHROME = ['.bx-nav-hint', '.bx-sound', '.bx-close', '.bx-progress']

const boxIn = (el: Element, origin: DOMRect): Box => {
  const r = el.getBoundingClientRect()
  return { left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height }
}

/** Lo que no hay que tapar: textos y fotos que se ven. */
function contentBoxes(stage: Element, skip: Element, origin: DOMRect): Box[] {
  const boxes: Box[] = []
  for (const el of stage.querySelectorAll('*')) {
    if (skip.contains(el) || el.contains(skip)) continue
    const media = /^(IMG|VIDEO|IFRAME|image|text)$/.test(el.tagName)
    const text = !media && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())
    if (!media && !text) continue
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true })) continue
    const box = boxIn(el, origin)
    if (box.width > 1 && box.height > 1) boxes.push(box)
  }
  return boxes
}

/**
 * Un botón flotante que se acomoda solo: al entrar la pantalla (y si cambia de
 * tamaño) mide qué hay alrededor y se pone en el lugar que menos tapa
 * (smart-spot.ts). Mientras mide, va abajo al centro, como antes.
 */
export function SmartSpot({
  active,
  delay = 1,
  children,
}: {
  active: boolean
  delay?: number
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState<{ left: number; top: number } | null>(null)

  useEffect(() => {
    const el = ref.current
    const stage = el?.closest('.rb-stage')
    if (!active || !el || !stage) return
    const measure = () => {
      const origin = stage.getBoundingClientRect()
      const size = { width: el.offsetWidth, height: el.offsetHeight }
      if (!size.width || !origin.width) return
      const player = stage.closest('.bx-phone') ?? document
      const chrome = CHROME.flatMap((s) => {
        const c = player.querySelector(s)
        return c ? [boxIn(c, origin)] : []
      })
      const area = { width: origin.width, height: origin.height }
      // Los márgenes en px: los botones del reproductor no se achican con la pantalla.
      const candidates = spotCandidates(area, size, { bottom: 24, side: 16, top: 64 })
      const best = pickSpot(candidates, size, area, contentBoxes(stage, el, origin), chrome)
      if (best) setSpot((s) => (s?.left === best.left && s.top === best.top ? s : best))
    }
    // Después de las entradas de la pantalla (las piezas llegan animadas).
    const timers = [delay * 1000 + 300, delay * 1000 + 1500].map((ms) => setTimeout(measure, ms))
    const observer = new ResizeObserver(() => measure())
    observer.observe(stage)
    return () => {
      timers.forEach(clearTimeout)
      observer.disconnect()
    }
  }, [active, delay])

  return (
    <div
      ref={ref}
      className="rb-smart-spot"
      style={
        spot ? { left: spot.left, top: spot.top, bottom: 'auto', transform: 'none' } : undefined
      }
    >
      <Appear active={active} delay={delay} y={12}>
        {children}
      </Appear>
    </div>
  )
}
