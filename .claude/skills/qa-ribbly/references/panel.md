# Panel y soporte

Panel en `app/admin/` (doc: `docs/ADMIN.md`), lógica en `src/server/admin/`, soporte en
`src/server/support/`, `app/api/soporte/` y `src/ui/support/`. En local, solo en demo
(`DEMO_MODE=1`): usuario y clave de demo de `README.md`, únicamente contra `localhost`.
Formato: chequeo · cómo · severidad si falla.

## Permisos y cuentas

- [R] Cada Server Action nueva del panel pasa por `runAction` con `roles`
  (`app/admin/_lib/action.ts`) · `grep -L "runAction" <actions.ts del diff>` · P0 si una acción
  sensible (reembolso, exportar, equipo) no verifica el rol
- Roles según `docs/ADMIN.md` («Roles»): Soporte sin reembolsos ni CSV; Editor solo temáticas,
  generador, tareas y actividad; el menú muestra solo lo permitido · tests
  `src/server/admin/auth.test.ts`, `tests/db/backoffice.test.ts` · P1
- 2FA TOTP (`src/server/admin/totp.ts`), restablecer clave vuelve al login con código, sesiones
  revocables (`session.ts`) · `src/server/admin/{totp,session,password-reset}.test.ts` · P0
- Registro de auditoría: las acciones del panel y las exportaciones escriben en
  `admin_audit_log` · `grep -rn "audit" <archivos del diff de app/admin>` · P2 si una acción
  nueva no deja rastro

## Datos

- [R] Listados y exportaciones con `selectAll` de `src/server/db/client.ts` (Supabase corta en
  1.000 filas sin avisar): exportaciones en `app/admin/(panel)/{clientes,ventas}/exportar/route.ts`
  · en `rapida`, solo lo agregado: `git diff <base> -U0 -- src/server app | grep "^+.*\.select('\*')"`;
  a fondo (hay unas 40, casi todas de una fila), `grep -n "\.select('\*')" src/server/admin/supabase-repo.ts | grep -v "selectAll\|\.eq(\|Single\|\.single"`
  y leer por rango solo las que queden. Cada una tiene que estar dentro de `selectAll(` o leer
  una sola fila · P1
- Totales del tablero y finanzas iguales a la suma de sus filas (en demo, con el año de ventas de
  muestra) · comparar el total de `/admin/ventas` con el de `/admin/finanzas` · P2
- Exportar CSV: separador, acentos (UTF-8 con BOM para Excel) y fechas legibles · descargar no:
  `curl` con la cookie de la sesión demo solo si la persona lo pide; si no, leer la ruta · P3

## Soporte

- Chat en vivo por SSE: `app/admin/soporte/eventos/route.ts` y `app/api/soporte/eventos/route.ts`
  con `text/event-stream`, sin `runtime = 'edge'` (no hace falta para streaming) ·
  `grep -n "runtime\|event-stream" <esas rutas>` · P2
- Tickets: crear, responder, «escribiendo», leído y calificar (`app/api/soporte/tickets/`) ·
  `tests/db/support.test.ts`, `src/domain/support.test.ts` · P1
- Botón de ayuda y chat del cliente (`src/ui/SupportButton.tsx`, `src/ui/support/`): abre,
  manda un mensaje en demo y muestra el estado · navegador en `/` · P2
- Protocolo contra ingeniería social (`docs/ADMIN.md`): el panel no muestra el link del regalo
  completo a Soporte sin verificar · lectura si el diff toca `app/admin/(panel)/ribblys/` · P1

## E2E (en demo)

`tests/e2e/admin.spec.ts` (login, tablero, generador, publicar temática, marketing) y
`tests/e2e/soporte.spec.ts`. Si corrieron en verde, citarlos.
