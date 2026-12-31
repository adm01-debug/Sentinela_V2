# GitHub (perímetro, CI, workflows) — referência para agentes

Ler quando mexer em `.github/`, abrir/mergear PR, ou quando um workflow falhar. Estado atual medido no
run `47588041404` (merge da #537, 2026-12-06): **CI verde nos 15 jobs** e **Lint verde**. O que antes era
débito (`lint`, `quality`, `test`) foi resolvido trocando ESLint/Prettier estritos por **ratchets**
(`scripts/ci/*-ratchet.mjs`): a dívida histórica fica congelada e só ocorrência **nova** quebra.
`npm audit` continua neutralizado por `|| true`.

## Escrita no GitHub

- Repo `adm01-debug/Sentinela_V2`, branch `main`, **privado**, licença MIT, homepage
  `https://sentinela-v2-promo-brindes-2027.vercel.app`.
- **Escrita: MCP `GITHUB - MCP - FOREVER`** (`github_push_files`: aceita `files` e `delete` no mesmo
  commit, 1 commit atômico). O MCP padrão do GitHub retorna 403 em write. `git push` só funciona se o
  repo estiver entre as fontes autorizadas da sessão.
- Commit: `<tipo>(<escopo>): <assunto>` em PT-BR, imperativo. Tipos aceitos pelo `commitlint.config.cjs`
  (hook `commit-msg`): `feat fix docs style refactor perf test chore revert ci build` — **não há
  `security` e não há `infra`**; branch `infra` → commit `ci:` ou `chore:`. `subject-max-length: 100`;
  `subject-case` proíbe start/pascal/upper case. Via MCP o hook não roda — siga o padrão mesmo assim.
- Para listar PRs abertas com os arquivos que tocam numa chamada só, use `github_graphql`
  (`pullRequests(states:OPEN){ nodes { number files { nodes { path } } } }`).

- **Checkout isolado, nunca o primário.** Rode git em `git worktree add` ou em clone de sessão; o clone do
  dono é somente leitura. Dois agentes na mesma árvore trocam branch embaixo um do outro e o commit de um
  começa a carregar o diff do outro — foi assim que trabalho de sessão alheia já se perdeu.

## Perímetro do GitHub — estado canônico

Qualquer mudança nos campos abaixo atualiza **esta tabela** no mesmo PR.

| Campo                       | Estado canônico (medido)                                                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Branch protection em `main` | **NÃO EXISTE** — a API responde `404 Branch not protected`. Sem required check, sem revisão obrigatória, sem histórico linear. Push direto em `main` é tecnicamente possível: a proibição é regra do dono, não trava técnica                                                                                 |
| Merge                       | `allow_squash_merge=true` · **`allow_merge_commit=false`** · **`allow_rebase_merge=false`** · **`allow_auto_merge=true`** · **`delete_branch_on_merge=true`** · `allow_update_branch=false` (medido 18/12/2026 — esta tabela dizia o contrario nos quatro)                                                   |
| Squash                      | `squash_merge_commit_message=COMMIT_MESSAGES` · `squash_merge_commit_title=COMMIT_OR_PR_TITLE`                                                                                                                                                                                                               |
| Environments                | **3**: `copilot` · `Preview` · `Production` — **nenhum** com protection rule, nenhum com deployment branch policy, `can_admins_bypass=true`, e **nenhum com secret**                                                                                                                                         |
| Actions                     | `enabled=true` · `allowed_actions=all` · **`sha_pinning_required=true`** (medido em 2026-12-08)                                                                                                                                                                                                              |
| Secrets do repo             | **8**: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (`GET /actions/secrets`, 2026-12-06). Só os dois primeiros são consumidos por workflow (`deploy.yml`); `SNYK_TOKEN` **não** existe |
| Variables do repo           | **0**                                                                                                                                                                                                                                                                                                        |

Consequências que custam retrabalho se ignoradas:

- **Auto-merge está LIGADO** (`allow_auto_merge=true`, medido 18/12/2026): `gh pr merge <n> --squash
--auto --delete-branch` agenda o merge para quando os checks fecharem. E como
  `delete_branch_on_merge=true`, o GitHub apaga a branch sozinho — tentar apagar de novo retorna
  422 "Reference does not exist", não é erro.
- **Só squash.** `allow_merge_commit=false` e `allow_rebase_merge=false`: merge commit e rebase são
  recusados pela API, não é escolha de estilo.
- **Toda `uses:` precisa de SHA completo.** Com `sha_pinning_required=true`, referência por tag
  (`@v7`) não roda: o job morre no `Set up job` em ~2s com
  `all actions must be pinned to a full-length commit SHA`, e o resto do CI fica sem veredito.
  Escreva `uses: owner/action@<sha> # vX`. Em 2026-12-08 o repo ficou todo vermelho por isso.
- **Os secrets cadastrados não são todos usados.** Workflow consome só `SUPABASE_ACCESS_TOKEN` e
  `SUPABASE_DB_PASSWORD` (`deploy.yml`), além de `GITHUB_TOKEN` automático. `SUPABASE_URL`,
  `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY` e os três da Vercel (`VERCEL_TOKEN`, `VERCEL_ORG_ID`,
  `VERCEL_PROJECT_ID`) estão cadastrados mas nenhum workflow os lê. `SNYK_TOKEN` não existe: o passo
  do Snyk em `security.yml` é condicional e simplesmente não roda.
- **`deploy.yml` não usa mais Vercel.** Desde 2026-11-21 ele **audita** o deployment de produção da
  Vercel (app `vercel[bot]`): confirma que existe deployment de produção para o commit e falha se não
  houver. Não publica nada, para não competir com a integração nativa. O workflow citado antes
  (`amondnet/vercel-action@v25`) saiu do arquivo.
- ~~**Nenhum workflow declara `permissions:`.**~~ `ci.yml`, `lint.yml`, `deploy.yml`, `release.yml`,
  `security.yml`, `update-deps.yml`, `estado-cron.yml`, `inventario-estado-semanal.yml` e `preview.yml`
  declaram (medido em 2026-12-06).
- **`deploy.yml` usa `needs:` desde 261202**: `deploy-functions` depende de `migrate` e
  `verify-production-deploy` depende dos dois. Antes `migrate` e `deploy-functions` rodavam em
  paralelo e a edge function era publicada antes da migration de que dependia (run 46804295439:
  functions `success` às 03:46:33, `migrate` `failure` às 03:45:39). Continua sem encadeamento
  CI → deploy: `deploy.yml` dispara em todo push para `main` sem depender do `CI`.
- **`cancel-in-progress` não vale mais na `main`** (261202). Antes, cada merge matava a execução do
  commit anterior: 17 das 30 últimas execuções do CI na `main` terminaram `cancelled`, ou seja mais
  da metade dos commits de produção sem veredito nenhum das guardas. Em PR o cancelamento continua.

## Por que está vermelho (causa raiz reproduzida)

**Todos os bloqueios históricos foram fechados.** Estado medido no run `47588041404` (2026-12-06):
`CI` 15/15 success, `Lint` success, `Deploy` success.

1. ~~`npm ci` morria com ERESOLVE (`eslint@^10.11.0` × `eslint-plugin-import`)~~ — eslint voltou para
   `^9.39.5`.
2. ~~`npm run build` sem o binário `bun`~~ — `oven-sh/setup-bun@v2` em `ci.yml`, `deploy.yml`,
   `release.yml`, `preview.yml` e `desktop-build.yml`.
3. ~~`deno-contract-tests` morria com `Connection refused` contra `localhost:54321`~~ —
   `agent-collector_test.ts` ganhou `ignore: !Deno.env.get('SUPABASE_URL')`.
4. ~~`lint`/`quality` com >1000 erros reais de ESLint~~ — `quality` virou ratchet (typecheck + lint das
   regras que já estão limpas) e `lint.yml` usa `lint-ratchet.mjs`/`typecheck-ratchet.mjs`/
   `format-ratchet.mjs`: a dívida antiga está no baseline e **só ocorrência nova reprova**. Pagar a
   dívida é opcional e incremental (`--update-baseline` após formatar).
5. ~~`test` com `TypeError: webidl.util.markAsUncloneable` do `undici`~~ — o `ci.yml` passou a fixar
   `node-version: 20` no `test` e o job ficou verde no run acima.
6. ~~`deploy` falhando em `amondnet/vercel-action@v25` (`vercel-token` ausente)~~ — o workflow foi
   reescrito como **auditoria** do deployment da Vercel; não depende de secret Vercel.
7. **`Integrity check failed` da esm.sh — uma causa só, nos DOIS especificadores.**

   **Correção de 18/12 07:15 — a entrada anterior deste item estava errada e custou um merge.** Eu
   havia registrado que o `tslib` era "lock velho" e que CI e sandbox mediam o mesmo hash novo. Não
   medem. Os logs do CI do próprio dia mostram o `tslib` alternando, com o mesmo par de hashes:

   | run           | hora  | lock da branch       | `Actual` que o runner serviu |
   | ------------- | ----- | -------------------- | ---------------------------- |
   | `50229519696` | 05:05 | `ebce3cd5…` (antigo) | `c38da5dd…`                  |
   | `50236062573` | 05:56 | `c38da5dd…` (#813)   | `ebce3cd5…`                  |
   | `50241524914` | 07:10 | `c38da5dd…` (#813)   | `ebce3cd5…`                  |

   Ou seja: **o `tslib` tem a mesma divisão por runner que o `zod`.** Os dois bundles circulam ao
   mesmo tempo e travar qualquer um quebra o outro lado. A #813 (`ebce3cd5…` → `c38da5dd…`) **não
   destravou o CI; trocou quais runners falham.** Ela não é regressão (o hash antigo também quebrava,
   run `50229519696`), mas também não é conserto — e eu a anunciei como conserto.

   - `tslib@2.8.1/denonext/tslib.mjs` — `ebce3cd5…` × `c38da5dd…`, por runner (tabela acima).
   - `zod@3.22.4/denonext/zod.mjs` — **dois bundles em circulação ao mesmo tempo, por localidade.**
     Medido em 18/12 com Deno real e cache zerado dos dois lados: o runner do GitHub recebe
     `2302c597…` (job 154955052022, PR #799) enquanto este sandbox recebe `fa9bffcb…`, que é o que a
     `main` trava. **Travar qualquer um dos dois quebra o outro lado** — foi por isso que a #793
     (que fixava `2302c597…`) não resolve.

     **É por runner, e isso muda o que fazer.** No mesmo dia, com o mesmo lock: `deno-contract-tests`
     passou na #795 e reprovou na #796; `deno-behavior-tests` passou na #803 e reprovou na #799. Ou
     seja, parte das máquinas do GitHub recebe `fa9bffcb…` (bate com o lock e passa) e parte recebe
     `2302c597…`. Consequência prática: **um job vermelho só por esse especificador merece exatamente
     um re-run** — numa máquina nova ele tem chance real de passar. O que **não** funciona é retry
     dentro do mesmo job (mesma máquina, mesmo PoP, mesmos bytes): foi o desenho da #806 e da #794.
     Conserto definitivo é **não baixar** — stub local por import map nos `test_stubs/`, abordagem da
     #807.

   Em ambos os casos, **medir com `curl` dá falso positivo**: para URL sem `?target=` a esm.sh serve
   bytes diferentes por User-Agent. Confira rodando `deno` com o cache limpo, nunca por `curl`.

**Re-run não pega base nova.** `rerun-failed-jobs` reexecuta o **mesmo commit de merge** já calculado
(`head_sha` e `run_attempt: 2` apontam para o mesmo SHA): uma correção que acabou de entrar na `main`
**não** entra no re-run. Para a branch pegar o conserto da base, faça `git merge` da `main` dentro dela
e empurre — isso cria um head novo e um run novo. Medido em 18/12 na #805, cujo re-run começou 2 min
depois do merge da #813 e falhou com o hash velho.

**O que ainda pode reprovar sem ser seu erro:** fila do GitHub Actions na `main` (já ficou ~40 min com
um único job travado), runs de `push` em branch própria que não disparam, e PR de bot que altera
`.github/workflows/` entrando com `action_required` (o bot não aprova workflow que ele mesmo mudou).

## Workflows — 14 arquivos (+ Dependabot e Copilot, dinâmicos)

| Arquivo                         | `name:`                                | Gatilho                           | O que faz                                                                                                                                                                                                                                                                                                                                                                     | Estado                                                                                                                       |
| ------------------------------- | -------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`                        | `CI`                                   | push/PR em `main`                 | 15 jobs: `quality` (typecheck + ratchets de lint), `build` (+artifact `dist/`), `test` (vitest), `e2e` (Playwright público), `deno-contract-tests`, `deno-behavior-tests`, `deno-typecheck-ratchet`, `agent-instructions-guard`, `orphan-guard`, `edge-gate-guard`, `edge-functions-covered`, `role-enum-guard`, `schema-drift-guard`, `view-ddl-guard`, `sql-behavior-tests` | verde no run `47588041404`. `npm audit` neutralizado por `\|\| true`                                                         |
| `lint.yml`                      | `Lint`                                 | push `main`/`develop`, PR `main`  | `lint-ratchet.mjs` + `typecheck-ratchet.mjs` + `format-ratchet.mjs`                                                                                                                                                                                                                                                                                                           | verde. Os três congelam a dívida antiga e falham só no que é novo                                                            |
| `deploy.yml`                    | `Deploy`                               | push `main` + dispatch            | `migrate` (aplica migrations pendentes no banco de produção) → `deploy-functions` → `verify-production-deploy` (audita o deployment da Vercel)                                                                                                                                                                                                                                | verde no run `47588041432`                                                                                                   |
| `release.yml`                   | `Release`                              | tag `v*`                          | `npm ci` + build + GitHub Release com `dist/*`                                                                                                                                                                                                                                                                                                                                | `contents: write` declarado; sem PR-tag recente para confirmar                                                               |
| `preview.yml`                   | `Preview`                              | PR opened/synchronize             | `npm ci` + build                                                                                                                                                                                                                                                                                                                                                              | **placeholder**: o passo final é `echo "Preview deployment would happen here"`. Preview real vem da integração Vercel↔GitHub |
| `desktop-build.yml`             | `Desktop Build`                        | push em `desktop-agent/**`        | matriz macOS/Windows/Ubuntu, Node 20: `npm ci --ignore-scripts` + `electron-builder` por OS (nsis / dmg+pkg / AppImage+deb+rpm), `--publish never`                                                                                                                                                                                                                            | verde; empacota por OS                                                                                                       |
| `performance.yml`               | `Performance`                          | push `main`                       | Lighthouse CI contra `https://sentinela-v2-promo-brindes-2027.vercel.app`                                                                                                                                                                                                                                                                                                                        | mede produção, não o commit; sem budget que reprove                                                                          |
| `security.yml`                  | `Security Scan`                        | push `main` + cron domingo        | CodeQL v4 + Snyk (condicional a `SNYK_TOKEN`) + `npm audit`                                                                                                                                                                                                                                                                                                                   | dois workflows com o mesmo `name:`                                                                                           |
| `security-scan.yml`             | `Security Scan`                        | push `main` + cron diário         | CodeQL v4                                                                                                                                                                                                                                                                                                                                                                     | mesmo `name:` de `security.yml`                                                                                              |
| `update-deps.yml`               | `Update Dependencies`                  | cron domingo + dispatch           | `npm update` + PR `deps/weekly-update` (é a origem da #540)                                                                                                                                                                                                                                                                                                                   | redundante com Dependabot; abre PR sem rodar CI antes                                                                        |
| `contexto.yml`                  | `Contexto para agentes de IA (30 min)` | cron + push                       | gera/atualiza o contexto dos agentes com `[skip ci]`                                                                                                                                                                                                                                                                                                                          | verde                                                                                                                        |
| `estado-cron.yml`               | `Estado do agendador`                  | cron segunda 11:17 UTC + dispatch | compara `cron.job` do banco com `supabase/functions/`                                                                                                                                                                                                                                                                                                                         | verde                                                                                                                        |
| `inventario-estado-semanal.yml` | `Inventário do estado real (semanal)`  | cron segunda 10:31 UTC + dispatch | inventário semanal do estado do repo                                                                                                                                                                                                                                                                                                                                          | verde                                                                                                                        |
| `prune-edge-functions.yml`      | `Prune edge functions`                 | dispatch/cron                     | remove edge functions que saíram do repo                                                                                                                                                                                                                                                                                                                                      | —                                                                                                                            |

**Não existem mais** `cd.yml` (deploy S3/CloudFront) e `mobile-build.yml` (Expo) — foram removidos;
`mobile-app/` não existe no repo.

**Atualização de dependências está triplicada:** `.github/dependabot.yml` (npm semanal segunda, 5
grupos — `lint`, `test`, `react`, `i18n`, `types` — + github-actions), `renovate.json` (agrupa **tudo**
num PR só, automerge de minor/patch) e `update-deps.yml`. **Só o Dependabot tem evidência de uso**
consistente; as branches do `update-deps` abrem PR sem checks verdes (a #540 rodou o CI só depois de
reexecução manual).

**Não existe no CI:** cobertura (`codecov.yml` existe mas nenhum job gera/sobe coverage), benchmarks e
validação de mensagem de commit/título de PR.

## `.github/` — o resto

- **`CODEOWNERS`** (22 linhas) é o que vale; `* @adm01-debug` na linha 2 já cobre tudo e as 8 regras
  por diretório são decorativas. **`CODEOWNERS_v15` é ignorado pelo GitHub** (nome não reconhecido) —
  resquício versionado.
- **Dois templates de PR, byte-idênticos:** `.github/PULL_REQUEST_TEMPLATE.md` e
  `.github/pull_request_template.md` (mesmo md5). O GitHub resolve para um; o outro fica inerte.
- `ISSUE_TEMPLATE/bug_report.md` e `feature_request.md`; `FUNDING.yml` → `github: [adm01-debug]`.
- 11 issues abertas no repo.

## PRs abertas — conferir antes de começar

Regra: PR aberta tocando os mesmos arquivos → **pare e avise o dono**. Hoje há 10 abertas: 9 do
Dependabot (`package.json` + `package-lock.json`) e a **#93** (`claude_04/modest-gauss-91jbvo`), que
mexe em `.github/workflows/` — fica aberta para o dono por regra, não por conflito.

## Antes de abrir PR

- `npx eslint <arquivos que você tocou>` e `npx vitest run <caminho>` — só o que você tocou.
- `node scripts/ci/check-claude-md-integrity.mjs` se mexer em `AGENTS.md`, `CLAUDE.md` ou
  `docs/agentes/*.md`: exige os 8 cabeçalhos do `AGENTS.md` e barra o conjunto encolher mais de 30%
  (ou qualquer arquivo vigiado encolher mais de 50%).
- Erro de lint **herdado da `main`** (jobs `lint`/`quality` com >1000 erros/avisos reais, confirmado via
  log do CI em `d4fdbb3`; `npm ci`/`eslint` já funcionam desde #90) não é seu: vai para "Próximos passos",
  não para o diff.
