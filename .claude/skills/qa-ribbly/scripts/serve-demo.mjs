#!/usr/bin/env node
// Sirve el build en modo demo (DEMO_MODE=1: sin Supabase ni cobro) para revisar en el navegador.
// Uso: node .claude/skills/qa-ribbly/scripts/serve-demo.mjs [puerto=3100]
// Antes: gates.mjs (o gates.mjs --only=build), que deja el build en demo y lo marca.
// Nunca servir un build hecho sin DEMO_MODE=1: leería la base de producción de .env.local.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const port = process.argv[2] ?? '3100'
const id = existsSync('.next/BUILD_ID') ? readFileSync('.next/BUILD_ID', 'utf8') : ''
const demo = existsSync('.next/qa-demo-build') ? readFileSync('.next/qa-demo-build', 'utf8') : ''

if (!id || id !== demo) {
  process.stderr.write(
    'El build actual no es demo (o no hay build). Correr antes:\n' +
      '  node .claude/skills/qa-ribbly/scripts/gates.mjs --only=build\n',
  )
  process.exit(1)
}

const child = spawn(`npx next start -p ${port}`, {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, DEMO_MODE: '1', NEXT_TELEMETRY_DISABLED: '1' },
})
child.on('exit', (code) => process.exit(code ?? 0))
