# Errores y estados

Formato: chequeo · cómo · severidad si falla.

## Consola e hidratación

- [R] Cada página visitada en el navegador, sin errores ni avisos de hidratación:
  `read_console_messages` con `onlyErrors` y después con `pattern: "hydrat|#418|#423|#425"` ·
  P1 en compra, editor y regalo; P2 el resto. Aviso conocido: home con «reducir movimiento»
  (React #418, informe de seguridad, «Fuera de seguridad»): anotar si sigue, no como nuevo
- Red: `read_network_requests` sin 4xx/5xx propios en la carga (no cuentan los de Meta Pixel
  en demo ni el 404 de `/_vercel/speed-insights/script.js`, que solo existe en Vercel) · P1 si
  es un recurso de la página

## Páginas de error

- [R] Existen y no se rompieron: `app/global-error.tsx` (con `'use client'`),
  `app/(marketing)/error.tsx` (botón que llama a `reset()`), `app/not-found.tsx`,
  `app/(marketing)/not-found.tsx`, `app/g/[token]/not-found.tsx` · `ls` + `grep -n "reset" app/\(marketing\)/error.tsx` · P1
- Editor, regalo, portal y panel no tienen `error.tsx` propio: un error ahí cae en
  `global-error.tsx`. Si el diff agrega lógica que puede tirar en esas rutas, revisar que tenga
  su propio manejo (mensaje y salida) · lectura del diff · P2
- 404 de un regalo inexistente: `curl -s -o /dev/null -w "%{http_code}" localhost:3100/g/no-existe`
  = 404 con la página del regalo, no la genérica · P1

## Estados de la interfaz

- Subida de foto que falla: `PhotoField.tsx` muestra el error (`ImageError`, `role="status"`) y
  deja reintentar; probar en el modo prueba con un archivo que no es imagen (renombrar un `.txt`
  a `.jpg`) · P1 si queda colgado «subiendo…»
- Red lenta: con `navigate` normal y luego evaluar que los botones de pago y de regalar se
  deshabilitan mientras esperan (`disabled` o `aria-busy` tras el clic) para evitar doble envío ·
  P1 en checkout
- Estados vacíos: galería sin temáticas publicadas, `/cuenta` sin pedidos, panel sin datos:
  muestran un mensaje y una acción, no una tabla vacía · lectura del componente · P3
- Carga: no hay `loading.tsx` en el repo; una página que espera datos más de 1 s en el
  servidor debería tenerlo o usar `<Suspense>` · medir con `curl -w "%{time_starttransfer}"` · P3

## Formularios con salida alternativa

- [R] Contacto (`app/(marketing)/contacto/page.tsx` → `app/api/contact/route.ts`): ofrece
  WhatsApp y mail además del formulario; si el envío falla, el mensaje de error repite esas
  salidas · `grep -n "whatsapp\|mailto" <componente del formulario>` · P1 si un envío fallido
  deja al cliente sin forma de contacto
- Soporte (`/soporte`, `src/ui/support/`) y recuperar acceso (`/mi-ribbly`,
  `app/api/mi-ribbly/acceso/route.ts`): el error explica qué hacer y no revela si el mail existe ·
  `tests/db/support.test.ts`, `src/server/recovery.test.ts` · P2

## Monitoreo

- Sentry en el servidor: `instrumentation.ts` (`Sentry.init` + `onRequestError`) y limpieza de
  datos personales en `src/server/sentry-scrub.ts` (`sentry-scrub.test.ts`) · P1 si se rompe
- Errores de pago y conciliación avisan a Sentry (`src/server/reconcile.ts`) · `grep -n "Sentry\|captureMessage\|captureException" src/server/reconcile.ts src/server/payments.ts` · P1
- Del lado del cliente no hay Sentry (decisión: solo servidor). No es hallazgo; si el diff lo
  cambia, revisar que respete la CSP de `proxy.ts`
