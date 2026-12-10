# Contenido, SEO y legal

Textos visibles: `src/content/` (home, precios, ayuda, legales, sitio), páginas de
`app/(marketing)/`, temáticas en `supabase/seed/themes/*.json`, mails en
`src/server/mail/templates.ts`. Formato: chequeo · cómo · severidad si falla.

## Textos

- [R] Voseo rioplatense en lo que tocó el diff: buscar formas de tú/usted ·
  `git diff <base> -U0 -- src/content app supabase/seed/themes src/server/mail | grep "^+" | grep -niE "\b(tienes|puedes|quieres|sabes|eres|haz|elige|descubre|crea tu|tú|usted|vosotros)\b"`
  · revisar cada coincidencia (algunas son tercera persona: «el comprador elige») · P2
- [R] Restos visibles de «Boxie»: en el código se llama `boxies`/`boxieId`/`boxie_editor` a
  propósito (`docs/DECISIONES.md`, «Marca Ribbly») y el cupón `BOXIE10` también. Solo cuenta lo
  que se ve (con mayúscula y palabra entera; en minúscula son claves y temas internos):
  `grep -rnw "Boxie" src/content app/\(marketing\) src/ui src/server/mail supabase/seed/themes`
  y en el navegador `document.body.innerText.match(/boxie/gi)` · P2
- [R] Textos sin completar (marcadores en mayúsculas como `[CUIT]`):
  `grep -rnE "\[[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9 /]{2,40}\]|lorem|ipsum|TODO|FIXME" src/content app/\(marketing\) supabase/seed/themes src/server/mail`
  · en el navegador `document.body.innerText.match(/\[[^\]]{2,40}\]|lorem|undefined/gi)` · P1
  si se ve en una página pública (los legales leen `site.legal` de `src/content/site.ts`)
- Links de redes del pie (`social` en `src/content/site.ts`): perfiles reales, no la portada de
  la red (`https://youtube.com`) · `grep -n "https://[a-z]*\.com'" src/content/site.ts` · P2
- Precios de prueba: «$ 1» o «$ 0» en `/precios` o en las fichas · en local sale del catálogo demo;
  el chequeo que vale es el de `prod` (`compra.md`) · P1
- Frases vacías («experiencias únicas», «soluciones integrales») en textos nuevos: cada frase
  dice qué es, cuánto sale, cuánto tarda o qué incluye · lectura del diff · P3

## SEO

- [R] Metadata por página: toda `page.tsx` pública exporta `metadata` o `generateMetadata` ·
  `for f in $(find app -name page.tsx | grep -v "^app/admin"); do grep -qE "export const metadata|generateMetadata" "$f" || echo "$f"; done`
  (hoy no falta ninguna) · P2
- Título y descripción únicos y no vacíos en el navegador: `[document.title, document.querySelector('meta[name=description]')?.content]` · P2
- Tarjeta OG: por defecto `/brand/ribbly-social.png` (`app/layout.tsx`, `SHARE_IMAGE`); el
  regalo tiene la suya (`app/g/[token]/opengraph-image.tsx`) · `document.querySelector('meta[property="og:image"]')?.content` · P2
- `app/sitemap.ts`: páginas públicas + ficha y ejemplo por temática publicada; ninguna ruta
  privada · `curl -s localhost:3100/sitemap.xml | grep -c "<loc>"` · P2
- `app/robots.ts`: `disallow` de `/admin`, `/editor`, `/g/`, `/api/`, `/checkout`, `/soporte`;
  un cambio que saque alguno = P1 (los regalos quedarían indexables)
- 404 propia: `app/not-found.tsx`, `app/(marketing)/not-found.tsx`, `app/g/[token]/not-found.tsx`
  · `curl -s -o /dev/null -w "%{http_code}" localhost:3100/no-existe-qa` = 404 y muestra
  `NotFoundContent` · P2
- Encabezados: un solo `h1` por página · `document.querySelectorAll('h1').length` · P3

## Legal y marca

- Legales en `/legales/<slug>` (`terminos`, `privacidad`, `pagos`, `propiedad-intelectual`, de
  `src/content/legal.tsx`) cargan en 200 y el checkout los enlaza (`tests/e2e/catalogo.spec.ts`,
  «el consentimiento legal apunta a páginas que existen») · P1
- Firma de Maná en el pie: `<FirmaMana />` en `src/ui/Footer.tsx` · `grep -n "FirmaMana" src/ui/Footer.tsx` · P3
- Datos de contacto del pie y de `/contacto` (WhatsApp, mail, Instagram) salen de la vidriera
  (`src/server/storefront.ts`); ninguno vacío ni de ejemplo en producción (`prod`) · P2
