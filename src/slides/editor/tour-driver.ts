import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import './tour.css'
import type { ResolvedStep, TourHandle } from './tour'

/** El tutorial con driver.js (se importa solo desde `startEditorTour`). */
export function runTour(steps: ResolvedStep[], { onEnd }: { onEnd(): void }): TourHandle {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tour = driver({
    steps: steps.map(({ def, element }) => ({
      element,
      popover: { title: def.title, description: def.description },
    })),
    animate: !calm,
    smoothScroll: !calm,
    showProgress: true,
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Siguiente',
    prevBtnText: 'Atrás',
    doneBtnText: '¡Listo!',
    closeBtnLabel: 'Saltar el tutorial',
    showButtons: ['next', 'previous', 'close'],
    popoverClass: 'ribbly-tour',
    // La transparencia va en la capa entera (tour.css), no en el trazo: con
    // opacidad en el trazo, algunos navegadores no oscurecen nada.
    overlayColor: '#2a2433',
    overlayOpacity: 1,
    stagePadding: 6,
    stageRadius: 16,
    // Lo señalado se mira, no se toca: un toque abriría su globo debajo del tutorial.
    disableActiveInteraction: true,
    onDestroyed: onEnd,
  })
  tour.drive()
  return { destroy: () => tour.destroy() }
}
