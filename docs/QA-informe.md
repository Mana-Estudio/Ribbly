# Ribbly · Informe de QA (documento vivo)

Lo mantiene la skill `qa-ribbly` (`.claude/skills/qa-ribbly/`). Se actualiza, no se rehace.
Severidad: **P0** impide cobrar, entregar o abrir el regalo, pierde datos o expone algo · **P1**
rompe un flujo o se ve roto en el celular · **P2** empeora la experiencia · **P3** pulido.

## Última auditoría

- Fecha: 2026-12-10 · Commit: `03d876a` · Modo: rapida (primera corrida, base: los últimos 10
  commits desde `4f521b1`) · Gasto: ~56k tokens medidos, incluido ajustar la skill durante la
  corrida (presupuesto 40k; una corrida limpia con el `scope.mjs` actual se estima en 35–40k)
- Gates: 8/8 ✓ (formato solo marcó una nota local sin versionar) · 712 tests en 64 archivos ·
  build demo en 52 s
- Cubierto: regresiones R1, R3, R4, R5, R6, R7 y R8 (código y alertas de `scope.mjs`); las 28
  slides de `/ejemplo/pareja` a 360×740 con `medir.js` (scroll horizontal, textos cortados,
  tapados por lo fijo, áreas táctiles); consola de `/`, `/ejemplo/pareja`,
  `/ejemplo/pareja/personalizar` y `/legales/terminos`; textos sin completar, «Boxie» visible y
  voseo del diff; metadata de las páginas públicas; driver.js con import dinámico; peso y LCP
  de la home.
- Línea de base de rendimiento (build demo local, 390×844): home con 514 KB de JS comprimido,
  151 KB de imágenes y LCP de 264 ms (el logo de la barra).
- No verificado: editor real (`/editor`) y subida de fotos con tope del plan (necesitan una
  Ribbly pagada; los cubren `src/domain/photo-quota.test.ts` y el E2E `editor-real` de CI);
  E2E de Playwright (no se corrieron); anchos de 768, 1024 y 1440; producción (precios de
  prueba en `/precios`, `CRON_SECRET`: modo `prod`); contraste de los textos chicos de la
  cuponera, la cartelera y la revista (la medición dio menos de 4,5:1 en textos de 8–13 px,
  pero hay que confirmarlo con una captura antes de anotarlo).

## Hallazgos

| ID     | Sev | Área      | Dónde                                                                                                                                     | Cómo reproducirlo                                                               | Esperado vs. real                                                                                                                                                                                                       | Evidencia                                                                                                                                  | Arreglo sugerido                                                                                                        | Estado                |
| ------ | --- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | --------------------- |
| QA-001 | P1  | contenido | `src/content/site.ts:39-42` → `/legales/terminos` (y los legales que leen `site.legal`)                                                   | Abrir `/legales/terminos`, punto 1                                              | Esperado: razón social, CUIT, domicilio fiscal y jurisdicción reales. Real: «[NOMBRE COMPLETO O RAZÓN SOCIAL]», «[CUIT]», «[DIRECCIÓN FISCAL COMPLETA]» y «[CIUDAD / JURISDICCIÓN]»                                     | `grep` en `site.ts` + `innerText` de la página en el build demo. El texto es estático: sale igual en producción (sin comprobar con `curl`) | Completar `site.legal` con los datos del responsable (los tiene que pasar el dueño); revisar después los cuatro legales | abierto               |
| QA-002 | P2  | celular   | `src/slides/ribbly/screens-a.css:1204` (`.rb-tab`), `src/slides/kinds/rb-media-poster.tsx:244` · `/ejemplo/pareja` slides 12–13 · 360×740 | Ir a la cartelera de Pareja y tocar las solapas Netflix / Prime Video / Disney+ | Esperado: 44 px de alto o más. Real: 25 px de alto (35×25, 62×25, 41×25), casi en el mínimo de 24 de WCAG                                                                                                               | `__qaSlides()` de `medir.js`, repetido dos veces (25 px quieto; 23 px a mitad de la transición)                                            | Área táctil de 44 px con `padding` o un `::after` invisible, sin cambiar el dibujo de la solapa                         | arreglado (`52056d1`) |
| QA-003 | P2  | celular   | `src/slides/player/player.css:179` (`.bx-close`) y `:240` (`.bx-nav-hint button`) y `.bx-sound` · `/ejemplo/pareja` · 360×740             | Abrir el ejemplo y medir las flechas del reproductor                            | Esperado: 44 px. Real: «Slide anterior» y «Slide siguiente» 36×36; «Cerrar vista previa» 35×35; sonido 30×30 (visto en Cumpleaños al verificar) (cerrar solo está en la vista previa; las flechas las usa quien recibe) | `__qa()` y `__qaSlides()` en las 28 slides                                                                                                 | Área táctil de 44 px alrededor del ícono                                                                                | arreglado (`52056d1`) |
| QA-004 | P3  | celular   | `.rb-btn`, `.rb-ig-share` (`src/slides/ribbly/screens-c.css:66`), `.rb-ctl` del video · `/ejemplo/pareja` · 360×740                       | Recorrer el ejemplo a 360×740                                                   | Esperado: 44 px. Real: botones de las slides de 39–42 px de alto, «Compartir en Instagram» de 31–33 px y controles del video de 39×39 (escalan con `--u` en pantallas chicas)                                           | `__qaSlides()`                                                                                                                             | `min-height: 44px` (o área táctil invisible) en `.rb-btn`, `.rb-ig-share` y `.rb-ctl`                                   | arreglado (`52056d1`) |
| QA-005 | P2  | celular   | `app/ejemplo/[slug]/ExamplePlayer.tsx` (barra «Personalizar» / «Quiero la mía») · `/ejemplo/<temática>` · 360×740                         | Abrir un ejemplo en el celular                                                  | Esperado: 44 px. Real: 40 px de alto (`h-10`); «Quiero la mía» lleva al checkout                                                                                                                                        | Medición al verificar QA-002 a QA-004 (en la primera corrida quedó afuera porque el recorrido la filtraba)                                 | Área táctil invisible de 2 px arriba y abajo, sin agrandar la píldora                                                   | arreglado (`52056d1`) |

## Historial

- 2026-12-10 · rapida · `03d876a` · P0 0 · P1 1 · P2 2 · P3 1 · regresiones 0 (primera auditoría)
- 2026-12-10 · arreglos · `52056d1` · QA-002 a QA-005 arreglados con un `::before` invisible; medido en las 28 slides de Pareja y de Cumpleaños a 360×740: ningún control por debajo de 44 px
