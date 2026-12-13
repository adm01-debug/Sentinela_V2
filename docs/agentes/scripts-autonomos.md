# Scripts autônomos — estado real do repositório

Maquinaria portada de `adm01-debug/Zapp_Web_V2`, onde ela existe como **733 arquivos em `scripts/`
(216 executáveis + 453 suítes de teste)** em 23 pastas, orquestrados por 22 workflows. O objetivo é um só:
manter no repositório um retrato medido do que existe, para que agente de IA não gaste tokens
redescobrindo o projeto nem trabalhe sobre documentação velha.

## As três engrenagens do Zapp Web V2

| engrenagem                                                 | cadência                               | o que regenera                                                                                                                                                                                                                                  | como entrega                                                 | portada aqui?                                                                                                          |
| ---------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **Contexto para IA** (`contexto.yml`)                      | a cada 10 min + push em main           | `docs/contexto/codigo/` (gerador de 923 linhas: rotas, menu, módulos, componentes, hooks, edges, banco, testes, CI, convenções), `docs/contexto/supabase/` (snapshot do banco vivo), `docs/contexto/regras/` (regras de negócio), `00-INDEX.md` | push direto na branch gerada `contexto` (commit `[skip ci]`) | **portado** — `codigo/` (Fase 1) + `supabase/` e `regras/` (Fase 2); só publica `supabase/` com os secrets do Supabase |
| **Inventário do estado** (`inventario-estado-semanal.yml`) | segunda 10:23 UTC                      | `inventario/estado/{banco,rotas,edges}.json`                                                                                                                                                                                                    | PR em `automation/inventario-estado`, só se mudou de verdade | **portado** — os três arquivos (Fases 1 e 2)                                                                           |
| **Sincronia com o banco** (`types-sync.yml`)               | segunda 05:49 UTC + push em migrations | `src/integrations/supabase/types.ts`, `supabase/schema-catalog.json`, `supabase/schema-manifest.json`, `grants-baseline.json`, `known-violations.json`, validados por 3 gates antes de propor                                                   | PR em `automation/types-sync`                                | **não** (Fase 3)                                                                                                       |

Complementos do Zapp: `talkx-status-regen.yml` (placar por PR), `db-live-guard.yml` (contrato do banco de
produção semanal, só leitura, reporta por issue), `settings-guard.yml` (perímetro do GitHub contra baseline
versionado), `branch-hygiene-audit.yml` (branches podáveis, SLA de code scanning), `auto-update-pr-branch.yml`
(fila de merge serial), 40 guards/ratchets em `scripts/ci/` com baselines (`eslint-baseline.json` 680 KB,
`typecheck-baseline.json` 50 KB) e 316 arquivos de auditoria de banco em `scripts/db-audit/` — 209 deles
provas que sobem um PostgreSQL 17 descartável em Docker, nunca tocando produção.

## Fase 1 — portada (esta PR)

| arquivo                                           | origem no Zapp   | estado                                                                                                                |
| ------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| `scripts/ai-context/gerar.mjs`                    | idêntico         | roda sem adaptação; mediu 1829 arquivos, 54 rotas, 56 módulos, 523 hooks, 85 edges, 138 tabelas, 65 arquivos de teste |
| `scripts/ai-context/gerar.unit.mjs`               | idêntico         | 17 testes, todos passando aqui                                                                                        |
| `scripts/ai-context/cenarios.mjs`                 | idêntico         | fuzz do gerador contra repos sintéticos (manual)                                                                      |
| `scripts/inventario/gerar-repo.mjs`               | idêntico         | roda sem adaptação; 85 edges, 47 sem chamador no código                                                               |
| `scripts/inventario/mudou-conteudo.mjs`           | idêntico         | decide se vale abrir PR                                                                                               |
| `ai-context.config.json`                          | adaptado         | só o rodapé de publicação                                                                                             |
| `.github/workflows/contexto.yml`                  | reescrito, 1 job | gera `codigo/` e publica na branch `contexto`; cron `7-59/30` para não colidir com `security-scan` (0 0 * * *)        |
| `.github/workflows/inventario-estado-semanal.yml` | reescrito, 1 job | cron `31 10 * * 1`, PR em `automation/inventario-estado`                                                              |

Como consultar o contexto depois do primeiro run, sem clonar nada:
`https://raw.githubusercontent.com/adm01-debug/Sentinela_V2/contexto/docs/contexto/codigo/INDEX.md`

Nada toca `package.json` nem os workflows existentes: as PRs abertas #90 e #91 mexem nesses arquivos.
Os comandos rodam direto (`node scripts/ai-context/gerar.mjs`), sem script de npm.

## Fase 2 — portada (precisa de credencial para publicar)

1. ~~`scripts/inventario/gerar-banco.mjs` + `banco.sql`~~ → **portado.** `inventario/estado/banco.json`:
   tabelas (colunas, RLS, policies, triggers, tamanho), cron jobs, ledger de migrations, edges
   publicadas vs. as do repo, e `alertas` (tabela com RLS e sem policy, fonte externa que falhou ou
   nunca sincronizou, edge publicada sem código, tabela fora das migrations). Exige
   `SUPABASE_ACCESS_TOKEN`; no workflow semanal o step pula quando o secret falta. Não há
   `supabase/schema-manifest.json` aqui (o Zapp tem): a conferência de origem deriva as tabelas
   esperadas de `supabase/migrations/*.sql` e ignora as partições (`*_partitioned_AAAA_MM`, criadas
   por SQL dinâmico) e o backup do vigia (`_arquivo_*`).
2. ~~`scripts/inventario/gerar-rotas.mjs`~~ → **portado.** `inventario/estado/rotas.json`: as 120 URLs
   de `AppRoutes.tsx` (componente, arquivo, guards, permissão, rota só de dev), o menu do `AppSidebar`,
   e para cada tela os hooks, tabelas, buckets, RPCs e edge functions que ela alcança, mais `problemas`
   (menu sem rota, rota sem arquivo, constante de `ROUTES` morta, import quebrado). Aceita `--check`.
   Foi reescrito para `AppRoutes.tsx` + `constants/routes.ts` + `AppSidebar.tsx`; não existe aqui
   `ViewRouter.tsx`, `lazyViews.ts` nem `navigation.service.ts`.
3. ~~`scripts/supabase_snapshot/snapshot.py`~~ → **portado.** `docs/contexto/supabase/**` na branch
   `contexto` (job `snapshot-banco` do `contexto.yml`): catálogo completo (tabelas, colunas,
   constraints, índices, views, functions, triggers, policies, types, grants, roles), pg_cron, filas,
   storage, vault (só nomes), ledger de migrations com SQL, lints, relacionamentos com ER Mermaid,
   referências de cada função cruzadas com o código, configs da Management API (segredos redigidos) e
   métricas voláteis separadas em `stats.*`/`cron-runs.md` (a saída estrutural é determinística: duas
   coletas seguidas só mudam os voláteis). Duas vias de coleta, sem DSN obrigatório:
   `SUPABASE_DB_URL` (session pooler) ou `SUPABASE_PROJECT_REF` + `SUPABASE_ACCESS_TOKEN` via
   Management API — esta última existe porque o host direto é só IPv6 e a senha do banco pode ser
   rotacionada. Trava de segredo antes de publicar; 111 testes offline (`pytest`).
4. ~~`scripts/regras_negocio/{generate,indice}.py`~~ → **portado.** `docs/contexto/regras/` (07, 10, 11
   - `manifest.json`) e `docs/contexto/00-INDEX.md` (jobs `regras` e `publicar` do `contexto.yml`),
     com `--no-pointer` para não reescrever `AGENTS.md`/`CLAUDE.md` do repo. 20 testes + 138 subtests.
     O índice distingue `ok`, `parcial`, `desatualizado` e fonte ausente.

## Fase 3 — em curso (guards e ratchets)

Da lista de 40 executáveis de `scripts/ci/` do Zapp, os que valem aqui porque este repo tem a mesma
dívida (`npm ci` falhando, 356 erros de `tsc`, 15 arquivos de teste quebrados, workflows vermelhos):

| script                                             | situação                                                                                                                                      |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `lint-ratchet.mjs`                                 | **já existia** (`scripts/ci/`) — a lista acima estava desatualizada                                                                           |
| `typecheck-ratchet.mjs`                            | **já existia**                                                                                                                                |
| `format-ratchet.mjs`                               | **já existia**                                                                                                                                |
| `check-bundle-secrets.mjs`                         | **portado** — roda no job `build` depois do `npm run build`, onde o `dist/` existe. 27 testes do analisador verdes                            |
| `render-workflow-docs.mjs`                         | **portado** — 12 dos 14 workflows ganharam o bloco `# docs:`; `lint.yml` roda `--check` para o README não desatualizar                        |
| `check-edge-error-exposure.mjs`                    | **portado + 11 vazamentos corrigidos** em 9 edges. Job `edge-error-exposure-guard`. 27 testes verdes                                          |
| `implicit-any-ratchet.mjs`                         | **não portado** — o `tsconfig.app.json` tem `noImplicitAny: false`; ligar hoje abre 430 erros em 138 arquivos                                 |
| `check-test-inventory.mjs`                         | **não portado** — depende de `scripts/db-audit/` e `db-guard.yml`, que este repo não tem, e de `.test.ts` em `supabase/functions` (zero aqui) |
| `check-workflow-pins.mjs` + `allowed-actions.json` | **não portado** — exige `.github/toolchain.json` com as versões pinadas; a lista de actions permitidas não existe aqui                        |
| `github-settings-guard.mjs` + baseline             | **não portado** — o script e os testes foram escritos sob medida para o Zapp (fixtures, assinatura de causa, issue de dedupe)                 |
| `commit-msg-lint.mjs`                              | **não portado** — trocar o hook `.husky/commit-msg` (hoje `commitlint`) é decisão de tooling, não desta PR                                    |

`check-claude-md-integrity.mjs` já existe aqui (`scripts/ci/`), portado antes.

### O que o guard de settings encontrou antes de ser descartado

O `github-settings-guard` foi descartado como **script**, mas a medição que ele fez em 07/12/2026 vale
como auditoria e foi corrigida à mão na API:

| item                                          | antes                         | depois                                   |
| --------------------------------------------- | ----------------------------- | ---------------------------------------- |
| branch protection da `main`                   | **inexistente** (404)         | 17 checks obrigatórios, `strict`, linear |
| `allow_merge_commit` / `allow_rebase_merge`   | ligados (commit sem PR)       | desligados; só squash                    |
| `delete_branch_on_merge` / `allow_auto_merge` | desligados                    | ligados                                  |
| `sha_pinning_required`                        | `false`                       | `true` (as 14 actions pinadas por SHA)   |
| secret scanning + push protection             | **desligados** (repo público) | ligados                                  |

Enquanto a `main` não tiver protection, qualquer push direto entra em produção sem passar por check
nenhum — que é o que este guard existia para detectar.

**Efeito colateral, e o que ele ensinou:** ligar `sha_pinning_required` derrubou o CI na hora — 12 workflows
usavam tag móvel (`@v7`) e o runner recusou a ação. Havia também um SHA de mentira herdado
(`e797f83e...e0e0e0e0` para `actions/setup-python`, terminando em `e0e0e0e0`), escondido num job que nunca
chegava ao `setup-python`. Duas lições: **setting do GitHub não entra sem conferir se os workflows vão
passar**, e **SHA copiado de outro workflow precisa ser validado na API** antes de ser reusado.

## Armadilhas medidas neste repo (não repetir)

- `.lintstagedrc` cobria só `*.{ts,tsx}` e `*.{json,md}`: `*.mjs` e `*.yml` passavam sem formatação e o
  `format-ratchet` do CI reprovava depois. O hook foi alinhado ao que o CI exige.
- O `render-workflow-docs` grava `docs/ci/README.md`; se a saída não passar pelo prettier, o
  `lint-staged` realinha no commit e o `--check` seguinte acusa divergência sem ninguém ter editado
  workflow. O gerador agora formata antes de gravar.
- O coletor de rotas só reconhecia `ROUTES.X` como uso de uma constante. Mas o `AppRoutes` registra
  muitas telas por caminho literal (`path="/time-clock"`), então 17 telas **publicadas e funcionando**
  apareciam como "constante de rota morta". Agora o coletor também aceita o caminho como string
  literal; das 19 pendências iniciais sobraram só as 3 rotas `/dev/*` (intencionais, fora do bundle).
- `EMPLOYEE_EDIT` e `REPORT_CREATE` apontavam para telas que nunca existiram. Editar colaborador é
  feito pelo `EmployeeEditDialog` dentro do detalhe, e criar relatório vai para `/reports/custom`.
  As duas constantes foram removidas em vez de duplicar o fluxo.
- 25 hooks declaram `useMutation` e nenhum arquivo os importa pelo caminho. Desses, 7 realmente não têm
  consumidor: `useGeofences`, `useInternetAccess`, `useMonitoringSettings`, `useRateLimitSettings`,
  `useScheduledReports` e `useTeams` são CRUD canônico, mas cada tela correspondente (GeofencingPage,
  InternetAccessPage, RateLimitDashboardPage, ScheduledReportsPage, TeamsPage) usa um hook `*Page`
  concorrente que faz o mesmo com estado próprio. Não é trabalho inacabado: é a segunda versão do mesmo
  hook. `useSoftDelete` e `useDuplicate` são utilitários genéricos. Ligar o canônico exigiria reescrever
  cinco telas funcionais — churn sem ganho, registrado aqui para não virar "achado" de novo.
- `analyticsService` devolvia número fixo (produtividade `78`, horas `6.5`, usuários `42`) e listas
  vazias. As quatro telas de Analytics (visão geral, aplicações, produtividade, tendências) exibiam
  informação inventada. Agora o serviço agrega `productivity_logs` (tempos produtivo/improdutivo/neutro
  e `apps_used`) e agrupa por colaborador via `employees.department`. A projeção de tendência só é
  calculada com 3+ meses de dado — sem base, devolve lista vazia em vez de inventar previsão.
- 500 arquivos em `src/hooks`, 347 sem consumidor. Só **24** desses tocam o banco; o resto é utilitário
  genérico (`useBoolean`, `useBreakpoint`, `useClickOutside`, `useClock`...). Antes de tratar um hook
  órfão como pendência, filtre por `.from(`. Dentro dos 24, `useRoles`, `useFeatureFlags` e
  `useBuscaFulltext` são versões superadas: `RolesPage` usa `useRolesWithPermissions` + CRUD,
  `FeatureFlagsPage` usa `useFeatureFlagsPage` (rota `/admin/feature-flags` ativa) e `EmployeesPage`
  filtra por `EmployeeFilters` nativo.
- 6 widgets de dashboard (`NotificationsWidget`, `SystemStatusWidget`, `QuickTasksWidget`,
  `UpcomingEventsWidget`, `RecentActivityWidget`, `RecentViolations`) estão prontos, em inglês e sem
  consumidor. Não foram ligados por falta de dado real por trás: `SystemStatusWidget` espera
  `latency`/`uptime` por serviço e o projeto não tem tabela nem endpoint de health. O dashboard já cobre
  o mesmo assunto com `DashboardAlertsCard`, `DashboardActivityCard` e `useNotifications`.
- `src/components/ui/Cards.tsx`, `InfoCard.tsx`, `Cards/StatsCard.tsx` e `ui/MetricTrend.tsx` são
  biblioteca de variantes visuais sem uso. O `StatCard` canônico (`src/components/StatCard.tsx`) já
  faz count-up, trend e skeleton, e `ui/StatCard.tsx` é só um adaptador marcado `@deprecated`.
- `UnifiedMFAPanel` estava órfão e o `MFAStatusTab` mandava para `/settings?tab=security`, onde **nada**
  montava o `MFAEnroll`: o botão "Configurar MFA" não funcionava. Antes de dar a tela por pronta, confira
  se o destino do `navigate()` existe de verdade — botão que navega para tela inexistente passa em teste
  e falha com o usuário.
- `src/services/analyticsService.ts` era fachada com número inventado (`productivity: 78`) alimentando as
  4 telas de Analytics. **Serviço que devolve literal constante no `return` não é stub a terminar depois:
  é dado falso na tela.** A conferência de órfãos por nome não pega isso; é preciso abrir cada método.
- Varredura de órfão por `grep "pasta/Nome"` dá falso positivo em import relativo (`./Nome`). `KnownDevicesPanel`,
  `MFAStatusTab`, `SessionHistoryTab` e `IPWhitelistManager`/`GeoBlockingManager` acusavam órfão e estão
  montados no `UnifiedSecurityPanel`. Busque só o nome do símbolo e descarte o barrel `index.ts`.

- `scripts/ci/orphan-guard.mjs` é guard **real**, não decorativo: resolve `./`, alias `@/`, barrels e
  `import()` dinâmico, congela a dívida em `orphan-baseline.json` e falha para arquivo novo órfão.
  Prova empírica do fix do MFA: com o import no painel, baseline = 575; sem ele, 576. Ao ligar um
  componente, rode `--update-baseline` — o baseline só encolhe (esta vez 600 → 575).
- `ci.yml:54` roda `npm run bundle-check` no job `quality`, e `scripts/check-bundle-size.sh:4` soma
  **todos** os `.js` com `du -cb` contra um teto fixo de 5.000.000. O teto foi gravado em 09/11 quando
  o repo tinha 3,8 MB. Os chunks lazy (`xlsx` 420 KB, `vendor-charts` 507 KB, `vendor-pdf` 431 KB,
  `html2canvas` 199 KB) nunca coexistem na memória mas entram na conta. Medir antes de reagir:
  caminho crítico = soma dos `.js` referenciados no `dist/index.html`. Tentar tirar o `xlsx` do import
  estático rendeu **−97 bytes** (o bundler já o separava) — revertido.
- `desktop-build.yml`: `electron-builder --mac --arm64` **soma** a arquitetura a
  `build.mac.target[].arch` do `desktop-agent/package.json` (`["x64","arm64"]`). Saem dois DMGs, eles
  disputam o mesmo mount e `hdiutil detach` falha depois de o instalador pronto. Use
  `--config.mac.target=dmg`, que substitui o bloco em vez de somar.
- `concurrency` com `${{ github.head_ref || github.ref_name }}` coloca push e pull_request no **mesmo
  grupo**. Com `cancel-in-progress: true` os dois runs se cancelam (25 runs medidos: 14 cancelados).
  Inclua `github.event_name` no grupo.
- No painel da PR, run cancelado aparece como `X`, igual a falha. Antes de caçar bug em job vermelho,
  confira `.conclusion` pela API do job: `cancelled` não é `failure`. `gh run view --log-failed` devolve
  vazio para run cancelado.

## Armadilhas medidas no Zapp (não repetir)

- `contexto.yml` sai **verde sem o banco**: sem o secret o job do snapshot só avisa e mantém o retrato
  antigo. Se portar a Fase 2, trate secret ausente como falha em `workflow_dispatch`.
- Push direto em `main` para artefato gerado é recusado (GH006): por isso `types-sync`,
  `talkx-status-regen` e `inventario-estado-semanal` entregam por PR e só a branch `contexto`
  recebe push.
- `HUSKY: '0'` no step do `create-pull-request`: o hook `pre-push` bloqueia o push interno da action.
- 23 dos 40 guards do Zapp só rodam pelo passo-glob `node --test scripts/ci/*.unit.mjs`; 3 não rodam
  em lugar nenhum. Guard sem acionador é documentação, não gate.
