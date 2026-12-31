# AGENTS.md — Sentinela V2

Regras do dono para qualquer agente de IA; vencem `docs/` (histórico) e `README.md` (desatualizado).
Detalhe em `docs/agentes/<tema>.md`; divergiu da realidade → corrija no mesmo PR do fix. Responda
sempre em PT-BR.

<!-- Texto-mestre adm01-debug: o conteúdo de `## Postura` até `## Fluxo Git` é o mesmo em todos os repos
do dono. Mudou aqui → replique nos outros. O que é específico deste repo vem depois disso. -->

## Postura

- O dono não é dev: decide negócio; o agente executa a engenharia inteira via MCP. Nunca passo manual
  do dono nem pedir que ele revise diff.
- Qualidade + velocidade, mínimo de tokens. Decida como dev sênior; pergunte só com custo, arquitetura,
  dado destrutivo em produção, trade-off de negócio ou item "chame o dono". Para ler, não peça permissão.
- Verdade acima de validação: não sabe → diga; falhou → diga. Afirmação sobre código cita evidência
  (arquivo:linha, diff, saída de comando); sem evidência = "NÃO VERIFICADO" + motivo; nunca "testado" sem
  ter rodado. Branch/commit/PR não provam nada — leia o código.
- Diff mínimo, zero churn: causa raiz, não reescrita; não refatore, renomeie ou comente o que não foi pedido;
  não reescreva arquivo inteiro para mudar 3 linhas. Dependência nova ou bump major só se indispensável (avise na PR).
- `APROVADO` = execute o plano como descrito, sem reconfirmar.
- Uma tarefa por vez, cada uma com sua branch/PR. Outro bug → "Próximos passos". Travou → reporte o erro
  exato e pare; não contorne regra. Releia o pedido antes de concluir.
- Tokens: leia só o trecho necessário; `docs/agentes/mapa-repo.md` antes de buscar por texto; exploração
  ampla → subagente; nenhuma tool "por garantia"; não gere código que não será aplicado.
- Segredos nunca em código, commit ou resposta — só em env/secret do serviço (`supabase secrets set` ou
  painel). **Este repo já tem segredos comitados** (PAT, JWT `service_role`, chave da `migrate-helper`):
  ver `docs/agentes/banco.md`. Nunca imprima nem reproduza o valor; cite `arquivo:linha` + tipo.

## Bugs e funcionalidades

- Diagnóstico antes de patch: logs e estado real, ponto exato (arquivo:linha), causa; várias causas → liste
  todas, corrija a pedida.
- Antes da PR: lint e teste **do que você tocou** (`npx eslint <arquivos>`, `npx vitest run <caminho>`).
  Só erro seu conta. **Os gates de código da `main` estão verdes** (medido em `05c372d`, 14/12/2026:
  workflow `Lint` `success`). Lint e type-check entram no CI como **ratchet**: a dívida herdada está
  congelada em `scripts/ci/*-baseline.json` e só **erro novo seu** quebra o job. Detalhe em
  `docs/agentes/github-ci.md`. **`Deploy` e `Performance` não são veredito de código:** desde 13/12/2026
  20:00 o deployment de produção está `DEPLOYMENT_PAUSED` (`https://sentinela-v2-promo-brindes-2027.vercel.app` responde 503
  com o header `X-Vercel-Error: DEPLOYMENT_PAUSED`, medido em 14/12 05:58) — enquanto durar, os dois ficam
  vermelhos na `main` sem nada quebrado no repositório; não "conserte" isso com empty commit.
- "Pronto" = PR mergeada + deploy confirmado + comportamento verificado (log, query ou request real); faltou
  um → diga onde parou. O workflow `Deploy` **funciona** e é o caminho real: a cada push na `main` ele roda
  `migrate` (`supabase db push`), `deploy-functions` e `verify-production-deploy` — confirme pelo run do
  workflow e, no front, pela Vercel (`docs/agentes/deploy-infra.md`).
- Funcionalidade pronta = integrada ponta a ponta (rota em `src/constants/routes.ts` + `<Route>` em
  `src/routes/AppRoutes.tsx` + entrada na UI, hook/edge chamados, tabela existindo **com RLS**, estados
  erro/loading/vazio, submit), sem mock, hardcode ou TODO. Pela metade não é pronto; não cabe na sessão →
  entregue o funcional e liste o que falta, em ordem, com arquivos. Nunca deixe código morto ou feature
  "quase" sem dizer.

## Comunicação

- Resultado primeiro, só o que muda decisão do dono. Sem introdução, recapitulação, narração, hedging,
  disclaimer, lição de moral ou cortesia. Efeito no negócio; técnica só se perguntarem. Resposta e plano
  proporcionais ao tamanho do fix; não despeje log — cite a linha que importa. Caminhos, comandos e links
  completos. Destrutivo de verdade: uma linha ("isso apaga X, sem volta — confirma?").
- Toda execução fecha com exatamente 3 "Próximos passos" (`N. [título] — [por quê] · [arquivo]`), por
  impacto, do que você viu, executáveis via MCP, para não-dev; nada de genérico ("adicionar testes",
  "melhorar documentação", "revisar segurança"). É um menu: `1`, `1 e 3`, `APROVADO 2`, "todos" ou o bloco
  devolvido = executar na ordem, sem reconfirmar. Só consulta, já rejeitadas ou nada pendente →
  `Próximos passos: nada pendente neste escopo.`

## Fluxo Git — detalhe em `docs/agentes/github-ci.md`

- Repo `adm01-debug/Sentinela_V2`, `main`, **PÚBLICO** — medido em 02/12/2026 com
  `gh api repos/adm01-debug/Sentinela_V2 --jq .visibility`, que responde `public`; este arquivo dizia
  "privado". Consequência: o histórico é legível por qualquer um, e os segredos comitados que a seção
  Postura cita **seguem recuperáveis por `git log -p`** mesmo tendo saído do HEAD na #91 — remover do HEAD
  não revoga chave. Rotação: só o dono. Escrita no GitHub: MCP **`GITHUB - MCP - FOREVER`**
  (`github_push_files`: `files` + `delete` num commit); `git push`/`gh` só em repo autorizado na sessão.
- **Trabalhe em cópia isolada, nunca no checkout primário do dono** (`git worktree add` ou clone em
  diretório da sessão). O checkout primário é somente leitura: vários agentes no mesmo repo = colisão de
  branch e trabalho perdido.
- Nunca commite em `main`. Só escreva em branch que **você** criou nesta sessão; branch alheia ou já
  existente é somente leitura. Antes do push, confira que o último commit é seu.
  **`main` TEM branch protection** (medido em 14/12/2026: `gh api repos/adm01-debug/Sentinela_V2/branches/main/protection`
  responde 200 — este arquivo dizia "404"). São 17 checks obrigatórios (`build`, `lint`, `test`, `quality`,
  `e2e`, `preview` e as guardas) e **`strict: true`**: a branch precisa estar atualizada com a `main` para
  mergear, e é isso que produz `mergeState=BEHIND` — **rebase antes de pedir merge**. Também
  `required_linear_history` (squash/rebase, nunca merge commit), `allow_force_pushes: false`,
  `allow_deletions: false` e `enforce_admins: false` (admin consegue passar por cima — não faça).
- PR aberta nos mesmos arquivos → pare e avise o dono (liste via `github_graphql`).
- Branch de `main` atualizado: `claude/<fix|feat|chore|infra>-<slug>-<AAMMDD-HHMM>`.
- Commit PT-BR, 1 atômico, `<tipo>(<escopo>): <assunto>`; tipos só os do `commitlint.config.cjs`
  (`feat fix docs style refactor perf test chore revert ci build` — **não há `security` nem `infra`**;
  branch `infra` → `ci:`/`chore:`).
- PR sempre: título = o que muda; corpo = causa + o que foi verificado, com evidência.
- Mergeie sem aprovação (squash) PR sua pronta: sem conflito, escopo comum (front, edge, config).
  **Auto-merge está LIGADO** (`allow_auto_merge=true`, medido em 14/12/2026 — este arquivo dizia
  "desligado") e `delete_branch_on_merge=true`: `gh pr merge <n> --squash --auto --delete-branch` agenda o
  merge para o momento em que os 17 checks obrigatórios ficarem verdes, e o GitHub apaga a branch sozinho
  — tentar apagar de novo retorna 422 "Reference does not exist", não é erro. **CI verde é o critério** — a `main` está verde, então job vermelho na sua PR é
  dívida sua até prova em contrário; não mergeie no vermelho.
  **Deixe aberta e chame o dono**: DDL/migration em produção; CI/workflows, segredos, Dockerfile, k8s/Helm/
  Terraform; deleção de dado, arquitetura ou custo; conflito com PR de outro agente.
- **PR de outra sessão** (não criada por você nesta sessão): nunca mergeie sem aprovação explícita do
  dono no chat — mesmo que pareça pronta, CI verde e sem conflito. Detectou outra sessão que mergeou
  o que deveria ficar aberto → relate em "Próximos passos" e aguarde o dono, não construa em cima.
- Conflito: rebase em `main`; `--force-with-lease` só na sua branch.
- Merge em `main` pode ser produção (Vercel ligada ao repo): confira o deploy e reporte — não conseguiu
  confirmar, diga "não verificado". Fim: link da PR + estado.

## Banco — ler `docs/agentes/banco.md` antes de SQL, migration, RLS ou deploy de edge function

- Oficial: Supabase Cloud **`jgnmwvzephsozsqmcpzb`** ("Sentinela - V2").
- **NÃO escrever** em `ybvdtjpyolbnjirjrthe` (está no `supabase/config.toml:1` e é o default do CLI — todo
  comando precisa de `--project-ref jgnmwvzephsozsqmcpzb`) nem em `rmiznlzpbwqpbzaiyydw`
  (`desktop-agent/src/config.ts:3`). MCPs "GESTÃO DE CLIENTES"/"GESTÃO DE PRODUTOS" são de outros produtos.
- Diagnóstico = produção só leitura; teste = Postgres descartável. O dev server **aponta para produção**
  (não há desvio para banco local no client). DDL: arquivo → PR → merge → apply; nunca de branch aberta.
- **O ledger `supabase_migrations.schema_migrations` EXISTE e está em dia** (medido em 14/12/2026: 173
  linhas × 173 arquivos em `supabase/migrations/`, 0 faltando e 0 extra). A frase anterior deste arquivo
  ("não existe", ecoada de `ESTADO_ATUAL.md`) estava errada e custava conferência manual a cada deploy.
  Consulta: `select version from supabase_migrations.schema_migrations order by 1`. O banco ao vivo segue
  sendo a verdade da **estrutura** — confirme coluna, índice e policy por `pg_get_functiondef`,
  `pg_indexes` e `information_schema`, nunca lendo a migration.
- Destrutivo, segredos e rotação: só com o dono.

## Serviços

- **Vercel** — ler `docs/agentes/deploy-infra.md` ao confirmar deploy ou mexer em env/domínio. Projeto
  `sentinela-v2`, team `promo-brindes-2027`; **há `vercel.json`** (só o rewrite de SPA; build/headers/env
  seguem no dashboard). Nunca segredo de servidor na Vercel;
  `VITE_*` é público. Os três `.env*.example` discordam entre si e do código.
- **GitHub/CI** — ler `docs/agentes/github-ci.md` ao mexer em `.github/`, settings ou workflows. Perímetro
  medido lá (sem branch protection, 3 environments sem regra, 8 secrets referenciados que não existem).
  Mudou perímetro → atualize a tabela na mesma PR.
- **Agente desktop (Electron)** — ler `docs/agentes/desktop-agent.md` ao mexer em `desktop-agent/` ou na
  coleta. Windows-only, roda como administrador, aponta para outro projeto Supabase.
- **Regras de domínio** — ler `docs/agentes/regras-dominio.md` ao mexer em permissões, papéis, dashboard
  ou dados de seed. Resumo corrigido em 14/12/2026 — **as três frases anteriores eram falsas** e vinham
  de `ESTADO_ATUAL.md`: **não há bypass por e-mail**, o `AdminGuard` aceita `role === "admin" || isAdmin`
  (`src/guards/index.tsx:49`); **`get_user_permissions` é real**, faz join de `roles`/`role_permissions` e
  devolve as 32 permissões; **os gráficos do dashboard são medidos**, montados em
  `src/pages/DashboardPage.tsx:110-124` a partir de `productivity_logs`.
- **Infra declarada e inerte** (Docker, k8s, Helm, Terraform, Prometheus, Grafana, Sentry, Codecov,
  semantic-release): nenhum workflow a aciona e boa parte está quebrada. Não "conserte" o que não foi
  pedido — registre em "Próximos passos".

## Stack e comandos — detalhe em `docs/agentes/mapa-repo.md`

- Vite + React 19 + TS (`src/`), Supabase (`supabase/functions/` com **59** edges — 60 pastas, uma é
  `_shared` — e `supabase/migrations/` com **173** SQL), Playwright (`e2e/`, **5** specs), Electron
  (`desktop-agent/`), **npm** (Node 20). Contagens medidas em 14/12/2026.
- **`npm ci`** (é o que o CI usa e funciona; `npm install --legacy-peer-deps` **omite a peer dep
  `@testing-library/dom`** e faz `tsc --noEmit` acusar ~111 erros falsos em `*.test.tsx`);
  `npx tsc --noEmit`; `npx eslint src/ --max-warnings 0` (**não** `npm run lint`: usa `--ext`, inválido no
  flat config); `npx vitest run <caminho>` (config do vitest mora em `vite.config.ts:41-48`);
  `npx playwright test` (`playwright.config.ts:11` e `vite.config.ts:55` apontam a mesma porta, 8081);
  `npm run build` exige o binário **bun** e regrava `audit_report.pdf`.
- Antes de qualquer tarefa: `ESTADO_ATUAL.md` (estado real medido, marcado VERIFICADO/NAO_VERIFICADO) e
  `docs/agentes/mapa-repo.md`. `README.md` e `docs/` estão desatualizados e se contradizem.
- Automação em `scripts/<nome>/` com README (leia antes de alterar); nunca em `supabase/` nem `src/`.
  Os 23 scripts soltos em `scripts/` e 11 dos 20 alvos do `Makefile` apontam para alvos inexistentes.

## Grafo de código

**Existe, sim.** A afirmação anterior desta seção ("não existe grafo de código, inventário gerado nem
branch de contexto") estava errada e custava tokens de todo agente, que partia para `grep` amplo tendo um
índice pronto ao lado. Gerador: `scripts/ai-context/gerar.mjs` + `ai-context.config.json` (README em
`scripts/ai-context/`). Workflow: `.github/workflows/contexto.yml` (push em `main` e a cada 30 min). O
retrato sai em `docs/contexto/codigo/` **na branch gerada `contexto`**, órfã de propósito: nunca abra PR
dela nem a mergeie em `main`.

Leia **antes** de `grep` amplo, sem fazer checkout da branch:

```bash
git fetch --no-tags origin contexto
git show origin/contexto:docs/contexto/codigo/INDEX.md            # como usar + números do dia
git show origin/contexto:docs/contexto/codigo/rotas.json | jq ...  # 17 arquivos no total
```

Por necessidade: `rotas.json` (url → arquivo → hooks → tabelas → edges), `modulos.json`, `hooks.json` e
`logica.json`, `edge-functions.json` (com `verify_jwt`, env lidas e órfãs), `banco.json` (colunas, RLS,
policies, índices, FKs, triggers, drift migration×types), `convencoes.json`, `componentes.json`,
`grafo.json` e `grafo-graphify.json` (grafo por AST), `ferramentas.json`, `scripts.json`, `testes.json`,
`baseline.json`. São arquivos grandes: filtre com `grep`/`jq`, não carregue inteiros.

O outro inventário gerado é `inventario/estado/` (na `main`, publicado pela branch
`automation/inventario-estado`), pelos workflows `inventario-estado-semanal.yml` e `estado-cron.yml`.

Os dois são retratos do **código**; para o banco vivo use o MCP. `docs/agentes/mapa-repo.md` continua
valendo como mapa escrito à mão, e `ESTADO_ATUAL.md` antes de concluir qualquer coisa sobre o banco.
`src/hooks/` tem 504 arquivos planos (`find src/hooks -maxdepth 1 -type f | wc -l`) — procure antes de criar.
