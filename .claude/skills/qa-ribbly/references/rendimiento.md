# Rendimiento

Next 16 ya no imprime el tamaño ni el «First Load JS» por ruta en `next build` (ver
`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`): el peso se mide en el
navegador, sobre el build demo servido con `serve-demo.mjs` (comprime con gzip como producción).
Anotar cada número en el informe y compararlo con la auditoría anterior. Formato: chequeo ·
cómo · severidad si falla.

## Medición en el navegador (390×844, recarga completa con `navigate`)

- [R] JS por ruta, en las páginas del diff y siempre en `/` y `/ejemplo/pareja`:
  `(() => { const r = performance.getEntriesByType('resource').filter(e => e.initiatorType === 'script'); return { archivos: r.length, kb: Math.round(r.reduce((s, e) => s + e.encodedBodySize, 0) / 1024) } })()`
  · subió más de 15 % contra la auditoría anterior = P2 (sin auditoría anterior: solo anotar)
- [R] LCP: `await new Promise(ok => new PerformanceObserver(l => { const e = l.getEntries().at(-1); ok({ ms: Math.round(e.startTime), el: e.element?.tagName + '.' + (e.element?.className || '') }) }).observe({ type: 'largest-contentful-paint', buffered: true }) || setTimeout(() => ok(null), 3000))`
  · local no tiene la red de un celular: es una cota mínima. Más de 2,5 s en local = P1; en
  producción mirar Speed Insights de Vercel (`<SpeedInsights />` en `app/layout.tsx`) si la
  persona pasa los números
- Imágenes: transferidas y su tamaño mostrado ·
  `performance.getEntriesByType('resource').filter(e => e.initiatorType === 'img').map(e => [e.name.split('/').pop().slice(0, 40), Math.round(e.encodedBodySize / 1024)]).sort((a, b) => b[1] - a[1]).slice(0, 5)`
  · una imagen de más de 300 KB en la primera vista del celular = P2
- Imágenes del sitio con `next/image` (`<Image>`), no `<img>` (el reproductor y el editor usan
  `<img>` a propósito: `eslint.config.mjs`) · `grep -rn "<img" app --include=*.tsx | grep -v opengraph` · P3
- Carga diferida: imágenes fuera de la primera pantalla con `loading="lazy"` (lo pone
  `next/image` salvo `priority`); la del LCP con `priority` · revisar el elemento del LCP · P2

## Código

- [R] driver.js solo por import dinámico: `import('./tour-driver')` en `src/slides/editor/tour.ts`;
  nadie más importa `tour-driver` ni `driver.js` · `grep -rn "tour-driver\|from 'driver.js'" src app` · P2
- [R] Dependencia nueva en `package.json` (diff): para qué se usa, si va al cliente y cuánto
  pesa (`du -sh node_modules/<paquete>`); preferir import dinámico si solo se usa en un paso · P2
- Imports dinámicos existentes (`next/dynamic`): `app/(marketing)/_home/HeroPreview.tsx`,
  `HeroReel.tsx`, `app/ejemplo/[slug]/personalizar/SandboxLoader.tsx`; que un cambio no los
  vuelva estáticos · `grep -rln "next/dynamic" app src` · P2
- Fuentes: `app/fonts.ts` con `next/font/google`, `subsets: ['latin']` y `display: 'swap'`;
  una familia nueva suma peso a todas las páginas que la usan · P3
- Componentes de cliente: un `'use client'` nuevo en un layout o página entera (en vez de en la
  hoja interactiva) · `git diff <base> -- app | grep "^+'use client'"` · P2
- Chunks más grandes del build (sin abrir `.next/`): `ls -S .next/static/chunks | head -5` y
  `du -k` de esos archivos; uno nuevo de más de 200 KB = revisar qué trae · P3
