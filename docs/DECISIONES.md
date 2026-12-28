# Decisiones de implementación

Complementa el [documento de arquitectura](https://boxie-roadmap.vercel.app/#documento). Acá queda lo
que se decidió al bajarlo a código, sobre todo donde se aparta del documento.

## Stack

- **Next.js 16 en vez de 15.** El documento dice 15; al empezar (septiembre 2026) la estable es 16.3 y
  15 está en mantenimiento. El modelo (App Router, Server Components, Route Handlers) es el mismo. Cambia
  un nombre: el middleware ahora es `proxy.ts`.
- **TypeScript 6.0**, no 7: `typescript-eslint` todavía no soporta 7.
- **Server Components + Server Actions en el admin, sin TanStack Query.** Menos piezas para el mismo
  resultado; si el panel necesita caché de cliente se suma después.
- **Mails con plantillas HTML propias** (no React Email: su paquete de componentes quedó deprecado).

## Datos

- **Tests de base sin Docker.** Las migraciones se prueban sobre PGlite (Postgres real compilado a
  WASM) con un shim de los roles de Supabase. Cubren RLS, pagos idempotentes, inmutabilidad y analítica,
  y corren en CI en segundos.
- **Tipos de la base generados desde las migraciones** (`npm run db:types:gen`), con el mismo formato
  que `supabase gen types`.
- **Idempotencia del pago por (proveedor, pago, estado)**, no solo por pago: Mercado Pago avisa
  `pending` y después `approved` para el mismo pago, y los dos se tienen que procesar. El evento y el
  cambio de estado van en la misma transacción (`apply_payment`), así un error a mitad de camino no
  deja el aviso marcado como procesado.
- **La orden guarda la versión de la temática vigente al comprar.** Lo que se vendió queda fijo.
- **Un pago por un monto distinto al calculado no crea la Ribbly** (queda marcado para revisar).
- **Los tokens de las Ribblys no se exponen ni al panel**: permisos por columna además de RLS.

## Acceso

- **El link del regalo se guarda hasheado y además cifrado** (AES-256-GCM, clave fuera de la base),
  para poder volver a mostrárselo al comprador sin guardarlo en claro. El de edición se guarda solo
  hasheado: reenviarlo lo rota.
- **60 días desde el bloqueo, no desde la compra** (pregunta abierta 2 del documento). Una Ribbly que se
  compra con anticipación no pierde días. Sin bloquear, se edita hasta 60 días desde la compra. Los
  textos legales se actualizaron: **revisarlos con quien corresponda**.
- **Regalo sin clave, con clave opcional** (pregunta abierta 1, como recomendaba el documento).

## Motor de temáticas

- **Se construyó primero**, antes que el editor y el regalo: el player ya nace leyendo temáticas como
  datos, en vez de portarlo hardcodeado y reescribirlo en el Sprint 5.
- **Al publicar se guarda la configuración resuelta** (con todos los valores por defecto aplicados). Si
  mañana cambia un default en el código, los regalos ya vendidos no cambian.
- **Evolución del registro:** los cambios a un schema tienen que ser compatibles hacia atrás (campos
  nuevos con default). Nunca renombrar ni quitar campos que usan versiones publicadas.
- **El repaso final se arma solo** con las slides de la temática (el prototipo tenía la lista fija).

## Editor del comprador

- **Los módulos salen de la temática.** Uno por cada slide con `buyerSchema` (dedicatoria, canción,
  cuponera, razones, anécdota), más la portada (para quién es) y la clave opcional. Una temática
  nueva con otras slides trae sus módulos sin tocar el editor.
- **`<SchemaForm>` arma los formularios desde los schemas de Zod**, con todos los widgets (también
  los del panel: texto enriquecido, color, selector, listas de grupos). El constructor de temáticas
  del Sprint 5 lo reutiliza con el `themeSchema`.
- **Vista previa en vivo con el player real**: lo que se escribe se ve en el celular de al lado, en
  la slide del módulo que se está editando.
- **Guardado automático**, sin botón. El guardado es una función SQL (`save_boxie_content`) que
  rechaza editar una Ribbly bloqueada, vencida o reembolsada aunque la app tenga un bug.
- **Fotos comprimidas en el navegador** (WebP, 1600 px; JPEG si el navegador no encodea WebP): una
  foto de celular de 4 MB queda en unos cientos de KB. El servidor valida el formato real por los
  primeros bytes (no el tipo que declara el navegador) y la guarda en el bucket privado. Se ven
  solo con URLs firmadas. Tope de 30 fotos por Ribbly en la base; al bloquear se borran las
  reemplazadas.
- **Sesión del editor:** el link del mail se canjea por una cookie firmada `httpOnly` limitada a
  `/editor`, y la URL queda limpia. La cookie lleva una huella del token de edición: si se reenvía
  el link (se rota el token), las sesiones viejas dejan de valer.
- **Modo prueba** (`/ejemplo/<temática>/personalizar`): el mismo editor guardando en el navegador.
  Sirve para probar antes de comprar y para mostrar el producto en la demo sin base.
- **Regalo (`/g/<token>`)**: la apertura la registra el navegador, no el servidor, así los robots
  que arman la vista previa de WhatsApp no cuentan como aperturas. La clave opcional se valida en el
  servidor y da una cookie firmada por regalo (cambiar la clave la invalida). Cada regalo tiene su
  imagen de Open Graph con el nombre de quien lo recibe.
- **El alta de la Ribbly al aprobarse un pago ya está** (`applyPaymentNotice`: tokens, Ribbly y mail
  con el link del editor). El webhook de Mercado Pago solo va a tener que validar la firma, consultar
  el pago y llamarla. En desarrollo y E2E la llama `/api/dev/boxies` con el proveedor falso.

## Movimiento y experiencia

- **Un solo motor de animación: framer-motion.** Nada se anima con keyframes de CSS (se sacó
  `tw-animate-css`). Las curvas y resortes están en `src/ui/motion.tsx` (sitio y editor) y en
  `src/slides/player/motion.ts` (el player es autónomo); las piezas de las slides, en
  `src/slides/kinds/motion.tsx` (`Appear`, `Pop`, `Loop`), que dependen de `ctx.active`: entran al
  llegar a la slide y se repiten si se vuelve a ella, como hacía `.is-active` en el prototipo.
- **Los loops decorativos animan `transform`/`opacity` como string** (`transform: ['…', '…']`):
  framer-motion los manda al compositor (WAAPI) y siguen fluidos aunque el hilo principal esté
  ocupado, por ejemplo cuando el editor re-renderiza la vista previa en cada tecla. El fondo que
  se mueve de la intro y de la fortuna dejó de animar `background-position` (repintaba toda la
  slide en cada cuadro): ahora se desliza una capa con `transform`.
- **El player no re-renderiza al deslizar.** La slide actual es un valor de movimiento continuo
  (`position`); el dedo lo mueve directo, y al soltar decide por distancia o por velocidad (un
  flick corto también pasa) y el resorte sigue con la inercia del gesto. La transición es un mazo:
  la que viene sube tapando a la actual, que se achica y se oscurece. Un salto de varias slides
  (el editor abre un módulo lejano) se ve como un solo paso.
- **Reducir movimiento:** `MotionConfig reducedMotion="user"` saca los desplazamientos y los
  loops no arrancan. Nunca se decide qué se dibuja según `useReducedMotion()` (en el servidor no
  se sabe y rompe la hidratación): lo decorativo se dibuja siempre y se oculta con
  `motion-reduce:hidden` o `.bx-decor`.
- **Lo que aparece al scrollear no puede quedar invisible:** sin JavaScript lo muestra un
  `<noscript>`, y si la hidratación tarda más de 2,5 s, un keyframe de respaldo en
  `globals.css` (se apaga solo cuando MotionProvider marca `<html data-hydrated>`). Lo que está
  arriba de la ficha (la foto, que es el LCP) no arranca invisible.
- **Lo que se toca no late:** un botón que se escala en loop es más difícil de tocar y Playwright
  nunca lo ve "estable" para hacer clic. Late un anillo detrás; el botón queda quieto.
- **Un aviso que se va ya no vale:** lo que sale de un `AnimatePresence` se sigue viendo unos
  instantes. Los avisos ("Guardado", el del cupón, los errores) usan `Notice.p/span/div` de
  `src/ui/motion.tsx`, que los marca `aria-hidden` mientras salen. Sin eso, un "Guardado" que se
  estaba yendo parecía vigente: el E2E del editor real (CI) recargó en ese instante y perdió la
  última foto. A una persona la frena el aviso de cambios sin guardar, pero un lector de pantalla
  leía un estado viejo.
- **La tapa del regalo:** sin clave, `/g/<token>` arranca con "Abrir mi regalo". Además de la
  emoción, ese toque cuenta como interacción con la página y habilita que la canción suene
  después (los navegadores bloquean el audio hasta entonces). La apertura se registra al abrir
  la tapa. Con clave, la pantalla de la clave ya hizo de tapa.
- **Mejoras de uso que salieron de la auditoría:** barra de navegación fija (se esconde al bajar),
  barra de compra fija en el celular cuando el botón de la ficha sale de pantalla, galería de
  fotos que se desliza con el dedo, flecha en los `<select>`, "Cómo funciona" en la home,
  "Faltan N datos" lleva al primero que falta, "Empezar de nuevo" con confirmación propia (no
  `window.confirm`), revisión final como hoja deslizable en el celular, esqueleto mientras carga
  el editor de prueba y la barra de la Ribbly de ejemplo debajo del teléfono (antes tapaba las
  flechas).
- **Bug corregido:** si se escribía mientras subía una foto, al terminar la subida se perdía lo
  escrito (el cambio se aplicaba sobre el borrador de cuando empezó). Ahora los cambios que
  llegan tarde se aplican sobre el último valor.

## Home de venta

- **Embudo:** portada con armador en vivo (temática + nombre → el celular lo muestra) → ocasiones
  → temáticas con precio → demos jugables de lo que trae → 4 pasos → reacción → precio con
  comparador → beneficios → preguntas → cierre. Barra de compra fija en el celular entre la
  portada y el cierre. Los componentes viven en `app/(marketing)/_home/` y los textos en
  `src/content/home.ts`.
- **El celular de la portada es una Ribbly de muestra que se abre sola** (`HeroPreview` +
  `hero-scenes.tsx`): portada con el nombre → fotos → dedicatoria → canción → trivia → regalo
  final, como historias. Se toca (izquierda vuelve, derecha sigue, mantener apretado pausa) y los
  juegos se juegan de verdad; si nadie toca, la trivia y la caja se juegan solas con un dedo
  fantasma. Cambiar la temática o el nombre en el armador vuelve a la portada. Son maquetas
  livianas (no el player) para no cargar el motor en la primera pantalla; el contenido de cada
  temática está en `theme-look.ts` (las del panel usan el general).
- **Referencias de la competencia:** vista previa en vivo antes de pagar y selector de ocasiones
  (Digital Love Story, MiYo Gift, iLoveYou.gift), precio visible y "pago único, sin suscripción"
  (Love4U, QLovy), demo navegable (Tiempo Juntos) y navegación por ocasión (Bigbox).
- **El precio sale del catálogo**, el mismo que cobra el checkout: la home nunca promete un precio
  distinto. En demo es un precio de referencia ($4.990, `DEMO_SETTINGS`). Los precios del
  comparador (flores, desayuno…) son valores de referencia ficticios y lo dicen.
- **Sin reseñas ni cifras inventadas:** la charla de WhatsApp está rotulada "Recreación de ejemplo"
  y los números son del producto (pantallas, días online). Cuando haya reseñas reales, van en esa
  sección.
- **Sin compras inventadas en la portada (28/12/2026):** se sacó la cinta "María acaba de comprar una
  Ribbly", que completaba con ejemplos ficticios (publicidad engañosa: Ley 24.240, DNU 274/2019) y
  mostraba nombres de compradores reales. También se fueron los contadores y los avisos "de la casa".
  Con un solo plan activo no se muestra la comparación de planes. De la simplificación de la home se
  recuperaron, a pedido del dueño, los pasos animados de "Cómo funciona" y la caja de regalo con
  confeti del cierre: son parte de la personalidad de la marca, no sacarlos.
- **Música y efectos en todas las Ribbly (28/12/2026):** cada temática tiene su música sintetizada
  (`src/slides/player/music-scores.ts`): vals en Cumpleaños, cajita de música en Pareja, ukelele y
  palmas en Amistad y kalimba para el resto. Arranca con el toque que abre el regalo, se apaga con el
  botón de sonido y se calla sola cuando la pantalla tiene una canción o un video. Sin archivos de
  audio: nada que licenciar ni que bajar. En el editor directo no suena.
- **El que regala no cuenta como apertura (28/12/2026):** quien entra por el link de edición queda
  marcado con una cookie (`bx_maker`) y al mirar su propio regalo no dispara el aviso "ya lo abrió".
- **SEO:** título y descripción propios, canonical, Open Graph y JSON-LD (Organization, WebSite,
  Product con AggregateOffer y FAQPage). Un solo `h1`; cada sección con su `h2` con palabras que
  se buscan (regalo digital, regalo personalizado, a distancia, cumpleaños, aniversario).
- **Demos de la home:** son maquetas livianas (`_home/demos.tsx`), no el player: cargan rápido y
  no dependen del contrato de las slides. Las pestañas pasan solas como historias y se frenan al
  tocar, al pasar el mouse por el celular o fuera de pantalla.

## Bugs del prototipo que se corrigieron al portar

- La cuponera ignoraba los vales que cargaba el comprador (mostraba siempre los mismos 6).
- En Amigos y Cumpleaños, las partículas y el confeti quedaban tapados por el fondo y no se veían.
- El ícono de regalo "flotaba" con la animación de las partículas (mismo nombre) y desaparecía.
- Las secuencias con timers arrancaban una slide antes de verse; el video de la canción empezaba a
  sonar sobre la dedicatoria.
- "Tus respuestas se han guardado" / "Entrada guardada en tu Ribbly": no se guardaba nada. Se cambió
  el texto.
- El swipe no convivía con las listas scrolleables (playlists, cuponera): ahora primero scrollea.

## Panel de administración

Detalle de uso en [ADMIN.md](ADMIN.md). Lo que se decidió:

- **Un contrato de datos (`AdminRepo`) con dos implementaciones**, demo y Supabase. Las páginas no
  saben cuál corre. Permitió construir y probar todo el panel sin base, y conectar la base es cambiar
  de implementación, no reescribir pantallas.
- **La analítica se calcula en el servidor con funciones puras** (`src/domain/admin`) sobre las
  órdenes del período, no en SQL. Con el volumen actual (cientos de órdenes por mes) sobra y deja
  todo testeado sin base. Las funciones SQL (`admin_kpis`, etc.) quedan para cuando haga falta.
- **Sesión propia del panel** (cookie firmada limitada a `/admin`), no la de Supabase en el
  navegador: el panel no expone la base al cliente y todo pasa por Server Actions con el rol
  verificado en cada una. El login cuenta solo los intentos fallidos (para no bloquear a quien entra
  y sale seguido).
- **Roles simples** (dueño, administrador, editor, soporte) en vez de permisos por sección: alcanza
  para un equipo chico y se entiende de un vistazo.
- **Bitácora inmutable** (`admin_audit_log`): cada cambio del panel queda con quién y cuándo, y la base
  no deja editarla ni borrarla.
- **Planes como niveles del mismo regalo**, no temáticas distintas: cada slide dice desde qué plan
  entra y un plan incluye todo lo de abajo. Sin planes cargados, todo sigue como antes (precio
  base). El plan se guarda en la orden y manda sobre el editor, el regalo, las fotos, la clave y los
  días online. Un plan que se vendió no se borra (se pausa).
- **El generador es determinístico y sin IA**: arquetipos con textos escritos a mano, paletas y
  fotos verificadas. Resultado predecible, gratis, sin depender de un proveedor y siempre válido
  contra el contrato de las slides. El servidor vuelve a generar al crear, no confía en el
  navegador.
- **Márgenes con costos configurables** (comisión de Mercado Pago con IVA, impuestos, costo variable
  por venta, gastos fijos prorrateados por día). Son estimaciones para decidir, no contabilidad.
- **Los cambios del panel revalidan solo lo que tocan**: las páginas públicas de a una (revalidar el
  layout raíz rompía las estáticas), el panel entero por layout.

## El sitio lee el panel (vidriera)

- **Un solo resumen por pedido, `getStorefront()`** (`src/server/storefront.ts`): planes, precio
  "desde", días online por plan, pantallas de la Ribbly más completa, desde qué plan viene cada
  pantalla, cupón de bienvenida, datos del negocio y ventas pausadas. La home, la galería,
  /precios y la ayuda leen de ahí: ningún número queda fijo en el código ("20 pantallas", "60
  días", "10% OFF") y nunca se promete algo distinto de lo que cobra el checkout o entrega el
  regalo.
- **Lo que el panel crea se ve bien sin tocar código.** Una temática generada trae su emoji (el de
  su guía) y suma su ocasión en "¿A quién querés emocionar hoy?"; el selector de la portada y el
  carrusel escalan a cualquier cantidad de temáticas.
- **Dos bugs de diseño responsive que aparecían con datos del panel:** con más de 3 temáticas
  publicadas, el selector de la portada ensanchaba toda la grilla en el celular (544 px en una
  pantalla de 375); y el carrusel centrado con `justify-center` cortaba la primera tarjeta en
  escritorio. Regla desde ahora: las grillas de una columna van con `grid-cols-1` (minmax(0,1fr))
  y los carruseles con `justify-center-safe`.
- **El cupón de bienvenida se valida contra la base**: si en el panel se pausa, vence o agota, la
  home deja de ofrecerlo; el descuento que se muestra es el del cupón real.
- **Datos del negocio del panel** (mail de soporte, WhatsApp, Instagram) en el pie, contacto,
  ayuda y datos estructurados. Si la base no responde (el build de CI no tiene base), el pie usa
  los de `site.ts`. Redes sin perfil cargado no se muestran (antes linkeaban a la portada de
  TikTok, YouTube y Facebook).
- **La tienda (anon) ya no puede leer la rentabilidad**: con la clave pública se podía pedir
  `settings` entera (meta de facturación, comisiones, costos). La migración de soporte le deja a
  anon solo las columnas públicas.
- **"Entrar a mi Ribbly" recupera el acceso de verdad** (la ayuda lo prometía y no existía): se
  reenvía el link de edición (rotado) o el del regalo, responde siempre igual y enseguida (el
  envío sigue con `after()`), así no sirve para averiguar quién compró.
- **Páginas nuevas:** /precios (planes y comparación pantalla por pantalla), /soporte, 404 con
  marca, error con "reintentar" y "reportar", `sitemap.xml`, `robots.txt` y manifest.

## Soporte

Detalle de uso en [ADMIN.md](ADMIN.md#soporte). Lo que se decidió:

- **Tickets con chat, no un formulario de contacto.** El botón de ayuda (abajo a la izquierda, en
  el sitio, el editor y el editor de prueba; no en el regalo) abre una consulta sobre una Ribbly,
  un error, un pago u otra cosa, y la conversación sigue ahí. El formulario de contacto queda
  para ventas, prensa y trabajo.
- **Sin cuentas: cada consulta tiene un token** (192 bits; en la base, el hash y una copia
  cifrada como el link del regalo). El navegador guarda los tokens en una cookie httpOnly que
  solo viaja a `/api/soporte`; el mail de confirmación trae `/soporte/<token>` para seguir desde
  otro dispositivo (se canjea por la cookie y la URL queda limpia). Cada respuesta del equipo
  manda el mismo link personal.
- **Tiempo real con Server-Sent Events**, no WebSockets ni Supabase Realtime en el navegador: el
  navegador nunca habla con la base (igual que el panel). El stream escucha un bus en memoria (lo
  instantáneo) y, con la base real, relee cada 2,5 s una ventana de los últimos 15 s para
  enterarse de lo que pasó en otra instancia de Vercel (una ventana y no "desde lo último visto":
  una transacción que confirma tarde no se pierde). Cierra a los 50 s y el navegador reconecta
  pidiendo el estado completo, así ninguna función queda abierta más de lo que permite Vercel.
  Si hace falta más escala, el paso siguiente es Supabase Realtime (broadcast) solo como aviso.
- **Publicar un mensaje es una función de la base** (`support_post_message`): inserta el mensaje
  y actualiza el ticket (estado, primera respuesta, lectura) en la misma transacción. Una
  consulta cerrada no se reabre y los mensajes no se editan, aunque la app tenga un bug.
- **Estados:** abierto (le toca al equipo) → esperando al cliente (el equipo respondió) →
  resuelto (si el cliente escribe, se reabre) → cerrado (hay que abrir otra). Las notas internas
  no cambian el estado ni le llegan al cliente.
- **Mails sin llenar bandejas:** al cliente, uno por respuesta como mucho cada 10 minutos; al
  equipo, siempre por una consulta nueva y cada 30 minutos si el cliente vuelve a escribir.
- **Prioridad y "atrasada":** los pagos entran con prioridad alta; una consulta se marca
  atrasada según su prioridad (2 h urgente, 8 h alta, 24 h normal, 48 h baja). Quien responde
  primero se queda con la consulta.
- **"Escribiendo…"** viaja solo por el bus (es efímero): entre instancias puede no verse.

## Marketing y medición

- **Una sección para quien maneja la pauta** (`/admin/marketing`, dueño y administrador), con las
  métricas que usa un equipo de performance: inversión, CPA, CAC, ROAS, POAS (contribución por peso
  invertido), MER, LTV:CAC, ritmo de gasto y veredicto por campaña. Referencias: los tableros de
  Triple Whale / Northbeam (MER, atribución por modelo, ventas asistidas), el administrador de
  anuncios de Meta (CTR, CPC, CPM, fatiga) y las calculadoras de economía unitaria de e-commerce.
- **Se decide contra la contribución, no contra la facturación:** el CPA máximo es lo que deja una
  venta después de Mercado Pago (con IVA), impuestos, entrega y afiliados; el objetivo deja además
  el margen de "Supuestos". El veredicto de una campaña compara su POAS con el objetivo y no opina
  con menos de 3 ventas o poca inversión ("aprendiendo").
- **Atribución propia, sin cookies:** el navegador guarda en `localStorage` el primer y el último
  origen (último clic no directo, primer toque que vence a los 90 días) y la visita se cuenta
  agregada por día y origen (`marketing_traffic`, sin una fila por persona). Se respeta "no
  rastrear" / Global Privacy Control. `fbclid` solo no cuenta como anuncio (Meta lo agrega a todo):
  las campañas llevan UTM. Un cupón de campaña manda sobre el clic. Modelos: último clic, primer
  clic y repartido 50/50.
- **La pauta es un gasto de Finanzas sin cargarla dos veces:** la inversión por campaña se suma
  como gasto único de "Marketing y publicidad" por día y canal (`src/server/marketing/finance.ts`).
  En la demo se sacaron Meta y Google de los gastos fijos (`DEMO_DB_VERSION` 6) y Marketing avisa
  si parece cargada dos veces.
- **La medición nunca rompe la tienda:** sin la migración `marketing`, el panel lo avisa y muestra
  lo que sale de las ventas; la ruta de visitas y el origen de la orden no hacen nada y el checkout
  sigue.
- **Píxel de Meta y API de conversiones, apagados:** están hechos pero se activan solo con sus
  variables. La Política de Privacidad hoy dice que Ribbly no comparte datos con terceros para
  publicidad: activarlos sin cambiarla la contradice. La decisión es del dueño.
- **El nombre de quien recibe viaja** (`?para=`) de la home a la ficha, el checkout y el editor, y
  lo armado en el editor de prueba se puede traer a la Ribbly comprada: no se pide dos veces lo que
  la persona ya hizo. Ideas priorizadas en `docs/IDEAS-VENTA.md`.

## Pantallas de Ribbly (Cumpleaños)

- **Salen de la base de pantallas de Cumpleaños** (20 pantallas / 34 vistas). Cada pantalla es un
  tipo de slide nuevo: contrato en `src/slides/ribbly/schemas.ts`, componente en
  `src/slides/kinds/rb-*.tsx`. Las vistas de una pantalla (sobre y tarjeta; pregunta, acierto,
  error y los dos finales de la trivia; vale abierto y canjeado) son estados del mismo componente,
  no slides aparte: la barra de progreso cuenta pantallas y el puntaje o el vale abierto no se
  pierden al pasar.
- **Responsive sin depender del viewport:** cada pantalla es un contenedor (`container-type:
size`) y todo se mide en `--u`, un píxel del diseño (390 × 760) escalado al teléfono donde se
  dibuja: el regalo, la vista previa del editor o la portada. Probado en 320 × 568, 360 × 640,
  390 × 844 y escritorio.
- **Variables `{{…}}`** (`src/slides/ribbly/vars.ts`): la edad, cómo se le dice (ella, él o sin
  género) y la fecha del cumple se cargan una sola vez, en la portada (`variables` en la definición
  de la slide), y las usa cualquier pantalla. Sin edad, los textos que la nombran tienen su
  alternativa: no se inventa un número.
- **Revista:** el banco de 100 textos del documento (`magazine-bank.ts`, generado desde él). Se
  elige por vínculo y tono, siempre el mismo para el mismo regalo (la semilla son los nombres), y
  "Versión del texto" deja probar otro. Quien regala también puede escribir el suyo.
- **Lo que hace quien recibe** (vales canjeados, sus deseos, la carta de la cápsula, el puntaje de
  la trivia) se guarda en su dispositivo, por regalo y por slide; en la vista previa vive solo en
  memoria. **Pendiente:** el documento pide que la carta de la cápsula llegue por mail en el próximo
  cumple; eso necesita backend y no está hecho.
- **Movimiento:** entradas, toques y estados con framer-motion, como el resto del player. El
  ambiente que corre en loop (confeti que cae, globos, rayos, destellos, luces del tragamonedas)
  es la excepción a "nada con keyframes de CSS": son decenas de piezas, van sobre
  `transform`/`opacity`, corren solo con la slide en pantalla y se apagan con reducir movimiento.
  Los keyframes de framer-motion de más de dos valores no admiten resorte: van con duración.
- **Ilustraciones en SVG y CSS** (torta con las velas de la edad, piñata, tragamonedas, telón,
  frasco, escenas de ejemplo para cuando no hay fotos): nada nuevo para descargar.
- **Diferencias con el documento:** la barra de progreso y el botón de cerrar son los del player;
  el teclado nativo no se dibuja; "Guardar" y "Compartir Story" explican cómo hacer la captura (no
  se exporta un PNG de 1080 × 1920); las playlists de ejemplo abren búsquedas de Spotify; una
  recomendación sin link no muestra "Ver ahora".
- **Una pantalla, varias ocasiones:** Pareja (su base de pantallas: 20 pantallas / 34 vistas)
  comparte 15 pantallas con Cumpleaños. No se duplican: cada pantalla tiene un `look`
  (`cumple`, `pareja`) que cambia colores, fondos y adornos (globos y guirnalda ↔ corazones,
  pétalos y lacre), y la temática pone sus textos. Las cinco que no existían son tipos propios:
  `cover.gift` (regalo que se abre), `cover.edition` (Love edition con su foto),
  `reflect.pause` (gratitud con respiración), `reflect.diary` (diario sobre la mesa) y
  `game.cookie` (galletitas de la fortuna). Una ocasión nueva suma un valor a `LOOKS` y sus
  estilos (`.is-<look>` en `screens-c.css` y las ramas de cada componente).
- **El nombre de una pantalla es de la temática:** `screenTitle`, `editorTitle` y
  `editorIntro` (props de todas las pantallas de Ribbly) pisan el resumen y el módulo del editor
  (`src/slides/labels.ts`): la misma pantalla de notas es "10 deseos" o "10 razones". Por eso
  los campos del comprador de esas pantallas usan nombres neutros ("Notas").
- **Revista de Pareja:** `story.magazine-love` es la misma revista con el banco de Pareja
  (100 textos en voseo; la v001 es el texto del diseño, que mezcla vos y tú como avisa el
  documento) y sus vínculos (novia, novio, esposa, esposo) y tonos. El banco se elige con la
  prop `bank`.
- **Temáticas:** `supabase/seed/themes/cumpleanos.json` y `pareja.json` usan las 20 pantallas
  nuevas, todas desde el plan más básico como dicen los documentos (el reparto por plan se hace
  en el panel), y la migración del catálogo inicial se regeneró: eso solo alcanza a bases
  nuevas. En una base que ya existe (producción), las dos siguen con sus pantallas anteriores
  hasta publicar una versión nueva. Amistad conserva las del prototipo, y es la que usan los
  tests del editor que necesitan dedicatoria con foto, razones y cuponera.
- **Pantallas calcadas (v1.1 de Cumpleaños, 03 y 05 de Pareja):** son escenas en el lienzo
  de 360 × 640 del diseño (`ribbly/love-art.ts`, `ribbly/cumple-art.ts`) que dibujan dos
  lados con el mismo resultado: la pantalla como SVG (`scene-svg.tsx`) y la historia de
  Instagram de 1080 × 1920 en un canvas (`story-image.ts`). El fondo se estira para tocar los
  bordes y lo demás se escala parejo, arriba.
- **Variantes de diseño:** las pantallas 03, 05 y 14 de Cumpleaños tienen dos diseños cada
  una. El comprador elige con el campo `variant` (widget `variant`, vacío = el de la
  temática) y la definición dice cuáles hay según el estilo (`variants`). En el diseño Noche
  de la 14, si las notas no se tocaron, van las "razones" (`nightSuggestions`).
- **Editor directo:** la temática elige cómo se personaliza con `editor` (`form` o
  `inline`). Cumpleaños usa `inline`: el regalo en grande y, encima, un recuadro con lápiz en
  cada cosa editable; al tocarla se abre el campo ahí mismo. Las slides marcan lo editable con
  `data-edit` (`editable(ctx, ruta)` o `edit` en las escenas) y el editor lo mide en cada
  cuadro: no hace falta un formulario por pantalla. Lo que no se ve tocando (una carta dentro
  del sobre cerrado) queda en "Más opciones de esta pantalla".
- **Estilos por elemento** (`docs/PLAN-VARIACIONES.md`): cada pantalla declara sus ejes
  (`styleAxes`: la paleta, la tipografía, la decoración, la torta…). En el editor directo, cada
  pieza muestra sus opciones en su propio globo, debajo de sus campos (las slides la marcan con
  `data-style`: `editable(ctx, campos, ejes)`, `StyleSpot` o `style` en las escenas); lo que es de
  toda la pantalla (colores, tipografía, decoración) va en el lápiz de la pantalla. Lo elegido va en el campo `estilo` del
  contenido de cada slide, también en las que no tienen nada más para completar (la
  validación lo conserva en todas). La opción `original` de cada eje es el diseño de siempre:
  sin `estilo`, una Ribbly vieja se ve igual. La temática prende todo con `buyerStyles` y, por
  slide, elige qué opciones ofrece y cuál va por defecto (`styles`); así un deploy no le cambia
  nada a producción hasta que se publica la temática. Paleta, tipografía y decoración las pinta
  el escenario común (`Stage` en `ribbly/ui.tsx`): la paleta pisa el fondo según el `tone` de la
  pantalla (de color, claro o de noche) y las variables `--rb-coral`, `--rb-sol`, etc.; la
  tipografía pisa `--rb-display` y `--rb-hand`.
- **Maquetador (20/11), el estándar de las Ribbly nuevas:** además de editar y elegir estilos,
  el comprador mueve y agranda las fotos y las piezas del dibujo. Lo guardado va en el campo
  `maqueta` de cada slide (`src/slides/layout.ts`): por pieza, cuánto se corrió (fracción del
  ancho y del alto de la pantalla) y su escala, acotados (el centro no sale de la pantalla; de
  0,5× a 2,2×). Las piezas se marcan con `data-mv` (`editable` lo pone siempre; `piece(ctx, id)`
  para dibujos sin campos ni estilos, como la caja del regalo; las escenas lo ponen en un grupo
  sin `transform` propio) y el reproductor les aplica las propiedades CSS `translate` y `scale`
  con una regla por pantalla: se suman a las animaciones (que usan `transform`), se ven igual en
  el editor y en el regalo, y sin `maqueta` todo queda como siempre. Se mueven las fotos y las
  piezas con estilos, no los textos (ni la letra de una frase). Con el mouse se arrastran
  directo; en el celular, "Mover y cambiar tamaño" del globo deja la pieza lista para arrastrar
  (solo ella toma el dedo, la página se sigue deslizando) con una barra fija de −, +, volver a su
  lugar y Listo. La historia de Instagram todavía se dibuja con la composición original.
- **Sin fotos (20/11):** las pantallas que muestran fotos (`offersNoPhotos`) tienen su versión
  sin ellas, para quien no tiene tantas: arriba del teléfono, "Con fotos / Sin fotos" y
  "Armar todo el regalo sin fotos". Va en `maqueta.sinFotos`; con eso las fotos de la pantalla no
  se piden (`missingRequired` con `skipPhotos`, también al bloquear) y no se usan las que ya
  estaban. Las pantallas con una ilustración de respaldo (revista, anécdota, resumen, diario,
  Love edition) la muestran; en las escenas (tapa 03 y polaroids de la 05) el lugar de la foto
  se pinta con el motivo grande: la edad, el año de cada momento o un corazón (`withoutPhotos`).
- **Pareja con el mismo maquetador (20/11):** `editor: 'inline'` y `buyerStyles`. Sus pantallas
  usan los ejes de `PAREJA_STYLES` (`ribbly/slide-styles.ts`): las piezas que comparte con
  Cumpleaños, paleta y tipografía, y decoración romántica (sin globos ni banderines); las de fondo
  propio (diario, cartelera, inicio) solo letra y decoración. Amistad sigue con el formulario
  (pantallas viejas, sin marcas): pasarla es otra tanda.
- **Editor en el celular sin botones encima:** la ayuda no flota sobre el diseño debajo de
  1024 px (`SupportWidget docked`): es un botón de la barra de abajo. Los lápices van en una capa
  por encima de todos los recuadros (si no, el recuadro de otra pieza tapaba el toque) y cada uno
  elige una esquina libre de su pieza; "Falta" se marca en el primer lugar vacío de una lista,
  no en todos. El reproductor no muestra sus flechas dentro del editor (están las de abajo).

## Marca Ribbly (antes Boxie)

- **Todo lo que se ve dice Ribbly:** sitio, editor, regalo, portal, panel, mails, soporte y los
  datos de la demo. El producto es "una Ribbly" y el plural, "Ribblys".
- **Archivos de marca** en `public/brand/`, sacados del kit oficial (`Ribbly_Marca.zip`, manual
  de marca de 12 páginas): `ribbly-logo.png` (wordmark a color, fondos claros),
  `ribbly-logo-white.png` (fondos oscuros o de color: footer, panel, login; nunca el de color
  invertido con filtros, que deja un halo por la sombra), `ribbly-mark.png` / `-white.png`
  (isotipo; el blanco también es la máscara de `.rb-mark`), `rib.png` (el personaje) y
  `ribbly-social.png` (la "tarjeta social" del manual, imagen por defecto al compartir).
- **Íconos:** `app/favicon.ico` (16/32/48), `app/icon.png` y los del manifest
  (`public/brand/icon-*.png`, con uno _maskable_) son la R blanca sobre coral del "Ícono de app"
  del manual; `app/apple-icon.png` va a sangre porque iOS redondea solo. En el kit, los archivos
  12 y 13 tienen los nombres cruzados: la R blanca sobre coral es `12_Icono-App_Coral-sobre-blanco`.
- **Tamaño del logo:** el wordmark es casi cuadrado (la R grande, "ibbly" chico), así que va más
  alto que el de Boxie (52 px en la barra) para que "ibbly" se lea. El manual pide 24 px de mínimo.
- **Nombre interno:** la base sigue llamando `boxies` a los regalos (tablas, columnas
  `boxie_id`, funciones como `lock_boxie`, el bucket de fotos) y el código que la refleja también
  (`boxieId`, `AdminBoxie`, cookies y claves de `localStorage` como `boxie_editor`). Renombrarlo
  pide una migración en producción y no lo ve nadie de afuera; cambiar las cookies y claves
  cerraría sesiones y borraría borradores. Las rutas que se ven en la barra del navegador sí
  cambiaron (`/admin/ribblys`, `/cuenta/ribblys/…`), con redirecciones desde las viejas porque los
  mails ya enviados tienen links de edición con `/cuenta/boxies/…`.
- **Cupón de bienvenida:** la portada ofrece el primero vigente entre `RIBBLY10` y `BOXIE10`; así
  la oferta no se corta mientras `RIBBLY10` no exista en el panel. Las bases nuevas ya traen
  `RIBBLY10`.
- **Demo:** el usuario del panel pasa a `admin@ribbly.demo` / `ribbly-admin`. `create-admin` y el
  chequeo de claves débiles siguen rechazando también los valores de Boxie.

## Modo demo

`DEMO_MODE=1` levanta el sitio sin Supabase ni Mercado Pago, con el catálogo de `supabase/seed`.
Existe para mostrar el producto en un deploy sin secretos. Nunca se activa solo. En demo el editor
se usa en modo prueba y `/editor` explica cómo llegar a él. El panel usa un año de ventas simuladas
(semilla fija: siempre los mismos números) y lo que se cambia en él se ve en la tienda.

## Rendering

Las páginas que leen la base se renderizan por request (`force-dynamic`): el build no depende de la
base (los deploys de preview no fallan por datos). Si el tráfico lo pide, se agrega caché por tags.
