# Producción (modo `prod`)

Humo de solo lectura sobre `https://ribbly.com.ar` (redirige a `www`): **solo GET y HEAD**, sin
formularios, sin login, sin pagar. Presupuesto: 20k tokens. Formato: chequeo · cómo · severidad.
En PowerShell, `curl` es un alias: usar `curl.exe` o el Bash de Git.

## Páginas y estados

- Páginas clave en 200 (seguir redirecciones):
  `for p in / /galeria /precios /tematicas/pareja /tematicas/cumpleanos /ejemplo/pareja /ayuda /contacto /nosotros /legales/terminos /legales/privacidad; do echo "$p $(curl -s -o /dev/null -L -w '%{http_code} %{time_total}s' https://ribbly.com.ar$p)"; done`
  · P0 la home, `/precios` o una ficha; P1 el resto
- 404 real: `curl -s -o /dev/null -w "%{http_code}" https://www.ribbly.com.ar/no-existe-qa` = 404
  (no 200 ni 500) · P2
- Regalo inexistente: `/g/no-existe` = 404 · P1. Un `/g/<token>` real solo si la persona pasa el
  link (ver `regalo.md`, «Producción»)
- Precios: `curl -sL https://ribbly.com.ar/precios | grep -oE '\$[^0-9<]{0,6}[0-9][0-9.,]*' | sort -u`;
  «$ 1» o «$ 0» = precio de prueba publicado · P1

## Cabeceras

`curl -sIL https://ribbly.com.ar/ | grep -iE "^(content-security-policy|strict-transport|x-frame|x-content-type|cross-origin-opener|permissions-policy|referrer-policy):"`

- CSP con `nonce-` y `strict-dynamic`; HSTS con `preload`; `X-Frame-Options: DENY`;
  `nosniff`; `Cross-Origin-Opener-Policy`; `Permissions-Policy` · P1 si falta alguna
- Rutas con token (`/g/…`, `/editor`): `noindex` (`x-robots-tag` o meta) y `no-store` · P1

## SEO y tarjeta

- `curl -s https://www.ribbly.com.ar/robots.txt`: `Disallow` de `/admin`, `/editor`, `/g/`,
  `/api/`, `/checkout`, `/soporte` y la línea `Sitemap:` · P1
- `curl -s https://www.ribbly.com.ar/sitemap.xml | grep -c "<loc>"` > 0 y sin rutas privadas · P2
- Tarjeta OG de la home: `curl -sL https://ribbly.com.ar/ | grep -oE '<meta property="og:(title|image)"[^>]*>'`
  y la imagen en 200 · P2

## Crons

- `curl -s -o /dev/null -w "%{http_code}" https://www.ribbly.com.ar/api/cron/conciliar` (y
  `/api/cron/reminders`): **401** = protegido y con `CRON_SECRET`; **503** = falta
  `CRON_SECRET` en Vercel y no corren recordatorios ni conciliación (`src/server/cron-auth.ts`) ·
  503 = P1 (pagos perdidos sin recuperar)

## Despliegue

- Lo último de `main` está desplegado: `git fetch -q origin && git rev-parse --short origin/main`
  y `gh api repos/Mana-Estudio/Ribbly/commits/$(git rev-parse origin/main)/status --jq '[.state, [.statuses[] | select(.context == "Vercel") | .state]]'`
  · `success` = desplegado; `pending` = en curso (volver a mirar al final); `failure` = P0;
  sin estado de Vercel = Vercel no está conectado al repo nuevo (P1)
- CI de `main`: `gh run list --branch main --limit 1` · rojo = P1

## No se hace en `prod`

Nada que escriba: ni POST a `/api/*`, ni formularios de contacto o soporte, ni checkout, ni
login al panel. Lo que necesite eso queda «no verificado» y se prueba con tests o en demo.
