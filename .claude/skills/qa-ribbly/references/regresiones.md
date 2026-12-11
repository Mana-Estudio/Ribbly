# Regresiones conocidas de Ribbly

Se revisan siempre que el diff toque su zona (`scope.mjs` las marca con su ID y corre las
alertas automáticas). Formato: zona · cómo se verifica · severidad si vuelve a pasar.

- **R1 · Listas que saltean vacíos** · zona: `src/slides/kinds/`, `src/slides/ribbly/{choice,moments}.ts`
  - Elegir por número («Opción correcta (1 a 4)», «¿Cuál sale?») con `filledWithChoice` de
    `src/slides/ribbly/choice.ts`: `grep -n "filled\|\.filter(" <kind tocado>`; un índice sobre la
    lista ya filtrada es el bug. Tests: `src/slides/ribbly/choice.test.ts` · P1.
  - Editar por posición real: momentos con `momentSlots` (`src/slides/ribbly/moments.ts`), deseos
    con `wishesFor` (`src/slides/kinds/rb-story-wishes.tsx`). Una pantalla nueva con lista
    «apretada» necesita lo mismo. Tests: `moments.test.ts`, `ribbly.test.ts` · P1.
  - A mano (modo `regalo`/`editor`): vaciar un elemento del medio en el modo prueba y comprobar
    que tocar el siguiente abre el suyo (comparar el campo del globo).
- **R2 · Pantalla nueva intercalada** · zona: `src/slides/registry.ts`, `src/slides/ribbly/thread.ts`
  - Su tipo tiene tema en `KIND_TOPIC` de `src/slides/ribbly/thread.ts`; si no, el capítulo
    que la anuncia dice «algo especial para vos». Alerta automática de `scope.mjs`. Tests:
    `src/slides/ribbly/thread.test.ts` · P2.
- **R3 · Cambios en `supabase/seed/themes`**
  - `DEMO_DB_VERSION` subió en `src/server/admin/demo/seed.ts` (alerta automática) · P2.
  - Migración del catálogo regenerada (`npm run themes:migration`): lo verifica el gate
    `themes` (`npm run themes:check`) · P1 (CI falla).
  - Avisar en el informe que en producción no cambia nada hasta `npm run themes:publish -- <slug>`
    (lo corre la persona, nunca la auditoría). No es hallazgo: es un recordatorio.
- **R4 · Partes del editor movidas o renombradas** · zona: `src/slides/editor/{Editor,InlineWorkspace}.tsx`, `tour.ts`
  - Cada `target` de `src/slides/editor/tour.ts` conserva su `data-tour` (alerta automática).
    Si falta, el paso del tutorial se saltea sin aviso. Tests: `tour.test.ts` · P2.
- **R5 · Botón flotante nuevo en el reproductor** · zona: `src/slides/{player,kinds,ribbly}/`
  - Un botón flotante va dentro de `<SmartSpot>` (`src/slides/ribbly/SmartSpot.tsx`); lo fijo
    abajo suma `var(--bar)` y `var(--dock)`; el aire de arriba y abajo de la slide usa
    `--rb-top-clear` / `--rb-nav-clear` (`src/slides/ribbly/ribbly.css`).
    `grep -n "fixed\|SmartSpot\|--bar\|--dock" <archivo>` · P1 si tapa contenido a 360×740
    (medir con `medir.js`, campo `tapados`).
- **R6 · Flujo nuevo que sube fotos** · zona: `PhotoField.tsx`, `app/editor/foto/`, `src/server/editor.ts`
  - Al cambiar una foto manda `replacing` (si no, cuenta contra el tope del plan de
    `src/domain/photo-quota.ts` y con 5 puestas no deja cambiar ninguna).
    `grep -n "replacing" <archivo>`. Tests: `src/domain/photo-quota.test.ts` · P1.
- **R7 · «Reducir movimiento»** · zona: cualquier `.tsx`
  - Siempre `useCalm` de `src/ui/motion.tsx`, nunca `useReducedMotion` de framer (rompe la
    hidratación). Alerta automática · P1.
- **R8 · Clases armadas con template string** · zona: cualquier `.ts`/`.tsx`
  - Que no se pierda el espacio entre clases (ya pasó: `rb-video-frameis-empty`). Alerta
    automática `?` sobre las líneas agregadas; confirmar leyendo esa línea · P2.
- **R9 · Control nuevo en las slides o el reproductor** · zona: `src/slides/{kinds,ribbly,player}/`
  - Área táctil de 44 px aunque se dibuje más chico: usar `.rb-btn` o sumar su clase a la regla
    de `::before` de `src/slides/ribbly/ribbly.css` (`player.css` para el reproductor; ahí crece
    solo hacia afuera para no robarle toques a la slide). Medir con `medir.js`, que cuenta el
    `::before`; `tactilesChicos` de 24–43 px = P2, menos de 24 = P1 (QA-002 a QA-005).
- **R10 · Contenido del comprador fuera de regla** · zona: `src/slides/{fields,salvage,schemas}.ts`, `src/slides/editor/SchemaForm.tsx`, `src/slides/ribbly/schemas.ts`
  - Un dato que no cumple su schema (la «Opción correcta» de la trivia en 5) rompía la slide y,
    con eso, todo el editor; al reintentar, el editor real volvía al borrador de cuando se abrió
    la página y el guardado pisaba lo armado. Hoy: lo que se muestra pasa por `salvageContent`
    (`src/slides/salvage.ts`), cada slide tiene su `SlideGuard` y el editor su `error.tsx` que
    recarga. Un «elegí cuál» nuevo usa `field.choice` + `choice` en su lista (círculo por ítem),
    nunca un número a escribir. `grep -n "safeParse(.*).data ?? {}\|field.number" <archivo>`.
    Tests: `salvage.test.ts`, `form-values.test.ts`, `SchemaForm.test.tsx` · P1.
