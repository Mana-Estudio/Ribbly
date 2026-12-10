# Gates (los mismos pasos que CI)

Fuente: `.github/workflows/ci.yml`, job `checks`. Se corren con
`node .claude/skills/qa-ribbly/scripts/gates.mjs` (timeout de 10 min). Formato: chequeo · cómo ·
severidad si falla. Todos son `[R]`.

- [R] Tipos de rutas · `npx next typegen` · P1 (CI rojo)
- [R] Lint · `npm run lint` (ESLint 9, regla de dependencias de `eslint.config.mjs`) · P1
- [R] Tipos · `npm run typecheck` · P1
- [R] Formato · `npm run format:check` (Prettier; `.prettierignore` excluye migraciones y tipos) · P2
- [R] Tests · `npm test` (Vitest: `src/**/*.test.ts(x)`, `tests/unit`, `tests/db` con PGlite) ·
  P0 si falla un test de pagos o RLS, P1 el resto. Anotar la cantidad de tests y compararla con
  la auditoría anterior: si bajó sin que se hayan borrado tests a propósito, es hallazgo P2.
- [R] Tipos de la base · `npm run db:types:check` (`scripts/gen-db-types.mjs --check`) · P1
- [R] Catálogo · `npm run themes:check` (`scripts/build-theme-migration.ts --check`) · P1
- [R] Build · `npm run build` con `DEMO_MODE=1` · P0 (no hay deploy). CI lo hace sin
  variables y con un reintento (`scripts/ci-build.sh`); un fallo de red al bajar tipografías
  de Google (`app/fonts.ts`) se reintenta una vez antes de anotarlo.

## Opciones del script

- `--only=lint,test` corre solo esos pasos; `--skip=build` saltea el build.
- Ids: `typegen`, `lint`, `typecheck`, `format`, `test`, `db-types`, `themes`, `build`.
- Si un paso falla, imprime sus primeras 15 líneas útiles; no abrir el log entero.

## Fuera de los gates

- E2E (job `e2e` de CI): necesitan Supabase local (Docker). En local, solo en demo:
  `DEMO_MODE=1 PW_CHANNEL=msedge npm run test:e2e` después de un build demo. Specs en
  `tests/e2e/`. Los que fallen por falta de base se anotan «no verificado (lo cubre CI)», no
  como hallazgo.
- Estado del último CI de `main`: `gh run list --branch main --limit 3` (solo lectura). Un CI
  rojo en `main` es P1 aunque local pase.
