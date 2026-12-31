# Guia de testes

> Medido em 14/12/2026 na `main` `a0276a8ec`. Se um numero aqui divergir da realidade, este arquivo esta errado —
> a fonte de verdade e o proprio repositorio.

O Sentinela testa em quatro camadas separadas, porque cada uma pega uma classe de erro que as outras nao pegam.

| Camada                      | Onde                                     | Ferramenta                      | Quantidade hoje                                       | O que ela pega                                                                   |
| --------------------------- | ---------------------------------------- | ------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------- |
| Front (unitario/integracao) | `src/**/*.test.ts(x)`                    | Vitest + Testing Library        | **177 arquivos** (136 em `src/test/`), **2489 casos** | componente, hook, regra de renderizacao                                          |
| Contrato das edges          | `supabase/functions/**/contract_test.ts` | Deno 2.9.8                      | **6**                                                 | o fonte da edge faz o que o contrato exige (escopo de empresa, tabela existente) |
| Comportamento das edges     | `supabase/functions/**/behavior_test.ts` | Deno + import map por funcao    | **2**                                                 | handler real com as dependencias externas trocadas por stub                      |
| SQL                         | `scripts/sql-tests/*.sql`                | Postgres descartavel (`initdb`) | **8**                                                 | trigger, RLS, funcao e constraint, no banco de verdade                           |
| Ponta a ponta               | `e2e/*.spec.ts`                          | Playwright (chromium)           | **5**                                                 | a tela no navegador, com sessao e papel resolvidos de verdade                    |

## Comandos

```bash
npm test                 # vitest run: suite inteira do front
npx vitest run src/test/header-help-center.test.tsx   # um arquivo
npx vitest run src/test -t "central de ajuda"         # por nome de teste
npm run type-check       # tsc --noEmit (gate: 0 erro)
npm run lint             # eslint . --ext .ts,.tsx
npm run format:check     # prettier --check .
npm run build            # gera o audit pdf e faz o build de producao
npm run bundle-check     # scripts/check-bundle-size.sh
```

As edges (exige Deno 2.9.8, a mesma versao pinada no CI):

```bash
deno test --allow-env --allow-net --allow-read=supabase,src/integrations --node-modules-dir=none \
  supabase/functions/<edge>/contract_test.ts
```

Os testes de SQL sobem um Postgres temporario, nunca o de producao:

```bash
bash scripts/sql-tests/run.sh
```

## Guards de CI (`scripts/ci/`)

Nao sao testes de feature: sao ratchets e guardas que impedem regressao silenciosa. Rodam em toda PR.

| Guarda                                                                               | O que impede                                                                                                                                 |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `lint-ratchet.mjs`, `format-ratchet.mjs`, `typecheck-ratchet.mjs`                    | novas violacoes; a divida existente esta congelada em baseline (`eslint-baseline.json`, `prettier-baseline.json`, `typecheck-baseline.json`) |
| `deno-check-ratchet.mjs`                                                             | erro de tipo novo nas edge functions                                                                                                         |
| `orphan-guard.mjs`                                                                   | arquivo exportado e nunca importado (`orphan-baseline.json`)                                                                                 |
| `edge-gate-guard.mjs`, `edge-functions-covered.mjs`, `edge-error-exposure-guard.mjs` | edge sem cobertura, edge que vaza stack/erro cru                                                                                             |
| `schema-drift-guard.mjs`, `view-ddl-guard.mjs`, `role-enum-guard.mjs`                | schema tipado divergindo do banco, DDL em view, papel fora do enum                                                                           |
| `checar-cron.mjs`                                                                    | cron apontando para edge que nao existe                                                                                                      |
| `check-bundle-secrets.mjs`                                                           | segredo vazando para o bundle                                                                                                                |
| `check-claude-md-integrity.mjs`, `agent-instructions-guard.mjs`                      | instrucoes de agente perdendo secao                                                                                                          |

Atualizar baseline so quando a divida **cai**:

```bash
node scripts/ci/lint-ratchet.mjs --update-baseline
node scripts/ci/format-ratchet.mjs --update-baseline
node scripts/ci/deno-check-ratchet.mjs --update-baseline
```

Baixar baseline com divida nova mascara a regressao. Se o numero subir, o problema e o codigo, nao o baseline.

## Regra de trabalho

CI verde confirma, nao descobre. Antes de abrir PR, rode localmente o que a mudanca toca: `npx vitest run <arquivo>`,
`npm run type-check` e `npm run lint`. Erro que ja existia na `main` vai para "proximos passos", nao para o diff.
