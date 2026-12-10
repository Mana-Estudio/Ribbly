# Celular y responsive

Se mide por JS con `scripts/medir.js` (pegar una vez por página, después `__qa()` tras cada
`resize_window`). Captura solo de lo que salió marcado. Formato: chequeo · cómo · severidad.

## Anchos

360×740 y 390×844 (celulares; el preset `mobile` emula toque), 768×1024, 1024×768, 1440×900.
En `rapida`, solo 360×740 y 390×844 en las páginas del diff.

## Páginas

- Sitio: `/`, `/galeria`, `/tematicas/pareja`, `/precios`, `/checkout?tematica=pareja`,
  `/ayuda`, `/contacto`, `/mi-ribbly`, `/soporte`, `/legales/terminos`.
- Regalo: `/ejemplo/pareja` y `/ejemplo/cumpleanos` (una medición por slide = muchas llamadas:
  en `rapida`, solo las slides del diff).
- Editor: `/ejemplo/pareja/personalizar`.

## Chequeos (campos de `__qa()`)

- [R] Sin scroll horizontal: `scrollX` vacío (lista los elementos que se pasan del ancho) · P1
- [R] Sin textos cortados: `cortados` vacío (se excluye lo que usa `line-clamp` a propósito) · P1
- [R] Nada tapado por lo fijo: `tapados` vacío. Lo fijo de Ribbly: barras de compra y aviso de
  demo publican su alto en `--bar` (`src/ui/use-bottom-bar.ts`) y `--dock`
  (`src/ui/DemoBanner.tsx`); el reproductor usa `--rb-top-clear` / `--rb-nav-clear`
  (`src/slides/ribbly/ribbly.css`); los flotantes van en `<SmartSpot>` · P1 si tapa un botón o
  texto principal, P2 si tapa decoración
- [R] Áreas táctiles de 44 px o más: `tactilesChicos` (los links dentro de un párrafo no
  cuentan) · menos de 24 px = P1 (no llega al mínimo de WCAG 2.5.8); 24–43 px en un control
  principal (compra, flechas y cerrar del regalo, lápices, regalar) = P2; el resto = P3.
  Agrupar en un hallazgo los que comparten causa (ej. todos los `.rb-btn` a 360 px)
- `vars` muestra `--bar`/`--dock` con valor cuando hay barra fija; si una barra se ve y la
  variable está en «—», lo de abajo no le deja lugar · P2
- Botón de ayuda (`src/ui/SupportButton.tsx`) sin tapar el pie ni la barra de compra · P2
- Tipografía: nada por debajo de 12 px en celular · `[...document.querySelectorAll('body *')].filter(e=>e.childElementCount===0&&e.innerText?.trim()&&parseFloat(getComputedStyle(e).fontSize)<12).length` · P2
- Imágenes sin deformar: `[...document.images].filter(i=>i.naturalWidth&&Math.abs(i.width/i.height-i.naturalWidth/i.naturalHeight)>0.05&&getComputedStyle(i).objectFit==='fill')` · P2
- A 1024 y 1440: el contenido no queda estirado de borde a borde ni con huecos enormes (captura
  solo si `__qa()` o la vista lo sugieren) · P3

## Cómo reportar

`Dónde` = URL + ancho (ej. `/ejemplo/pareja` slide 7 · 360×740). Evidencia = la línea de
`__qa()` (ej. `tapados: p «Feliz cumple» bajo button.rb-nav`). Antes de anotarlo, comprobar
que el panel está visible (`tabs_context`) y repetir la medición una vez: una animación a mitad
de camino da falsos positivos.
