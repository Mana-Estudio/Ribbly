# Compra y pagos

Solo con los tests que ya existen: nunca comprar en local ni llamar a Mercado Pago (`.env.local`
es producción). Formato: chequeo · cómo se verifica · severidad si falla.

## Tests que cubren el circuito (citarlos, no repetir a mano)

Comando: `PAYMENTS_PROVIDER=fake npx vitest run tests/unit/payment-routes.test.ts tests/unit/mercadopago-webhook.test.ts tests/unit/reconcile.test.ts tests/db/payments.test.ts src/domain`
(en PowerShell: `$env:PAYMENTS_PROVIDER='fake'; npx vitest run …`). Si `gates` ya pasó `test`,
alcanza con citar estos archivos.

- [R] Precio del servidor, no del navegador · `payment-routes`: «cobra el precio del servidor» · P0
- [R] Webhook con firma válida aplica monto y moneda reales; rechaza firma ajena, sin firma o
  con el cuerpo cambiado · `payment-routes` + `mercadopago-webhook` · P0
- [R] Webhook idempotente: el aviso repetido no crea otra Ribbly · `tests/db/payments.test.ts`
  («es idempotente») · P0
- [R] Retorno: no le cree al `status` de la URL, verifica en MP; otra orden en la URL → rechazo ·
  `payment-routes` («retorno de Mercado Pago») · P0
- Retorno aprobado → editor; ya aplicado → éxito; pendiente → pendiente; MP caído → error sin
  romper · `payment-routes` · P1
- Orden gratis con cupón 100 % → editor sin MP; cupón agotado entre medio → 409 · `payment-routes` · P1
- Ventas pausadas → 409; temática inexistente → 404; límite de 10 intentos por IP · `payment-routes` · P1
- Conciliación entrega un aprobado sin webhook, no toca pendientes ni rechazados, no duplica ·
  `tests/unit/reconcile.test.ts` + `payments.test.ts` («conciliación… no duplica») · P0
- Precios, planes, cupones y cotización · `src/domain/{pricing,plans,coupons,quote-builder}.test.ts` · P0

## Lectura de código (solo si el diff toca estos archivos)

- Rutas: `app/api/checkout/{quote,preference,return}/route.ts`, `app/api/webhooks/mercadopago/route.ts`,
  `app/api/cron/{conciliar,reminders}/route.ts`; lógica en `src/server/{checkout,payments,mercadopago,reconcile}.ts`.
- [R] Cambio en una ruta de pago sin test nuevo o actualizado en `tests/unit/payment-routes.test.ts`
  · `git diff <base> --stat -- tests/unit` · P1 (falta cobertura, no es bug probado)
- Montos en ARS con `formatARS` / `<Money>` (`src/domain/money.ts`), no armados a mano con
  `toFixed` · `git diff <base> -U0 -- app src | grep "^+.*toFixed("` y revisar los que formatean
  plata · P2
- Crons en `vercel.json` (`/api/cron/reminders`, `/api/cron/conciliar`) y protegidos por
  `src/server/cron-auth.ts` (401 sin clave, 503 sin `CRON_SECRET`) · leer `vercel.json` · P1
- Mails de compra: `src/server/mail/templates.ts` (textos en voseo, link correcto al editor y
  al regalo) y envío en `src/server/mail/send.ts` · `grep -n "editor\|/g/" src/server/mail/templates.ts` · P1

## Pantallas (navegador en demo: el cobro está deshabilitado)

- `/precios`: precios en ARS, planes del catálogo demo, botón de compra visible a 360 px · P1
- [R] `/precios` en producción no muestra precios de prueba («$ 1», «$ 0») · es chequeo de
  `prod` (`curl -s https://ribbly.com.ar/precios | grep -o '\$[^0-9]*[0-9][0-9.,]*' | sort -u`) · P1
- `/checkout?tematica=pareja`: sin `tematica` redirige a `/galeria` (`docs/CHECKOUT_Y_PAGOS.md`,
  «¿Por qué me redirige a /galeria?»); con demo muestra el resumen y explica que no cobra · P2
- `/checkout/exito`, `/checkout/pendiente`, `/checkout/error`: cargan en 200, dicen qué pasa y
  qué hacer (mail, soporte, volver a intentar), sin pantalla en blanco · P1
- Consola sin errores en las tres · `read_console_messages` · P2
