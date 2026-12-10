# Regalo y motor de slides

Dónde se prueba: `/ejemplo/<temática>` (`pareja`, `cumpleanos`, `amistad`) y la vista previa del
modo prueba. Un `/g/<token>` real solo en `prod` y con un link que pase la persona. Motor:
`src/slides/registry.ts` (tipo → componente), `src/slides/kinds/`, `src/slides/ribbly/`,
reproductor `src/slides/player/Player.tsx`. Formato: chequeo · cómo · severidad si falla.

## Código y tests

- [R] Tests del motor en verde: `src/slides/{config,layout,styles,showcase}.test.ts`,
  `src/slides/ribbly/{ribbly,choice,moments,thread,smart-spot}.test.ts`,
  `src/slides/player/sound.test.ts` (los corre el gate `test`) · P1
- [R] Kinds tocados en el diff: correr R1, R2, R5 y R8 de `regresiones.md` · P1
- Tipo nuevo en `src/slides/kinds/`: registrado en `src/slides/registry.ts` y con esquema en
  `src/slides/schemas.ts` o `src/slides/ribbly/schemas.ts` · `grep -n "<tipo>" src/slides/registry.ts src/slides/schemas.ts src/slides/ribbly/schemas.ts` · P1
- Campos vacíos: el componente no muestra `undefined`, `null`, `NaN` ni `[object Object]` ·
  en el navegador, `document.body.innerText.match(/undefined|null|NaN|\[object/g)` en cada
  slide recorrida · P1
- Juegos con su opción correcta: trivia (`rb-game-quiz.tsx`) y tragamonedas
  (`rb-game-slots.tsx`) eligen con `filledWithChoice` (`src/slides/ribbly/choice.ts`) · test
  `choice.test.ts` · P1
- Video en marco 16:9 (`.rb-video-frame`, `aspect-ratio: 16 / 9` en
  `src/slides/ribbly/screens-a.css`) desde `youtube-nocookie` (`rb-media-video.tsx`), permitido
  en `frame-src` de `proxy.ts` · P1
- Hilo de la historia: cada tipo intercalado tiene tema en `KIND_TOPIC`
  (`src/slides/ribbly/thread.ts`) · `thread.test.ts` + R2 · P2

## E2E que ya cubren el recorrido (en demo)

`tests/e2e/regalo-ejemplo.spec.ts` (cada ejemplo se recorre con los botones),
`tests/e2e/pareja-ribbly.spec.ts` y `tests/e2e/cumpleanos-ribbly.spec.ts` (portada, carta,
trivia, cuponera, revista, gratitud, diario, galletita, cierre). Si corrieron en verde, citarlos.

## Recorrido en el navegador (modo `regalo` o si el diff toca un kind en `rapida`)

Servidor demo y `/ejemplo/pareja` (o la temática del diff) a 390×844.

- [R] Carga sin errores de consola ni de hidratación · `read_console_messages` · P1
- [R] Slides sin `scrollX`, `cortados` ni `tapados` a 360×740: pegar `medir.js` en la primera
  slide y `await __qaSlides()` (las 28 de Pareja en una llamada, unos 2k tokens de salida) · P1
- Botones de la slide activa (`section.bx-slide.is-active button`): tocar cada uno y comprobar
  que algo cambia (`outerHTML` antes/después); volver a buscarlos por nombre antes de cada clic · P1
- Juegos: elegir la opción correcta da premio y una incorrecta no (leer la correcta del JSON de
  la temática con `grep`, no adivinar) · P1
- Música: el botón de sonido (`aria-label` «Activar música y sonidos» / «Silenciar…») cambia su
  etiqueta; el audio no arranca sin un toque (política de autoplay) · P2
- Video: con link, iframe 16:9 dentro del marco; sin link, el marco vacío no tapa nada · P2
- Compartir: el botón de Instagram (`<SmartSpot>`, `StoryShare.tsx`) no tapa texto ni flechas a
  360×740 (`tapados`); el mensaje de WhatsApp (`whatsappShareUrl` de
  `src/slides/editor/share.ts`) lleva el link del regalo · P2
- Avance: flechas y deslizar (`src/slides/player/use-swipe.ts`) pasan de slide; la barra de
  progreso avanza; la última slide no queda sin salida · P1
- Campos vacíos y textos largos (modo `regalo`): en el modo prueba vaciar los campos opcionales
  de una slide y cargar 200 caracteres en otra; la vista previa no muestra huecos rotos · P2

## Producción (solo modo `prod`, con link real)

- El `/g/<token>` que pase la persona: 200, `noindex`, `no-store` y `no-referrer` en las
  cabeceras (`curl -sI`), tarjeta OG propia (`app/g/[token]/opengraph-image.tsx`).
  Token inexistente → la 404 del regalo (`app/g/[token]/not-found.tsx`) · P0 si no abre
