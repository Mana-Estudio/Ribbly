#!/usr/bin/env node
// Los mismos pasos que CI (.github/workflows/ci.yml), con un resumen corto:
// ✓/✗ por paso, cantidad de tests y, si algo falla, sus primeras 15 líneas útiles.
// Uso: node .claude/skills/qa-ribbly/scripts/gates.mjs [--only=lint,test] [--skip=build]
// El build se hace con DEMO_MODE=1 (sin Supabase ni cobro): sirve para serve-demo.mjs
// y Playwright, y no lee la base de producción de .env.local.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const STEPS = [
  ['typegen', 'npx next typegen'],
  ['lint', 'npm run lint'],
  ['typecheck', 'npm run typecheck'],
  ['format', 'npm run format:check'],
  ['test', 'npm test'],
  ['db-types', 'npm run db:types:check'],
  ['themes', 'npm run themes:check'],
  ['build', 'npm run build'],
]

const arg = (name) =>
  process.argv
    .find((a) => a.startsWith(`--${name}=`))
    ?.split('=')[1]
    .split(',')
const only = arg('only')
const skip = arg('skip') ?? []
const steps = STEPS.filter(([id]) => (!only || only.includes(id)) && !skip.includes(id))
const out = (line = '') => process.stdout.write(`${line}\n`)
const clean = (text) => text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').split(/\r?\n/)
const noise =
  /^(\s*$|> |npm (error|ERR!) (code|path|workdir|command|location|Lifecycle|A complete log)|npm (error|ERR!)\s*$)/
const problem = /(FAIL|Failed|failed|error|Error|✗|×|\[warn\]|ERR!)/

function excerpt(lines) {
  const useful = lines.map((l) => l.trimEnd()).filter((l) => !noise.test(l))
  const start = useful.findIndex((l) => problem.test(l))
  return start >= 0 ? useful.slice(start, start + 15) : useful.slice(-15)
}

const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', FORCE_COLOR: '0' }
const results = []
const t0 = Date.now()

for (const [id, cmd] of steps) {
  const started = Date.now()
  const run = spawnSync(cmd, {
    shell: true,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    env: id === 'build' ? { ...env, DEMO_MODE: '1' } : env,
  })
  const secs = Math.round((Date.now() - started) / 1000)
  const lines = clean(
    `${run.stdout ?? ''}\n${run.stderr ?? ''}${run.error ? `\n${run.error}` : ''}`,
  )
  let ok = run.status === 0
  let extra = ''
  if (id === 'format' && !ok) {
    // Prettier también mira archivos sin versionar (notas locales) que CI no ve.
    const warned = lines.map((l) => l.match(/^\[warn\] (.+\.\w+)$/)?.[1]).filter(Boolean)
    const tracked = warned.filter(
      (f) => spawnSync('git', ['ls-files', '--error-unmatch', f], { stdio: 'ignore' }).status === 0,
    )
    if (warned.length && !tracked.length) {
      ok = true
      extra = `solo archivos sin versionar (CI no los ve): ${warned.join(', ')}`
    }
  }
  if (id === 'test') {
    const tests = lines.find((l) => /^\s*Tests\s+/.test(l))
    const files = lines.find((l) => /^\s*Test Files\s+/.test(l))
    extra = [tests, files]
      .filter(Boolean)
      .map((l) => l.trim().replace(/\s+/g, ' '))
      .join(' · ')
  }
  if (id === 'build' && ok && existsSync('.next/BUILD_ID')) {
    // Marca que este build es demo: serve-demo.mjs se niega a servir otro.
    writeFileSync('.next/qa-demo-build', readFileSync('.next/BUILD_ID', 'utf8'))
  }
  results.push({ id, ok, secs, extra, lines })
  out(
    `${ok ? '✓' : '✗'} ${id.padEnd(10)} ${String(secs).padStart(4)} s${extra ? ` · ${extra}` : ''}`,
  )
  if (!ok) for (const l of excerpt(lines)) out(`    ${l.slice(0, 220)}`)
}

const failed = results.filter((r) => !r.ok).map((r) => r.id)
const total = Math.round((Date.now() - t0) / 1000)
out(
  `Resultado: ${results.length - failed.length}/${results.length} ✓ en ${Math.floor(total / 60)} min ${total % 60} s` +
    (failed.length ? ` · fallaron: ${failed.join(', ')}` : ''),
)
if (failed.includes('build'))
  out('Sin build: seguir con lo estático; lo del navegador queda «no verificado».')
process.exitCode = failed.length ? 1 : 0
