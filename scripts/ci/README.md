# `scripts/ci/` — gates incrementais

Portado de `adm01-debug/Zapp_Web_V2`. Baseline captura a dívida de HOJE; o ratchet falha só
se surgir ocorrência **nova** — permite destravar CI sem corrigir tudo de uma vez.

| script                          | o que congela                                                                     | baseline                                                |
| ------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `lint-ratchet.mjs`              | ESLint (`eslint . --format json`)                                                 | `eslint-baseline.json` (1633 ocorrências, 08/11/2026)   |
| `typecheck-ratchet.mjs`         | `tsc -b --force` (`tsc --noEmit` sozinho é no-op nesta config de `references`)    | `typecheck-baseline.json` (307 ocorrências, 08/11/2026) |
| `format-ratchet.mjs`            | Prettier (`--list-different --ignore-unknown`)                                    | `prettier-baseline.json` (1555 arquivos, 13/11/2026)    |
| `deno-check-ratchet.mjs`        | `deno check` nas edge functions (`deno test` nao checa tipo)                      | `deno-check-baseline.json` (49 erros, 24/11/2026)       |
| `edge-gate-guard.mjs`           | gate de credencial + cobertura do `config.toml` nas edge functions                | `edge-gate-baseline.json` (2 exceções, 25/11/2026)      |
| `schema-drift-guard.mjs`        | objeto no banco (`types.ts` gerado) sem `CREATE TABLE`/`CREATE VIEW` em migration | `schema-drift-baseline.json` (11 objetos, 26/11/2026)   |
| `view-ddl-guard.mjs`            | DDL de tabela (índice, trigger, policy, FK) sobre relação que é VIEW em produção  | — (ratchet por data: migration ≥ 20261203000000)        |
| `check-claude-md-integrity.mjs` | integridade do AGENTS.md/CLAUDE.md/docs/agentes                                   | — (git, sem baseline)                                   |
| `deno-test-retry.mjs`           | nada: repete `deno test` so na divergencia de hash do CDN (`esm.sh`)              | — (sem baseline)                                        |

Uso:

```sh
node scripts/ci/lint-ratchet.mjs            # falha só com ocorrência nova
node scripts/ci/lint-ratchet.mjs --staged   # só os arquivos do commit (pre-commit)
node scripts/ci/typecheck-ratchet.mjs
node scripts/ci/format-ratchet.mjs          # falha só com arquivo novo fora do padrão
node scripts/ci/deno-check-ratchet.mjs      # precisa do deno no PATH (CI fixa v2.9.8)
node --test scripts/ci/deno-check-ratchet.unit.mjs   # testes do parser
node scripts/ci/schema-drift-guard.mjs      # objeto no banco sem migration
node --test scripts/ci/schema-drift-guard.unit.mjs   # testes do analisador
node scripts/ci/edge-gate-guard.mjs         # gate de credencial nas edge functions
node --test scripts/ci/edge-gate-guard.unit.mjs      # testes do analisador
node scripts/ci/view-ddl-guard.mjs          # DDL de tabela sobre view em migration nova
node --test scripts/ci/view-ddl-guard.unit.mjs       # testes do analisador

# repete so a falha "Integrity check failed for remote specifier" (ate 3x):
node scripts/ci/deno-test-retry.mjs deno test --no-check caminho/behavior_test.ts
node --test scripts/ci/deno-test-retry.unit.mjs      # testes do parser e do fluxo

# atualizar baseline só com aprovação explícita, depois de revisar toda a diferença:
node scripts/ci/lint-ratchet.mjs --update-baseline
node scripts/ci/typecheck-ratchet.mjs --update-baseline
node scripts/ci/format-ratchet.mjs --update-baseline
node scripts/ci/deno-check-ratchet.mjs --update-baseline
node scripts/ci/edge-gate-guard.mjs --update-baseline
git diff -- scripts/ci/eslint-baseline.json scripts/ci/typecheck-baseline.json
```

**Achado aberto, fora do escopo deste port:** `eslint.config.js` aplica `js.configs.recommended`
num bloco sem `files:` (ao contrário do Zapp, que escopa via `tseslint.config()`), então arquivos
`.mjs`/`.cjs` caem sem `globals.node` e `console`/`process` disparam `no-undef`. Pré-existente —
97 dessas ocorrências já estavam na primeira geração da baseline, vindas dos scripts da Fase 1
(`scripts/ai-context/`, `scripts/inventario/`). O ratchet aceita isso como dívida já conhecida;
corrigir o `eslint.config.js` para dar `globals.node` a `scripts/**/*.{mjs,cjs}` é item separado.
