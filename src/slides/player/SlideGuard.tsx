'use client'

import { Component, type ReactNode } from 'react'

/**
 * Cortafuegos de cada slide: si una pantalla falla al dibujarse, muestra un
 * aviso en su lugar y el resto sigue andando.
 *
 * Sin esto, el error subía hasta la página de error general («Uy, algo se
 * trabó»): en el editor se perdía lo último que no se había guardado y, al
 * reintentar, el editor real volvía a arrancar con el borrador de cuando se
 * abrió la página (sin las fotos y textos de esa sesión).
 *
 * Se vuelve a intentar sola cuando cambia el contenido de la slide (`watch`):
 * si el comprador corrige el dato que la rompía, la pantalla vuelve.
 */
export class SlideGuard extends Component<
  { kind: string; watch: unknown; children: ReactNode },
  { failed: boolean; watched: unknown }
> {
  override state = { failed: false, watched: this.props.watch }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  static getDerivedStateFromProps(
    props: { watch: unknown },
    state: { failed: boolean; watched: unknown },
  ) {
    if (props.watch === state.watched) return null
    return { failed: false, watched: props.watch }
  }

  override componentDidCatch(error: unknown) {
    console.error(`La slide ${this.props.kind} no se pudo mostrar`, error)
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="bx-slide-error" role="alert">
        <p className="bx-slide-error-title">Esta pantalla no se pudo mostrar</p>
        <p>
          Lo demás de la Ribbly está bien. Probá cambiar lo último que editaste en esta pantalla.
        </p>
      </div>
    )
  }
}
