# Seguridad (solo regresiones)

No se repite la auditoría de seguridad: se chequea que no se haya roto lo cerrado en
`docs/CHECKLIST-SEGURIDAD.md` y en el informe vivo `docs/Ribbly-auditoria-seguridad-2026-11-17.md`
(«Hallazgos resueltos» y «Lo que está bien (no romperlo)»). **Un hallazgo nuevo va a «Hallazgos
abiertos» de ese informe, no al de QA.** Formato: chequeo · cómo · severidad si falla.

## Tests en verde (los corre el gate `test`; citarlos)

- [R] RLS (público, autenticado, admin, inmutabilidad de temáticas, storage) ·
  `tests/db/security.test.ts` · P0
- [R] CSP con nonce y `strict-dynamic` · `tests/unit/csp.test.ts` (sobre `buildCsp` de `proxy.ts`) · P0
- [R] Redirecciones internas · `tests/unit/safe-next.test.ts` (`app/cuenta/login/safe-next.ts`) · P1
- [R] Lecturas paginadas · `tests/unit/select-all.test.ts` (`selectAll` de `src/server/db/client.ts`) · P1
- Tokens, firmas y claves · `src/server/security/security.test.ts`, `src/server/admin/{auth,session,totp,password}.test.ts` · P0
- Límite de pedidos · `src/server/rate-limit.test.ts`; limpieza de Sentry · `src/server/sentry-scrub.test.ts` · P1

## Lectura del diff (solo archivos tocados)

- [R] Nada sensible en `NEXT_PUBLIC_`: las públicas son `SITE_URL`, `SUPABASE_URL`,
  `SUPABASE_ANON_KEY`, `GOOGLE_CLIENT_ID`, `SENTRY_DSN` y `META_PIXEL_ID` ·
  `grep -rhoE "NEXT_PUBLIC_[A-Z_]+" app src .env.example | sort -u`; una nueva con clave,
  token o secreto = P0
- [R] Rutas nuevas (`app/**/route.ts`) validan la entrada con Zod (alerta de `scope.mjs`) y
  tienen límite de pedidos si son públicas (`src/server/rate-limit.ts`) · P1
- [R] `server-only` en lo de servidor: archivo nuevo en `src/server/` sin `import 'server-only'` ·
  `grep -L "server-only" <archivos nuevos>`. Excepciones de hoy: `src/server/sentry-scrub.ts`,
  `src/server/support/agent-session.ts` · P1
- Redirecciones con datos del pedido (`next`, `returnTo`, query) pasan por `safeNextPath` de
  `app/cuenta/login/safe-next.ts` · `git diff <base> -U0 -- app | grep "^+.*redirect("` · P1
- HTML crudo: `dangerouslySetInnerHTML` solo en los 4 lugares conocidos (`app/(marketing)/page.tsx`,
  `app/(marketing)/ayuda/page.tsx` con JSON-LD escapado, `src/content/legal.tsx`,
  `src/slides/rich-text.ts`) · `grep -rln "dangerouslySetInnerHTML" app src` · P0 si aparece con
  texto del usuario
- Scripts: ningún `<script>` en línea sin el nonce (`x-nonce` de `proxy.ts`) ni de CDN nuevo ·
  `git diff <base> -U0 | grep "^+.*<script"` · P1. El `style` en línea está permitido a
  propósito (`'unsafe-inline'` en `style-src`, lo necesitan framer-motion y Next): no es hallazgo
- Lecturas grandes de la base con `selectAll`, nunca un `.select('*')` suelto sobre tablas que
  crecen (Supabase corta en 1.000 filas sin avisar) · `git diff <base> -U0 -- src app | grep "^+.*\.select('\*')"` · P1
- Migración nueva (`supabase/migrations/`): tabla nueva con RLS activada y política, y un test
  en `tests/db/` · `grep -n "enable row level security" <migración>` · P0 sin RLS
- Cabeceras: `proxy.ts` y `next.config.ts` siguen mandando CSP, HSTS, `X-Frame-Options: DENY`,
  `nosniff`, COOP; las rutas con token, `noindex` y `no-referrer` · en `prod` con `curl -sI` · P1

## Cómo anotarlo

Regresión de algo cerrado → en el informe de QA como `regresión` (P0/P1) con el ID del
informe de seguridad (ej. «reabre L13»). Algo nuevo de seguridad → al informe de seguridad,
y en el de QA una línea «ver informe de seguridad».
