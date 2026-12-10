# Accesibilidad

Medición por JS (`scripts/medir.js`, campo `contraste`) y teclado en el navegador; lo demás con
`grep`. Formato: chequeo · cómo · severidad si falla.

## Código

- [R] «Reducir movimiento» solo con `useCalm` de `src/ui/motion.tsx`; `useReducedMotion` de
  framer rompe la hidratación (alerta R7 de `scope.mjs`) · P1
- [R] Imágenes con `alt`: `<img>` y `<Image>` sin `alt` en los archivos del diff ·
  `grep -n "<img\|<Image" <archivo> | grep -v "alt="` (decorativas: `alt=""` + `aria-hidden`) · P2
- [R] Botones solo con ícono tienen `aria-label` · `grep -n "<button" <archivo>` y mirar los que
  no tienen texto (los íconos de `lucide-react` van con `aria-hidden`) · P2
- Inputs con label: cada `<input>`/`<textarea>`/`<select>` del diff con `<label htmlFor>`,
  `aria-label` o dentro de un `<label>` (`src/ui/form.tsx` ya lo resuelve) · P2
- Reproductor: la región del regalo con `role="region"` y `aria-label` («Ribbly para …»), sonido
  con `aria-label` que cambia (`src/slides/player/Player.tsx`); globos del editor con
  `role="dialog"` (`InlineWorkspace.tsx`); avisos de guardado/subida con `role="status"` · P2
- Foco visible: `:focus-visible` con `outline-brand` en `app/globals.css`; un `outline: none` o
  `outline-none` nuevo sin reemplazo visible · `grep -rn "outline-none\|outline: none" <archivos del diff>` · P1
- Pausa en lo que se mueve más de 5 s (carruseles, marquesinas, animaciones en bucle): tiene
  botón de pausa o se detiene con `useCalm` · `grep -n "repeat: Infinity\|infinite" <archivo>` · P2

## Navegador

- [R] Contraste en las páginas del diff: `__qa().contraste`. `bajoAA` > 0 (menos de 4,5:1, o
  3:1 en texto grande) = P1 si es texto de compra o del regalo, P2 el resto. Texto secundario
  por debajo de 7:1 (regla de Maná) = P3. `sobreImagen` no se mide: revisar con captura solo si
  es texto principal sobre foto.
- Teclado en el sitio: `Tab` desde el inicio recorre menú, contenido y pie en orden, con el foco
  visible en cada paso (`document.activeElement` tras cada `Tab`); ningún foco atrapado ·
  P1 en checkout, P2 el resto
- Teclado en globos y diálogos del editor: `Escape` cierra y el foco vuelve al lápiz · P2
- «Reducir movimiento»: emular con `matchMedia` no alcanza; revisar en código que lo animado use
  `useCalm`. Aviso conocido: con reducir movimiento la home daba error de hidratación React
  #418 (informe de seguridad, «Fuera de seguridad») — comprobar si sigue con la consola · P2
- Zoom: a 390 px con `document.documentElement.style.fontSize='200%'` el texto principal no se
  corta (`__qa().cortados`); restaurar después · P3
- Idioma: `document.documentElement.lang` es `es` o `es-AR` · P3
