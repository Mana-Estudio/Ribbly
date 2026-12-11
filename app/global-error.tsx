'use client'

import { useEffect } from 'react'
import { Icon } from '@/ui/Icon'

/**
 * Último recurso: falló el layout raíz. Reemplaza todo el documento, así que
 * no puede depender de nada del sitio (ni fuentes, ni estilos globales).
 *
 * «Reintentar» recarga la página: `reset()` volvía a montar todo con los datos
 * de cuando se abrió (en el editor, un borrador viejo que el guardado
 * automático terminaba subiendo encima del bueno).
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="es-AR">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          background: '#fff0f3',
          color: '#2a2433',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div>
          <Icon name="regalo" size={88} />
          <h1 style={{ fontSize: 28, margin: '16px 0 8px' }}>Uy, algo se trabó</h1>
          <p style={{ color: '#6b6272', margin: '0 0 24px' }}>
            No pudimos cargar Ribbly. Probá de nuevo en un momento.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              background: '#F44E63',
              color: '#fff',
              border: 0,
              borderRadius: 999,
              padding: '14px 28px',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Reintentar
          </button>
          {error.digest && (
            <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#8a8190', marginTop: 16 }}>
              Código: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  )
}
