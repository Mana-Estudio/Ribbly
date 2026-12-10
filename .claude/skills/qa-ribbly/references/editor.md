# Editor del comprador

Dónde se prueba: el modo prueba `/ejemplo/<temática>/personalizar` (`pareja`, `cumpleanos`,
`amistad` en `supabase/seed/themes/`), que guarda en el navegador (`localStorage`) y no sube
nada. El editor real (`/editor`, entra por `app/editor/[token]/route.ts`) necesita una Ribbly
pagada: en local queda «no verificado (lo cubre CI: `tests/e2e/editor-real.spec.ts`)».
Formato: chequeo · cómo · severidad si falla.

## Código y tests

- [R] Tope de fotos del plan: cuenta borrador guardado + recién subidas, no las reemplazadas ·
  `src/domain/photo-quota.test.ts` (y R6 de `regresiones.md` si el diff toca subidas) · P1
- [R] Compresión por perfiles (`FULL_PHOTO` en el editor real, `LIGHT_PHOTO` en el modo prueba)
  y tope `MAX_UPLOAD_BYTES` por debajo del límite del servidor · `src/slides/editor/compress-image.ts`,
  `tests/unit/compress-image.test.ts` · P1
- [R] Tutorial: cada `target` de `src/slides/editor/tour.ts` tiene su `data-tour` (alerta R4 de
  `scope.mjs`); driver.js se importa dinámico solo en `tour-driver.ts` ·
  `grep -rn "driver.js" src app` (fuera de `tour-driver.ts` y comentarios = P2) · P2
- Borrador: autosave en `src/slides/editor/use-autosave.ts`, guardado en `draft.ts` /
  `backend.ts`; modo prueba en `sandbox.ts` · `src/slides/editor/editor.test.ts`,
  `src/server/editor-server.test.ts`, `tests/db/editor.test.ts` · P0 si se pierde lo cargado
- Formularios por esquema: `src/slides/editor/SchemaForm.test.tsx` · P1
- E2E del modo prueba (en demo): `tests/e2e/editor-prueba.spec.ts` (personalizar, revisar y
  «regalar» sin comprar; no deja regalar con datos obligatorios vacíos) · P1

## Recorrido en el navegador (modo `editor` o si el diff lo pide en `rapida`)

Servidor demo (`SKILL.md`, «Navegador») y `/ejemplo/pareja/personalizar` a 390×844.

- [R] Carga sin errores de consola ni avisos de hidratación · `read_console_messages` · P1
- Cada lápiz abre su campo: por cada `[data-tour="lapiz"]` de la slide activa, clic → aparece el
  globo con el campo correcto (comparar la etiqueta con el texto tocado) → cerrar. Volver a
  buscar los lápices después de cada cierre (el DOM se rehace) · P1
- Cada opción de estilo cambia la slide: guardar el `outerHTML` de
  `section.bx-slide.is-active`, elegir la opción en el panel de estilo (`[data-tour="estilo"]`),
  comparar. Igual = la opción no hace nada · P2
- Borrador que se recupera: cambiar un texto, recargar la página, el texto sigue · P0
- Fotos en el modo prueba: subir una imagen chica de prueba con el campo de foto
  (`PhotoField.tsx`), cambiarla («Cambiar») y quitarla; la slide muestra la nueva y no queda
  la vieja. Sin archivo de prueba a mano, «no verificado» · P1
- Fotos en el editor real (tope del plan, `replacing`): no se prueba en local; citar los tests ·
  queda «no verificado en navegador»
- Tutorial: borrar `localStorage['ribbly:tutorial-editor']`, recargar → arranca solo; pasos
  sin su parte a la vista se saltean sin romper; «Ver cómo se usa» lo vuelve a abrir · P2
- Navegación entre pantallas (`[data-tour="navegar"]`, `[data-tour="progreso"]`) y vista previa
  (`[data-tour="vista-previa"]`, solo en celular) · P1
- Botón de regalar (`[data-tour="regalar"]`): con datos obligatorios vacíos lleva a
  completarlos; completo abre la revisión (`ReviewDialog.tsx`) · P0 si no deja regalar
- A 360×740: `__qa()` en el editor sin `scrollX`, `tapados` ni lápices de menos de 44 px
  (ver `celular.md`) · P1

## A fondo (solo modo `editor`)

- Recorrer las 3 temáticas pantalla por pantalla cuesta unos 150k tokens (medido el
  2026-12-10): avisar y proponer una temática o solo las pantallas del diff.
- Textos largos: pegar 200 caracteres en un título y un nombre; la slide no se rompe
  (`__qa()`: `cortados`, `scrollX`) · P2
