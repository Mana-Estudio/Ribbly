#!/usr/bin/env node
// Qué áreas de QA tocó el diff desde la última auditoría (o desde --base).
// Uso: node .claude/skills/qa-ribbly/scripts/scope.mjs [--base <commit>]
// Base: el commit anotado en docs/QA-informe.md; si no hay, los últimos 10 commits.
// Incluye lo sin commitear. Imprime áreas, regresiones a revisar, alertas automáticas y la
// lista de chequeos [R] de cada área (así `rapida` no abre las references enteras).
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const REPORT = 'docs/QA-informe.md'
const REFS = fileURLToPath(new URL('../references/', import.meta.url))
const out = (line = '') => process.stdout.write(`${line}\n`)
// Cortado con `| head`: salir sin ruido.
process.stdout.on('error', (e) => process.exit(e.code === 'EPIPE' ? 0 : 1))
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '')

function base() {
  const i = process.argv.indexOf('--base')
  if (i > 0 && process.argv[i + 1]) return { sha: process.argv[i + 1], from: '--base' }
  const m = read(REPORT).match(/Commit:\s*`([0-9a-f]{7,40})`/)
  if (m) {
    try {
      git('cat-file', '-e', `${m[1]}^{commit}`)
      return { sha: m[1], from: 'informe' }
    } catch {
      out(`! El commit del informe (${m[1]}) no está en este clon: uso los últimos 10.`)
    }
  }
  const total = Number(git('rev-list', '--count', 'HEAD'))
  const sha =
    total > 10 ? git('rev-parse', '--short', 'HEAD~10') : git('rev-list', '--max-parents=0', 'HEAD')
  return { sha, from: 'últimos 10 commits' }
}

const AREAS = {
  compra: [
    /^src\/domain\/(pricing|plans|coupons|quote-builder|money|business|boxie)\./,
    /^src\/server\/(checkout|payments|mercadopago|reconcile|currency|boxie-plan|cron-auth)\.ts$/,
    /^src\/server\/mail\//,
    /^app\/api\/(checkout|webhooks|cron|currency)\//,
    /^app\/\(marketing\)\/(checkout|precios)\//,
    /^src\/content\/pricing\.ts$/,
    /^vercel\.json$/,
  ],
  editor: [
    /^src\/slides\/editor\//,
    /^app\/editor\//,
    /^app\/ejemplo\/\[slug\]\/personalizar\//,
    /^src\/domain\/photo-quota\./,
    /^src\/server\/(editor|editor-session|media)\.ts$/,
    /^app\/cuenta\/\(portal\)\/ribblys\//,
  ],
  regalo: [
    /^src\/slides\/(kinds|ribbly|player)\//,
    /^src\/slides\/[^/]+\.tsx?$/,
    /^app\/g\//,
    /^app\/ejemplo\/\[slug\]\/page\.tsx$/,
    /^src\/server\/(gift|sample-gift)\.ts$/,
    /^supabase\/seed\/themes\//,
  ],
  celular: [
    /^(app|src)\/.*\.css$/,
    /^src\/ui\/.*\.tsx$/,
    /^src\/slides\/.*\.tsx$/,
    /^app\/.*\.tsx$/,
  ],
  accesibilidad: [
    /^src\/ui\//,
    /^src\/slides\/(player|editor)\//,
    /^app\/globals\.css$/,
    /^app\/.*\/(page|layout)\.tsx$/,
  ],
  rendimiento: [
    /^package\.json$/,
    /^next\.config\.ts$/,
    /^app\/(layout\.tsx|fonts\.ts)$/,
    /^public\//,
    /^proxy\.ts$/,
  ],
  contenido: [
    /^src\/content\//,
    /^app\/\(marketing\)\//,
    /^app\/(sitemap|robots)\.ts$/,
    /opengraph-image/,
    /^src\/ui\/(Footer|FooterLinks|Navbar|FirmaMana)/,
    /^supabase\/seed\/themes\//,
    /^src\/server\/mail\/templates\.ts$/,
    /^app\/(layout|not-found)\.tsx$/,
  ],
  errores: [
    /(^|\/)(error|global-error|not-found|loading)\.tsx$/,
    /^instrumentation\.ts$/,
    /^src\/server\/(log|sentry-scrub)\.ts$/,
    /^app\/api\/contact\//,
    /^app\/\(marketing\)\/contacto\//,
    /^src\/slides\/editor\/(PhotoField|use-autosave|backend)\./,
  ],
  seguridad: [
    /^proxy\.ts$/,
    /^next\.config\.ts$/,
    /^src\/server\/(security|db)\//,
    /^src\/server\/env\.ts$/,
    /^supabase\/migrations\/(?!.*_initial_catalog\.sql$)/, // la del catálogo sale de las temáticas
    /^app\/api\//,
    /^app\/auth\//,
    /^app\/cuenta\/login\//,
    /^\.env\.example$/,
    /^src\/server\/admin\/(auth|session|totp|password|token|invite)\./,
  ],
  panel: [
    /^app\/admin\//,
    /^src\/server\/admin\//,
    /^src\/server\/support\//,
    /^src\/domain\/admin\//,
    /^app\/api\/soporte\//,
    /^src\/ui\/support\//,
  ],
}

// Regresiones de references/regresiones.md: qué rutas obligan a revisarlas.
const REGRESSIONS = {
  R1: [/^src\/slides\/kinds\//, /^src\/slides\/ribbly\/(choice|moments)\.ts$/],
  R2: [/^src\/slides\/registry\.ts$/, /^src\/slides\/ribbly\/thread\.ts$/],
  R3: [/^supabase\/seed\/themes\//],
  R4: [/^src\/slides\/editor\/(Editor|InlineWorkspace)\.tsx$/, /^src\/slides\/editor\/tour\.ts$/],
  R5: [/^src\/slides\/(player|kinds|ribbly)\//],
  R6: [
    /^src\/slides\/editor\/(PhotoField\.tsx|contract\.ts|backend\.ts|sandbox\.ts)$/,
    /^app\/editor\/foto\//,
    /^src\/server\/editor\.ts$/,
  ],
  R7: [/\.tsx$/],
  R8: [/\.tsx?$/],
  R9: [/^src\/slides\/(kinds|ribbly|player)\/.*\.(tsx|css)$/],
  R10: [
    /^src\/slides\/(fields|salvage|schemas|config)\.ts$/,
    /^src\/slides\/ribbly\/schemas\.ts$/,
    /^src\/slides\/editor\/(SchemaForm\.tsx|draft\.ts)$/,
    /^src\/slides\/player\/(Player|SlideGuard)\.tsx$/,
  ],
}

const isTest = (f) => /(^tests\/|\.test\.tsx?$|\.spec\.ts$)/.test(f)
const { sha, from } = base()
const head = git('rev-parse', '--short', 'HEAD')

const changes = new Map() // archivo → estado (A, M, D, R, ?)
for (const line of git('diff', '--name-status', sha).split('\n').filter(Boolean)) {
  const [status, ...paths] = line.split('\t')
  changes.set(paths.at(-1), status[0])
}
const untracked = git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean)
for (const f of untracked) changes.set(f, '?')
// Las skills y herramientas locales no son producto: no cuentan para el alcance.
for (const f of [...changes.keys()]) if (f.startsWith('.claude/')) changes.delete(f)
const dirty = git('status', '--porcelain')
  .split('\n')
  .filter((l) => l && !l.slice(3).startsWith('.claude/')).length

out(`Base: ${sha} (${from}) → HEAD ${head} · ${changes.size} archivos (${dirty} sin commitear)`)
if (!changes.size) {
  out('Sin cambios: solo gates.')
  process.exit(0)
}

const files = [...changes.keys()].filter((f) => changes.get(f) !== 'D')
const byArea = {}
const loose = []
for (const f of files) {
  if (isTest(f)) continue
  const areas = Object.keys(AREAS).filter((a) => AREAS[a].some((re) => re.test(f)))
  if (!areas.length) loose.push(f)
  for (const a of areas) (byArea[a] ??= []).push(f)
}
const list = (arr, n = 4) =>
  arr.slice(0, n).join(', ') + (arr.length > n ? ` (+${arr.length - n})` : '')

out(
  `Áreas: ${
    Object.keys(byArea)
      .map((a) => `${a} (${byArea[a].length})`)
      .join(', ') || 'ninguna'
  }`,
)
for (const [a, arr] of Object.entries(byArea)) out(`  ${a}: ${list(arr)}`)
const tests = files.filter(isTest)
if (tests.length) out(`Tests tocados: ${list(tests)}`)
if (loose.length) out(`Sin área (solo gates): ${list(loose)}`)

const regs = Object.keys(REGRESSIONS).filter((r) =>
  files.some((f) => !isTest(f) && REGRESSIONS[r].some((re) => re.test(f))),
)
out(`Regresiones a revisar: ${regs.join(', ') || 'ninguna'}`)

// Alertas automáticas (baratas, sin abrir archivos a mano).
const alerts = []
const added = git('diff', '-U0', sha, '--', '*.ts', '*.tsx', '*.css')
  .split('\n')
  .reduce(
    (acc, line) => {
      if (line.startsWith('+++ b/')) acc.file = line.slice(6)
      else if (line.startsWith('@@')) acc.line = Number(line.match(/\+(\d+)/)?.[1] ?? 0) - 1
      else if (line.startsWith('+')) {
        acc.line += 1
        acc.rows.push({ file: acc.file, line: acc.line, text: line.slice(1) })
      }
      return acc
    },
    { file: '', line: 0, rows: [] },
  ).rows

// R7: «reducir movimiento» con framer en vez de useCalm (rompe la hidratación).
let grepped = ''
try {
  grepped = git('grep', '-l', 'useReducedMotion', '--', 'src', 'app')
} catch {
  // git grep sale con 1 cuando no encuentra nada
}
const framerCalm = grepped.split('\n').filter((f) => f && f !== 'src/ui/motion.tsx')
if (framerCalm.length)
  alerts.push(`✗ R7 useReducedMotion fuera de src/ui/motion.tsx: ${list(framerCalm)}`)

// R8: clase pegada a una interpolación con texto (como rb-video-frameis-empty).
const glued = added.filter(
  (r) => /\.tsx?$/.test(r.file) && /[A-Za-z0-9]\$\{[^}]*(\?|&&)\s*['"][A-Za-z]/.test(r.text),
)
for (const r of glued.slice(0, 5)) alerts.push(`? R8 posible clase pegada: ${r.file}:${r.line}`)

// R5: algo fijo nuevo en el reproductor o las slides (¿suma --bar/--dock o va en <SmartSpot>?).
const fixed = added.filter(
  (r) =>
    /^src\/slides\//.test(r.file) &&
    (/position:\s*fixed/.test(r.text) || /className=.*\bfixed\b/.test(r.text)),
)
for (const r of fixed.slice(0, 5)) alerts.push(`? R5 elemento fijo nuevo: ${r.file}:${r.line}`)

// R2: tipo nuevo en el registro sin tema en KIND_TOPIC.
const newKinds = added
  .filter((r) => r.file === 'src/slides/registry.ts')
  .map((r) => r.text.match(/^\s*'([a-z]+\.[a-z-]+)':/)?.[1])
  .filter(Boolean)
const thread = read('src/slides/ribbly/thread.ts')
for (const k of newKinds)
  if (!thread.includes(`'${k}':`)) alerts.push(`? R2 ${k} sin tema en KIND_TOPIC (thread.ts)`)

// R3: temáticas cambiadas sin subir DEMO_DB_VERSION.
if (regs.includes('R3')) {
  const bumped = git('diff', sha, '--', 'src/server/admin/demo/seed.ts').includes('DEMO_DB_VERSION')
  alerts.push(
    bumped
      ? '✓ R3 DEMO_DB_VERSION cambió · recordar: themes:publish en producción es aparte'
      : '✗ R3 cambió supabase/seed/themes y DEMO_DB_VERSION no (src/server/admin/demo/seed.ts)',
  )
}

// R4: cada paso del tutorial tiene su data-tour en el editor.
if (regs.includes('R4')) {
  const targets = [...read('src/slides/editor/tour.ts').matchAll(/target: '([a-z-]+)'/g)].map(
    (m) => m[1],
  )
  const editor = ['Editor.tsx', 'InlineWorkspace.tsx']
    .map((f) => read(`src/slides/editor/${f}`))
    .join('\n')
  // Literal (data-tour="x") o condicional (data-tour={cond ? 'x' : undefined}).
  const marked = (t) =>
    editor.includes(`data-tour="${t}"`) || new RegExp(`data-tour=\\{[^}]*'${t}'`).test(editor)
  const lost = targets.filter((t) => !marked(t))
  alerts.push(
    lost.length
      ? `✗ R4 data-tour perdido: ${lost.join(', ')}`
      : `✓ R4 los ${targets.length} data-tour siguen`,
  )
}

// Rutas nuevas: tienen que validar con Zod.
const newRoutes = files.filter(
  (f) => ['A', '?'].includes(changes.get(f)) && /^app\/.*route\.ts$/.test(f),
)
for (const f of newRoutes)
  if (!/from 'zod'|Schema|\bz\./.test(read(f))) alerts.push(`? Ruta nueva sin Zod a la vista: ${f}`)

out(alerts.length ? 'Alertas:' : 'Alertas: ninguna')
for (const a of alerts) out(`  ${a}`)

// Bloques de lista (una línea «- …» y sus continuaciones con sangría) que cumplen `keep`.
const items = (text, keep) =>
  text
    .split(/\n(?=- )/)
    .filter((block) => block.startsWith('- ') && keep(block))
    .map((block) =>
      block
        .split('\n')
        .filter((l) => /^(- |\s{2,}\S)/.test(l))
        .join('\n'),
    )

if (regs.length) {
  out('Regresiones (references/regresiones.md):')
  const text = read(`${REFS}regresiones.md`)
  for (const block of items(text, (b) => regs.some((r) => b.startsWith(`- **${r} `))))
    out(block.replace(/^/gm, '  '))
}
const areas = Object.keys(byArea).filter((a) => existsSync(`${REFS}${a}.md`))
if (areas.length) out('Chequeos [R] de rapida (el resto, en references/<área>.md):')
for (const a of areas) {
  out(`  ## ${a}`)
  for (const block of items(read(`${REFS}${a}.md`), (b) => b.startsWith('- [R]')))
    out(block.replace(/^- \[R\] /, '- ').replace(/^/gm, '  '))
}
