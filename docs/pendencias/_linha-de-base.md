# Linha de base - estado real de Sentinela_V2

Atualizado em 2026-11-25 (sessao autopilot - as 38 edge functions sem chamador
saíram do repo (**50 pastas**) e de produção, `cron.job` lido pela primeira vez -
**6 jobs ativos** - e o CI ganhou a guarda de gate + o ciclo `estado-cron.yml`).
Antes: 2026-11-24 (sessao autopilot - guardas de encoding e de contrato de
dados #273/#274, rate limit e retry_count das edges #275, guarda do rate limit
#276). Antes: 2026-11-22 (migrations automaticas no deploy #222/#227/#228,
MFAGuard #229, orfaos #223, mcp-query sem proxy admin #221), 2026-11-21
(contratos front<->banco #189-#193, varredura dos 332 selects, auditoria do
Deploy #194, OrgChart #195).
Todo item listado foi verificado com evidencia real (banco, RPC, edge function ou
merge). Estrategia: nenhum trabalho parcial de agente de IA e descartado; item
parcial e continuado ou registrado com dono.

## Banco de dados (projeto jgnmwvzephsozsqmcpzb)

| Item                                                        | Estado                   | Evidencia                                                        |
| ----------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------- |
| Migration #168 entity_versions (view latest_versions)       | APLICADA e validada      | View existe; anon sem leitura; SELECT autenticado OK             |
| whatsapp_templates + whatsapp_config (RLS ON, triggers)     | APLICADA e validada      | CRUD real (insert/update/delete) OK; REST 404 -> 200             |
| Migration #182 whatsapp_config provider Evolution (aditiva) | APLICADA e validada      | Colunas provider/evolution_api_url/evolution_instance_* existem  |
| RLS whatsapp_config (3 policies admin)                      | VIGENTE                  | pg_policies: INSERT/UPDATE/SELECT so has_role(admin)             |
| supabase_migrations.schema_migrations                       | 122/122 alinhado ao repo | Zero divergencia nas duas direcoes (auditoria 2026-11-22)        |
| get_user_permissions / has_permission / has_role            | EXISTEM no banco         | EXECUTE anon REVOGADO (PR #175); authenticated/service_role OK   |
| entity_versions INSERT endurecido (PR #179)                 | APLICADO e validado      | anon 401; autenticado 201; changed_by alheio 403                 |
| check_permission                                            | NAO existe (0)           | Migration granular_roles nunca aplicada (ou drop); front nao usa |

## Edge functions

| Item                        | Estado                                      | Evidencia                                               |
| --------------------------- | ------------------------------------------- | ------------------------------------------------------- |
| send-whatsapp               | DEPLOYADA v2 (roteador dual Meta/Evolution) | invoke POST: resposta do codigo novo                    |
| sync-whatsapp-templates     | DEPLOYADA (46 no total)                     | invoke antes 404 -> agora 401 sem auth                  |
| award-gamification-points   | CORRIGIDA (#275)                            | rate limit inoperante; E2E: 10x401 e 11o POST 429       |
| Contrato de colunas (views) | CORRIGIDO (7 edges, PR #188)                | 156 pares tabela/coluna cruzados com information_schema |
| generate-insights           | CORRIGIDA (401 em 100% das chamadas)        | getUser() sem token -> valida em /auth/v1/user; 200     |
| escalate-dispute-sla        | GATE ATIVO via x-cron-secret                | Cron re-agendado com header x-cron-secret               |
| expire-recordings           | GATE ATIVO via x-cron-secret                | Cron re-agendado com header x-cron-secret               |
| slack-mttr-monitor          | GATE ATIVO via x-cron-secret                | Cron re-agendado com header x-cron-secret               |
| slack-weekly-digest         | GATE ATIVO via x-cron-secret                | Cron re-agendado com header x-cron-secret               |

## Contratos front <-> banco (varredura 2026-11-21)

Cruzamento dos **332 selects** do front (`src/**/*.{ts,tsx}`) e dos **writes**
contra `pg_class`/`pg_attribute`/`pg_attrdef` do projeto `jgnmwvzephsozsqmcpzb`.

| Correcao                                                        | Estado              | Evidencia                                                                   |
| --------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------- |
| export-data aceita contrato do front e exige auth (#189)        | MERGEADA            | CI verde; 401 sem token, 200 com token                                      |
| generate-report aceita os 3 contratos do front (#190)           | MERGEADA            | CI verde; status generating/completed/failed                                |
| get-employee-timeline e notify-new-device validam payload(#191) | MERGEADA            | 400 com payload invalido em vez de 500                                      |
| 4 selects do front alinhados ao schema (#192)                   | MERGEADA            | useDeviceStats/useGamificationPage/useRateLimitLogs/OrgChart                |
| 6 hooks de write alinhados ao schema (#193)                     | MERGEADA            | points_history/employee_points/agent_keys/message_templates/live_view_audit |
| OrgChartPage departments.company_id removido (#195)             | ABERTA (CI rodando) | `departments` nao tem company_id; pagina dava 400 no load                   |

Semantica real confirmada (nao existe no banco):

- `points_history`: `action_type`/`description` (nao `reason`).
- `employee_points`: `current_streak`/`longest_streak` (nao `best_streak`), sem
  `current_week_points`/`current_month_points`.
- `agent_keys`: `agent_key`/`key_name` (nao `key`/`name`).
- `message_templates`: `template_type`/`body`/`channel` (nao `type`).
- `profiles`: so `id, email, full_name, created_at, updated_at` — sem `name`,
  `role`, `is_active`, `avatar_url`. Papel vive em `user_roles`.
- `badges`: `points_required` (nao `points`).
- `live_view_audit`: `session_id, company_id, event, payload` (sem `decided_at`).
- `departments`: sem `company_id`.

Hooks com select em tabela inexistente (**mortos**, 0 imports a partir de paginas
— nada em producao afetado): `useAppConfig` (`app_config`), `useFeatureFlags`
(`feature_flags`), `useRateLimitDashboardPage`/`useRateLimitSettings`
(`rate_limit_settings`), `useSubscription` (`subscriptions`),
`useWhatsAppSettings` (`whatsapp_settings`).

## Edge functions

Hooks de front chamando edge inexistente: **nenhum** (34 invokes distintos, todos
com diretorio em `supabase/functions`).

## Deploy / producao

| Item                         | Estado                    | Evidencia                                                        |
| ---------------------------- | ------------------------- | ---------------------------------------------------------------- |
| Site sentinela-v2.vercel.app | NO AR, todas as rotas 200 | Rewrite do SPA no `vercel.json` (#246); antes so `/` abria       |
| Workflow Actions "Deploy"    | VERDE (auditoria)         | #194: passa a auditar o deployment Production em vez de publicar |
| Job `migrate` do Deploy      | VERDE, aplica DDL sozinho | #222 + #227 + #228: `supabase db push --remote --include-all`    |
| Deployment Protection Vercel | DESLIGADA                 | sso/password/fork protection off; o dominio servia login Vercel  |
| Variaveis `VITE_*` da Vercel | CRIADAS em Production     | `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (#246)     |
| Secret `SITE_URL` Supabase   | CRIADO                    | Sem ele o fallback hardcoded era a unica fonte                   |

### Producao estava quebrada e ninguem sabia (fechado em 261122, #246)

Tres falhas independentes deixavam o app inutilizavel no ar, todas invisiveis
para o CI porque o CI builda local com `.env`, nao em producao:

1. **Nenhuma rota alem da home abria.** Sem `vercel.json`, a Vercel tratava
   `/login`, `/reset-password` e `/dashboard` como arquivos estaticos e
   devolvia **404**. O link de recuperacao de senha do e-mail caia em 404.
   Corrigido com `rewrites` para `/index.html`.
2. **O bundle usava `placeholder.supabase.co`.** O projeto Vercel nao tinha
   nenhuma variavel `VITE_*`, entao `client.ts` caia no fallback e o app nao
   autenticava nem consultava. Corrigido criando as duas variaveis.
3. **O dominio principal servia a tela de login da Vercel.** O
   `sentinela-v2-juca1.vercel.app` estava com Deployment Protection ligada —
   e era ele o `site_url` do Auth e o fallback do `send-password-reset`.

Prova depois do fix: `/`, `/login`, `/reset-password`, `/dashboard`,
`/employees`, `/compliance`, `/admin/users` -> **200**; chunk `client` contem
`jgnmwvzephsozsqmcpzb` e **zero** `placeholder.supabase.co`; `POST /auth/v1/recover`
com `redirectTo` canonico -> **200**; deploy run `45060799459`, jobs
`migrate`/`deploy-functions`/`verify-production-deploy` **success**.

### Migrations automaticas no deploy (fechado em 261122)

O merge que toca banco **nao fica mais so no GitHub**. O job `migrate` do
`Deploy` roda em todo push para `main`, aplica o que falta e registra em
`supabase_migrations.schema_migrations`.

Secrets criados nesta rodada: `SUPABASE_ACCESS_TOKEN` (Management API) e
`SUPABASE_DB_PASSWORD`.

Duas correcoes depois do merge, ambas provadas em producao:

1. `db push` sem flag ia para o **stack local** (`127.0.0.1:54322`) e morria com
   `ECONNREFUSED`. Corrigido com `--remote` (#228). `--linked` tambem funciona
   mas emite deprecacao para a v4.
2. `setup-cli` com `version: latest` consulta a API do GitHub e o runner
   estourou rate limit ("Failed to resolve latest Supabase CLI release"). A
   versao agora e fixada no workflow (#230).

Prova: run `45027956442`, job `migrate: success`, log
`Remote database is up to date.` Repo e banco: 122 migrations de cada lado,
zero divergencia nas duas direcoes.

## Edge functions e crons (auditoria 2026-11-21, PR #187)

| Item                                     | Estado                           | Evidencia                                                                                                                                                       |
| ---------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5 tabelas usadas por edges ativas        | CRIADAS (RLS ON, anon bloqueado) | sensitive_keywords/productivity_metrics/report_logs/rate_limit_alerts/sync_logs: REST 200 com service key, 42501 com anon                                       |
| health-check bucket                      | CORRIGIDO                        | usava bucket `screenshots` (inexistente) -> `violation-screenshots`; status `degraded` -> `healthy`                                                             |
| send-scheduled-report                    | CORRIGIDO                        | coluna inexistente `last_run` -> `last_run_at`; falta de token no `getUser()` + `verify_jwt` -> E2E `{"success":true}`                                          |
| process-violation-alert notified_admin   | CORRIGIDO                        | marcava `true` mesmo com envio de e-mail falhando; agora so com envio OK (violacao de teste ficou `false`)                                                      |
| Crons slack-mttr-monitor / weekly-digest | CORRIGIDO                        | auth ausente no cron -> 12x401/24h; recriados com `Authorization`; manual -> 200                                                                                |
| Colisao de slot nos crons                | CORRIGIDO                        | 3 jobs em todo `:15`; expire-recordings estourava timeout de 5000ms. Escalonado (5,35 / 20 / */15) com timeout 30s. Ciclo real `20:15`/`20:20` -> 200, zero 401 |

## Faltantes / bloqueios

- Rodar `whatsapp_config`: tabela existe e RLS vigente, mas sem credenciais reais
  (Meta ou Evolution GO) nao ha prova de envio ao vivo.
- Secrets ausentes no projeto: `RESEND_API_KEY`, `SLACK_WEBHOOK_URL`,
  `LOVABLE_API_KEY`, `MAPBOX_PUBLIC_TOKEN`, `FCM_SERVER_KEY`, `TURN_CREDENTIALS`.
  Sem eles os canais correspondentes falham (e-mail de alerta, Slack, OCR de
  screenshot, mapa, push mobile, TURN).

  **Remedido em 18/12/2026.** Medi a lista inteira em `GET /v1/projects/{ref}/secrets`:
  estao configurados 15 (`DP_*`, `PROMO_GIFTS_*`, `SINGU_*`, `MCP_SECRET`,
  `SITE_URL`, `SUPABASE_*`) e os 6 acima seguem ausentes. Nenhum deles produz
  falha silenciosa: cada funcao que os consome ja chama `credencialAusente()`
  (`_shared/env.ts:45`) e devolve o motivo do canal nao estar configurado —
  `notify-new-device`, `slack-notify`, `ocr-screenshot`, `get-mapbox-token`,
  `notify-dispute-decision` e `live-view-agent`. Ou seja, o pendente e
  **credencial de terceiro** (dominio Resend, workspace Slack, conta Mapbox,
  projeto Firebase, servidor TURN), nao codigo: so o dono pode contratar/emitir.
  `get-mapbox-token` **saiu desta lista em 24/12/2026**: o mapa de geofence
  (`GeofencingPage.tsx:284` → `GeofenceOccupancyMap.tsx:50`) já chama a função, e
  sem o token o mapa cai no OSM funcionando (`src/lib/map/tileProvider.ts:35`).
  Falta a credencial, não o código.

- ~~Anon key legada (JWT) embutida inline nos comandos de `cron.job`~~ **CORRIGIDO
  em 12/12/2026** pela migration `20261212233000_cron_secrets_fora_do_job.sql`.
  Medido no banco antes do fix: os 8 jobs (32..39) tinham de 373 a 410 caracteres
  de comando e carregavam **dois** segredos literais — o `x-cron-secret` e a secret
  key do projeto em `apikey`/`Authorization`. Agora o comando le
  `public.cron_secrets` em tempo de execucao (o job roda como `postgres`, owner da
  tabela) e o `Authorization` duplicado saiu. A chave que sobra no `apikey` e a
  publicavel, guardada no cofre como `public-apikey`; ela nao e segredo (vai no
  bundle do front) e so serve para passar o gateway — provado em producao que ela
  responde 200 mesmo nas funcoes com `verify_jwt = true`, porque o gate real e o
  `x-cron-secret`.
- Hooks que esta lista chamava de "codigo morto" (remedido em 09/12/2026): **5 dos 6
  tem consumidor em tela registrada** - `useSubscription` em `BillingSettingsPage`
  (`/settings/billing`), `useAppConfig` em `admin/AppConfigPage`, `useScheduledReports`
  em `ScheduledReportsPage`, `useSessionManager` em `SessionDevicesPanel`
  (`SecuritySettingsPage`) e `usePWAPushNotifications` em `BrowserPushCard`
  (`NotificationSettingsPage`). As tabelas **existem em producao**, medidas em
  `pg_class`: `app_config` (15 colunas), `subscriptions` (11), `scheduled_reports`
  (13), `user_sessions` (8), `push_subscriptions` (7), `rate_limit_settings` (9),
  `feature_flags` (8); `whatsapp_settings` existe em `types.ts`. **Nao apagar essas
  telas** - a afirmacao anterior de que as tabelas nao existiam estava errada.
  A unica duplicata real e `useRateLimitSettings`, sem consumidor: a tela
  `RateLimitDashboardPage` usa `useRateLimitDashboardPage`, que le a mesma tabela.
- Workflow Deploy: verde no run 45317165963 (commit fee6687be) - migrate,
  deploy-functions e verify-production-deploy todos success; rotacao do
  VERCEL_TOKEN nao e mais bloqueio observado.
- `deno check` roda no CI desde 2026-11-24 (job `deno-typecheck-ratchet`, Deno
  2.9.8 fixado): o baseline `scripts/ci/deno-check-baseline.json` congela os 49
  erros de tipo das 33 edge functions auditadas (88 verificadas); erro NOVO
  quebra o job. Dois desses 49 eram bugs reais e silenciosos (corrigidos na
  #275); o rate limit tambem tem guarda estatica (#276). O resto e ruido de
  tipos (`catch unknown`, genericos do supabase-js, `new Date(null)` em coluna
  NOT NULL), congelado — nao corrigido.
- Deploy das migrations/edge por PR futura conforme regra 8 (DDL/deploy).

- **`deno-behavior-tests` / `deno-contract-tests` vermelhos por CDN, nao por codigo
  (medido em 18/12/2026).** O job do run 50201713156 morreu em 7s com
  `Integrity check failed for remote specifier` do `deno` (exit 10) comparando
  `https://esm.sh/tslib@2.8.1/denonext/tslib.mjs`: hash servido
  `c38da5dd...` contra `ebce3cd5...` gravado no `deno.lock`. Nenhuma edge
  function foi tocada pela PR — o `esm.sh` passou a servir conteudo diferente para
  o mesmo specifier. Rerun do mesmo commit (sem mudar uma linha) ja deu verde em
  runs anteriores, o que confirma a causa externa. Enquanto isso durar, a saida e
  reexecutar o job; so regravar o `deno.lock` quando o hash novo estiver estavel,
  senao o lock vira alvo movel.

- **"Supabase Preview" verdo so no papel errado (medido em 18/12/2026).** O check
  nao e _required_ na `main`. A branch de preview do projeto aponta para outro
  projeto Supabase (`jgvzactcawukdpyxfcuf`), que nasceu com **16 tabelas** e um
  ledger de 12 migrations **vazias** (`name` = UUID, sem SQL) de 17/12/2025 —
  nenhuma das 183 migrations do repo. Produção tem as mesmas 183 versoes com nome
  real. Ou seja, a preview roda migrations contra um banco vazio e qualquer
  migration que dependa do schema real vai falhar la, sempre. Para o Sentinela a
  preview nao valida nada; o estado real e medido por
  `schema-drift-guard`/`sql-behavior-tests` e pelas consultas diretas.

## Auxiliares orfaos

- sql/create_missing_rpcs.sql: nao referenciado por codigo/script; funcionalidade
  (has_role) ja existe em producao. Pode ser descartado ou movido para docs.

## Orfaos com destino definido (2026-11-22)

Varredura de `src/components` + `src/pages` contra as rotas e imports de
`src/routes/AppRoutes.tsx`. Numero real: **132 componentes** sem import (o
inventario anterior de 226 estava inflado) e **1 pagina** sem rota.

### Paginas

| Arquivo                            | Situacao             | Destino                            |
| ---------------------------------- | -------------------- | ---------------------------------- |
| `pages/dashboard/DashboardTooltip` | Sem rota, sem import | Manter como auxiliar de tipografia |

As 3 paginas antes tratadas como orfas **nao sao**:

- `/admin/telemetria` -> `AdminTelemetriaPage` renderiza `TelemetryComponents`
  e `TelemetryTable`.
- `SettingsPage` e alias de `Settings`.

### Componentes com acesso a dados

| Componente                | Por que nao foi integrado                                      |
| ------------------------- | -------------------------------------------------------------- |
| `UserMenu`                | Duplica o menu do `Header`; dois menus na mesma tela           |
| `MFAVerify`               | **INTEGRADO** via `MFAGuard` no login (PR #229)                |
| `SessionPlayback`         | Duplica `SessionRecordingsPage`, que ja esta em rota           |
| `SimulateViolationButton` | Semeia violacao de demonstracao; nao deve existir em producao  |
| `LiveViewCard`            | **INTEGRADO** na secao de equipe de `MonitoringPage` (PR #223) |
| `KeystrokeActivityCard`   | **INTEGRADO** na secao de equipe de `MonitoringPage` (PR #223) |
| `ProductivityCard`        | **INTEGRADO** na secao de equipe de `MonitoringPage` (PR #223) |
| `ScreenCapturesCard`      | **INTEGRADO** na secao de equipe de `MonitoringPage` (PR #223) |

Os 4 cards foram colocados numa secao de equipe, e nao dentro do painel de um
funcionario, porque consultam os ultimos registros de todos os funcionarios
(`limit(10)` sem filtro de nome).

Restam 123 componentes de apresentacao sem import. Nenhum acessa dados; sao
blocos de UI (cards, badges, skeletons) que nao foram ligados a nenhuma tela.
Ficam no repositorio como biblioteca, sem impacto em producao.

## mcp-query (resolvido 2026-11-22)

| Item                         | Estado                                                           |
| ---------------------------- | ---------------------------------------------------------------- |
| Codigo-fonte versionado      | SIM - `supabase/functions/mcp-query/index.ts` (PR #221)          |
| Proxy `admin` (service_role) | **REMOVIDO do bundle em producao** (deploy 2026-11-22)           |
| Auth                         | Header `x-mcp-secret` = env `MCP_SECRET`; 401 em todos os demais |
| Bloqueio de SQL destrutivo   | `DROP                                                            | TRUNCATE | ALTER SYSTEM | RESET ALL` -> 400 |
| `exec_sql`                   | EXECUTE so para service_role                                     |

Prova do deploy: bundle de `functions/mcp-query/body` extraido em 22/11/2026
tem 0 ocorrencias de `body.admin` e `admin.path` (antes tinham 17 ocorrencias de
`admin`); POST sem header e com header errado retornam 401, inclusive no
payload `{"admin":{...}}`.

Consumidor (revisado em 27/11/2026): **nenhum dentro do repositorio**. Grep em
`origin/main` por `mcp-query`, `x-mcp-secret` e `MCP_` so encontra esta
documentacao; nao ha cliente no `src`, script ou workflow. Producao segue no ar
por decisao do dono (uso externo de automacao) — remover a funcao publicada e
acao de regra 8.

## Seguranca / 2FA (fechado em 261122)

`MFAVerify.tsx` e `useMFAStatus()` existiam e funcionavam, mas **nenhum codigo
checava o AAL da sessao**. Na pratica: quem cadastrava um fator continuava
entrando so com a senha. Agora `src/guards/MFAGuard.tsx` envolve o `MainLayout`
e pede o codigo quando `nextLevel === 'aal2'` e `currentLevel !== 'aal2'`.

- `auth.mfa_factors` = **0 linhas** em producao: ninguem tem fator, o guard
  libera todo mundo. Risco de lockout ao religar: zero.
- Falha **aberta** em erro da Auth API (documentado no codigo): prender todos
  por indisponibilidade e pior que o risco coberto, e o RLS continua valendo.
- Testes: `src/test/mfa-guard.test.tsx`, 4 casos (sem fator, AAL1 com fator,
  AAL2, erro da API).

Divida conhecida de seguranca (baixa prioridade, `anon` sem EXECUTE):
`log_activity`, `auto_log_activity` e `record_violation_action` sao
`SECURITY DEFINER` sem `SET search_path`. **CORRIGIDO em 12/12/2026**:
`record_violation_action` nao existe mais em producao, `audit_trigger_func`
tambem estava sem `search_path` e as tres restantes receberam `search_path`
fixo em `public` na migration `20261212230000_search_path_security_definer.sql`
(68 das 71 funcoes `SECURITY DEFINER` de `public` ja estavam corretas).

## Proximos passos registrados

1. Homologar WhatsApp E2E: falta `EVOLUTION_INSTANCE_TOKEN` (GO do Zapp) ou
   credenciais Meta reais em `whatsapp_config`; sem isso o envio real nao pode
   ser provado.
2. ~~As 38 edge functions que existem no repo e nao existem em producao sao
   codigo morto~~ **OBSOLETO — ver "Functions x producao x gates (medido 23/11,
   22h45)" no fim deste documento**: as 88 pastas de `supabase/functions`
   respondem em producao (nenhuma 404). O que existe e um outro conjunto: 38
   funcoes publicadas que **nenhum arquivo deste repositorio referencia**.
   Decidir se remove ou se mantem como plano futuro. **DECIDIDO E EXECUTADO em
   25/11/2026**: as 38 foram removidas do repo (#305) e de producao (prune +
   confirmacao HTTP 404); `cron.job` foi lido antes (6 jobs, nenhum apontava para
   elas) — ver a nota datada na secao "Functions x producao x gates". O guarda do
   CI (`edge-gate-guard`) passou a exigir gate em toda funcao nova.
3. Bancos de rota: manter ratchets dos CI zerados a cada merge.
4. PolicyGate — **RESOLVIDO E NO AR** (banco + codigo na main).

   Por que trancava (PR #223, revert 75596b2b5): a RLS de SELECT de
   `policy_acknowledgments` e `has_role(auth.uid(),'admin')` e a tabela **nao
   tinha `user_id`** — so `employee_name`, texto livre. Usuario comum
   consultava, recebia vazio, caia em "Acesso Bloqueado".

   Aplicado em producao nesta sessao (migration `20261122140000`):
   - coluna `user_id` + indice `(user_id, acknowledged_at desc)`;
   - backfill dos registros antigos por email/nome;
   - RPC `my_policy_acknowledgment_status()` `security definer`, `search_path`
     fixo, EXECUTE so para `authenticated` — **anon recebe 401** (verificado);
   - insert passa a exigir `user_id = auth.uid()` quando ha sessao.

   `PolicyGate.tsx` foi reescrito para consultar a RPC e e **fail-open**: erro,
   excecao, retorno vazio ou `uid` nulo liberam o acesso. Um gate de
   conformidade nunca pode virar lockout.

   **Mergeado e no ar**: #239 (`d5ef6cbbb`) + #240 (`1ff674904`), deploy
   45052923004 com os 3 jobs verdes. Homologado E2E na main final com JWT de
   usuario comum: RPC `false` -> INSERT `201` -> RPC `true`
   (`last_acknowledged_at: 2026-11-22T18:06:22`). Banco restaurado depois
   (0 aceites, 2 usuarios).

   Bug corrigido na #239 (commit 2be63c533): o `PolicyAcknowledgmentDialog` inseria
   o aceite **sem `user_id`**, mas a RPC filtra por ele. O funcionario aceitava,
   o registro ficava anonimo e o gate continuava bloqueando para sempre. Agora o
   insert grava `user_id: user.id`, e ha teste de regressao que falha sem o fix.

   Homologado E2E em producao com JWT real de usuario comum (usuario temporario
   sem role admin, criado e removido na mesma sessao): RPC `false` antes, INSERT
   `201`, INSERT com `user_id` alheio `403`, RPC `true` depois
   (`last_acknowledged_at: 2026-11-22T17:33:16`). Banco restaurado:
   0 aceites, 2 usuarios.

   Bug corrigido de passagem: a foto do aceite usava `getPublicUrl()` num bucket
   privado (`acknowledgment-photos`), gravando URL que nunca abria — agora
   `createSignedUrl` (#238, ja na main).

---

## Auditoria de hooks e rotas orfaos (23/11)

### Bug real corrigido — regras de alerta usavam a tabela errada

`AlertRulesPage`, `AlertRuleCreatePage` e `useAlertRules` operavam sobre
`application_rules`, que e o **catalogo de aplicativos** (`name`, `category`
productivity|communication|entertainment|development|other, `status`
allowed|blocked|monitored). A tela `/alerts/rules` gerenciava aplicativos em vez
de regras de alerta; o sistema real (`violation_rules`) nunca aparecia na UI.

Corrigido na #256 (`ac2d34c`): passa a usar `violation_rules` com o enum real
`violation_rule_type` (`blocked_site`, `blocked_keyword`, `blocked_app`,
`blocked_file_extension`, `work_hours`), `severity`, `is_active`,
`notify_admin`/`notify_employee`. Sem DDL — a tabela e as policies de admin ja
existiam.

O mesmo PR implementou o download real em `ReportList` (antes um
`toast.info('sera implementado em breve')`).

### Hooks `use*Page.ts` orfaos — escritos contra schema inexistente

15 hooks de pagina nao sao importados por nenhuma pagina. A causa nao e
esquecimento: foram escritos de um plano de melhorias que nunca existiu no banco,
entao **ligar em UI produz 400/PGRST204 do Postgres**.

| Hook                        | Divergencia                                                                                                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useViolationRulesPage`     | enum proprio `app/url/keyword/time/geofence/idle/usb/print`; o enum real nao tem `geofence`/`idle`/`usb`/`print`                                                                       |
| `useMessageTemplatesPage`   | categorias `notification/alert/reminder/...`; `template_type` e consumido por `sync-whatsapp-templates` no vocabulario WhatsApp — sobrescrever quebraria a sync                        |
| `useMonitoringPoliciesPage` | inventa modelo "policy"; `monitoring_settings` e chave/valor (`setting_key UNIQUE` + `setting_value jsonb`, 4 linhas seed)                                                             |
| `useRateLimitDashboardPage` | `rate_limit_logs` tem policy `"Service role only" USING (false)` — admin nao le, dashboard mostraria zero para sempre. `rate_limit_settings` existe na migration mas nao em `types.ts` |

Decisao: **nao ligar** nenhum deles sem antes portar o hook para o schema real.

> **Revisado em 17/12/2026 — esta tabela nao vale mais.** Os hooks foram portados
> para o schema real e ligados nas telas:
>
> | Hook                        | Estado medido em 17/12                                                                                                                                                                                                                          |
> | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
> | `useViolationRulesPage`     | **ligado** — consumido por `ViolationRulesPage`                                                                                                                                                                                                 |
> | `useMonitoringPoliciesPage` | **ligado** — consumido por `MonitoringPoliciesPage`                                                                                                                                                                                             |
> | `useRateLimitDashboardPage` | **ligado** — consumido por `admin/RateLimitDashboardPage.tsx:58` e por 7 testes em `src/test/rate-limit-escopo-empresa.test.tsx`. O bloqueio citado abaixo ("admin nao le") foi resolvido: a tela le e escreve, com create/update/delete/toggle |
> | `useMessageTemplatesPage`   | **removido** (#666) — a API de CRUD era inferior a `useMessageTemplates` (8 funcoes). A unica parte util, o catalogo de variaveis, foi levada para `admin/MessageTemplatesPage.tsx`                                                             |
>
> A afirmacao "`rate_limit_settings` existe na migration mas nao em `types.ts`"
> tambem caiu: a tabela esta em `src/integrations/supabase/types.ts:5923`.
>
> Sobraram **296 hooks sem consumidor** em `src/hooks/` (de 504 arquivos). Nao sao
> features incompletas: vieram na importacao inicial do repositorio (o repo tem 47
> commits; o primeiro trouxe o projeto inteiro) e nunca foram ligados. Sao
> utilitarios genericos (`useBoolean`, `useConst`, `useMount`, `useInterval`,
> `usePrevious`, `useQueue`...) e variacoes de hooks que ja existem com outro nome.
> Levantamento completo com as tabelas que cada um consulta:
> `grep` do nome exportado em todo `src/` — os que consultam banco foram
> analisados um a um e removidos nas #667, #668 e #670 quando havia equivalente vivo.
> Varios exigem DDL (regra 8).

### Falsos orfaos confirmados

- `useDashboardPage`, `useReportsPage`, `useSecurityPage`, `useTeamsPage`,
  `useUserManagementPage`, `useDataExportPage`, `useEmployeeDetailPage`,
  `useInstallPage`, `useMobileMonitoringPage` — a pagina consome um hook de nome
  diferente, nao este arquivo.
- `admin/TelemetryComponents.tsx` e `admin/TelemetryTable.tsx` sao consumidos por
  `AdminTelemetriaPage`; nao sao paginas.
- `Settings.tsx` e o corpo real de `/settings` — `SettingsPage.tsx` apenas
  reexporta (`export { default } from '@/pages/Settings'`).

### Tabelas usadas pelo front e ausentes de `types.ts`

**Resolvido na PR #260**: `types.ts` foi regenerado a partir do schema real
(`GET /v1/projects/{ref}/types/typescript`), passando de 154 para 207 entradas
(tabelas + 9 views + 33 funcoes). O conjunto contado nesta secao era menor
porque a linha de base olhou apenas as tabelas citadas no front; o schema real
tem 176 tabelas base + 9 views.

13 tabelas: `activity_logs`, `app_config`, `departments`, `feature_flags`,
`internet_access_rules`, `push_subscriptions`, `rate_limit_alerts`,
`rate_limit_settings`, `scheduled_reports`, `subscriptions`, `user_sessions`,
`violation_comments`, `whatsapp_settings`.

Destas, so `activity_logs` e `departments` **nao** tem `CREATE TABLE` em nenhuma
migration do repo (as outras 11 existem na migration e faltam apenas no arquivo
de tipos gerado). O client tolera `.from()` sem cast; o impacto e perda de
type-safety, nao erro em runtime.

`activity_logs` e lida por `useActivityHistory` e `useRealtimeActivity`, ambos
sem consumidor de pagina — o codigo morto esconde a tabela faltante.
`departments` e usada de verdade (`useDepartments`, `OrgChartPage`,
`useProductivityComparison`) e **tem** policy de escrita criada na migration
`20261122021000_fix_departments_write_rls.sql`, que faz `ALTER TABLE` numa tabela
que nenhuma migration deste repo cria — ou seja, ela existe em producao mas o
DDL de origem esta fora do repo.

**Remedido em 09/12/2026 — o drift voltou e nao esta resolvido.** Comparando
`src/integrations/supabase/types.ts` com `information_schema.columns` de
producao: 192 tabelas no arquivo contra 215 vivas. Faltam no arquivo de tipos 27
tabelas, **12 delas usadas em `src/`**: `plan_change_requests` (5 chamadas),
`dsar_requests` (6), `compliance_evidence` (5), `compliance_frameworks` e
`compliance_controls` (`useComplianceFrameworks`), `empresas_espelho`,
`contatos_empresa_espelho`, `colaboradores_espelho`, `produtos_espelho`,
`produto_tecnicas_espelho` (`useFontesEspelho`), `fonte_sync_runs` e
`product_feedback`. O contorno esta documentado no proprio codigo:
`useComplianceFrameworks.ts:101-105` faz `const db = supabase as any` e explica
que `types.ts` nao conhece as tabelas criadas em `20261203200000`.

No sentido inverso, 4 tabelas constam em `types.ts` e **nao existem** no banco:
`gamification_leaderboard` e `productivity_metrics` foram renomeadas para
`_arquivo_gamification_leaderboard` / `_arquivo_productivity_metrics`;
`scheduled_report_settings` e `whatsapp_settings` nao existem com esse nome.
Nenhuma das 4 tem consumidor em `src/`.

Medido nesta data: `npx tsc --noEmit` compila `supabase.from("tabela_que_nao_existe_xyz")`
**sem erro** — o `SupabaseClient<Database>` nao estreita o nome da relacao. Ou
seja, type-safety sobre nome de tabela/coluna e **nula**, nao parcial: nem
`types.ts` nem o typecheck protegem uma query contra tabela inexistente, e o
`schema-drift-guard` compara `types.ts` com migrations (nao com o banco), entao
tambem nao pega. Regenerar o arquivo de tipos so compensa junto com um guard que
valide os nomes usados no front contra o schema; hoje nenhum valida.

### Edge functions abertas ao publico (auditado 2026-11-23)

Auditoria das 12 funcoes com `verify_jwt = false`, com POST `{}` real contra
`/functions/v1/<fn>` enviando o `apikey` publico (que o gateway **aceita** no
header `Authorization`): 9 tem gate proprio e respondem 401; `health-check`
responde 200 (so `{status,timestamp,version,uptime}`, sem dado de negocio); e 3
nao tinham gate nenhum:

| Funcao                    | Resposta sem JWT      | Efeito                                  |
| ------------------------- | --------------------- | --------------------------------------- |
| `send-whatsapp`           | 400 validation        | enviava WhatsApp pelo numero da empresa |
| `generate-report`         | 400 "Informe type..." | gerava relatorio via service_role       |
| `process-violation-alert` | 400 validation        | disparava alerta de violacao            |

`verify_jwt = true` **nao** resolve: provado com `get-dashboard-stats`
(`verify_jwt` default) respondendo **200** ao mesmo apikey publico no header
`Authorization`.

**Corrigido e provado em producao (PRs #261 e #262)**: `_shared/auth.ts` ganhou
`requireUserOrServiceRole`, que so deixa passar a `service_role` key (chamada
server-to-server: `check-geofence`, `ocr-screenshot` e `risk-score-calculator`
chamando `process-violation-alert`) ou um JWT de usuario valido (front com
sessao). O resto recebe 401. Teste de contrato em `_shared/auth_test.ts`.

A primeira versao reconhecia a `service_role` so por igualdade de string com
`SUPABASE_SERVICE_ROLE_KEY`; em projeto com o novo sistema de API keys o runtime
recebe a secret key (`sb_secret_...`) e a Management API continua devolvendo o
JWT legacy, entao a chamada interna passou a receber 401 (regressao detectada
no pos-deploy da #261). A #262 manteve o fast path e, quando o token nao e de
usuario, prova a credencial na API admin do GoTrue (`auth.admin.listUsers` com o
proprio token), que so responde para service_role - cobre JWT legacy e secret
key. Custo: 1 request extra so no caminho service_role ou token invalido.

Medido em producao depois do deploy de `61b2323c6` (run 45264419565, 3 jobs
success), com POST `{}` real:

| Chamador                                    | send-whatsapp | generate-report | process-violation-alert |
| ------------------------------------------- | ------------- | --------------- | ----------------------- |
| anonimo (chave publicavel)                  | 401           | 401             | 401                     |
| service_role legacy (Authorization+apikey)  | 400           | 400             | 400                     |
| JWT de usuario real (temp, depois removido) | 400           | 400             | 400                     |

`apikey` sozinho, sem `Authorization`, devolve 401: `functions.invoke` do
supabase-js sempre envia os dois headers, e os 3 chamadores internos usam
`functions.invoke`.

### Edge functions

87 pastas com `index.ts`, todas publicadas pelo deploy (`supabase functions
deploy --yes --use-api`); 48 tem bloco `[functions.X]` no `config.toml`. As 39
sem bloco usam os defaults (`verify_jwt = true`), que e o desejado.

### Deploy automatico — falhas reais observadas

Run `45195328319` (commit `ac2d34c`):

- `migrate`: success.
- `deploy-functions`: falhou com `unexpected deploy status 500: Failed to check
user auth status` — erro transitorio da API da Supabase. Rerun do job passou.
- `verify-production-deploy`: falhou **mesmo com o deployment confirmado**. O log
  mostra `Deployment 8001597727 -> success (tentativa 1)` e logo em seguida
  `nao concluiu em ~8 min (ultimo estado: success)`. Causa: o `break` esta dentro
  de um `case` do `switch`, entao nao sai do `for` e o `exit 1` final executa
  sempre. Corrigido na **PR #255** (aguardando aval — regra 8).

---

## Functions x producao x gates (medido 23/11, 22h45)

Medicao direta, nao estimativa: `OPTIONS /functions/v1/<fn>` com a chave
publicavel no `apikey`, para as **88 pastas** de `supabase/functions`. O 404 com
`{"code":"NOT_FOUND"}` e a unica resposta que prova ausencia; 200/204 prova que a
funcao esta publicada.

| Medicao                                          | Resultado         |
| ------------------------------------------------ | ----------------- |
| Pastas de function no repo                       | 88                |
| Publicadas em producao                           | **88 (zero 404)** |
| Com gate de auth no codigo                       | 42                |
| **Sem gate nenhum no codigo**                    | **46**            |
| Publicadas mas sem nenhuma referencia neste repo | 38                |

Correcao de registro: a nota anterior ("38 funcoes no repo e nao em producao")
descrevia o estado **antes** do job `deploy-functions` do `deploy.yml`, que hoje
publica todas as pastas a cada push na `main`. Nao ha funcao do repo faltando em
producao.

> **Atualizacao de 25/11/2026 — esta medicao virou historia.** O repo tem hoje **50**
> pastas de `supabase/functions` (88 menos 38) e a producao acompanha: as 38 removidas respondem
> `404` em `/functions/v1/<nome>` e as mantidas respondem `401` (`send-push-notification`,
> `expire-recordings`, `slack-weekly-digest`). A PR #305 (merge `af9d004da`) apagou as pastas e as
> entradas do `config.toml`; o prune de producao rodou pelo `prune-edge-functions.yml` (run
> `45602437911`) e a confirmacao por HTTP foi corrigida na PR #306.
>
> Da lista de 38 logo abaixo, **32 saíram do repo**: `get-employee-schedule` e
> `get-employee-timeline` foram removidas na PR #312 (26/11/2026) por redundância com a tela
> (aba Atribuições lê `employee_schedules`; `useActivities`/`useDailyJourney`/`useMonitoringPage`
> já cobrem keystrokes, violações, capturas e cliques). **6 continuam no repo**
> (`dlp-incident-report`, `dlp-policy-sync`, `generate-insights`, `mcp-query`,
> `natural-language-query`, `pending-employee-violations`): as três de DLP/violação são chamadas
> pelo `desktop-agent`, `generate-insights` por `useAIInsights.ts:47`, `natural-language-query` pela
> paleta (#310) e `mcp-query` tem gate próprio (`x-mcp-secret`) para cliente MCP externo.
> Outras **8 funcoes removidas nao estavam nesta lista**:
> `backup-data`, `batch-notifications`, `health`, `notify-mobile-violation`, `reset-password`,
> `send-rate-limit-alert`, `sync-employee`, `verify-email`.

As 38 publicadas e sem referencia no repo (nenhum arquivo de `src/`, nenhuma
outra edge, nenhuma migration, nenhum workflow): `archive-data`, `audit-export`,
`auto-categorize`, `behavioral-baseline-builder`, `bulk-update`,
`calculate-productivity`, `cleanup-rate-limit-logs`, `cleanup-sessions`,
`compress-screenshots`, `create-monthly-partitions`, `daily-summary`,
`delete-user-data`, `dlp-incident-report`, `dlp-policy-sync`,
`external-db-bridge`, `generate-api-key`, `generate-insights`,
`get-dashboard-stats`, `get-employee-schedule`, `get-employee-timeline`,
`get-policies`, `import-employees`, `invite-user`, `mcp-query`, `merge-employees`,
`natural-language-query`, `pending-employee-violations`, `process-bulk-import`,
`process-screenshot`, `recalculate-metrics`, `refresh-tokens`, `request-overtime`,
`rotate-api-keys`, `search-activities`, `sentiment-analysis`, `sync-teams`,
`validate-license`, `weekly-report`.

> Atualizacao (PR de LGPD): `delete-user-data` **saiu desta lista**. A edge foi
> recriada no repo com gate de admin e o front voltou a chama-la
> (`EmployeeDetailPage` → `DeleteSubjectDataDialog`, com `dry_run` e confirmacao
> do nome do titular). `useCompliance` passou a checar a publicacao real da
> funcao em vez de assumir "conforme".

Cuidado ao concluir "codigo morto": **`cron.job` nao aparece neste repo**. Os
crons do SLA, do `expire-recordings` e dos dois de Slack foram criados pelo
painel e so apareceram aqui quando uma migration passou a ler o `command` do job
(`20261121201500`). Uma funcao sem referencia no repo pode perfeitamente estar
sendo chamada por um job invisivel, por cliente externo (agente desktop, app
mobile) ou por integracao — e foi exatamente isso que derrubou o cron do
escalonamento de SLA na #268. Portanto: **nao apagar nem gatear** essas funcoes
sem antes ler `cron.job` no banco.

> **25/11/2026 — a leitura foi feita.** `cron.job` respondeu **6 jobs ativos**
> (`cleanup-edge-function-logs-daily`, `cleanup-slack-dlq-daily`,
> `escalate-dispute-sla-every-15min`, `expire-recordings-hourly`, `slack-mttr-monitor-hourly`,
> `slack-weekly-digest-monday`) e as 4 funcoes referenciadas existem no repo — **nenhum job apontava
> para as 38 removidas**, que era exatamente o risco desta nota. O cruzamento virou ciclo automatico
> (`estado-cron.yml`, PR #307; dispatch + semanal), porque regra que ninguem consegue cumprir pelo
> repo nao protege nada.

### Ordem do deploy de producao

`deploy.yml` tem 3 jobs (`migrate` na linha 32, `deploy-functions` na 65,
`verify-production-deploy` na 88) **sem nenhum `needs:`** — `migrate` e
`deploy-functions` rodam em paralelo. Ou seja: a funcao pode ser publicada antes
da migration que ela precisa; por isso o gate de cron da PR #270 e fail-open
quando `public.cron_secrets` ainda nao existe. Se a intencao e DDL sempre antes
das funcoes, o `deploy-functions` precisa de `needs: migrate` (mudanca de
workflow, regra 8).

### Gate de auth no codigo das 46 abertas

O gateway aceita a chave publicavel, entao `verify_jwt` nao protege nada: o gate
tem de estar no codigo. Das 46 sem gate, 12 sao chamadas pelo front
(`agent-collector`, `batch-notifications`, `export-data`, `health-check`,
`ingest-file-transfer`, `mobile-collector`, `notify-dispute-decision`,
`notify-mobile-violation`, `reset-password`, `send-email-notification`,
`validate-agent-key`, `verify-email`) — varias delas em fluxo **sem sessao**
(`reset-password`, `verify-email`, `validate-agent-key` e o proprio
`health-check`), onde gate por usuario quebraria a funcionalidade. As demais nao
tem chamador localizado no repo.

> **Nota de 25/11/2026:** das 12 acima, `batch-notifications`, `notify-mobile-violation`,
> `reset-password` e `verify-email` deixaram de existir na #305. A verificacao de 25/11 mostrou que
> as referencias a elas no front eram leitura de log (`IntegrationsHealthPage.tsx:154`) e rotas de
> SPA (`src/constants/routes.ts:12-13`), nao chamadas a edge function — por isso a remocao nao
> quebrou fluxo. Das 46, restam 42 para decidir.

## Atualizacao 28/11/2026 - pendencias de aceite de politica na tela

O relatorio de ciencia LGPD (`/admin/acknowledgments`) mostrava so quem ja tinha
aceitado violacoes. Quem **ainda nao assinou** nenhuma politica vigente nao aparecia em
lugar nenhum: `usePendingAcknowledgments` existia em `usePolicyAcknowledgments.ts`,
mas sem consumidor e sem isencao. Agora:

- `src/hooks/usePolicyAckPendings.ts` cruza `security_policies` (enabled),
  `employees` (status active) e `policy_acknowledgments` por nome normalizado, e
  desconta `policy_exemptions` vigentes. `useRequestAcknowledgment` dispara a edge
  `send-push-notification` com `type: policy_acknowledgment` e relata quantos
  colaboradores ficaram sem login vinculado.
- `AcknowledgmentReportPage` ganhou o card "Pendencias de aceite" com selecao em massa
  e botao "Solicitar aceite".

Verificado: `policy-ack-pendings.test.ts` 6/6, suite de politicas 18/18,
`tsc --noEmit` limpo, `format-ratchet` sem novos arquivos fora do padrao.

## Atualizacao 28/11/2026 - solicitacao de plano persistida

- `BillingSettingsPage` tinha botao "Solicitar contato" que **so mostrava um toast**:
  nenhum pedido era gravado e o comercial nunca ficava sabendo.
- Solucao: tabela `plan_change_requests` (migration
  `20261128120000_plan_change_requests.sql`), hook `usePlanChangeRequests`,
  card de "Solicitacao em andamento" (com cancelamento) em `/settings/billing`
  e tela de triagem `/admin/plan-requests` (contato / aprovar / recusar +
  anotacao interna), com entrada "Solicitacoes de Plano" no menu admin.
- Indice unico parcial garante **um pedido pendente por usuario**; o segundo
  clique reaproveita o pedido aberto em vez de duplicar a fila.
- RLS: usuario le/cria os proprios pedidos e so cancela enquanto `pending`;
  admin tem `FOR ALL`. `anon` revogado.
- Evidencia: `tsc` limpo, `eslint` 0 problemas nos arquivos tocados,
  `src/test/plan-change-requests.test.tsx` 7/7, ratchets de formato /
  schema-drift / edge-functions / edge-gate / role-enum em OK.

## Atualizacao 02/12/2026 - sessao autopilot (recuperacao + dados reais)

Correcao de fato que invalidava o proprio AGENTS.md: **a `main` esta verde**. Medido em
`1b21b30`: CI run 46220707579 e Deploy run 46220707500 ambos `success`; `npm test` 2.104+
passando; `npx tsc --noEmit` limpo; `lint-ratchet` 0 novas. O AGENTS.md afirmava que "CI verde
hoje e impossivel", que `npm ci` falhava com ERESOLVE e que o Deploy quebrava por secret ausente —
as tres falsas. Pior: `npm install --legacy-peer-deps`, que o arquivo recomendava, **omite a peer
dep `@testing-library/dom`** e faz `tsc` acusar 111 erros falsos em `*.test.tsx`. Use `npm ci`.
Corrigido na #424.

### Trabalho de outras sessoes recuperado

| Item                                           | Decisao                                   | Evidencia                                                                                                                                                                                                                        |
| ---------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR #384 (solicitacao de plano + triagem admin) | **MERGEADA**                              | Ficou aberta desde 28/11 por regra 8 (DDL). Revalidada: `tsc` limpo, 7/7 testes, 14 check-runs verdes                                                                                                                            |
| PR #423 (inventario semanal das edges)         | **MERGEADA**                              | Snapshot de 30/11: 51 funcoes, **zero sem chamador** (antes 87 com 46 orfas)                                                                                                                                                     |
| PRs #194, #88, #106 (fechadas sem merge)       | **nada perdido**                          | Cada uma tem comentario de fechamento citando a PR que a substituiu (#204, #89) ou o fim do diagnostico                                                                                                                          |
| `behavioral-baseline-builder` apagada na #305  | **RECUPERADA** da historia (`af9d004da^`) | Ver abaixo                                                                                                                                                                                                                       |
| 15 hooks `use*Page` tidos como orfaos          | **ja ligados**                            | `useViolationRulesPage`, `useMonitoringPoliciesPage`, `useScheduledReportsPage` e `useMessageTemplates` tem pagina consumindo hoje. Restam 9 `use*Page` sem consumidor, todos duplicando hook de nome diferente que a pagina usa |

Branches remotas no fim da sessao: `main`, `contexto` e `automation/inventario-estado`
(automacoes), `deps/weekly-update` + 14 do dependabot (manutencao, nao avaliadas). Nenhuma branch
com trabalho de agente ficou pendente.

### A cadeia UEBA estava inerte — e por que

`risk-score-calculator/index.ts:141` faz `if (baselines.length === 0 || ...) return null`.
`behavioral_baselines` so e escrita por `behavioral-baseline-builder`, **removida na #305 por nao
ter chamador** — e nao tinha chamador porque faltava o cron. Consequencia: zero linha em
`user_risk_scores`, alerta >2 sigma nunca disparou, `/admin/ueba*` e `/admin/mitre` sempre vazias.

Dois bugs de contrato achados antes de religar, que teriam produzido **alarme falso em todo
funcionario**:

1. o builder gravava `work_hours_start`/`work_hours_end`, que `FEATURE_TO_FACTOR` mapeia, mas
   `computeCurrentMetrics` nunca produzia essas chaves; `current[f] ?? 0` contra media ~13h com
   desvio ~4 da **z ~= -3,2 para todos**;
2. a metrica atual era o **total da janela** comparado com a media **diaria** do baseline: period
   `7d` inflava toda contagem em ~7x.

Resolvido com `supabase/functions/_shared/behavioralFeatures.ts`: as duas pontas saem da **mesma
funcao**, entao nao podem divergir de novo. Cron diario `12 4 * * *` (#426). **Verificado em
producao**: migration `20261202020000` aplicada e a funcao publicada no run 46791911896
(`migrate`, `deploy-functions` e `verify-production-deploy` todos `success`).

### O Dashboard exibia uma empresa ficticia

A tela inicial nao tinha **nenhum** caminho de execucao para dado real: os dois graficos vinham de
`fallbackActivityData`/`fallbackProductivityData`, o donut tinha `Engenharia 35 / Marketing 22 /
Vendas 28 / RH 15 / Financeiro 18 / Suporte 10` escritos no JSX, as 4 tendencias eram `5.2`, `12`,
`3.8`, `-25`, e com banco vazio mostrava `128` funcionarios / `45` ativos / `87%` / `3` alertas.
Alertas e atividade caiam em **Carlos Silva, Ana Costa, Pedro Santos, Maria Oliveira, Joao Lima**.
`useActivityChart` e `useProductivityChart` existiam completos e **sem nenhum importador**.
As abas Dia/Semana/Mes so trocavam o texto da tendencia; o filtro de departamento so recortava o
array literal. Corrigido na #425.

Granularidade que limita o produto: `productivity_logs.recorded_date` e `date`, **nao timestamp**.
Nao existe serie por hora no banco — por isso "Dia" mostra 7 dias e o titulo do card diz a janela
real. Serie intradiaria exigiria coluna nova (regra 8).

### Faltava quem consumisse as filas

| Fila                      | Produtor                                                      | Consumidor antes                                         | Agora                                                   |
| ------------------------- | ------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------- |
| `siem_event_outbox`       | 3 triggers de `enqueue_siem_event` (`20260421014222:234-242`) | **nenhum** — evento ficava `pending` para sempre         | `siem-forwarder` + cron `2-59/5` (#430)                 |
| alerta de `dlp_incidents` | `dlp-incident-report`, `ingest-file-transfer`                 | **nenhum** — incidente `critical` nao notificava ninguem | `process-violation-alert` para `high`/`critical` (#431) |

Credencial do SIEM **nao fica no banco**: `SIEM_TOKEN_<SLUG>` nas variaveis da edge function.
`siem_connectors.encrypted_credentials` **nao e lido** — nao existe chave de decifracao no projeto.
Endpoint `udp://`/`tcp://` e aceito no cadastro mas o runtime nao abre socket cru: vai para
`dead_letter` com o motivo.

### Dados ficticios removidos do bundle (#428)

- `SimulateViolationButton.tsx` fazia **INSERT real** em `security_violations` com 5 nomes
  inventados e IP aleatorio. Sem nenhum importador, mas no bundle. Removido.
- `EdgeFunctionDashboard.tsx:79` tinha `"Uptime Estimado: 99.9%"` literal ao lado de 3 cards
  medidos; virou Taxa de Sucesso derivada dos logs. `errorRate`/`avgDuration` dividiam por
  `logs.length` sem checar vazio: a tela mostrava **`NaN%`** e **`NaNms`**.
- 6 arrays de dados falsos sem consumidor em `src/data/`.

### Pendencias que esta sessao NAO resolveu

- **Sem credencial de banco nesta sessao**: a Management API respondeu `insufficient privileges`
  para `jgnmwvzephsozsqmcpzb` e o proxy bloqueia `*.supabase.co`. Verificacao de producao foi feita
  **pelos logs do workflow Deploy**, nao por query. Quem tiver MCP do projeto: confirme
  `cron.job` (devem existir `behavioral-baseline-builder-daily` e `siem-forwarder-every-5min`).
- **O repositorio esta PUBLICO** (`private=false`, `visibility=public` na API). O AGENTS.md diz
  "privado" e adverte sobre segredos comitados. Varredura por JWT/`eyJhbGciOi...` em `.cjs/.ts/.js/
.md/.ps1` nao achou nenhum — mas a divergencia e decisao do dono.
- Itens que este arquivo listava como **ausentes** e que ja estao em producao (conferido em
  `475b7d0`): residencia de dados multi-regiao e painel de custo por empresa (#472,
  `src/pages/admin/FinopsPage.tsx`), RTO/RPO medido e custodia da prova (#474,
  `src/pages/admin/ForensicsPage.tsx`), benchmarking normalizado entre setores (#477,
  `src/pages/admin/BenchmarkingPage.tsx`), tempo de foco derivado da atividade coletada (#476,
  `src/pages/admin/FocusTimePage.tsx`), mineracao do ciclo de incidentes e ROI (#478,
  `src/pages/admin/ProcessMiningPage.tsx`) e pedidos do titular LGPD / DSAR ponta a ponta (#438,
  `src/pages/admin/DsarRequestsPage.tsx`). **Nao reimplementar**: qualquer plano que ainda peca
  esses itens esta lendo uma versao velha deste arquivo.
- ~~Item ainda **ausente**~~ **OBSOLETO (remedido em 12/12/2026)**: OCR e fingerprint DLP **existem e
  estao ligados** no agente desktop. O grep original olhou `src/` e `supabase/` (front e edges), e o
  codigo mora em `desktop-agent/src/`:
  - OCR local: `desktop-agent/src/services/ocrService.ts` (`extractText`, `sensitiveRegions`), motor
    Tesseract em `ocrTesseract.ts` e fallback em nuvem `ocrCloud.ts` (`decidirFallbackNuvem`);
  - consumo real em `desktop-agent/src/services/screenshot.ts:15,17` e `:303,308,315,332`, que roda
    `dlpEngine.scan()` sobre o texto do OCR e marca as regioes sensiveis;
  - fingerprint: `desktop-agent/src/services/dlp/fingerprintMatcher.ts` (`setFingerprints`,
    `scanForFingerprints`, chunking por SHA-256), carregado por `policySync.ts:92` e consumido por
    `dlpEngine.ts:2`; o clipboard passa pelo mesmo motor (`clipboardDLP.ts:58`).
    **Nao reimplementar**: qualquer plano que ainda peca "OCR/fingerprint no agente desktop" esta lendo
    uma versao velha deste arquivo.
- **Já entregues** (antes listados aqui como ausentes): SAML 2.0 / OIDC / SCIM 2.0
  (`sso_identity_providers`, `scim_tokens`, `sso_group_role_mappings`, edge `scim-v2` e a tela
  `/admin/sso`); `compliance_frameworks/controls/evidence`; privacy-first (blur), watermarking e
  trilha de redação; WORM + hash chain em `audit_logs` (`audit_logs_seal` / `audit_logs_worm`);
  agente desktop compilando em Windows, macOS e Linux (`desktop-build.yml` com matriz).
- 5 hooks `use*Page` sem consumidor direto (medido): `useInstallPage`, `usePageLeave`, `usePageVisibility`
  e `useSecurityPage` / `useMessageTemplatesPage`, estes dois reimplementando o que a tela ativa ja faz com
  outro hook (`UnifiedSecurityPanel`, `useMessageTemplates`). Nao e trabalho inacabado: e duplicata. A unica
  funcao que faltava de verdade — alternar MFA e whitelist de IP — foi ligada no painel de seguranca.

## Atualizacao 08/12/2026 - re-auditoria dos descartes (nada perdido, uma tela corrigida)

Objetivo: varrer tudo que sessoes anteriores classificaram como "orfao/descartavel" e
provar, com evidencia, se algum item era trabalho PARCIAL de outro agente que deveria
ter sido concluido. Metodo: cruzar o `scripts/ci/orphan-baseline.json` (575 entradas)
com `information_schema`/`pg_class` de producao e com o historico git de cada arquivo.

### O que foi medido

| Frente                                           | Resultado medido                                                                                                                                                                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Orfaos que consultam tabela real                 | **21 de 575**; todas as 21 tabelas e as 2 RPCs (`check_rate_limit`, `is_ip_blocked`) **existem em producao** — nenhum stub sobre tabela inexistente                                                                                                    |
| Hooks `use*Page` + `useWebhooks`/`useGeofences`  | **duplicatas confirmadas**: `WebhooksPage` (504 linhas) cobre webhooks + webhook_logs + teste + toggle inline; `GeofencingPage`, `ScheduledReportsPage`, `RateLimitDashboardPage` e `MessageTemplatesPage` usam `use*Page` proprio. Sem funcao perdida |
| 6 widgets de dashboard sem consumidor            | **scaffold em lote**, nao feature abandonada: `QuickTasksWidget` e `NotificationsWidget` nasceram no mesmo commit `Add *Widget` (06/01) e nunca foram tocados por feature                                                                              |
| `ui/Cards.tsx`, `ui/InfoCard.tsx`, `MetricTrend` | biblioteca de UI com 1 commit cada (`Changes`, 30/12); nenhum dado de negocio                                                                                                                                                                          |
| `src/data/*.ts`                                  | **so tipos**; nenhuma exportacao de valor. `mockData`/`employeeDetailData`/`reportData` sem consumidor                                                                                                                                                 |
| Handlers vazios / `console.log` em componentes   | **zero**                                                                                                                                                                                                                                               |
| `docs` afirmava OCR/fingerprint DLP **ausente**  | **FALSO — ja entregue**: `desktop-agent/src/services/ocrService.ts` (137 linhas) + `ocrTesseract.ts` + 2 testes, importado por `screenshot.ts`; `OcrTelemetriaCard` renderizado em `MonitoringPage.tsx:137`                                            |

### Pendencia de cron fechada com query real

A sessao de 02/12 nao tinha credencial de banco e pediu confirmacao por fora. Medido agora
em producao (`cron.job` + `cron.job_run_details`): **9 jobs ativos, 0 falhas**, incluindo os
dois que faltavam confirmar — `behavioral-baseline-builder-daily` (jobid 36, `12 4 * * *`) e
`siem-forwarder-every-5min` (jobid 37, `2-59/5 * * * *`). Ultima execucao de cada um em
08/12. `data-retention-enforcer-daily` (jobid 38) tambem ativo.

### Unica tela realmente inacabada encontrada

`DepartmentDetailPage` (`/departments/:id`) renderizava **dois cards com `N/A` fixo**
(produtividade e horas ativas hoje) e o card de funcionarios lia `dept.employee_count`,
campo que **nao existe** em `departments` (o count saia sempre `0`). Corrigido passando a
consumir `useDashboardStats('day', dept.name)`, que ja resolve os colaboradores do
departamento por nome. As horas ativas vem de `productiveSecondsInPeriod`, somado dos
segundos ja carregados pela propria consulta — **nenhuma request extra**. Dado real
conferido: `Comercial` tem 3 funcionarios (2 ativos), `Financeiro` 1, `Marketing` 1.
Evidencia: `tsc --noEmit` limpo, `eslint` limpo, `department-detail-dados-reais.test.tsx`
3/3 e `dashboard-dados-reais.test.tsx` 12/12.

### Higiene de dado: `employees.department` (remedido em 09/12/2026)

`employees.department` e texto livre, sem FK para `departments.name`. Ja foi uma
inconsistencia real — registros como `Administrativo`, `RH` e `TI` sem departamento
correspondente — e **nao e mais**: remedido no banco de producao em 09/12/2026, os 8
funcionarios apontam para nomes que existem em `departments`, com **zero orfaos**.

| `employees.department` | Existe em `departments` | Ativos | Total |
| ---------------------- | ----------------------- | ------ | ----- |
| Administrativo         | sim                     | 1      | 1     |
| Comercial              | sim                     | 2      | 3     |
| Financeiro             | sim                     | 1      | 1     |
| Marketing              | sim                     | 1      | 1     |
| Recursos Humanos       | sim                     | 1      | 1     |
| Tecnologia             | sim                     | 1      | 1     |

Nenhum funcionario sem departamento (`null` ou vazio): 0. Dos 8 departamentos, 2 estao
sem ninguem — `Design` e `Operacoes` — e a tela de detalhe mostra 0 para eles, que e o
comportamento correto para o vinculo atual.

O risco que sobra e estrutural, nao de dado: como `department` e texto, renomear um
departamento em `departments` **quebra o vinculo em silencio**. Se entrar renomeacao de
departamento no produto, precisa de FK (ou migracao dos dois lados).

## Atualizacao 09/12/2026 - drawer mobile e orfaos de seguranca

### Drawer mobile finalizado (era trabalho pela metade)

`Header.tsx:137-147` mostra um botao de menu so no mobile (`md:hidden`), que em
`/dashboard` chama `onMenuClick`. `MainLayout` recebia esse clique e escrevia
`setIsMobileMenuOpen`, mas o estado **nao era lido em lugar nenhum**: a linha
antiga era `const [, setIsMobileMenuOpen] = useState(false)` e o lugar do menu
era um `<div className="hidden">` com um comentario de placeholder. Resultado:
no celular, dentro do dashboard, o botao de menu nao fazia nada e a barra
lateral (`hidden md:block`) era inalcancavel.

Fechado: `AppSidebar` ganhou a prop `embedded` (fora do drawer continua `fixed`
na viewport; dentro ele usa `relative w-full` e ignora o colapso do desktop,
para nao abrir colapsado em 60px), e `MainLayout` monta um `Sheet` com o
`AppSidebar embedded` controlado pelo estado que estava morto; navegar fecha o
drawer. Coberto por `src/test/app-sidebar-drawer.test.tsx`.

### `SecurityBadge` continua orfao — e nao deve ser montado como esta

`src/components/security/SecurityBadge.tsx` importa `useSecurity` e nao tem
nenhum consumidor (so aparece em `components/security/index.ts`). Montar no
header parece a conclusao obvia, **mas hoje introduz regressao**: `useSecurity`
nao e singleton e faz o auto-logout por inatividade (`useSecurity.ts:104-124`
chama `signOut()` e emite toast). Uma segunda instancia dispara segundo
`signOut()` (erro de sessao inexistente) e toast duplicado.

Para exibir o selo e preciso antes tornar `useSecurity` compartilhado (contexto
unico consumido por `SessionTimeoutGuard` e pelo selo). Enquanto isso, o
componente fica orfao de proposito, nao por esquecimento.

`SessionTimeoutWarning`, ao contrario, **esta montado**: `SessionTimeoutGuard.tsx:2`
importa e `:18` renderiza, e o guard e montado em `AuthDependentProviders.tsx:32`.

## Atualizacao 10/12/2026 - sessao autopilot (varredura de defeito replicado + fechamentos)

### `SecurityBadge` deixou de ser orfao (fechamento da pendencia acima)

A pendencia registrada na secao anterior foi resolvida na mesma sessao, pela
PR #575: `useSecurity` passou a ser consumido via contexto unico
(`src/providers/SecurityProvider.tsx`, novo), `SessionTimeoutGuard` e o selo
compartilham a mesma instancia, e `Header.tsx:222` monta `<SecurityBadge />`.
Evidencia na propria PR: `src/test/security-provider-singleton.test.tsx` prova
`signOut` 1x e `toast` 1x apos 16 min de inatividade com os dois consumidores
montados. Confirmado em `db6820c91` (apos o merge de #575 e #576): import e
render presentes em `Header.tsx`. Nao e mais pendencia.

### Defeito replicado em 3 telas: `capture_url` bruto como `<img src>` (PRs #578/#579/#580)

Mesma causa raiz do que a PR #451 (02/12) ja corrigira em `useScreenshots.ts`:
`screen_captures.capture_url` guarda URL completa (linha antiga) OU caminho
relativo ao bucket privado `violation-screenshots` (linha do
`agent-collector`, a maioria em produção). Usar o valor bruto num `<img src>`
so funciona no primeiro caso. A correcao de 02/12 ficou isolada na galeria
`/screenshots` — tres outros consumidores da mesma coluna reimplementavam a
leitura sem a resolucao:

| Onde                                                         | Efeito medido                                                                                                                                   | PR   |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `ScreenshotViewerDialog.tsx` (modal no `EmployeeDetailPage`) | imagem quebrada para toda captura do agente                                                                                                     | #578 |
| `ScreenCapturesCard.tsx` (painel de capturas recentes)       | `onError` caia num placeholder silencioso — ninguem notava                                                                                      | #578 |
| `ViolationTimelineDialog.tsx` (linha do tempo de violacao)   | imagem quebrada + `cap.capture_url ?` usava o bruto como "tem captura?"                                                                         | #578 |
| `ocr-screenshot/index.ts` (servidor, nao front)              | `capture_url.split('/').slice(-2)` descartava o 1o segmento do caminho de 3 partes do agente; `.download()` falhava para toda captura do agente | #579 |
| `LiveViewCard.tsx` (cartao "Live View" em `/monitoring`)     | lia `session_recordings`, tabela sem nenhum `INSERT` em todo o repositorio — nunca mostrou nada, para ninguem, desde sempre                     | #580 |

`useScreenshots.ts` ganhou `resolveDisplayUrls` (exportada, resolucao em
lote) para os consumidores do front; `ocr-screenshot` ganhou
`capturePath.ts` (`resolveStoragePath`), equivalente do lado do servidor.
`LiveViewCard` resolve localmente (`isAbsoluteUrl` + `createSignedUrl`, sem
depender de #578 ainda nao mergeada) — reaproveitar `resolveDisplayUrls` ali
fica marcado como pendencia pequena para quando #578 mergear.

**As tres PRs (#578, #579, #580) estavam abertas, com CI em andamento, no
momento em que esta nota foi escrita** — nenhuma delas mergeada ainda. Quem
ler isto depois confira o estado real em `gh api .../pulls/578` (etc.) antes
de assumir "resolvido"; o codigo so reflete a correcao apos o merge.

Varredura feita para garantir que nao sobrou um 6o lugar com o mesmo defeito:
`git grep` por `split\('/'\)\.slice\(-` e por toda coluna nomeada
`*screenshot_url*`/`*storage_path*` em `src/` e `supabase/functions/`.
`security_violations.screenshot_url` e `recording_chunks.storage_path` **nao
tem o defeito**: o primeiro e validado por Zod (`z.string().url()`) na
escrita, o segundo e sempre resolvido por `createSignedUrls` antes de usar.
`notify-dispute-decision` e `notify-new-device` nao tocam caminho de storage.

Pendencia pequena que sobra, fora de escopo das PRs acima: religar o
`screenRecorder.ts` do agente desktop (gravacao em trechos,
`upload-recording-chunk`) nao tem _nenhum_ ponto de disparo — nem botao no
admin, nem edge de pedido, nem listener no agente. Diferente do caso do
`LiveViewCard`, aqui nao basta trocar a fonte de dados: falta desenhar o
fluxo de autorizacao (quem pede, quem consente, como o agente fica sabendo).
Documentado para nao ser reimplementado as pressas sem esse desenho.

**Decisao (10/12/2026, sob autorizacao do dono): nao religar agora.**
**SUPERADA PELO CODIGO EM 12/12/2026 — ver "Atualizacao 18/12/2026" no fim deste
arquivo.** O commit `8ff254f3c7` (12/12/2026 11:04) ligou a gravacao continua por
padrao; o texto abaixo descreve a intencao de 10/12, nao o estado atual. Nao e
pendencia aberta esperando execucao — e decisao tomada. Gravacao de tela e
dado sensivel (LGPD); abrir o gatilho sem desenhar antes quem autoriza, como
o funcionario e avisado e por quanto tempo o trecho fica guardado cria uma
feature de vigilancia sem controle de acesso, pior que nao ter a feature.
`live-view.md` ja cobre a necessidade real (ver tela em tempo real, via
WebRTC) — `screenRecorder.ts` grava em disco para reproducao posterior, um
produto diferente, nao um bug a terminar. Reabrir isto exige decisao de
produto do dono (quem pode solicitar, retencao, consentimento do
funcionario) antes de qualquer linha de codigo; sem isso, a instrucao
permanente de "nao perder trabalho parcial" nao se aplica — nao ha trabalho
parcial aqui, ha uma funcionalidade cujo desenho de autorizacao nunca existiu.

## Atualizacao 10/12/2026 - varredura exaustiva de tabelas e funcoes orfas

A pedido explicito do dono ("Nenhuma funcao ou tabela orfa!!!"), varredura
completa por `git grep` de todas as 151 tabelas (`CREATE TABLE` nas
migrations), 57 Edge Functions e 81 funcoes Postgres do repositorio, cruzando
com uso real em `src/`, `supabase/functions/`, `desktop-agent/` e nas
proprias migrations (trigger/RPC).

**Fechado nesta varredura:** 2 funcoes Postgres mortas (`check_permission`,
`fn_espelhar_empresa` - zero chamador confirmado) foram dropadas na PR #583.
As outras 155 tabelas/funcoes/edges auditadas tem consumidor real.

**Duas pendencias que exigem decisao do dono, nao dropadas:**

1. `sso_provider_domains` (criada em
   `20261203220000_sso_empresarial_saml_oidc_scim.sql:91`): **a nota anterior
   deste arquivo ("zero leitor e zero escritor em todo o repo") estava
   errada**, corrigida na auditoria de 12/12/2026. Escritor existe: trigger
   `trg_sso_sync_provider_domains` (`:107`, `:133`) espelha
   `sso_identity_providers.domains` a cada INSERT/UPDATE. Leitor existe: RPC
   `resolve_sso_provider(_email)` (`:346`) responde provedor/empresa/issuer
   por dominio do e-mail, com `GRANT SELECT` para `authenticated` (`:258`) e
   tipo gerado em `types.ts:8989`. O gap real e de produto, nao de tabela:
   **nenhuma tela nem edge chama `resolve_sso_provider`** — o front so
   cadastra o provedor (`useSsoProviders.ts`), entao o usuario nunca e
   redirecionado para o IdP. As 3 tabelas-irmas da mesma feature SSO/SCIM
   (`sso_identity_providers`, `scim_tokens`, `sso_group_role_mappings`) estao
   todas ligadas (`useSsoProviders.ts`, `AppRoutes.tsx`, `scim-v2/index.ts`) -
   esta nao e codigo morto para dropar. Falta desenhar o "entrar com SSO"
   (quem redireciona, callback, mapeamento de papel) antes de escrever codigo.
2. `session_recordings`: nunca recebe INSERT (confirmado de novo), mas **nao
   e mais totalmente orfa** como uma nota anterior deste arquivo supunha -
   `supabase/functions/_shared/lgpdPurge.ts:22` inclui essa tabela na lista
   `TELEMETRIA_POR_NOME` usada pelo DELETE condicional de exclusao LGPD.
   Dropar exige 2 passos (remover a linha em `lgpdPurge.ts` + migration de
   DROP), nao 1 so - e dado de producao, decisao do dono.

## Atualizacao 10/12/2026 - auditoria de que nada do sandbox ficou fora do GitHub

A pedido explicito do dono ("nenhuma correcao feita aqui no sandbox pode
ficar fora do Github, para nao perder trabalho do agente"), varredura de
todos os 18 worktrees usados nesta sessao e nas 2 sessoes anteriores
(`w1`-`w17`, mais este `w18`), comparando cada branch local contra o estado
real no GitHub via `gh api` e `git merge-base --is-ancestor`.

**Resultado: zero commit local sem PR mergeada.** Para as 16 branches com PR
nesta sessao (#449-#456, #576-#583), `git rev-parse HEAD` no worktree bate
byte a byte com `head.sha` da PR no GitHub, e o merge-commit de cada PR e
ancestral confirmado de `origin/main` (checagem exigiu `git fetch
--deepen=200`: o clone era shallow em 113 commits e escondia os merges mais
antigos).

**Dois casos exigiram verificacao de conteudo em vez de SHA, por desenho do
fluxo deste repo:**

1. **PR #454** (`claude/fix-credencial-falha-explicita-261202-1446`, commit
   `b30272378`) foi fechada **sem merge** - nao e ancestral de `main` e nunca
   vai ser, porque a PR **#460** recriou o mesmo diff sobre um `main` mais
   novo pra resolver um conflito em `scripts/sql-tests/README.md` (texto da
   propria PR #454: "Fechada em favor da #460, que traz exatamente o commit
   b30272378 desta branch... Nada do trabalho foi descartado"). Comparei os
   14 arquivos de `b30272378` contra `origin/main` hoje: 8 byte-identicos; os
   outros 6 (`ocr-screenshot/index.ts`, `notify-new-device/index.ts`,
   `ScreenCapturesCard.tsx` e 4 docs) diferem so por formatacao Prettier ou
   por features de PRs posteriores - a correcao original (503 por credencial
   ausente, fix do `Bearer undefined`, leitura do campo `data.text` em vez de
   `data.extracted_text`) esta intacta e confirmada presente em todas as
   ocorrencias.
2. **Worktree `w9`** (`claude/feat-telas-orfas-no-menu-261202-1630`) tinha um
   rascunho nunca commitado (edicoes em `AppSidebar.tsx`/`ApiKeysPage.tsx` +
   2 arquivos novos) de uma tentativa anterior da mesma feature que a PR
   **#576** (mergeada) entregou de forma completa e testada (14 casos). Antes
   de descartar o rascunho, confirmei: `agenteAoVivo.ts` byte-identico ao que
   ja esta em `main`; toda rota/simbolo que o rascunho adicionava
   (`ANALYTICS_PRODUCTIVITY/APPLICATIONS/TRENDS`,
   `SETTINGS_SECURITY/INTEGRATIONS/BILLING`, `BotaoAoVivo`,
   `motivoIndisponivel`, `caminhoAoVivo`) presente em `main`; o teste do
   rascunho so diferia de `main` numa chave de rota (`"/*"` vs a rota real
   `path="*"` em `AppRoutes.tsx:616`) que era bug do proprio rascunho, nunca
   teria passado. Descartado (`git checkout --`/`rm`) por conter estritamente
   menos (e pior) que o que ja estava em producao - nao ha capacidade unica
   perdida.

Nenhum outro worktree tinha estado uncommitted alem de ruido (`node_modules`,
`deno.lock` de rodada local de teste).

## Atualizacao 12/12/2026 - elos incompletos do Sentinela (auditoria de trabalho parcial)

Dois registros deste arquivo estavam incompletos; ambos fechados:

1. `interval_minutes` de `/admin/screen-capture-privacy`: o painel salvava,
   a edge `dlp-policy-sync` devolvia e o agente **descartava** o campo (a
   tela chegava a dizer isso em comentario). Agora `PolicySync` leva o valor
   em `ScreenCapturePolicy.intervalMinutes` e `ScreenshotService`
   reagenda o timer na hora (piso 1 min, teto 24 h). Verificado por
   `src/test/screen-privacy-wiring.test.ts`.
2. `sso_provider_domains`: a nota de 10/12/2026 afirmava zero leitor e zero
   escritor; errado (trigger + RPC existem). Ver a correcao no item 1 da
   secao anterior.

`screenRecorder.ts` continua **nao religado por decisao**, nao por
esquecimento: ver a decisao de 10/12/2026 acima (gravacao de tela exige
desenho de autorizacao/consentimento/retencao antes do gatilho).

> **INCORRETO a partir de 12/12/2026 11:04** (`8ff254f3c7`, PR #602): o agente
> passou a instanciar o `ScreenRecorder` no boot. Ver "Atualizacao 18/12/2026".

## Atualizacao 12/12/2026 - auditoria byte a byte de todas as branches (22)

Regra aplicada: nenhuma branch sai do disco sem estar preservada no GitHub e
sem comparacao por **conteudo** (nao por SHA — squash-merge esconde o commit
original e faz branch incorporada parecer pendente). Metodo: para cada branch,
`git diff --quiet origin/main <branch> -- <arquivo>`, arquivo por arquivo, e
leitura do diff onde ele existia.

Antes de qualquer remocao as 20 branches locais foram arquivadas como tags
`arquivo/20261210/<branch>` enviadas ao remoto (`git ls-remote --tags` confirma
presenca). Nada existe apenas no disco.

### Classificacao final

| Classe                                            | Qtd | Branches                                                                                                                                                                                                                                                                                                                                                      | Evidencia                                        |
| ------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Ja na main                                        | 11  | `claude/chore-testes-hooks`, `copilot/chore-auditoria-docs`, `copilot/chore-auditoria-restante`, `copilot/chore-inventario-edges`, `copilot/docs-segredos-hist`, `copilot/feat-employees-dialogs`, `copilot/fix-acentos-politica`, `copilot/fix-docs-repo-errado`, `copilot/fix-help-rota`, `copilot/fix-intervalo-captura`, `copilot/fix-security-singleton` | todo arquivo alterado e identico a `origin/main` |
| Superada (versao anterior do que a main corrigiu) | 9   | `claude/docs-vercel-equipe-nova`, `claude/docs-vercel-equipe-pro`, `copilot/chore-docs-vercel-team`, `copilot/fix-atalhos-duplicados`, `copilot/fix-linha-base-dept`, `copilot/feat-consolidada`, `copilot/feat-drawer-mobile`, `claude/feat-sincronizacao-fontes`, `claude/fix-sync-mapeamento-promo-gifts`                                                  | diff so remove                                   |
| Gerada por workflow                               | 2   | `contexto`, `automation/inventario-estado`                                                                                                                                                                                                                                                                                                                    | ver abaixo                                       |

Detalhe das superadas:

- **3 branches do time Vercel** (`docs-vercel-equipe-nova`, `docs-vercel-equipe-pro`,
  `chore-docs-vercel-team`): trocam `promo-brindes-2027` -> `tipromos-projects`.
  A main hoje tem `promo-brindes-2027` (valor correto, confirmado no deploy real)
  e `delete_branch_on_merge=true`; as tres revertem para o valor errado.
- **`fix-atalhos-duplicados`**: em `MainLayout.tsx` desfaz o drawer mobile
  entregue na #576 (volta o placeholder `hidden` e descarta o estado do menu).
- **`fix-linha-base-dept`**: remove 4 correcoes documentais deste arquivo.
- **`feat-consolidada` / `feat-drawer-mobile`**: diff so com remocoes — conteudo
  ja incorporado e superado.
- **`feat-sincronizacao-fontes` / `fix-sync-mapeamento-promo-gifts`**: versao
  anterior da reescrita de `sync-fonte-externa` (371 linhas) que chama a RPC
  `fn_espelhar_empresa`, **dropada** em
  `20261210030000_dropar_funcoes_pg_orfas.sql` (#583). A main ja tem a versao
  correta (448 linhas, `lerPaginado` com `ORDER BY` obrigatorio e filtro por
  `is_customer/is_supplier/is_carrier`), ou seja, o defeito do `PGRST002` esta
  corrigido ha mais tempo.

Branches geradas por workflow (nao sao trabalho de agente):

- `contexto` — gerada por `.github/workflows/contexto.yml` a cada 30 min. O
  proprio workflow manda **nunca** abrir PR nem mergear.
- `automation/inventario-estado` — gerada por
  `.github/workflows/inventario-estado-semanal.yml`. Comparado por JSON: as
  unicas diferencas sao contagens de linhas desatualizadas (snapshot de
  `dc0f25a79`); a main tem snapshot mais novo. PR #550 foi fechada justamente
  por isso.

### O que esta auditoria NAO achou

- Nenhuma tela sem rota (122 paginas / 122 rotas).
- Nenhuma edge function sem chamador (57 arquivos).
- Nenhum branch com feature, hook ou componente exclusivo vivo.
- SSO empresarial esta **completo**: tabelas + RLS, `scim-v2`, hook, tela e rota
  (registro anterior de 10/12 dizendo "zero leitor" estava errado).
- Os tres `.env*.example` estao coerentes entre si (server-side em
  `.env.example`, `VITE_*` nos outros dois).

Pendencias que continuam dependendo de decisao do dono: rotacao da secret key
`sb_secret_` e do PAT `sbp_` (nenhum dos dois esta no historico publico; rotacao
preventiva), secrets Vercel e de canal, e o **desenho de consentimento do
`screenRecorder`** — que desde 12/12/2026 nao e mais "religar", e sim decidir o
fluxo de autorizacao de uma gravacao que **ja esta ligada por padrao** em
producao (ver "Atualizacao 18/12/2026").

## Atualizacao 12/12/2026 - JWT legacy revogada e crons migrados

O `git log` do repositorio publico expunha a JWT `service_role` em
`503ac966e:seed/ai_analysis_reports.cjs` e a `anon` em `503ac966e:debug_fail.cjs`.
Ate 12/12/2026 **as duas continuavam validas**: `curl` contra
`/rest/v1/companies` com a chave do commit devolvia `200`, sem RLS — leitura e
escrita total no banco por qualquer pessoa com o link do repo.

Remediacao aplicada, nesta ordem (para nao derrubar automacao):

1. Os 10 jobs de `cron.job` usavam a JWT `anon` legacy no header `apikey`. Foram
   migrados para a secret key (`sb_secret_...`) via `cron.alter_job` — `postgres`
   nao tem UPDATE em `cron.job` (owner `supabase_admin`), mas tem EXECUTE nas
   funcoes do schema `cron`.
2. As 7 edges agendadas foram invocadas manualmente com a secret key: todas
   `200` (a `sync-fonte-externa` responde `400` de validacao de `fonte`, que e
   comportamento esperado).
3. `PUT /v1/projects/<ref>/api-keys/legacy?enabled=false` desativou as JWT
   `anon`/`service_role`. Propagacao levou ~30 s.
4. Verificado depois: JWT antiga do `git log` responde `401`; secret key responde
   `200` nas edges e no PostgREST; `siem-forwarder` (22:12) e
   `escalate-dispute-sla` (22:15) rodaram por `pg_net` depois da desativacao com
   `200`.

O `jwt_secret` **nao** foi rotacionado: as sessoes de usuario continuam validas e
o projeto ja opera com o novo sistema de chaves (`sb_publishable_` no front,
`sb_secret_` no servidor). Nenhuma migration tem JWT hardcoded — as migrations de
cron reaproveitam a `apikey` de um job existente em `cron.job`
(`20261202060000_retencao_fk_e_cron.sql:132-154`), entao ambiente novo nasce com
a chave nova.

`session_recordings` **nao** deve ser apagada: alimenta o Live View em tempo real
(`src/components/LiveViewCard.tsx:38,59,87`), tem tela
(`src/pages/admin/SessionRecordingsPage.tsx`) e entra na purga LGPD por titular
(`supabase/functions/_shared/lgpdPurge.ts:22`). "Limpar" significa `DELETE` das 6
linhas de metadados sem midia, nunca `DROP TABLE`.

---

## Atualizacao 12/12/2026 - OCR e fingerprint DLP no agente desktop: existem e estao ligados

O item da secao "Pendencias que esta sessao NAO resolveu" afirmava que OCR/fingerprint
DLP dentro do agente desktop estava **ausente**, "conferido por grep em `src/` e
`supabase/`". O grep olhou as pastas erradas: o agente desktop mora em
`desktop-agent/src/`, nao em `src/`.

Medido no HEAD `3aac4c69b`:

- **OCR local** — `desktop-agent/src/services/ocrService.ts` exporta `extractText`
  e `sensitiveRegions`; o motor Tesseract entra por `ocrTesseract.ts` e o fallback
  em nuvem por `ocrCloud.ts` (`decidirFallbackNuvem`, `extractTextCloud`).
- **Ligado no fluxo de captura** — `desktop-agent/src/services/screenshot.ts:15,17`
  importa os tres; `:259` chama `extractText`, `:286` o fallback de nuvem,
  `:303,308,315,332` roda `dlpEngine.scan()` sobre o texto e sobre cada palavra do
  OCR para marcar regioes sensiveis. O payload leva `ocr_ms`, `ocr_cloud_ms` e
  `ocr_cloud_reason` (`:176-177`), e o motivo de falha vai para o log
  (`docs/troubleshooting.md`, secao "OCR indisponivel nesta captura").
- **Fingerprint DLP** — `desktop-agent/src/services/dlp/fingerprintMatcher.ts`
  (`setFingerprints`, `scanForFingerprints`, `hasFingerprints`, chunking por
  SHA-256 em blocos de 256 chars) e carregado por `policySync.ts:92` a partir de
  `dlp-policy-sync` e consumido por `dlpEngine.ts:2`. O clipboard usa o mesmo motor
  (`clipboardDLP.ts:58`).

**Nao reimplementar.** Qualquer plano que ainda peca "OCR/fingerprint DLP no agente
desktop" esta lendo a versao anterior deste arquivo.

## Atualizacao 12/12/2026 - widgets de dashboard orfaos ligados e empacotamento rpm/pkg

Duas frentes de trabalho parcial de outros agentes foram terminadas nesta rodada. Nenhuma
funcionalidade foi removida; os arquivos que ficaram sem consumidor continuam no repo.

### 1. Quatro widgets de dashboard que existiam sem consumidor (PR #592)

`QuickTasksWidget`, `NotificationsWidget`, `UpcomingEventsWidget` e `SystemStatusWidget` estavam em
`src/components/dashboard` desde jan/2026 e nenhuma tela os importava: renderizavam `useState` local
inventado. Agora cada um tem fonte real:

| Widget            | Fonte                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Quick Tasks       | tabela `tasks` (`useDashboardTasks`, com criar/concluir/remover e `project_id` resolvido) |
| Notificacoes      | `notificationService.getHeaderNotifications`, a mesma fonte do sino do cabecalho          |
| Prazos            | fila DSAR (`useAdminDsarRequests` + `diasRestantes`), vermelho quando vencido             |
| Status do sistema | edge `health-check` com `include_db`/`include_storage` (so para admin)                    |

Os quatro ids entraram em `DEFAULT_WIDGETS` (`useDashboardLayout`), para poderem ser ligados/desligados
pelo customizador. `src/test/dashboard-operational-widgets.test.ts` trava o wiring: apagar o import do
dashboard passa a quebrar teste.

Limite herdado, nao introduzido: as RLS de `tasks`/`projects` permitem escrita apenas para admin — o
widget cria e risca tarefas para admin e, para os demais perfis, apenas le.

`RecentActivityWidget` e `RecentViolations` continuam arquivados de proposito: duplicam
`DashboardAlertsCard`/`DashboardActivityCard` (mesma fonte, mesma funcao). Nao renderizados para nao
duplicar a mesma informacao na tela.

### 2. Instalador `.rpm` e `.pkg` no build multios (PR #591)

A PR #508 (fechada sem merge) ja tinha sido quase toda absorvida pela `main` — `mac.icon/category/
hardenedRuntime/entitlements`, `dmg.title` com `${arch}`, `linux.desktop/deb.depends/postinst`,
`extraResources` e `appImage.artifactName` estao la. Faltavam apenas dois alvos: `mac.target` sem `pkg`
e `linux.target` sem `rpm`. Corrigido em `desktop-agent/package.json` + passo de CI
(`apt-get install -y rpm`, passo dedicado de pkg/deb/rpm, upload de `*.rpm`/`*.pkg`).

### 3. Baseline de orfaos encolhido (PR #593)

`node scripts/ci/orphan-guard.mjs --update-baseline` removeu tres arquivos que ja ganharam consumidor
(`DeviceAssignDialog`, `EmployeeFormDialog`, `SecurityBadge`). Baseline: 572 congelados. A guarda nao
muda de logica; a lista so encolhe.

### 4. Varredura desta rodada (o que foi conferido e nao tinha perda)

- **PRs fechadas sem merge (20)**: nenhuma perdeu trabalho funcional, exceto a #508 (tratada acima).
- **Branches remotas orfas**: `automation/inventario-estado` so atualiza `inventario/estado/edges.json`
  (dado gerado) e `contexto` so regenera o retrato do codigo ([skip ci]). Nenhum codigo de feature.
- **Paginas orfas**: zero. Todas as 135 paginas sao alcancaveis a partir das rotas.
- **Servicos orfaos**: `src/services/authService.ts` e `src/services/webhookService.ts` sao redundantes com
  `AuthContext` e `useWebhooks` (a pagina usa o hook). Mantidos, nao integrados.
- **Componentes orfaos com feature aparente**: `AddEmployeeDialog` duplica `EmployeeFormDialog` (usado por
  `EmployeesPage`) e tem departamentos hardcoded em ingles; `SecurityAuditLog` duplica a tabela virtualizada
  de `AuditLogPage`. Mantidos como arquivo, nao renderizados.
- **`docs/PLANO_IMPLEMENTACAO_COMPLETO.md`**: o proprio cabecalho se declara historico (v13.0.0) e aponta
  este arquivo como fonte real. Nao e lista de trabalho.

### Pendente de decisao do dono (regra 8) - **fechado em 11/12/2026**

- #589 guard do `contexto.yml`, #590 login SSO (SAML-only no provider), #591 alvos rpm/pkg do desktop:
  todas **mergeadas** em 11/12/2026 (13:56Z, 13:07Z, 17:14Z). Nenhuma aguarda decisao.

## Atualizacao 12/12/2026 (2) - PRs fechadas, rotas orfas e RLS: nada perdido

Varredura das 27 PRs **fechadas sem merge** (todas tiveram a branch apagada, mas
os commits seguem em `refs/pull/<n>/head`). Metodo: `git diff` por merge-base,
arquivo por arquivo, e leitura do diff onde ele nao era identico.

| Grupo                           | PRs                                                     | Veredito                                                                                                                              |
| ------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Dependabot                      | #549 #467 #465 #457 #422 #419 #418 #417 #416 #415, #540 | Superadas: a main ja esta em versao igual ou maior; #540 trocava `package-lock` inteiro e o repo usa `npm ci` na main                 |
| Deploy cancelado no painel      | #535 #532 #527                                          | **Incorporadas** — `deploy.yml:173-230` ja tem a deteccao de sucessor, o motivo do cancelamento e o `merge-base --is-ancestor`        |
| Violacoes (pull-to-refresh etc) | #514 #515 #516 #517                                     | **Incorporadas para navegador** — `PullToRefresh.tsx` identico; #517 tinha teste extra, mas o hook e a pagina ja tem o estado de erro |
| Desktop macOS/Linux             | #508 #480                                               | **Incorporadas** — `displayServer`, `permissions`, `postinst.sh`, service do systemd e entitlements identicos                         |
| OCR / credencial explicita      | #454                                                    | **Incorporadas** — `_shared/env.ts`, `env_test.ts`, migration do placeholder e o teste de credencial identicos                        |
| Deno Uint8Array                 | #479                                                    | **Incorporada** — `upload-recording-chunk` ja converte o buffer; o `deno.lock` da PR e anterior ao atual                              |
| Forensics / FinOps / DR         | #475                                                    | **Incorporadas** — hooks, paginas, migrations e testes identicos; rota `/admin/forensics` viva em `AppRoutes.tsx:464`                 |
| Docs e ajustes do time Copilot  | #569 #570 #571 #572 #568 #567 #565                      | Superadas: toda correcao de codigo delas ja esta na main; `fix-atalhos-duplicados` desfazia o drawer mobile da #576                   |

Conclusao: **nenhuma linha de trabalho de agente ficou so nas PRs fechadas.**

### O que a varredura ACHOU faltando (corrigido nesta rodada)

- `edge-functions-covered` quebrado no `main` desde a #590: `sso-provision` publicado
  fora de `src/config/edge-functions.ts` (58 funcoes publicadas, 57 no catalogo).
- Item de menu que a PR #475 adicionava ("Regras de Alerta" -> `/alerts/rules`):
  nao precisa. A main consolidou a tela em `/admin/violation-rules`, que ja tem
  entrada em `AppSidebar.tsx:231` ("Regras de Violacao") e dialogo proprio de
  "Nova regra" (`ViolationRulesPage.tsx:110`); `/alerts/rules` e `/alerts/rules/new`
  sao redirects de compatibilidade (`AppRoutes.tsx:246-250`).
- Rotas de detalhe sem link na lista: nenhuma. `/admin/ueba/settings` sai do botao
  em `UEBADashboardPage.tsx:67`, `/reports/custom` dos botoes em
  `ReportsPage.tsx:64,97`, e as rotas `/:id` saem das listas correspondentes.

### RLS conferida no banco (204 tabelas em `public`)

Todas com `rowsecurity`; exatamente 4 sem policy, todas de proposito e com
`REVOKE ALL ... FROM anon, authenticated`: `cron_secrets` (segredo do header
`x-cron-secret`, lido so por `service_role` em `_shared/auth.ts:118-150`),
`rate_limit_buckets` (contador do `rate_limitTiered.ts`) e os dois `_arquivo_*`
(quarentena da migration `20261127140000`). Nenhuma tabela de negocio esta aberta.

## Atualizacao 12/12/2026 (3) - Live View fechado no lado-agente

O unico elo que faltava do produto Live View era o agente: o painel abria a
sessao em `live-view-authorize`, entrava no canal `live-view:{agent_id}` e
esperava um `offer` que nenhum codigo no PC do colaborador produzia. Fechado na
PR #598 com `supabase/functions/live-view-agent` (autenticada por `x-agent-key`,
teto de 30 min decidido no backend), `desktop-agent/src/services/liveView.ts` +
`liveViewProtocol.ts`, os overlays `renderer/live-view-consent.html` (consentimento
com 45 s que vira o selo AO VIVO) e `renderer/live-view-signal.html` (Realtime +
WebRTC), IPCs no preload e o item de tray "AO VIVO - Encerrar transmissao".

Lacuna que continua aberta, de proposito: **teste ponta a ponta em maquina real**
(agente pareado e transito TURN de producao). Typecheck, 10 testes Deno do
`_shared` e os testes Vitest do protocolo nao cobrem `desktopCapturer`, permissao
de midia nem ICE real.

Nada de `screenRecorder` foi tocado **nesta PR**. A frase original dizia que a
decisao de 10/12/2026 "continua valendo"; isso ficou incorreto no mesmo dia, as
11:04, quando `8ff254f3c7` (PR #602) ligou a gravacao continua por padrao. Ver
"Atualizacao 18/12/2026".

## Atualizacao 12/12/2026 (4) - baselines baixados ao codigo

Os três registros de dívida (scripts/ci/eslint-baseline.json,
prettier-baseline.json, orphan-baseline.json) estavam congelados acima do
código e continuavam contando dívida já paga. Baixados com --update-baseline:
ESLint 1137 -> 957 ocorrências (180 removidas), Prettier 1279 -> 1277 arquivos
(2 removidos), orfãos 568 (4 arquivos ganharam consumidor). Nenhuma regra foi
afrouxada: os ratchets seguem acusando apenas dívida nova.

## Atualizacao 12/12/2026 (5) - PRs antigas (#2..#248) conferidas: nenhuma perda

A varredura da secao (2) cobriu as PRs fechadas recentes. Faltavam as antigas: das
**84 PRs fechadas sem merge** do repositorio, 80 sao do Dependabot (`#2`..`#149`,
`#248`, `#415`..`#549`) e quatro tem codigo proprio (`#12`, `#88`, `#106`, `#194`).

- **#12** (`fix: critical auth/route bugs + full test suite green`, 1193 arquivos,
  +56379/-32946): a base `56d9d77c7` esta na `main`, entao o que a PR entregava chegou
  por outro caminho. Dos 1193 arquivos, **54 nao existem hoje**; todos foram lidos um
  por um e nenhum e perda funcional (detalhe abaixo).
- **#88** (`AGENTS.md` com o texto-mestre, secoes 1-7): superada — o `AGENTS.md` atual
  tem 8 secoes e passa `check-claude-md-integrity`.
- **#106** (teste temporario de provisionamento de runner): obsoleto por definicao.
- **#194** (Deploy audita a integracao Vercel em vez de publicar sem `.vercel`):
  incorporada — `deploy.yml:3-20` documenta o motivo e `deploy.yml:118-231` faz a
  auditoria do deployment de producao por commit.
- **Dependabot (80 PRs)**: superadas — a `main` esta na mesma versao ou acima, e o
  repo instala com `npm ci`, entao troca de `package-lock` isolada nao entra.

O que eram os 54 arquivos exclusivos da #12:

- **Mocks ou teste sem fonte real**: `src/hooks/useTenant.ts` (tenant inventado por
  `crypto.randomUUID()` a partir do hostname) e `src/test/external-db-bridge.test.ts`.
- **Redundantes com implementacao melhor na `main`**: `useViolations` +
  `violationService` (a `main` tem `useSecurityViolations.ts`, 8 consultas sobre
  `security_violations`), `useActivityHistory` (`audit_log` + `AuditLogPage`),
  `KeyboardShortcutsHelp` (`KeyboardShortcutsProvider.tsx`),
  `NotificationCenter`/`NotificationsPanel`/`NotificationsDropdown` (sino do `Header` +
  pagina de notificacoes), `SearchDrawer` (paleta em `Header.tsx:45`),
  `EmployeeRow`/`EmployeeAlertItem` (a `EmployeesPage` tem os seus),
  `TimelineViewer` (`ViolationTimelineDialog`, `ScreenshotViewerDialog`), os 7 widgets
  de dashboard (a `main` usa o registro `DEFAULT_WIDGETS` de `useDashboardLayout`),
  `HeatmapCalendar`/`ActivityHeatmap` (a `main` tem `components/dashboard/heatmaps.tsx`).
- **Removidos de proposito por seguranca**: `external-db-bridge` (proxy generico com
  `action` `query|insert|update|delete|rpc` e `table` arbitraria, apagado na #305 por
  devolver a service role — `docs/agentes/banco.md:164`), `auto-categorize` (regras por
  palavra-chave; a `main` categoriza de verdade em `AppCategoryManager` sobre
  `productivity_categories`) e `get-policies`.
- **Dependentes de feature desligada**: `SessionPlayback` (player de
  `session_recordings`, 19 KB). O rotulo "desligada" esta incorreto desde
  12/12/2026: `8ff254f3c7` ligou a gravacao por padrao, entao `session_recordings`
  passa a receber trechos em producao e esse player tem conteudo real a tocar. O
  codigo segue em `refs/pull/12/head`, nada foi apagado. Ver "Atualizacao
  18/12/2026".
- **Workflows**: `cd.yml` e `mobile-build.yml`, substituidos por `deploy.yml` e
  `desktop-build.yml`.

Conclusao: nenhuma linha funcional da #12 ficou so na PR. O `SessionPlayback` tambem
nao e lacuna: a `SessionRecordingsPage` ja tem player proprio (`RecordingPlayer.tsx`,
`<video>` sobre `createSignedUrls` de 600 s por trecho, com salto de trecho e
`RecordingEventTimeline`) e a gravacao continua esta ligada desde a #602.

## Atualizacao 12/12/2026 (6) - backlog herdado dos chats auditados: 5/5 verificados

`~/projetos/_docs/passagem/Sentinela_V2-BACKLOG-HERDADO.md` listava cinco tarefas de
02/12 como NAO VERIFICADAS. Conferidas no codigo atual:

| item                              | veredito    | evidencia                                                                                                                                 |
| --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `API_URL` do desktop-agent        | feito       | `desktop-agent/src/config.ts:4` usa `jgnmwvzephsozsqmcpzb`; `docs/agentes/banco.md:16` registra a saida de `rmiznlzpbwqpbzaiyydw` na #154 |
| testes com `grep`/shell Unix      | feito       | `src/test/improvements-verification.test.ts:7` replica a busca em Node, sem `execSync`                                                    |
| token Vercel scope juca1          | obsoleto    | `deploy.yml:3-20` - producao sai da integracao Vercel <-> GitHub; o job so verifica o deployment do commit                                |
| workflow Deploy (Sicoob)          | obsoleto    | arquivo nao existe no repo; runs orfas de branch deletada                                                                                 |
| `MAPBOX_PUBLIC_TOKEN` em producao | sem impacto | nenhuma tela renderiza mapa: `useMapbox`/`useMapboxToken` sem chamador, `mapbox-gl` fora do `package.json`                                |

> **Corrigido em 24/12/2026.** A linha acima deixou de valer: `useMapboxToken`
> tem consumidor (`src/components/geofence/GeofenceOccupancyMap.tsx:50`, montado
> por `GeofencingPage.tsx:284`), `resolveTileSource` escolhe Mapbox quando há
> token e **cai no OSM quando não há** (`src/lib/map/tileProvider.ts:35`), e a CSP
> já libera `api.mapbox.com` (`src/lib/securityHeaders.ts:44`). Ou seja, sem a
> variável o mapa funciona com tiles do OSM; com a variável, passa a usar Mapbox
> sem mudar código. O que falta é só a credencial (`MAPBOX_PUBLIC_TOKEN`), não
> integração.

## Atualizacao 13/12/2026 (7) - replay das migrations zerado (#614/#615)

Replay honesto (banco descartavel + stub de `auth`/`cron`/`net`/`supabase_migrations`,
todas as migrations na ordem) saiu de **60 erros em 21 arquivos** para **0 erro**.
Verificado em 13/12/2026 com `replay10.py` sobre `zz_prev2`.

Drift estrutural reconciliado (colunas/tabelas que existiam so em producao):

| item                                                                             | correcao                                                                           |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `role_permissions` em forma de juncao (`role_id`/`permission_id`)                | `DROP TABLE IF EXISTS ... CASCADE` antes do CREATE em `20251231125719`             |
| `ALTER COLUMN role TYPE TEXT` que producao nunca aplicou                         | removido de `20251219180000`; policy compara `role::text`                          |
| ~35 policies das 8 tabelas multitenant                                           | `20261213200000_policies_dos_objetos_de_producao.sql`                              |
| `achievements_select_auth` e policies de admin de ack                            | `20251218200000_policies_basicas_de_producao.sql` (nascem antes de quem as cita)   |
| colunas de `badges`/`employee_points`/`saved_filters`/`security_violations`      | `ADD COLUMN IF NOT EXISTS` + backfill de `saved_filters.entity_type`               |
| `points_history.action_type` (forma de producao, usada por `useGamification.ts`) | DDL passa a criar `action_type` em vez de `reason`                                 |
| 52 particoes mensais dos 4 pais de log                                           | `20251220141000_particoes_mensais_logs.sql`                                        |
| `public-apikey` lido antes de existir no cofre                                   | `20261123221000_cron_secrets_chave_publicavel.sql` semeia logo apos `cron_secrets` |

Residuo conhecido e aceito: `_arquivo_gamification_leaderboard` (8 colunas) so
existe em producao porque `20261127140000_remover_objetos_sem_produtor.sql` arquiva
uma tabela que em ambiente novo nunca existiu. Nada consome o arquivo.

### Supabase Preview: por que fica vermelho nesta PR

O preview **nao roda do zero**: ele mantem um branch DB e reaplica arquivos alterados.
Duas limitacoes ambientais apareceram e foram tratadas/contornadas:

1. O branch DB nao tem `pg_cron`. Toda referencia a `cron.job` abortava. Os 9 arquivos
   que tocam `cron.` passaram a sair cedo quando `pg_extension` nao tem `pg_cron`
   (padrao ja usado em `20261121190000`/`20260723160924`).
2. Ao reaplicar uma migration **ja registrada**, o runner tenta inserir de novo em
   `supabase_migrations.schema_migrations` e colide com
   `duplicate key ... (version)=(20261203190000)`. Isso e do runner do preview com
   historico persistente, nao do SQL: o arquivo nao foi alterado nesta PR.

Conclusao: qualquer PR que edite migrations antigas fica com `Supabase Preview`
vermelho por (2), independente do conteudo. A prova de que o SQL esta correto e o
replay completo local (0 erro) + `schema-drift-guard`/`sql-behavior-tests`.

## Atualizacao 14/12/2026 (8) - auditoria das 125 refs `origin-arquivo/vigia/*`: nada de trabalho real perdido

O vigia arquiva em `origin-arquivo/vigia/...` cada branch e cada arvore de worktree que encontra
fora do lugar. Antes de descartar qualquer uma delas como "ja incorporada", esta auditoria mediu
conteudo, nao historico (squash engana; nome de branch nao prova nada).

**Metodo.** Para as **95 refs `*/heads/*`** (branches nomeadas):

1. `git cherry origin/main <ref>` para listar os commits sem equivalente por patch-id - 33 refs tinham
   algum, 62 tinham todos os commits ja na `main`.
2. Para cada arquivo tocado por esses commits, comparar linha a linha o que a branch **adiciona**
   (diff contra o merge-base) com o conteudo atual do arquivo na `main`.
3. Para as **30 refs de arvore** (`completo`, `sujo`, `head`, `stash`, `head` solto): listar todo
   arquivo que existe no ref e **nao** existe na `main`, filtrando artefatos.

**Resultado nas 95 branches.** 22 refs ficaram com cobertura parcial no passo 2. Cada uma foi
aberta e conferida; nenhuma delas deixou codigo perdido:

| ref                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | veredito       | evidencia                                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `claude/fix-vitest-flake-201120-1035`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | obsoleto       | `src/test/external-db-bridge.test.ts` testava a edge `external-db-bridge`, **removida de proposito por seguranca** (proxy de SQL generico); `_linha-de-base.md:1325` e `ESTADO_ATUAL.md:553` registram a remocao na #305 |
| `claude/chore-ci-shellcheck-doc-baseline-20261121-1045`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | feito          | o SC2146 no `find` do `deno-contract-tests` esta corrigido em `ci.yml:130` (`\( -name a -o -name b \) -print0 \| xargs -0`), com flags a mais que a branch tinha                                                         |
| `claude/feat-focus-time-261203-2318`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | obsoleto       | a correcao era tirar `Uint8Array<ArrayBuffer>` porque o runner usava Deno v1.x; hoje o `ci.yml` fixa `deno-version: v2.9.8`, que resolve o generico - o tipo voltou com a #284 e o typecheck passa                       |
| `claude/feat-whatsapp-evolution-provider-20261121-1200`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | superado       | `send-whatsapp/index.ts` hoje le provider e credenciais de `whatsapp_config` no banco (`loadRuntimeConfig()`), com env so como sobreposicao; `_shared/whatsapp-evolution.ts` existe                                      |
| `claude/feat-desktop-instalador-261204`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | superado       | `desktop-build.yml` na `main` gera instalador por sistema **e** os formatos extras (`deb`, `AppImage`, `pkg`, `rpm`) e publica artefato de 30 dias - mais que a branch                                                   |
| `claude/feat-award-gamification-points-261114-1100`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | feito          | a pontuacao entra por `award_points`; a unica linha divergente era texto de `docs/prod-readiness.md`                                                                                                                     |
| `deps/weekly-update`, `docs/prod-readiness-261113-1920`, `chore-pendencias-backlog`, `chore-ci-shellcheck`, `fix-typecheck-divida`, `fix-vitest-flake`, `ci-ratchets-quality`, `feat-tailwind-v4`, `fix-edge-seguranca`, `fix-alert-rule-create-route`, `fix-whatsapp-integration`, `fix-harden-entity-versions-guards`, `feat-sso-empresarial`, `feat-process-mining`, `feat-benchmarking`, `feat-agent-mac-linux`, `feat-privacy-first-watermark`, `infra-vigia-orfaos`, `fix-ocr-cred-explicita`, `fix-deno-buffersource`, `fix-deno-uint8array`, `fix-config-project-id` | feito/superado | as linhas divergentes sao reescritas ou complementares: o arquivo correspondente na `main` e igual ou maior. Nenhuma funcionalidade existe so nessas refs                                                                |

**Resultado nas 30 arvores sujas.** 109 arquivos existem nas refs e nao existem na `main`. Todos
foram classificados:

| grupo                                                          | quantidade | veredito                                                           |
| -------------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `node_modules/`, `.husky/_/`, `dist/`, `release/`, `coverage/` | 100        | artefato de build, ignorado pelo repo                              |
| `.vitest/json/output.json`, `supabase/.temp/*`                 | 9          | cache de ferramenta (versao da CLI, ref do projeto, url do pooler) |

Ou seja: **nenhum arquivo de codigo, SQL, UI ou documento existe apenas numa ref arquivada.**

**Nota de governanca.** Os 44 componentes/hooks que aparecem como "novos" nas arvores sujas de
03/12 nao sao trabalho perdido: saíram da `main` por consolidacao deliberada -
`7d057d0ea` (#495, 25 componentes visuais sem consumidor), `8d3fae480` (#494, 11 hooks e 1 servico
sem consumidor), `b515d235b` (#493, 5 orfaos duplicados do sino) e `e95e169ec` (#489, duas telas de
regra de violacao em uma). O conteudo continua recuperavel nessas refs se algum dia for preciso.

---

## Atualizacao 14/12/2026 (9) - 33 PRs fechadas sem merge e os planos de `docs/`: nada perdido

Fecha a ultima frente da varredura de trabalho parcial: as PRs **fechadas sem merge** (as arquivadas ja
tinham sido medidas na atualizacao (8)) e os `PLANO_*.md` de `docs/`, que continuam cheios de caixas
`- [ ]` sem veredito.

### 1. As 33 PRs fechadas sem merge

16 eram Dependabot (`deps/*`) e 17 eram trabalho de agente. **Todas as 17 tiveram a branch apagada do
remoto**, entao `git cherry`/worktree nao serve: o diff foi baixado com `gh pr diff <n>` e cada linha
**adicionada** pela PR foi procurada no conteudo atual do arquivo em `origin/main` (comparacao de
conteudo, nao de historico).

| cobertura do diff | PRs                                      | o que falta e por que nao e funcionalidade                                                                                                                   |
| ----------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 100%              | #572, #570, #569, #568, #567, #565       | nada falta                                                                                                                                                   |
| 96-99%            | #571, #517, #454                         | linha morta (`const [, setIsMobileMenuOpen]`; hoje o setter e usado em `MainLayout.tsx:23,28,46,53`), reordenacao de import, doc superada                    |
| 66-92%            | #563, #535, #532, #527, #516, #515, #514 | texto de doc com o time Vercel antigo (`juca1` -> `tipromos-projects` -> `promo-brindes-2027`), comentario que ja existe na `main`, hash de baseline de lint |
| 0% confiavel      | #556                                     | doc da **equipe Vercel anterior** (`tipromos-projects`), substituida pela #563 (`promo-brindes-2027`)                                                        |

Funcionalidade das PRs fechadas conferida **presente** na `main`:

| PR         | evidencia na `main`                                                                                                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #454       | `src/components/ScreenCapturesCard.tsx:271-272` (NO TEXT DETECTED + toast) e `:352-356` (`role=button` + `onKeyDown`)                                                                    |
| #514-#517  | `src/pages/ViolationsPage.tsx:61,128,229,320,852` (`StaleDataIndicator`, `invalidateQueries`, `PullToRefresh`); `src/hooks/useViolationsPage.ts:50,206-207` (`isStale`, `dataUpdatedAt`) |
| #527, #535 | `.github/workflows/deploy.yml:174-231` (`verify-deploy` com `merge-base`, deteccao de sucessor e mensagem de deploy cancelado)                                                           |

**Conclusao:** nenhuma das 33 PRs fechadas carregava codigo, SQL, UI ou documento que nao esteja hoje na
`main`. Sao diffs de doc/infra de uma conta Vercel que mudou de nome tres vezes.

### 2. Os `PLANO_*.md` de `docs/`: 178 caixas sem veredito, todas historicas

`docs/PLANO_IMPLEMENTACAO_COMPLETO.md` tem **178 itens `- [ ]` e nenhum `- [x]`**, o que faz o arquivo
parecer uma fila de trabalho pendente. Nao e: os **seis** planos (`COMPLETO`, `EXAUSTIVO`,
`MELHORIAS_v14`, `MELHORIAS_PENDENTES_v20`, `DEFINITIVO_v18`, `IMPLEMENTACAO_v18`) abrem com aviso de
obsolescencia nas linhas 8-15 ("nao implemente nada deste arquivo sem conferir no codigo antes"), e
`docs/agentes/mapa-repo.md` repete o aviso.

Item a item das categorias 8-16 do plano, medido no HEAD de 14/12/2026:

| categoria              | itens                                                | veredito medido                                                                                                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8 Seguranca (10)       | CSP, sanitizacao, 2FA, audit log, token refresh      | **existem**: `src/lib/securityHeaders.ts` + `src/hooks/useSecurityHeaders.ts` + `src/lib/__tests__/securityHeaders.test.ts` (CSP), 47 arquivos com MFA/2FA, `src/lib/errorTracker.ts`; CSRF e irrelevante (JWT em header, sem cookie de sessao) |
| 9 Performance (10)     | code splitting, virtualizacao, Web Vitals            | code splitting em **116** chamadas `lazy(` em `src/routes/AppRoutes.tsx:1`; virtualizacao em `src/pages/AuditLogPage.tsx`; **Web Vitals nao existe** (nao ha `web-vitals`)                                                                      |
| 10 Acessibilidade (10) | axe, skip link, ARIA, reduced motion                 | `prefers-reduced-motion` em 7 arquivos, `docs/A11Y_AUDIT.md`/`docs/ACCESSIBILITY.md`/`docs/VPAT.md`; **skip link nao existe**                                                                                                                   |
| 11 PWA (10)            | manifest, SW, push, offline                          | `public/sw.js` + registro em 4 arquivos; push/background sync **nao existem**                                                                                                                                                                   |
| 12 I18N (13)           | 8 idiomas novos                                      | `src/locales/` **vazio**: a traducao vive em i18next com recursos inline (`LanguageSwitcher.tsx`, `AppSidebar.tsx`, `EmployeeTable.tsx`). 8 idiomas e decisao de negocio, nao pendencia tecnica                                                 |
| 13 IA (10)             | clustering, NLP, previsao                            | existem `halfSpaceTrees`, deteccao de anomalia e process mining (`process_*` RPCs); o resto e produto novo                                                                                                                                      |
| 14 Analytics (10)      | GA4, Mixpanel, A/B                                   | ha rastreio de erro (`errorTracker.ts`) e telemetria interna; GA4/Mixpanel/A-B **nao existem**                                                                                                                                                  |
| 15 Integracoes (10)    | Teams, Jira, Notion, Zapier                          | nao existem; sao integracoes novas, nao trabalho interrompido                                                                                                                                                                                   |
| 16 CI/CD (10)          | Actions, preview, Lighthouse, cobertura, Docker, k8s | **todos existem**: 14 workflows, `.github/workflows/performance.yml` (Lighthouse), `Dockerfile`, `docker-compose.yml`, `k8s/`, `helm/`, `terraform/`                                                                                            |

**Conclusao:** o que o plano lista como "gap critico" ou ja esta em producao (seguranca, charts com
`recharts` em 56 arquivos, forms com `react-hook-form`, CI/CD, Docker/k8s) ou e **feature nova de
produto** (8 idiomas, push notification, GA4/Mixpanel, Jira/Notion/Zapier, Storybook), que nao pode ser
"terminada" porque nunca foi comecada. Os arquivos ficam como registro historico; a fila real continua
sendo este `_linha-de-base.md`.

### 3. Pendencia de `regras-dominio.md` que ja nao existe: permissoes granulares

`docs/agentes/regras-dominio.md:19` afirma que `get_user_permissions` e um stub que retorna
`ARRAY[]::text[]` (baseado no orfao `sql/create_missing_rpcs.sql:45-53`), o que zeraria
`src/hooks/useGranularPermissions.ts:335`. **Medido em producao em 14/12/2026:** a definicao vigente e a
de `supabase/migrations/20261122020000_fix_tenant_rpcs_and_permission_seed.sql:50` (join
`user_roles` -> `roles` -> `role_permissions` -> `permissions`), o seed esta aplicado
(**65** mapeamentos: Admin 32, Manager 17, Analyst 12, User 4 permissoes; **32** permissoes e **4**
papeis cadastrados). A RPC devolve lista real; a pendencia esta **fechada**.

O orfao `sql/create_missing_rpcs.sql` continua sem consumidor (segue congelado no baseline de
`orphan-guard`) e concede `EXECUTE` de `has_role` a `anon` em `:55` - o que ja foi revogado pela
`20260712221249_6575793a`. **Nao execute esse arquivo**: ele reverte a revogacao.

---

## Atualizacao 14/12/2026 (10) - os 942 commits inalcancaveis e os 254 stashes: nada perdido

Ate aqui a varredura tinha medido PRs fechadas, refs `refs/arquivo/vigia/*` e os planos de `docs/`.
Faltava o subsolo do repositorio: objetos que **nenhuma branch, tag ou PR alcanca**. Se algum agente
commitou ou guardou trabalho num `git stash` de uma worktree que depois foi removida, o unico vestigio
e um commit inalcancavel - e ele morre no proximo `git gc`.

### 1. O universo medido

`git fsck --unreachable --no-reflogs` no clone de referencia em 14/12/2026: **942 commits inalcancaveis**
(0 stashes nomeados em `git stash list`, 0 branches remotas orfas - as 6 refs remotas fora da `main`
sao as 6 PRs abertas, e `origin/contexto` e servico).

Dos 916 que tem pai, **66 tem o diff byte-identico a um commit da `main`** (`git patch-id --stable`
comparado com os 14.750 patch-ids da historia da `main`). Os outros 850 foram classificados pelo subject:

| grupo                                                   | quantidade | veredito                                                                            |
| ------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `chore(contexto): ...` (retrato/regras/banco por bot)   | 398        | snapshot automatico do workflow `contexto`; o estado atual esta na `main`, superado |
| `foto completa/sujo de ...` (varredura do vigia)        | 11         | retrato de arvore de trabalho em `/tmp`, conteudo auditado na atualizacao (8)       |
| `WIP on <branch>` / `index on <branch>` / `On <branch>` | 254        | stash de worktree removida - o risco real de trabalho parcial (medido no item 3)    |
| commit normal de agente                                 | 187        | medido arquivo por arquivo (item 2)                                                 |

### 2. Os 187 commits de agente

Metodo: para cada commit, o diff contra o proprio pai, e cada arquivo tocado conferido **existir ou nao
no HEAD da `main`** (`git cat-file -e main:<path>`), mais busca das linhas adicionadas no conteudo atual.

| situacao                                                  | quantidade | veredito                                                           |
| --------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| incorporado (todos os arquivos no HEAD, linhas presentes) | 135        | nada a fazer                                                       |
| arquivo existe na `main`, conteudo evoluiu                | 38         | o commit era um passo intermediario; a versao final esta na `main` |
| arquivo tocado ausente do HEAD                            | 14         | **todos falsos positivos**, um a um na tabela abaixo               |

Os 14 que apareceram como "perdidos" e o que cada um realmente era:

| commit                                                  | por que nao e trabalho perdido                                                                                                                                                                                                                            |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `9d67a5640e` feat(a11y): axe-core                       | `e2e/a11y.spec.ts`, os 6 `src/i18n/locales/*.json`, `Auth.tsx` e `NotFoundPage.tsx` estao na `main`; os "ausentes" sao `desktop-agent/release/*` (AppImage/rpm/deb = artefato de build, ignorado)                                                         |
| `9e61835a1b` feat(violations): lista desatualizada      | `StaleDataIndicator` esta em `ViolationsPage.tsx:61,128`; o resto da lista era `desktop-agent/release/*`                                                                                                                                                  |
| `09ea5a890d` / `54f8c35ef1` rate limiting por plano     | `_shared/rateLimitTiered.ts`, `_shared/rateLimitTiered_test.ts` e a migration `20261203230000_rate_limiting_tiered.sql` estao na `main`                                                                                                                   |
| `1dd54f095e` feat(admin): auditar remocao               | `supabase/functions/admin-remove-user/{index,behavior_test}.ts` e os 7 `test_stubs/*` estao na `main`                                                                                                                                                     |
| `ea0986e58c` / `5dc6a6f70b` fix(edge): Uint8Array       | a `main` **mantem** `Uint8Array<ArrayBuffer>` (`upload-recording-chunk/index.ts:46,53,142`) e `node scripts/ci/deno-check-ratchet.mjs` devolve `baseline=0, atual=0` no deno 2.9.9 - o workaround era para deno < 2.2, onde `Uint8Array` nao era generico |
| `9f7d5106ac` / `def55275be` bump @sentry 11.16 -> 11.19 | `package.json:52-54` ja esta em `^11.21.0`                                                                                                                                                                                                                |
| `b4cb2df1de` / `5068f7d132` fix(db): 8 tabelas sem DDL  | a migration `20251218000000_criar_tabelas_multitenant_ausentes.sql` nao existe na `main`, mas o assunto esta na **PR #614 aberta** (branch `claude/fix-tabelas-sem-create-261213-2130`)                                                                   |
| `86987eacf5` fix(ci): alvo rpm nao derruba o build      | `desktop-build.yml:131` tem exatamente o soft-fail (`--config.linux.target=rpm ...                                                                                                                                                                        |     | echo "::warning::..."`); o wrapper de diagnostico que veio antes foi abandonado porque a causa foi identificada |
| `2fdfbd4e3b` fix(ci): log do wrapper de rpm             | idem acima: o wrapper nao existe na `main` porque a solucao adotada foi o soft-fail, nao o diagnostico                                                                                                                                                    |
| `c07dc9f735` docs(readme)                               | e o commit da **#619**, mergeada hoje como `83e0edce0` (squash muda o patch-id, por isso nao casou)                                                                                                                                                       |
| `556e123f04` chore(hooks): remove 9 hooks               | commit de **remocao**: os 9 arquivos citados como "ausentes" foram removidos de proposito (`8d3fae480`, #494)                                                                                                                                             |

### 3. Os 254 stashes

Para cada stash, o diff contra o commit base da branch: **todos os arquivos tocados existem no HEAD**,
exceto os 8 `src/hooks/use*.ts` de um stash de `claude/chore-hooks-mortos-261204-2130` e os 3
`src/components/Notifications*.tsx` de `claude/chore-orfaos-notificacao-261205-0900` - nos dois casos o
proprio stash **apagava** os arquivos (chore de remocao de orfaos), entao "ausente na `main`" e o
resultado esperado, nao a perda.

Os 27 stashes cujas linhas adicionadas nao apareceram no HEAD foram lidos um a um:

| stash / branch                                                    | o que era                                                                                                                                                                                                       |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `6860888695`, `2fc1d7c6ee` (`feat-a11y-axe`)                      | 90 arquivos de `desktop-agent/release/` (AppImage, rpm, deb) + `e2e/a11y.spec.ts` e locales **presentes** na `main`                                                                                             |
| `e905c8f1b3` e mais 7 (`feat-desktop-rpm-pkg`)                    | wrapper de diagnostico do `rpmbuild` no `desktop-build.yml`; abandonado - a `main` usa soft-fail em `:131`                                                                                                      |
| `e0ce000dbf`, `671891ffbd`, `002e85329d` (`focus-time`, `tmp478`) | troca `Uint8Array<ArrayBuffer>` -> `Uint8Array` no `upload-recording-chunk`; desnecessaria no deno atual                                                                                                        |
| `eabbde1aad` (`feat-violations-error-state`)                      | traduzir o `RichTextEditor` para PT-BR, `role=textbox`/`aria-label` e trocar o `Textarea` por ele no `ViolationsPage`; **tudo na `main`** (`ViolationsPage.tsx:60,761`, `RichTextEditor.tsx` com "Digite aqui") |
| `f0e95c9928`, `c3e2f1b96a` (`fix-sync-mapeamento-promo-gifts`)    | preencher `empresa_espelho_id`/`produto_espelho_id` na propria edge; a `main` faz melhor: `sync-fonte-externa/index.ts:333,463` chama `fn_vincular_contatos_espelho`/`fn_vincular_tecnicas_espelho` em lote     |
| `7b3220cd52`, `02cf755c7a` (`chore-orfaos-notificacao`)           | stash que apagava `NotificationCenter`/`NotificationsDropdown`/`NotificationsPanel` e `useActivityHistory`                                                                                                      |
| `710474bd7f`, `d9b66491a7` (`feat-multiregion-finops`)            | `rateLimitTiered.ts`, `rateLimitTiered_test.ts` e a migration `20261203230000_...` **presentes** na `main`                                                                                                      |

**Conclusao.** Nenhum dos 942 commits inalcancaveis carrega codigo, SQL, UI ou documento que nao esteja
na `main` ou em PR aberta identificada. Os unicos residuos sao snapshots do bot `contexto` e stashes de
worktrees ja mergeadas. Nada precisa ser resgatado; nada foi apagado.

## Atualizacao 14/12/2026 (11) - varredura dos 95 docs por arquivo citado: nada de trabalho parcial escondido

Medi os **95 arquivos `.md` de `docs/`** procurando evidencia de trabalho de
agente que ficou pela metade: todo token em backtick com extensao de codigo
(`.ts`, `.tsx`, `.sql`, `.yml`, `.json`, `.mjs`, `.js`, `.css`, `.html`, `.sh`)
foi testado contra o repositorio, por caminho literal e por basename.

**Resultado: 9 docs citam um caminho que nao existe em lugar nenhum** — e os
nove descrevem a ausencia de proposito, nao trabalho perdido:

| Doc                                     | Citacao                                                                                            | Por que e legitima                                                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `PLANO_MELHORIAS_PENDENTES_v20.md`      | 111 paths (`desktop-agent/src/main/crashReporter.ts`, `services/browserHistory.ts`, `__tests__/*`) | plano de features de outro produto, com o AVISO de historico no topo                                                  |
| `PLANO_IMPLEMENTACAO_COMPLETO.md`       | 54 (`e2e/*.spec.ts`, `.storybook/*`, `charts/AreaChart.tsx`)                                       | idem                                                                                                                  |
| `PLANO_IMPLEMENTACAO_EXAUSTIVO.md`      | 30 (`.storybook/*`, `e2e/*`)                                                                       | idem                                                                                                                  |
| `PLANO_IMPLEMENTACAO_DEFINITIVO_v18.md` | 23 (`k8s/*`, `helm/templates/*`, testes)                                                           | idem — descreve Kubernetes/Helm, que nao existem no projeto                                                           |
| `PLANO_MELHORIAS_v14.md`                | 11 (`src/i18n.ts`, `stores/authStore.ts`, `services/violationService.ts`)                          | idem                                                                                                                  |
| `pendencias/_linha-de-base.md`          | 3                                                                                                  | o proprio texto diz que sao **mocks removidos** (`useTenant.ts`) e **removidos por seguranca** (`external-db-bridge`) |
| `agentes/scripts-autonomos.md`          | 3 (`.github/toolchain.json`, `supabase/schema-manifest.json`)                                      | o texto diz "**nao portado**" e "**nao existe aqui**"                                                                 |
| `QA_AUDIT_REPORT_v20.md`                | 1 (`src/hooks/useAuth.tsx`)                                                                        | relatorio do rename para `useAuthContext.tsx`                                                                         |
| `COMPONENTS.md`                         | 1 (`__tests__/ComponentName.test.tsx`)                                                             | template generico de exemplo                                                                                          |

### O que estava realmente quebrado

`docs/README.md` nao apontava para `PLANO_*`: era o indice do template, e **8
dos 11 links apontavam para arquivos inexistentes** (`ARCHITECTURE.md`,
`DEPLOYMENT.md`, `TESTING.md`, `SECURITY.md`, `TROUBLESHOOTING.md`,
`components/README.md`, `hooks/README.md`, `edge-functions/README.md`). No
Linux a caixa do nome importa, entao `DEPLOYMENT.md` nao resolve para o
`deployment.md` que existe. Corrigido na PR #624: o indice agora tem 52 links,
todos conferidos em disco.

`docs/AUDITORIA_ENTERPRISE_SENTINELA.md` afirmava `10/10` e citava
`src/services/violationService.ts` (inexistente) para "Deteccao de Violacoes".
As violacoes existem em `src/pages/ViolationsPage.tsx`,
`src/pages/ViolationDetailPage.tsx` e 8 hooks `useViolation*`. Corrigido na
mesma PR.

### Consequencia para o proximo agente

Nao perca tempo relendo os `PLANO_*`: as 178 caixas abertas ja foram medidas na
Atualizacao (9), as 144 docs estao varridas aqui, e a fonte de verdade segue
`_linha-de-base.md` + `ESTADO_ATUAL.md:§14`.

## Atualizacao 14/12/2026 (12) - os 2 docs de acessibilidade diziam PASS sem nunca ter sido medido

`docs/VPAT.md` (16 linhas) e `docs/A11Y_AUDIT.md` (23 linhas) eram os ultimos dois documentos de entrada
que ainda carregavam afirmacao sem prova. Os dois declaravam versao **14.0.0, janeiro/2026** e nota cheia:

| doc                  | afirmava                                                            | realidade no HEAD (17.0.0)                                                       |
| -------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `docs/VPAT.md`       | "Level A: Supports", "Level AA: Partially Supports"                 | existe axe-core no CI so nas 6 telas publicas; autenticadas e leitor de tela nao |
| `docs/A11Y_AUDIT.md` | Keyboard/Screen Reader/Contrast/Focus **pass**, "meets WCAG 2.1 AA" | "Screen Reader: Pass" nunca rodou; cobertura real e o `e2e/a11y.spec.ts`         |

O que **existe de verdade** e ja roda em CI a cada push:

- `@axe-core/playwright` (`package.json:93`) e `e2e/a11y.spec.ts` com `wcag2a`/`wcag2aa`/`wcag21a`/`wcag21aa`
  em `/auth`, `/forgot-password`, `/reset-password`, `/verify-report`, `/monitoring-policies` e 404;
  violacao quebra o build (`expect(...).toHaveLength(0)`).
- `SkipLinks` montado em `src/layouts/MainLayout.tsx:37` apontando para o `<main>` em `:73`.
- `:focus-visible` em `src/index.css:118-130`; `useFocusTrap.ts` e `useA11y.ts`; `aria-live` em 17 arquivos;
  `aria-*`/`role=` em 148 `.tsx`; `lang="pt-BR"` em `index.html:2`.
- `prefers-reduced-motion` em `StatCard.tsx:17` e `PresentationMode.tsx:17`, e o proprio spec emula o modo.
- Testes unitarios: `src/components/ui/__tests__/SkipLinks.test.tsx` e `toast-a11y.test.tsx`.

Os dois docs foram reescritos com essa evidencia e com a secao "Nao verificado" (telas autenticadas, leitor
de tela, zoom/reflow, janela Electron, teste com usuarios). **A lacuna que sobra e de produto**: para o axe
cobrir as telas autenticadas falta um usuario de teste somente-leitura no Supabase de producao - o
`e2e/a11y.spec.ts:9-14` registra isso desde que foi escrito. Fica aqui como proximo passo, nao como bug.

## Atualizacao 14/12/2026 (13) - as 270 "melhorias completas" do v20: 100% por dentro do v20, zero nomes iguais aqui

`docs/IMPLEMENTATION_COMPLETE_v20.md` fecha com "270/270 (100%) - EXCELENCIA E PERFEICAO ALCANCADAS". O
topo do arquivo ja avisa que e historico e que saiu do repo arquivado `adm01-debug/sentinela`, mas a
tabela abaixo continua sendo lida como promessa. Medi item por item no HEAD:

| Categoria do doc | Existe com esse nome                                                                          | Existe com outro nome (mesma funcao)                                                                                                                        | Nao existe                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Charts (12)      | 5 (`PieChart`, `AreaChart`, `RadarChart`, `ScatterChart`, `Heatmap`, `Sparkline`)             | `BaseLineChart`, `BaseBarChart`, `BaseDonutChart`; `ChartTypeSwitcher`                                                                                      | `ComposedChart`, `Treemap`, `FunnelChart`, `GaugeChart`                                                   |
| Forms (19)       | 0                                                                                             | `ui/form.tsx`, `FormItem`, `FormMessage`, `Combobox`, `DatePicker`, `TimePicker`, `RichTextEditor`, `ColorPicker`, `SearchAutocomplete` (primitivos shadcn) | os 19 `Form*` do doc                                                                                      |
| Data-Display (9) | 9                                                                                             | -                                                                                                                                                           | -                                                                                                         |
| Guards (10)      | 3 (`AuthGuard`, `GuestGuard`, `AdminGuard`, `PermissionGuard` saem de `src/guards/index.tsx`) | `PermissionGate`, `SupervisorGuard`, `provider.tsx`                                                                                                         | `RoleGuard`, `FeatureFlagGuard`, `SubscriptionGuard`, `OwnerGuard`, `OnboardingGuard`, `MaintenanceGuard` |

Leitura correta: o v20 foi "completo" **dentro do outro repositorio**. Neste projeto a funcionalidade
equivalente existe por caminho diferente (4 graficos base + 3 wrappers, primitivos do shadcn, 5 guards +
`PermissionGate`) e os nomes do doc nunca foram portados. Nada aqui e trabalho de agente interrompido: os
`Form*`/`Charts` nomeados do doc nunca tiveram commit neste repo.

Vale como lacuna de produto, nao como perda:

- `Treemap`, `FunnelChart` e `GaugeChart` nao tem equivalente. Se algum painel pedir funil ou medidor, o
  componente precisa ser escrito.
- `FeatureFlagGuard`, `SubscriptionGuard`, `OnboardingGuard` e `MaintenanceGuard` nao tem equivalente por
  nome - a checagem equivalente e feita dentro das paginas com `PermissionGate`. Só viram trabalho real se
  houver plano de cobranca, onboarding em etapas ou manutencao programada.

## Atualizacao 14/12/2026 (14) - os 12 jobs do cron e os segredos: medido no banco, nao no doc

Duas pendencias ficaram abertas como "NAO VERIFICADO" porque a prova estava no banco de producao, nao no
repositorio. Medido agora (`pg` em `aws-0-us-east-1`, ref `jgnmwvzephsozsqmcpzb`):

| Pendencia                                              | Resultado medido                                                                                                  |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| "rotacionar a `sb_secret_...` que ficou no `cron.job`" | **resolvida**: `command like '%sb_secret%'` = 0, `%eyJ%` = 0, `%Authorization%` = 0 em **12** jobs                |
| "os jobs leem o segredo do cofre?"                     | sim: `headers:=jsonb_build_object(..., 'x-cron-secret', (select secret from public.cron_secrets where name=...))` |
| `cron_secrets` e protegida?                            | `relrowsecurity = true`, **0 policies**, grants so para `service_role` - `anon` e `authenticated` nao tem SELECT  |
| "o corpo do sync passou a levar `fonte`?"              | os 3 jobs `sync-*-every-6h` rodaram hoje as 06:17, 06:22 e 06:27 com status `succeeded`                           |

Os 10 ultimos registros de `cron.job_run_details` estao todos `succeeded` (`siem-forwarder` a cada 5min,
`escalate-dispute-sla` a cada 15min, `slack-mttr` e `expire-recordings` de hora em hora).

### Varredura de segredo no codigo

`git grep` no HEAD `7a6f2c35e` por `sb_secret_`, JWT `eyJhbGciOiJIUzI1NiI` e token `sbp_`:

| Arquivo                               | O que e                                                                                                                                                           |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/ai-context/cenarios.mjs:119` | **fixture do proprio detector** - JWT de exemplo da RFC 7519 (`eyJzdWIiOiIxMjM0NTY3ODkwIn0`) e `sk_live_abcdefghijklmnop`, usado para provar que o alerta dispara |
| `.github/workflows/contexto.yml:98`   | **o regex do detector** (`eyJ...                                                                                                                                  | sb_secret_ | sbp_... | postgres://...`) |

Nenhum segredo real commitado. `sb_secret_` aparece tambem em `.env.example`, `docs/agentes/banco.md`,
`docs/guides/CONFIGURATION.md` e neste arquivo - todos como nome de variavel, nao como valor.

---

## (15) `docs/prod-readiness.md` — numeros velhos e bloqueios ja resolvidos

**O que era.** Um relatorio de prontidao parado na `main` `9954e10a866` (14/11/2026), com 121 rotas, 57
edge functions, 162 migrations, 1767 testes, lint baseline 1334 e "12 workflows". Declarava `project_id =
"ybvdtjpyolbnjirjrthe"` no `config.toml` (o real e `jgnmwvzephsozsqmcpzb`) e listava como **BLOQUEADO**
duas coisas que ja estavam resolvidas: acesso ao banco e o `npm audit fix` do `update-deps`.

**Por que importa.** Relatorio de prontidao desatualizado e pior que nenhum: o proximo agente le "producao
no ar via Vercel" e "sem credencial do Supabase" e toma a decisao errada. Mesmo genero da #632 (VPAT
declarando WCAG sem nunca ter rodado) e da #633 (v20 declarando 270/270).

**O que foi medido em 14/12/2026 na `main` `a0276a8ec`** e agora esta no documento:

| Item              | Antes (14/11) | Medido hoje                       | Como                                        |
| ----------------- | ------------- | --------------------------------- | ------------------------------------------- |
| `<Route>`         | 121           | **124** (79 caminhos)             | `grep -c '<Route' src/routes/AppRoutes.tsx` |
| Edge functions    | 57            | **59** (60 pastas, 1 e `_shared`) | `ls -d supabase/functions/*/index.ts`       |
| Migrations        | 162           | **173**                           | `ls supabase/migrations \| wc -l`           |
| Tabelas em public | 197           | **208**, 0 sem RLS                | `pg_tables` + `pg_class.relrowsecurity`     |
| Policies          | 488           | **497**                           | `pg_policies`                               |
| Arquivos de teste | 62            | **176**                           | `vitest run`                                |
| Testes            | 1767          | **2489 passed**                   | `vitest run`                                |
| lint-ratchet      | 1334 baseline | **957/957, novas=0**              | `lint-ratchet.mjs`                          |
| format-ratchet    | —             | **1274/1274, novos=0**            | `format-ratchet.mjs`                        |
| typecheck         | —             | **baseline 0**                    | `typecheck-ratchet.mjs`                     |
| Workflows         | 12            | **14**                            | `ls .github/workflows`                      |

**Bloqueios corrigidos no documento.**

- "RLS/policies — falta credencial do Supabase" → **resolvido**: `psql` direto no projeto
  `jgnmwvzephsozsqmcpzb`; 208/208 com RLS.
- "Update Dependencies falha no `npm audit fix`; fix na PR #132" → a **#132 foi mergeada em
  2026-11-14T11:50:14Z** e `update-deps.yml:30` e `npm audit fix || true`. Os 12 advisories sem correcao
  automatica continuam sinalizados no `npm audit` (moderate), por design.
- **Bloqueio que nasceu depois:** o alias de producao `sentinela-v2.vercel.app` responde **503
  `DEPLOYMENT_PAUSED`**. ANEXO 5 ficou marcado como registro historico.

**Nada foi descartado.** O texto original de cada anexo foi mantido; so recebeu nota de data e estado. Os
anexos que ainda valem (2 = tabelas, 4 = gates do CI, 7 = Deploy Vercel) ficaram intactos.

## (16) Relatorios de QA/auditoria declarando estado atual sem marca de data

**O que era.** Seis documentos assinados por agentes anteriores afirmavam, sem data de validade, um
estado que nao e mais o de hoje:

| Arquivo                                  | Alegacao no topo                                       | Realidade em 14/12/2026                                                        |
| ---------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `docs/AUDITORIA_FUNCIONALIDADES.md`      | "15/03/2026 - AUDITORIA COMPLETA, TODAS IMPLEMENTADAS" | documento de marco; nada foi remedido desde entao                              |
| `docs/FUNCIONALIDADES_COMPLETAS.md`      | "Ultima atualizacao: 15/03/2026"                       | idem                                                                           |
| `docs/AUDITORIA_ENTERPRISE_SENTINELA.md` | "Status Geral: Operacional (10/10), versao 17.0.0"     | producao responde **503 `DEPLOYMENT_PAUSED`** na Vercel                        |
| `docs/QA-REPORT.md`                      | "v20 - QA ANALYSIS REPORT", jan/2026                   | repo v20 ja foi arquivado                                                      |
| `docs/QA-CLEANUP-REPORT.md`              | "Status: OPTIMIZED & CLEAN", 2438 arquivos             | hoje `src` tem outra contagem; 2038 arquivos foram removidos por aquele agente |
| `docs/QA_AUDIT_REPORT_v20.md`            | "CONCLUIDA COM SUCESSO", 745 hooks / 2226 testes       | 501 hooks / 2489 testes medidos hoje                                           |

**Por que importa.** Um agente que abre qualquer um deles le "Operacional 10/10" e "auditoria completa"
e nao investiga. Mesmo genero da #632 (VPAT sem execucao), #633 (v20 270/270) e #635 (prod-readiness
parado em novembro).

**O que foi feito.** Aviso de 7 linhas no topo dos 6 documentos, com os numeros remedidos na `main`
`a0276a8ec` e o ponteiro para este arquivo como fonte de verdade. O `docs/PLANO_IMPLEMENTACAO_COMPLETO.md`,
que ja tinha aviso de 09/12/2026, foi atualizado com os numeros de hoje (58->59 edges, 168->173 migrations,
500 -> 501 hooks) e a mesma referencia.

**Nada foi descartado.** Nenhum documento perdeu conteudo; cada um ganhou apenas o cabecalho.

**Verificacao de que os hooks do QA_AUDIT existem de fato:** `src/hooks/useFeatureFlags.ts` (86 linhas,
orfao congelado no baseline), `src/hooks/useSubscription.ts` (106 linhas, vivo — usado em
`src/pages/BillingSettingsPage.tsx:13`) e `src/hooks/useAppConfig.ts` (144 linhas, vivo — usado em
`src/pages/admin/AppConfigPage.tsx:20` via `useAppConfigPage`). Ou seja: o trabalho daquele relatorio
foi incorporado; o que faltava era so o registro honesto.

**format-ratchet:** 1274 -> **1267** (os 7 documentos passaram a estar formatados).

### Auditoria das 19 tabelas citadas na AUDITORIA_FUNCIONALIDADES

`psql` no projeto real, 14/12/2026: **19/19 existem em `public`** - `login_security_events`,
`blocked_ips`, `geo_blocks`, `geo_blocking_settings`, `keystroke_details`, `agent_keys`, `mobile_devices`,
`alert_notification_settings`, `ai_analysis_reports`, `geofences`, `employee_geofences`,
`geofence_violations`, `badges`, `employee_badges`, `employee_points`, `work_schedules`,
`employee_schedules`, `internet_access_settings`, `session_recordings`. **Nenhuma funcionalidade perdida.**

Tres evidencias do documento apontam para nomes que nao existem mais no codigo, mas a funcao existe:

| Evidencia citada       | Estado em 14/12/2026                                                                                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `verify-email` (edge)  | pasta nao existe; confirmacao e feita pelo Supabase Auth nativo (`useAuthPage.ts:186` `signUp` com `emailRedirectTo`) e o envio por `send-email-notification` (`useEmailNotification.ts:14`) |
| `SessionPlayback.tsx`  | componente nao existe; a tela existe como `/admin/session-recordings` (`AppRoutes.tsx:737`)                                                                                                  |
| `AlertRulesPage.tsx`   | consolidada em `/admin/violation-rules` (PR #404); `/alerts/rules` e `/alerts/rules/new` viram redirect (`AppRoutes.tsx:246-250`)                                                            |
| `useSupabaseSession()` | nao existe; os guards usam `useAuth` (`src/guards/index.tsx`)                                                                                                                                |

### Numeros de arquitetura atualizados

`docs/architecture.md` (o doc que um agente novo le primeiro) tinha 6 contagens de novembro:

| Item           | Antes | Agora | Como                                  |
| -------------- | ----- | ----- | ------------------------------------- |
| Edge functions | 56    | 59    | `ls -d supabase/functions/*/index.ts` |
| Migrations     | 162   | 173   | `ls supabase/migrations \| wc -l`     |
| Tabelas public | 197   | 208   | `pg_tables` no projeto real           |
| Arquivos teste | 144   | 176   | `vitest run`                          |
| Testes         | ~2357 | 2489  | `vitest run`                          |

Os avisos de "documento historico" em `PLANO_IMPLEMENTACAO_EXAUSTIVO.md`, `PLANO_IMPLEMENTACAO_v18.md`,
`PLANO_MELHORIAS_v14.md` e `PROMPT_CONTINUACAO_v14.md` tambem citavam numeros velhos (58 edges / 168
migrations / 500 hooks); passaram a citar os de hoje.

**Varredura final** por `56 edge`, `57 edge`, `58 edge`, `162 migration`, `168 migration`, `197 tabela`,
`158 tabela`, `1334`, `121 rotas`, `1767`, `144 arquivos` em todo `docs/` e no `README.md`: **zero** fora
dos registros historicos nominais (`_linha-de-base.md`, `prod-readiness.md` e o log de 20/11/2026).

**format-ratchet:** 1267 -> **1264**.

## (17) 261 refs arquivo/vigia/*: prova de que nao existe trabalho de agente perdido

O vigia arquiva todo worktree encontrado fora do lugar em refs `arquivo/vigia/<caminho>/...`. Sao **261 refs**
com **93 nomes de branch unicos**. Como o objetivo e nao perder trabalho de outro agente, cada uma foi comparada
com a `main`, arquivo por arquivo.

**Duas linhagens, nao uma.** A `main` do Sentinela_V2 tem **8 commits** (root `05c372d2`, 2222 arquivos), porque o
repositorio nasceu de um snapshot. As refs de `sent_w`, `sent_sec_wt` e `sent_deploy_wt` carregam a linhagem
historica do Sentinela v17/v20: **15272 commits** (root `bebc3a20`, `package.json` = `sentinela` 17.0.0). Isso
explica o numero de 14995 "commits exclusivos" que aparece em `rev-list` — nao e trabalho novo, e historia
paralela completa que nao pertence a este repositorio.

**Refs da mesma linhagem da `main` — 12, todas conferidas:**

| Ref                                                                                                                                                                                                                                                                        | Diff vs `main`                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `chore-estado-atual-revalidado`, `docs-cron-e-segredos-verificados`, `docs-indice-e-auditoria-reais`, `docs-prod-readiness-atual`, `docs-v20-nomes-auditados`, `docs-vpat-a11y-reais`, `fix-agents-md-afirmacoes-falsas`, `fix-contexto-indice`, `infra-e2e-apt-microsoft` | **sem alteracao** (100% incorporadas)                                        |
| `fix-guarda-empresa-rpc`                                                                                                                                                                                                                                                   | 1 migration, 812 linhas -> PR **#617** aberta                                |
| `fix-replay-drift`                                                                                                                                                                                                                                                         | 2 migrations, 174 linhas -> PR **#615** aberta                               |
| `fix-revoke-anon-rpc`                                                                                                                                                                                                                                                      | 1 migration, 52 linhas -> PR **#613** aberta                                 |
| `fix-tabelas-sem-create`                                                                                                                                                                                                                                                   | `git diff <ref> e532c0dcd` = **vazio** -> e exatamente o head da PR **#614** |

**Conclusao: nenhuma branch de agente foi perdida.** Tudo que tem commit exclusivo esta em PR aberta
(#613, #614, #615, #617, #631, #635 e as 6 dependabot); o resto e identico a `main`.

**Os 29 componentes que so existem na linhagem antiga.** Uma ref de 03/12/2026 (`feat-sso-empresarial`) tem 29
arquivos em `src/components/` que nao existem na `main` nem com outro path: `ActivityFeed`, `ActivityHeatmap`,
`ActivityStatsCards`, `AlertItem`, `AlertsChart`, `ApplicationCard`, `CustomTooltip`, `EmployeeAlertItem`,
`EmployeeRow`, `HeatmapCalendar`, `KPIWidget`, `KeyboardShortcutsHelp`, `NotificationCenter`,
`NotificationsDropdown`, `NotificationsPanel`, `RealtimeActivityFilters`, `RealtimeClicksCard`,
`RealtimeKeystrokesCard`, `SearchDrawer`, `SecurityMetrics`, `SessionPlayback`, `TimelineViewer`,
`ViolationsRealtimeTable`, `AlertSummaryWidget`, `DistributionWidget`, `GoalProgressWidget`, `HeroMetrics`,
`LeaderboardWidget`, `LiveStatWidget`. Nao e trabalho perdido:

1. `git log --diff-filter=D origin/main` para esses arquivos = **vazio**: eles nunca estiveram na `main` do V2.
2. Na propria linhagem antiga, **23 dos 29 nao sao importados por nenhum arquivo**; os outros 6 tem 1-2
   referencias (barrels `index.ts`). Sao orfaos, do mesmo lote que o `orphan-guard` congela em 568.
3. `SessionPlayback` tem rota viva e diferente aqui: `/admin/session-recordings` (`AppRoutes.tsx:737`).

Registro permanente: o conteudo dessas refs esta preservado no repositorio. Nada foi excluido nesta auditoria.

## (18) O ROADMAP_2026 listava como "planejado" o que ja esta rodando

`docs/ROADMAP_2026.md` dizia **"DLP F2 - Proximo; F3/F4, macOS e Linux - Planejado"** e apresentava Q2, Q3 e Q4
como futuro. Medido no repositorio e no banco: **o roadmap inteiro esta implementado**, com cron em producao.

| Epico             | Prova                                                                                                                                                                                                                                               | Linhas hoje                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| DLP F1-F4         | 68 arquivos citam `dlp`; edges `dlp-policy-sync` e `dlp-incident-report`; 4 paginas (`DLPPoliciesPage`, `DLPIncidentsPage`, `DLPRedactionLogPage`, `DlpFingerprintsPage`); rotas `/admin/dlp/{policies,incidents,redactions,keywords,fingerprints}` | `dlp_classifiers` 12, `dlp_policies` 3                                                |
| OCR local + nuvem | `ocrService.ts`, `ocrTesseract.test.ts`, `ocrCloud.ts`; edge `ocr-screenshot`                                                                                                                                                                       | —                                                                                     |
| macOS + Linux     | `desktop-agent/package.json` (`build:mac`, `build:linux`, `dmg`/`deb`/`rpm`/`AppImage`, entitlements); `desktop-build.yml` matrix ubuntu+windows+macos, arm64+x64                                                                                   | —                                                                                     |
| UEBA              | edge `risk-score-calculator`; cron `behavioral-baseline-builder-daily` (12 4 * * *); 3 paginas em `src/pages/admin/ueba/` e 3 rotas                                                                                                                 | `behavioral_baselines` 0 (gera com uso)                                               |
| MITRE ATT&CK      | `mitre_techniques` + `incident_mitre_mapping`                                                                                                                                                                                                       | **5 tecnicas** (meta era >=5)                                                         |
| SIEM              | edge `siem-forwarder`; cron `siem-forwarder-every-5min`; `SIEMPage`, rota `/admin/siem`                                                                                                                                                             | `siem_connectors` 0 (nasce ao configurar)                                             |
| Compliance        | `ComplianceFrameworksPage`, `/admin/compliance-frameworks`                                                                                                                                                                                          | `compliance_frameworks` **5**, `compliance_controls` **30** (meta era >=4 frameworks) |
| Retention + DSAR  | `RetentionPoliciesPage`, `/admin/retention`; edge `data-retention-enforcer` + cron diario                                                                                                                                                           | `data_retention_policies` 2                                                           |
| SCIM/SAML/OIDC    | edge `scim-v2`; 11 arquivos citam `scim`, 8 citam `saml`                                                                                                                                                                                            | `scim_tokens` 0                                                                       |
| Multi-region      | `company_regions`, `company_region_history`                                                                                                                                                                                                         | 0 (nasce ao escolher regiao)                                                          |
| FinOps            | `FinopsPage`, rota `/admin/finops`                                                                                                                                                                                                                  | —                                                                                     |
| i18n              | `src/i18n/locales`: **6 idiomas** (pt, en, es, de, fr, it) — a meta era 3                                                                                                                                                                           | 6                                                                                     |

**Acao:** tabela Q1 corrigida para `✅ Entregue` nos 5 itens, e uma secao "Estado medido - evidencia por epico"
foi anexada ao documento. O que **falta de verdade** nao e codigo: e configuracao por cliente (conector SIEM,
IdP do cliente, regiao) e as metricas que dependem de estacao/piloto (latencia P95 de OCR, SSO em piloto).

## (19) `docs/SLA.md` prometia 99,99% sem nenhum coletor de uptime

O documento apresenta tabela de disponibilidade por plano (99,99% / 99,9% / 99,5%) sem dizer que e **proposta**.
Nao existe coletor de uptime no repositorio (`monitoring/`, `prometheus/`, `grafana/` sao referencia, sem deploy) e
a producao respondia **503 `DEPLOYMENT_PAUSED`** em 14/12/2026. Foi adicionado aviso no topo: proposta contratual,
nao medicao; numero apurado so em `docs/prod-readiness.md`.

`docs/ADR.md` recebeu nota de atualidade sem tocar no texto original: ADR-002 ainda diz "Lovable Cloud" (hoje
Supabase `jgnmwvzephsozsqmcpzb`, 59 edges, 173 migrations); ADR-001 cita React 18 e o `package.json` esta em
**React `^19.3.1`**; ADR-007 (RLS 100%) esta **confirmado** (208 tabelas, zero sem RLS); ADR-008 segue valido com a
pendencia conhecida de `create_monthly_partition`.

`docs/agentes/mapa-repo.md` foi conferido e esta **correto**: os 7 arquivos que ele manda ler existem, incluindo
`ESTADO_ATUAL.md` (126 KB hoje, o documento diz 114 KB — ordem de grandeza certa).
`docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md` tambem esta correto: as tabelas de espelho citadas existem e a
escrita so pelo caminho `service_role` do `sync-fonte-externa`, como esta escrito.

## (20) As features "de roadmap" fora do roadmap estao ligadas ponta a ponta

Os 93 nomes de branch arquivados pelo vigia sugeriam funcionalidades que o `ROADMAP_2026.md` nem cita. Todas foram
procuradas no codigo: **nenhuma esta pela metade** — cada uma tem pagina, hook, rota, entrada na sidebar e um teste
de wiring que falha se a ligacao sumir.

| Feature (nome da branch arquivada)              | Pagina                     | Hook                                           | Rota                     | Prova de ligacao                                                                               |
| ----------------------------------------------- | -------------------------- | ---------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------- |
| `feat-process-mining`                           | `ProcessMiningPage.tsx`    | `useProcessMining.ts`                          | em `routes.ts` + sidebar | `process-mining-wiring.test.ts`                                                                |
| `feat-focus-time`                               | `FocusTimePage.tsx`        | `useFocusTime.ts`                              | `AppRoutes.tsx`          | `focus-time-wiring.test.ts`                                                                    |
| `feat-forensics-custody`                        | `ForensicsPage.tsx`        | —                                              | `AppRoutes.tsx`          | `forensics-custody-wiring.test.ts` + migration `20261203240000_forensics_chain_of_custody.sql` |
| `feat-ha-failover`                              | `DisasterRecoveryPage.tsx` | —                                              | sidebar                  | `ha-failover-wiring.test.ts` + migration `20261203233000_ha_failover_rto_rpo.sql`              |
| `feat-benchmarking`                             | `BenchmarkingPage.tsx`     | `useBenchmarking.ts`                           | `routes.ts`              | `benchmarking-wiring.test.ts`                                                                  |
| `feat-award-gamification-points`                | `GamificationPage.tsx`     | `useGamificationPage.ts`, `useGamification.ts` | sidebar                  | `EmployeeGamificationPanel`, `WeeklyRankingCard`                                               |
| `feat-privacy-first-watermark`                  | `VerifyReportPage.tsx`     | —                                              | —                        | `screen-capture-privacy.test.ts`, `screen-privacy-wiring.test.ts`, `ScreenCapturesCard`        |
| `feat-rate-limit-tiered`                        | —                          | —                                              | —                        | aplicado em `MFASettings`, `IPWhitelistManager`, `mfaSimulator`                                |
| `feat-css-utility-audit`, `feat-dark-bgstripes` | —                          | —                                              | —                        | **zero vestigio**: foram experimentos visuais descartados, nao funcionalidade                  |

**Diferenca entre "sem dados" e "sem codigo".** Dez tabelas do roadmap estao com 0 linhas hoje
(`behavioral_baselines`, `compliance_evidence`, `dlp_fingerprints`, `dlp_incidents`, `siem_connectors`,
`siem_delivery_log`, `scim_tokens`, `company_regions`, `dsar_requests`, `incident_mitre_mapping`). Zero linha aqui
significa **recurso pronto esperando o cliente**: baseline UEBA precisa de dias de uso, conector SIEM precisa do
token do cliente, `company_regions` nasce quando a empresa escolhe a regiao. Nao e tabela morta nem trabalho
interrompido. O que **tem** dados prova que o caminho roda: `mitre_techniques` 5, `compliance_frameworks` 5,
`compliance_controls` 30, `dlp_classifiers` 12, `dlp_policies` 3, `data_retention_policies` 2.

## (21) Rotas registradas sem link: uma era buraco real, cinco eram falso alarme

Metodo: parse de `src/constants/routes.ts` (63 constantes) contra os `ROUTES.X` usados em
`src/routes/AppRoutes.tsx` (42 rotas) e contra todas as referencias em `src/` fora desses dois arquivos. Seis
rotas declaradas nao tinham referencia externa. Cinco sao legítimas:

| Rota                     | Por que nao e orfa                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `/employees/:id`         | `EmployeeTable.tsx:89` (`to={`/employees/${id}`}`), `OrgChartPage.tsx:137`, `useCommandSearch.ts:23`         |
| `/admin/teams/:id`       | `OrgChartPage.tsx:126`                                                                                       |
| `/admin/departments/:id` | `DepartmentsPage.tsx:82`                                                                                     |
| `/admin/users/:id`       | `useCommandSearch.ts` + `UserDetailPage` (o `routes.ts:106` expoe `adminUser(id)`)                           |
| `/register`              | `AppRoutes.tsx:183` e `<Navigate to="/auth" replace />`: alias legado do `/auth?mode=register`, que funciona |
| `/reset-password`        | alcancada pelo link do e-mail de recuperacao (`ForgotPasswordPage.tsx:44` define `redirectTo` com esse path) |

A sexta era o `/help`: `HelpPage` registrada em `AppRoutes.tsx:216` e **nenhum elemento da UI montada** linkava
para ela. O link existia em `src/components/user/UserMenu.tsx:37`, mas o `UserMenu` nao e importado por ninguem;
o menu do usuario real e o dropdown do `Header.tsx`. Fechado no commit `4109998bb`: `Header.tsx` ganhou o item
"Central de ajuda" (`navigate(ROUTES.HELP)`), com `header.helpCenter` nos 6 idiomas, e o teste
`src/test/header-help-center.test.tsx` tranca o fio. O item "Ajuda e feedback" continua abrindo o modal.

**Duas implementacoes de recuperacao de senha coexistem e ambas funcionam** (nao e bug): `/forgot-password` envia
para `/reset-password` (`ResetPasswordPage`) e `/auth?mode=forgot` envia para `/auth?mode=reset` (`useAuthPage`
faz `updateUser({password})`). E divida de duplicacao, nao funcionalidade quebrada.

## (22) `GAP_ANALYSIS_ENTERPRISE.md` e os 4 runbooks de operacao descreviam outro sistema

**Gaps enterprise.** O documento comparava o produto com Teramind/Purview/Forcepoint e listava 8 categorias como
gap. Medido item a item no codigo, nas migrations, nas edges e no banco: **30 dos ~44 itens ja estao entregues**
(DLP completo em `desktop-agent/src/services/dlp/`; UEBA; SIEM; chain of custody; macOS/Linux; compliance; process
mining; data residency; SCIM/SAML; WORM). O arquivo foi reescrito com veredito por item (`✅ Entregue` com prova,
`🟡 Parcial`, `⬜ Nao implementado`) e a priorizacao agora lista so o que falta de verdade: integration mining
(Slack/Teams/Jira/O365), timeline forense unificada + case management, insider threat preditivo, playbooks SOAR
e 11 itens de mercado especifico. Commit `3779bff02`.

**Runbooks.** `DISASTER_RECOVERY.md`, `BACKUP_RESTORE.md`, `INCIDENT_RESPONSE.md` e `RUNBOOK.md` prometiam AWS RDS
Multi-AZ, ElastiCache, Route 53, regiao de DR em `us-west-2`, S3 + Glacier, archive de WAL proprio, cluster
Kubernetes (`kubectl get pods -n sentinela`) e `https://api.sentinela.app/health`. Nada disso existe: a
infraestrutura e Supabase `jgnmwvzephsozsqmcpzb` + Vercel + `pg_cron`, e `api.sentinela.app` resolve para
`pixie.porkbun.com` (dominio estacionado). Numeros medidos no banco: `dr_objectives` 5 servicos (auth 15/0,
database 60/15, desktop-agent 120/60, edge-functions 30/5, storage 60/15), `dr_drills` **0 linhas**,
`dr_drill_status()` devolve `sem_drill` para os 5, `backup_health()` **0 linhas** — nenhuma restauracao
verificada. Nota de estado no topo de cada um dos 4 documentos, commit `977934092`. A secao de verificacao que
outro agente ja tinha escrito no fim do `DISASTER_RECOVERY.md` foi preservada e agora e referenciada no topo.

## (23) Nenhuma edge function esta orfa

As 59 edge functions foram cruzadas com o front (`functions.invoke`), as migrations (`net.http_post`) e os 12 jobs
de `cron.job`: **0 sem chamador**. Isso fecha a ultima classe de "codigo pronto e inalcancavel" no backend — se uma
edge existe, alguem a chama. As rotas web ja tinham sido fechadas em (21); o front nao tem botao morto (varredura
por `onClick={() => {}}`, `disabled={true}`, `em breve` e `window.alert`).

## (24) Indice da pasta `docs` apontava para 9 arquivos inexistentes

Varredura de **todos** os links relativos em 147 documentos (`docs/**/*.md` + `README.md` + `CONTRIBUTING.md`)
contra o disco: 9 links em 5 arquivos nao abriam.

| Documento                                   | Link                                                                  | Causa                                                                                           | Correcao                                           |
| ------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `docs/README.md`                            | `ARCHITECTURE.md`, `DEPLOYMENT.md`, `TROUBLESHOOTING.md`              | o arquivo existe em minusculas (`architecture.md`, `deployment.md`, `troubleshooting.md`)       | link ajustado                                      |
| `docs/README.md`                            | `SECURITY.md`                                                         | nunca existiu; o conteudo vive em `SECURITY_PRACTICES.md`                                       | link ajustado                                      |
| `docs/README.md`                            | `components/README.md`, `hooks/README.md`, `edge-functions/README.md` | pastas que nao existem; os catalogos reais sao `COMPONENTS.md`, `HOOKS.md`, `EDGE_FUNCTIONS.md` | link ajustado                                      |
| `docs/README.md`                            | `TESTING.md`                                                          | nunca existiu                                                                                   | **criado**                                         |
| `docs/ONBOARDING.md`, `docs/QUICK_START.md` | `./ARCHITECTURE.md`                                                   | caixa do nome                                                                                   | link ajustado                                      |
| `docs/SCALING.md`                           | `./LOAD_TESTING.md`                                                   | nunca existiu                                                                                   | virou texto: nenhum ensaio de carga foi executado  |
| `docs/SECURITY_AUDIT.md`                    | `./PENETRATION_TESTING.md`                                            | nunca existiu                                                                                   | virou texto: nenhum pentest externo foi contratado |

`docs/TESTING.md` foi escrito com o que existe de verdade no repo: 177 arquivos de teste no front (136 em
`src/test/`, 2489 casos), 26 testes Deno nas edges (6 contract + 2 behavior + 18 `_test.ts`), 8 testes de SQL em
Postgres descartavel e 5 specs Playwright; os comandos reais do `package.json`; e a tabela dos 16 guards de
`scripts/ci/` com o que cada um impede. Resultado: **0 link quebrado em 147 documentos**.

Os dois planos historicos (`PLANO_IMPLEMENTACAO_COMPLETO.md` com 214 caixas, `PLANO_IMPLEMENTACAO_EXAUSTIVO.md`
com 18) ja traziam aviso de "documento historico, nao e fonte de trabalho" — conferido, correto, nada a fazer.

## (25) A camada de API e a infra aspiracional: 9 documentos descreviam o que nunca existiu

Sexta rodada de varredura (14-15/12/2026, `main` `a67a4bd7b`). O padrao encontrado nas rodadas (18)-(22)
se repetia numa camada inteira: documentacao de produto escrita como se o produto existisse.

| Documento                        | O que afirmava                                                                                          | Estado real                                                                                                                                                         | Correcao                                                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `src/pages/ApiDocsPage.tsx`      | pagina `/docs/api` vendendo "API publica v1" com endpoint, chave e rate limit                           | a v1 nunca foi publicada; a pagina nao dizia isso                                                                                                                   | banner "especificacao planejada", card "Integracao disponivel hoje" (PostgREST+RLS, edges, webhooks), titulos "previstos (v1)" |
| `public/openapi.yaml`            | `info.description` descrevia a API como disponivel                                                      | idem                                                                                                                                                                | `description` declara que a v1 nao esta publicada                                                                              |
| `docs/KUBERNETES.md`             | deploy em cluster como caminho de producao                                                              | `helm/templates/` tem so `_helpers.tpl`; `k8s/` usa imagem `sentinela/web:latest` que nao existe; `terraform/` referencia `./modules/` inexistente com HCL invalido | tabela "Estado real dos artefatos" + caminho docker que funciona                                                               |
| `docs/SCALING.md`                | HPA 3 -> 50, Route53/CloudFront/ALB/ECS/RDS Multi-AZ, load test com k6                                  | `k8s/hpa.yaml` escala 2 -> 10; `scripts/load-test.js`, `stress-test.js`, `docs/LOAD_TESTING.md` e `k6` nao existem; producao e Vercel + Supabase                    | "Target Architecture (nao implantada)", numeros reais, "Load testing (nao executado)"                                          |
| `docs/examples/API_USAGE.md`     | chamadas REST em host inexistente                                                                       | -                                                                                                                                                                   | reescrito com PostgREST + RLS, `functions.invoke` e webhooks assinados                                                         |
| `docs/API.md`                    | `/auth/login`, `/employees`, `/violations`, `/reports/:id/download`, `/analytics/*` como edge functions | login e Supabase Auth no cliente; nenhuma dessas rotas existe; as 60 edges vivem em `/functions/v1/<nome>`                                                          | virou indice + tabela "rota planejada -> caminho real" das 20 rotas                                                            |
| `docs/api-reference.md`          | `/api/auth/login`, `/api/employees`, `/api/activities/batch`, `/api/alerts/:id/acknowledge`             | nenhuma existe                                                                                                                                                      | documento unico: operacoes reais + contrato da v1 planejada com coluna "equivalente hoje"                                      |
| `docs/API_REFERENCE.md`          | `/api/employees`, `/api/violations`, `/api/reports`                                                     | nenhuma existe; **o nome colide com `api-reference.md`** em filesystem case-insensitive                                                                             | removido; conteudo absorvido na tabela de correlacao                                                                           |
| `docs/API_KEYS.md`               | `apiKeyService.create('My App', ['read:employees'])` com 5 escopos                                      | `src/services/apiKeyService.ts` nao existe; escopos nao aparecem em codigo nenhum                                                                                   | descreve `agent_keys`, publishable key + JWT e segredos de servidor                                                            |
| `docs/API_VERSIONING.md`         | v1 deprecated (sunset 2025-06-01), v2 current, v3 beta                                                  | nenhuma versao publicada                                                                                                                                            | nota de estado real; conteudo mantido como estrategia                                                                          |
| `docs/guides/API_INTEGRATION.md` | `api.sentinela.com/v1`, rate limit 100/1000 req/min, SDKs npm e pip                                     | host nao resolve, limites nao implementados, pacotes nao publicados                                                                                                 | reescrito com exemplos reais                                                                                                   |

A colisao `API_REFERENCE.md` x `api-reference.md` ja estava registrada em `docs/agentes/mapa-repo.md:23` e
ninguem tinha consertado - no Windows e no macOS o checkout deixa so um dos dois.

`docs/architecture.md` tambem citava a pasta `docker/`, que nao existe (os arquivos sao `Dockerfile`,
`docker-compose.yml`, `.dev` e `.prod` na raiz); o texto foi ajustado. `monitoring/`, `grafana/`,
`prometheus/`, `k8s/`, `helm/` e `terraform/` existem e o aviso "nenhum workflow do CI os aplica" ja estava
correto.

Conferido e sem pendencia nesta rodada: os 7 `docs/agentes/*.md` (todos os `scripts/...` citados existem no
disco, inclusive `desktop-agent/scripts/postinst.sh` referenciado por `desktop-agent/package.json:156`),
`docs/A11Y_AUDIT.md` (declara as 5 lacunas, inclusive telas autenticadas fora do axe),
`docs/DISASTER_RECOVERY.md` (declara RTO/RPO como meta contratual, com `backup_health()` devolvendo 0 linhas),
`docs/PLANO_MELHORIAS_PENDENTES_v20.md`, `PLANO_IMPLEMENTACAO_COMPLETO.md`, `PLANO_IMPLEMENTACAO_EXAUSTIVO.md`,
`PROMPT_CONTINUACAO_v14.md`, `AUDITORIA_FUNCIONALIDADES.md` e `QA_AUDIT_REPORT_v20.md` (todos com aviso de
documento historico).

## Auditoria de branches e PRs (16/12/2026)

Pedido do dono: nenhuma branch ou PR de outro agente pode ser perdida, e só
se apaga o que se prova incorporado à main ou obsoleto. Medido hoje:

- **289 refs remotas**; só **3 não são histórico nem artefato**:
  `origin/contexto`, `origin/automation/inventario-estado` e
  `origin/contexto` aparecendo duas vezes no `branch -r`.
- **286 refs são preservação do vigia**, não branches de trabalho:
  143 `origin-arquivo/vigia/...`, 141 `remotes/arquivo/vigia/...`,
  2 `arquivo/...`. São o mecanismo que garante a regra "nenhum trabalho é
  perdido" — **não apagar**. Existem 125 tags `arquivo/*` no repositório.
- **`origin/contexto` NÃO é trabalho perdido**: é artefato gerado. O
  `.github/workflows/contexto.yml` da main declara na linha 6
  `# nao-e-bug: a branch 'contexto' e gerada; nunca abra PR dela nem a mergeie
em main.` Ela tem histórico órfão (`--orphan`, linha 119) e publica
  `docs/contexto/supabase`, `docs/contexto/regras` e `00-INDEX.md`. Os
  geradores (`scripts/regras_negocio/indice.py`,
  `scripts/supabase_snapshot/snapshot.py`) **já estão na main**.
- **`origin/automation/inventario-estado`** é a branch da PR #656,
  escopo de outro agente (gera `inventario/estado/*.json`). Não tocar.
- **PRs abertas: só a #656.** Zero PR de outro agente perdida.

### O que mudou na varredura de órfãos (16/12/2026)

O `deno-check-ratchet` **não está mais vermelho**: o baseline está em
`issues: []` e `deno check supabase/functions/*/index.ts` roda com
**EXIT=0** nas 88 edges. Os 49 erros congelados descritos acima foram
corrigidos de fato — qualquer erro novo agora quebra o job, como pretendido.

As três telas de "0 linhas" do roadmap foram conferidas e **são uso, não
falta de implementação**: `company_regions` tem `useFinops` + RPC
`get_company_finops`/`snapshot_company_finops` + teste de wiring
`multiregion-finops-wiring.test.ts`; `scim_tokens` tem a edge `scim-v2`
(`verify_jwt = false`), rota `/admin/sso`, entrada no menu e teste
`sso-empresarial-wiring.test.ts`. `siem_connectors` tem CRUD completo em
`SIEMPage` + `useSIEMPage`.

---

## Auditoria de banco, migrations e docs (16/12/2026)

Varredura exaustiva para encontrar trabalho deixado pela metade na camada de
banco e na pasta `docs/`. Resultado: **nenhuma pendência real escondida**, e
tres afirmacoes erradas que circulavam entre agentes ficaram corrigidas.

### Migrations: 183 arquivos, nenhum vazio

- Todas as 183 migrations tem conteudo; nao ha arquivo so-comentario nem
  esqueleto `TODO`.
- **158 tabelas** criadas por migration. O front chama **138 tabelas**
  distintas. Cruzando as duas listas sobram 6 tabelas que o codigo usa e que
  nao tem `CREATE TABLE` no historico versionado: `departments`,
  `geo_blocking_settings`, `geo_blocks`, `geofence_events`, `geofence_states`
  e `policy_acknowledgments`. **Nao e debito**: todas recebem `ALTER TABLE`
  nas migrations (ex.: `20261122021000_fix_departments_write_rls.sql`,
  `20261126120000_habilitar_rls_policies_inertes.sql`) e aparecem em
  `src/integrations/supabase/types.ts`, que e gerado a partir do banco real.
  Foram criadas antes do historico de migrations ser versionado.

### RLS: 173 tabelas protegidas, catálogos com `USING (true)` sao intencionais

Sete politicas usam `USING (true)`. Cinco estao em **tabelas de catalogo**
(`risk_score_factors`, `mitre_techniques`, `dr_objectives`, `dr_drills`,
`role_permissions`): dado global, sem dono por empresa, leitura autenticada e
o comportamento correto.

As duas restantes sao de WhatsApp e **ja foram endurecidas** por
`20261121120001_harden_whatsapp_rls.sql`:

- `whatsapp_config` passou de "qualquer authenticated le" para **somente
  admin** via `public.has_role(auth.uid(), 'admin')`. O motivo esta escrito
  na propria migration: a tabela guarda o `access_token` da Meta, segredo de
  negocio.
- `whatsapp_message_logs` manteve SELECT para authenticated **por decisao
  registrada** (operador precisa ver o historico de envios) e passou INSERT
  para admin; a edge `send-whatsapp` grava com `service_role`, que ignora RLS.

### `public/sw.js` e correcao de seguranca, nao arquivo morto

`public/sw.js` (27 linhas) parece orfao porque nada o registra — o app
registra `/sw-enhanced.js` (`src/lib/serviceWorker.ts:7`). **Nao remover.**
E o trampolim de saida do service worker antigo, que respondia todo `fetch`
do cache, inclusive `/rest/v1/` autenticado. Sem esse arquivo, quem ainda tem
o SW velho registrado nunca recebe o HTML novo e fica com resposta de uma
conta servida para outra. Ele limpa os caches, se desregistra e recarrega as
abas abertas.

### `PLANO_IMPLEMENTACAO_COMPLETO.md`: os 178 itens estao cumpridos

O arquivo tem aviso de obsoleto datado de 09/12, mas nunca tinha sido
conferido item a item. Conferido agora contra a arvore: **tudo ja existe**,
em alguns casos com outro nome.

| Plano pede                | Onde esta hoje                                             |
| ------------------------- | ---------------------------------------------------------- |
| `docs/ARCHITECTURE.md`    | `docs/architecture.md`                                     |
| `docs/DEPLOYMENT.md`      | `docs/deployment.md`                                       |
| `docs/SECURITY.md`        | `SECURITY.md` (raiz) + `docs/SECURITY_PRACTICES.md`        |
| `docs/CONTRIBUTING.md`    | `CONTRIBUTING.md` (raiz) + `docs/CONTRIBUTING_DETAILED.md` |
| `docs/CHANGELOG.md`       | `CHANGELOG.md` (raiz)                                      |
| `docs/TROUBLESHOOTING.md` | `docs/troubleshooting.md`                                  |
| `docs/components/`        | `docs/COMPONENTS.md`                                       |
| `docs/hooks/`             | `docs/HOOKS.md` + `docs/HOOKS_GUIDE.md`                    |
| `docs/edge-functions/`    | `docs/EDGE_FUNCTIONS.md`                                   |
| Playwright + `e2e/`       | `playwright.config.ts` + 5 specs                           |
| PWA / service worker      | `public/manifest.json` + `sw-enhanced.js` + `sw.js`        |

Storybook e `src/design-system/` continuam ausentes, mas o design system vive
em `docs/DESIGN_SYSTEM.md` + `src/components/ui/`; montar Storybook seria
construir algo que ninguem pediu, nao recuperar trabalho parcial.

### Os 6 itens abertos do `ROADMAP_Q1_2026.md` sao bloqueio externo, nao codigo

Cada um ja traz a razao escrita no proprio item:

- Latencia P95 <800ms — falta medir em hardware real, nao implementar.
- Edge `dlp-fingerprint-upload` — **desnecessaria por decisao de seguranca**:
  o hashing roda no navegador, o texto do documento nao sai do cliente.
- Notarization via Apple Developer ID — exige conta Apple Developer do dono.
- Teste em Intel Mac e Apple Silicon — sem hardware Apple.
- Validacao de captura/clipboard/idle — depende do item anterior.
- Repositorio APT/YUM — depende de hospedagem e assinatura.

### App mobile nativo: base pronta, app nao iniciado

Nao ha `package.json` com React Native ou Expo, nem pasta de app mobile —
logo nao existe trabalho parcial de outro agente a terminar. O que ja existe
e a base: edge `mobile-collector`, `src/pages/admin/MobileMonitoringPage.tsx`,
`src/components/MobileDevicesMap.tsx` e o PWA instalavel.

## (26) As migrations so chegam ao banco quando o job `migrations` roda, e ele depende de runner

Medido em 17/12/2026.

`docs/GAP_ANALYSIS_ENTERPRISE.md` (linha 105, antes desta sessao) declarava como
residuo unico a aplicacao de `20261216150000_busca_ocr_historico_capturas.sql`.
**Nao procede: ela ja esta em producao.**

Prova, em quatro passos:

1. A migration entrou no commit `a7834f8e` (PR #660).
2. `git merge-base --is-ancestor a7834f8e a713369` -> verdadeiro: o commit que
   deployou com sucesso ja trazia a migration.
3. `deploy.yml` tem o job `migrations` que roda `supabase db push --remote
--include-all --yes` (linha 72) em todo push na `main`, e registra em
   `supabase_migrations.schema_migrations`. O push de `a713369` as 22:42 de
   16/12 terminou com `success`.
4. `a713369` tem 183 migrations e hoje tambem sao 183 — **nenhuma migration
   nova depois do ultimo deploy bem-sucedido**.

Confirmacao independente pelo inventario do banco: `session_recordings`,
`rate_limit_settings` e `company_rate_limit_overrides` — criadas pelas
migrations de 14 e 15/12 — existem em producao com RLS e 2 a 3 policies cada.

### O risco real que isto expoe

O mecanismo de aplicar migration e **o CI, nao o merge**. Com 0 runners ativos,
todo push na `main` gera o job `migrations` em `queued`/`pending` e o banco
**nao** recebe o que o codigo espera. Estado das run de `deploy.yml` medidas:

| status              | runs (ultimas 60) |
| ------------------- | ----------------- |
| completed/success   | 12                |
| completed/cancelled | 38                |
| queued              | 3                 |
| pending             | 1                 |
| completed/failure   | 6                 |

As mais recentes (17/12, a partir de 00:18) estao todas `queued`/`pending`. Ou
seja: a fila de migrations esta intacta hoje **porque nenhuma migration nova
entrou desde o ultimo runner**, nao porque o processo esteja saudavel. O
primeiro PR que trouxer uma migration e mergear sem runner deixa o banco atras
do codigo, e o sintoma aparece em producao, nao no CI.

Consequencia pratica ao revisar PR: **PR cuja feature depende de migration nova
nao pode ser considerada "no ar" no merge** — precisa de confirmacao de que o
job `migrations` concluiu, ou aplicacao manual.

### Tabelas ja em producao conferidas neste passo

`session_recordings`, `rate_limit_settings`, `company_rate_limit_overrides`,
`screen_captures` — todas presentes, RLS ligado, policies 2 a 4. Nenhuma tabela
do repositorio ficou sem chegar ao banco.

## (27) O desktop-agent esta integro: empacota e roda testes; o que falta nao e codigo

Medido em 17/12/2026.

Existe uma entrega que roda na maquina do usuario e nao passa pelo navegador:
`desktop-agent/` (`sentinela-agent`, Electron 28.3.3 via electron-vite). Ela e
buildada pelo workflow `Desktop Build` em matriz windows/macos/linux.

Medido, nao estimado:

| Verificacao                      | Comando                              | Resultado                                         |
| -------------------------------- | ------------------------------------ | ------------------------------------------------- |
| Typecheck                        | `npx tsc --noEmit`                   | **EXIT=0**                                        |
| Testes unitarios                 | `npx vitest run`                     | **107 passed / 12 arquivos, 0 falhas**            |
| Bundle (main, preload, renderer) | `npx electron-vite build`            | **ok** (preload 3.25 kB, renderer 7.68 kB)        |
| Empacotamento nativo             | `npx electron-builder --linux --dir` | **ok** — `release/linux-unpacked` gerado (221 MB) |

### Por que `--win` falha dentro do WSL, e nao e defeito do projeto

```
⨯ wine is required, please see https://electron.build/multi-platform-build#linux
⨯ app-builder process failed ERR_ELECTRON_BUILDER_CANNOT_EXECUTE
```

Empacotar alvo **Windows a partir de Linux** exige `wine` instalado. O WSL nao
tem. Nao ha nada a corrigir no repositorio: o workflow `Desktop Build` roda em
`runs-on: ${{ matrix.os }}` com um runner por sistema, entao o `.exe` sai de um
runner Windows, onde o wine nao e necessario. O que falta e **runner**, nao
codigo — o mesmo bloqueio de 0 runners do bloco (26).

### Consequencia pratica

O unico item do desktop que **nao** pode ser validado por CI — testar o
instalador gerado na maquina real — tambem nao pode ser validado por esta
auditoria, porque o workflow nunca roda. Nao e lacuna de implementacao: e fila
de runner. O codigo esta pronto e testado.

### Limpeza

`release/` gerado pelo teste foi apagado; esta coberto pelo `.gitignore` da raiz
(linhas 7 e 12: `dist/` e `release/`), entao um build local nao polui o repo.

## (28) Os 105 orfaos de src/: triagem feita, nada era trabalho perdido

Medido em 18/12/2026, a partir de `docs/auditoria/orfaos-src.json`
(commit base `fa60fc670`, recuperado em 7dc266623).

Metodo: grafo de imports a partir de `src/main.tsx`, aliases do `tsconfig`,
`import()`/`lazy`. Reexport em barrel **nao** conta como uso. Teste **nao**
conta como consumidor — e aqui esta o ponto.

### O guard do CI nao ve estes arquivos

`scripts/ci/orphan-guard.mjs` congela 565 arquivos em
`scripts/ci/orphan-baseline.json`, mas trata **teste como consumidor**: um
arquivo que so um teste importa conta como usado. A auditoria e mais rigorosa.
Diferenca medida:

| Conjunto                                           | Quantidade |
| -------------------------------------------------- | ---------- |
| congelado no baseline do guard                     | 565        |
| orfao real (nem teste importa ou so teste importa) | 105        |
| **orfao real que o guard NAO ve**                  | **43**     |

Os 43 visiveis so pela auditoria incluem `src/hooks/usePagination.ts`,
`useSchema.ts`, `useWorkerFn.ts`, `lib/circuitBreaker.ts`,
`lib/requestDedup.ts` — todos com teste e nenhum consumidor de producao.

### Triagem dos 105: nenhum e funcionalidade esperando tela

| Categoria              | Qtd | O que e de fato                            | Veredito |
| ---------------------- | --- | ------------------------------------------ | -------- |
| **B** — duplicata      | 54  | existe versao viva melhor em outro caminho | resíduo  |
| **C** — sem consumidor | 37  | biblioteca de UI e barrels mortos          | resíduo  |
| **D** — so teste/tipo  | 14  | fixtures e tipagem sem consumidor          | resíduo  |

Conferencia que sustentou o veredito: em **todas** as 42 duplicatas nao-teste de
categoria B, o vivo e **igual ou maior** que o orfao — nenhum caso de "o orfao
era a versao melhor". Os `index.ts` de `auth/`, `employees/`, `layout/` e
`navigation/` nao tem um unico importador (conferido com grep no `src/` inteiro).
`Breadcrumbs` do orfao e duplicata exata do vivo, que esta ligado em
`MainLayout.tsx:81`.

### O caso que parecia grave e nao era

`src/utils/auth.ts:isTokenExpired` e a **unica** implementacao de verificacao de
expiracao de JWT no front e **nao tem consumidor de producao**. Parecia uma
lacuna de seguranca. Nao e: `AuthProvider.tsx:237` registra
`onAuthStateChange`, e o client do Supabase e quem renova o token e emite
`SIGNED_OUT` quando a sessao morre. Checar o JWT a mao no cliente **duplicaria**
esse controle, com risco de divergir dele. Deixar como esta e o correto.

### O que isso decide

Nenhuma das 105 e melhoria pendente. O risco real nao esta nos arquivos: esta em
o **guard nao enxergar** os 43 que so a auditoria ve. Enquanto "teste conta como
consumidor", um componente novo que nasce so com teste nunca e barrado.

## Atualizacao 18/12/2026 - a gravacao de tela esta LIGADA por padrao (corrige 4 passagens acima)

Quatro passagens deste arquivo afirmavam que a gravacao de tela do agente desktop
estava desligada "por decisao" de 10/12/2026. **Estao erradas desde 12/12/2026
11:04.** Corrigidas acima; o registro fica aqui para nao se perder a causa.

Medido em `origin/main` (commit `5566e1d550`):

| Evidencia                           | Conteudo                                                                                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `desktop-agent/src/config.ts:13`    | `RECORDING_ENABLED: process.env.SENTINELA_RECORDING_ENABLED !== "false"` — **true salvo se a variavel for exatamente `"false"`**; ausente = ligado |
| `desktop-agent/src/main.ts:467`     | `if (CONFIG.RECORDING_ENABLED) {` — sem outro gate                                                                                                 |
| `desktop-agent/src/main.ts:468-477` | `new ScreenRecorder({ ... reason: "continuous_monitoring", consentAcknowledged: true })` e `notifyRecording(await recorder.start())`               |
| `8ff254f3c7`                        | `feat(agente): gravacao continua de tela com retencao de 7 dias (#602)`, 12/12/2026 11:04                                                          |

O que isso muda, em termos de negocio:

1. **Nao ha "religar" a fazer.** O gatilho que as passagens antigas davam como
   inexistente existe desde 12/12: e o proprio boot do agente, que roda como
   administrador em Windows. O trabalho que falta nao e implementar, e **decidir**.
2. **`consentAcknowledged: true` esta fixo no codigo** (`main.ts:474`), nao vem de
   aceite do funcionario. O comentario em `main.ts:473` registra a intencao do
   autor: o indicador exibido por `notifyRecording()` seria "a ciencia visivel
   exigida pela politica". Ou seja, o desenho existente e **aviso**, nao
   **consentimento**: nao ha registro de quem autorizou, nem por quanto tempo,
   nem quem pode solicitar — que eram exatamente as tres perguntas que a decisao
   de 10/12/2026 exigia responder antes de qualquer linha de codigo.
3. **Risco de LGPD em producao, nao em backlog.** Gravacao continua de tela de
   funcionario e dado sensivel. Enquanto o item 2 nao for decidido pelo dono, o
   sistema grava em producao sob um consentimento presumido em codigo.

Desligar nao e tarefa de agente: e decisao de produto. O caminho de desligamento
existe e e uma variavel de ambiente no agente
(`SENTINELA_RECORDING_ENABLED=false`), nao exige deploy de banco nem de edge.

**Chame o dono.** Enquanto nao houver decisao, nenhuma PR deve tratar a gravacao
de tela como "feature desligada" — ela nao esta.

## Atualizacao 21/12/2026 - estado real da fila e o que aguarda o dono

Medicao feita em `origin/main` `8cc63a601` (21/12/2026). Fonte curta para quem
retomar: so entra aqui o que foi medido hoje, nao o historico das secoes acima.

| Frente                                                           | Medido em 21/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Evidencia                                                                                                                                                                                    | Situacao                                                                                                                                                                                                                |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Particionamento mensal inerte                                    | 4 tabelas pai + 76 particoes + 4 views + 1 funcao = 85 objetos; todas as particoes com 0 linhas (`n_tup_ins = 0`); 98 policies e 96 grants sem leitor nem consumidor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `docs/pendencias/2026-12-21-particionamento-medicao.md`                                                                                                                                      | Encerrar (dropar) e DDL: **aguarda o dono**                                                                                                                                                                             |
| `colaboradores-api` (RB-006)                                     | `HTTP 500 {"erro":"sem_segredo"}`: falta `DP_COLABORADORES_API_SECRETS` no projeto do DP e `DP_COLABORADORES_API_SECRET` no Sentinela                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `auditoria de dependências` (commit `eff97c1f1`, #838)                                                                                                                                       | Bloqueada do lado do DP; pedido registrado no mural                                                                                                                                                                     |
| PR #839 - limpezas fora da agenda                                | CI do Sentinela verde em `bbdcd5481` (`sql-behavior-tests` inclui os 5 casos novos); unico check vermelho e o `Supabase Preview` externo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | PR #839                                                                                                                                                                                      | DDL: **aguarda o dono**                                                                                                                                                                                                 |
| `Supabase Preview` do CI                                         | Nas #839/#840 falha apontando para `swpzphbdjixkmtbmdduj`, que nao e o projeto do Sentinela (`jgnmwvzephsozsqmcpzb`); na #820 aparece `skipping` com link para o projeto certo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `gh pr checks` das PRs #839, #840 e #820                                                                                                                                                     | Configuracao do app no painel Supabase (fora do repo)                                                                                                                                                                   |
| `Supabase Preview` do CI (medido de novo em 22/12/2026, PR #849) | O check falha em 12s apontando para um projeto que **nao existe mais**: `GET /v1/projects/swpzphbdjixkmtbmdduj` e `/v1/projects/jgvzactcawukdpyxfcuf` devolvem `404 Resource has been removed`. A integracao de branch cria projetos de preview **vazios**: `GET /v1/projects/jgnmwvzephsozsqmcpzb/branches` mostra a branch do PR em `cqlopypwzrdrpkllezvf`, cujo ledger tem **12 migrations** (nomes aleatorios de 17/12/2025) e **16 tabelas** contra as **189 migrations** da producao — `MIGRATIONS_FAILED`. Ou seja, a preview nao valida nada e nunca vai validar o schema real. O check **nao e required** na main (protecao exige 17 contextos, este nao esta entre eles). | `api.supabase.com/v1/projects/{ref}` (404 nos dois), `/branches` do projeto (branch do PR #849 em `cqlopypwzrdrpkllezvf`), contagem do ledger de migrations via `/database/query` (12 x 189) | Unico caminho e o painel Supabase do dono: remover a integracao GitHub de branches ou apontar para um projeto espelho com o schema real. Nao ha configuracao no repositorio. Nenhum PR deve ser barrado por este check. |
| Guarda de orfaos                                                 | #819 mergeada (`8cc63a601`): separa arquivo apagado de arquivo que ganhou consumidor; `src/hooks/useSkipLinks.tsx` saiu do baseline por ter sido apagado na #796, nao por ter ganhado consumidor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `scripts/ci/orphan-guard.mjs`                                                                                                                                                                | Fechada                                                                                                                                                                                                                 |
| Fila do Dependabot/bot                                           | #820, #826, #827 (grupo react, 33 pacotes, sem major), #828, #830, #831 e #832 sao minor/patch; #825 (lint) e #829 (TypeScript 7.1.2) falham; #821-#824 mexem em `.github/workflows`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `gh pr checks` em 21/12; o log do lint da #825 mostra `@commitlint/*@21.3.0` exigindo Node >= 22.12 contra Node 20 no `lint.yml`                                                             | #825 e #829 precisam de decisao; #821-#824 sao Regra 8                                                                                                                                                                  |
| Gravacao continua de tela                                        | Continua ligada por padrao (`SENTINELA_RECORDING_ENABLED` so desliga com `"false"`); `consentAcknowledged: true` fixo no agente                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | secao de 18/12/2026 neste arquivo; `desktop-agent/src/main.ts:474`                                                                                                                           | Decisao de produto/LGPD: **aguarda o dono**                                                                                                                                                                             |

As 11 branches antigas de outros agentes continuam no remoto com PR **fechada**: cada uma foi
conferida por conteudo em 21/12 e tem justificativa verificavel (recuperada em PR posterior,
consolidada ou fechada por impossibilidade comprovada). Nao sao apagadas por regra: branch alheia e
somente leitura. Issues abertas: 0.

## Atualizacao 22/12/2026 — particionamento inerte encerrado

O dono autorizou o encerramento recomendado em `2026-12-21-particionamento-medicao.md`. Migration
`20261222210000_encerrar_particionamento_inertes.sql` derruba, em uma transacao e de forma idempotente:
4 tabelas-pai (`click_logs_partitioned`, `keystroke_logs_partitioned`,
`mobile_activity_logs_partitioned`, `productivity_logs_partitioned`), as 76 particoes mensais
(`CASCADE`), as 4 views de uniao `All_*` e `create_monthly_partition(text, date)` — 85 objetos.

Medicao que sustenta a decisao (API de consulta da Management API, 22/12): `n_live_tup = 0` nas 4
tabelas-pai, 0 view com dependencia normal para as `all_*` fora delas mesmas, nenhum job em
`cron.job` (13 jobs ativos, todos de edge function) chamando a funcao.

Ajustes que acompanham a migration, para nao deixar referencia a objeto que nao existe mais:

| Arquivo                                                              | Mudanca                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `supabase/functions/_shared/lgpdPurge.ts`                            | 4 tabelas `*_partitioned` saem da lista de expurgo                       |
| `supabase/functions/delete-user-data/behavior_test.ts`               | teste de tabela ausente passa a usar `_arquivo_gamification_leaderboard` |
| `src/test/supabase-integration.test.ts`                              | bloco "Partitioned Table Queries" removido                               |
| `docs/ADR.md`                                                        | ADR-008 marcado como superado, com nota                                  |
| `docs/agentes/banco.md`, `ESTADO_ATUAL.md`, `docs/prod-readiness.md` | contagens e referencias atualizadas                                      |

O `src/integrations/supabase/types.ts` ainda lista as particionadas: ele e snapshot do `gen types` e
precisa ser regerado com o `SUPABASE_ACCESS_TOKEN` do projeto depois que a migration entrar em producao.

## Atualizacao 22/12/2026 - os 12 orfaos restantes do baseline tem veredito (nada apagado)

Medido apos o fechamento do particionamento (ver secao anterior). Os 35 arquivos
congelados em `scripts/ci/orphan-baseline.json` caíram para 12 porque os demais
ganharam consumidor em PRs anteriores ou estao cobertos por teste.

| Arquivo                                                                                                        | Verificacao nesta rodada                                                                                                                                                                    | Veredito                      |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `src/hooks/useEmployeeDetailPage.ts`                                                                           | consultas de `settings_audit_log` e `security_violations`; a auditoria ja e servida por `useActivityTimeline` e as violacoes por `useEmployeeViolations` (aba nova na ficha do colaborador) | duplicata — nao ligar de novo |
| `src/hooks/useWorker.ts`, `useWorkerFn.ts`                                                                     | `grep 'new Worker'` no `src/`: so os proprios hooks; nao existe `src/workers/`                                                                                                              | scaffolding sem tarefa        |
| `src/hooks/useAccessControl.ts`                                                                                | `PermissionsProvider` + `usePermissions` estao montados em `AuthDependentProviders.tsx:30`                                                                                                  | duplicata                     |
| `src/lib/feature-flags/exports.ts`                                                                             | segundo barrel do mesmo diretorio; os 14 arquivos que usam flags importam `@/lib/feature-flags` ou `provider`                                                                               | duplicata de barrel           |
| `src/lib/permissions/exports.ts`                                                                               | idem (barrel paralelo a `index.ts`)                                                                                                                                                         | duplicata de barrel           |
| `src/lib/circuitBreaker.ts`, `requestDedup.ts`                                                                 | zero chamadas a API externa no `src/`: as edges falam com Supabase e a deduplicacao ja vem do react-query (`staleTime`)                                                                     | nao existe ponto para plugar  |
| `src/components/Cards/StatsCard.tsx`                                                                           | `Sparkline` (que ele usa) ja e consumido por `SecurityPostureCard`                                                                                                                          | duplicata de UI               |
| `src/components/dashboard/DashboardSkeleton.tsx`                                                               | so ele mesmo se importa                                                                                                                                                                     | duplicata                     |
| `src/components/employees/index.ts` + `usePagination/useSort/useFilter/useList/useToggle/useCounter/useSchema` | todos cobertos por `src/test/hooks-core.test.ts`; nenhuma tela os pede                                                                                                                      | scaffolding [QA-HOOKS-*]      |

Nenhum dos 12 e funcionalidade esperando tela: os 7 hooks genericos e os 2 de
worker nasceram como scaffolding `[QA-HOOKS-*]` (mesma conclusao da triagem de
18/12), e os 5 restantes sao duplicatas de algo vivo (igual ou maior).

Achado que sai desta rodada (registrado, nao corrigido aqui): o app carrega as
flags no `FeatureFlagsProvider`, mas **nenhum componente de producao** consulta
`useFeature`/`isFeatureEnabled` (grep em `src/` sem o diretorio `lib/feature-flags`).
Na pratica, ligar uma flag em `/admin/feature-flags` nao muda nada na tela: so a
tela de admin le a tabela. Ou as flags viram criterio de renderizacao nas telas
que elas nomeiam, ou o recurso inteiro e reduzido ao painel de leitura.

Decisao: nenhum arquivo dos 12 foi apagado nesta rodada. Apagar exige prova de
que o conteudo ja existe na `main` ou esta obsoleto, e o guard do CI ja impede
que novos orfaos entrem — o baseline so pode encolher.

## Atualizacao 24/12/2026 - resgate das branches e o estado real dos orfaos

Sessao autopilot. Medido em `origin/main` `a85d36ab3` (depois das #860, #868 e #880).

### 1. Branches e PRs: nada pendente

As 11 branches de trabalho restantes foram provadas incorporadas **byte a byte**
(SHA-256 por arquivo contra a `main`, nao por mensagem de commit) e apagadas,
cada uma com tag `arquivo/2026-12-24/<nome>` publicada apontando para o SHA
exato. Sobraram no remoto: `main`, `contexto` (artefato gerado a cada 30 min, nao
e trabalho) e `copilot/infra-deploy-nao-aplica-branch-221222-1840` (**#852**,
aguardando liberacao do dono por ser workflow). Nao existe PR de feature aberta
nem trabalho parcial de agente fora da `main`.

### 2. Os 105 orfaos de `src/`: a triagem continua valendo, e o `useInfiniteQuery` sumiu

Nova varredura cruzando os 137 exports que o `orfaos-src.json` lista com o `src/`
inteiro: **106 nao tem nenhuma mencao fora do proprio arquivo**. Conferido que
`src/hooks/useInfiniteQuery.ts`, `src/providers/index.tsx` e `src/components/ui/micro/*`
**nao existem mais** - foram removidos por commits anteriores com motivo declarado
(`6fe352b4da` "remove seis arquivos mortos que duplicavam o debounce",
`3d1fd37ee1` "remove arvore de providers e breadcrumbs concorrentes"). Os 106
restantes sao tipos sem consumidor, barrels e duplicatas de componentes que a
`main` ja substituiu; nenhum deles e feature esperando tela.

### 3. O mapa nao esta mais orfao, e o Mapbox nao e infraestrutura morta

Duas linhas deste arquivo diziam o contrario e foram corrigidas acima:

- `MAPBOX_PUBLIC_TOKEN em producao | sem impacto | nenhuma tela renderiza mapa`
  (secao de 12/12/2026). **Falso hoje**: `GeofencingPage.tsx:284` monta
  `GeofenceOccupancyMap`, que chama `useMapboxToken` (`:50`) e
  `resolveTileSource` (`src/lib/map/tileProvider.ts:35`). Sem token o mapa usa
  OSM; com token, usa Mapbox. Nao ha nada a implementar - falta a credencial.
- `get-mapbox-token fica fora do caminho do app - o front nunca chama essa funcao`.
  **Falso hoje**, pelo mesmo caminho acima. A edge responde 503 `nao_configurado`
  e o hook traduz isso em `token: null`, sem derrubar a tela.

`docs/agentes/deploy-infra.md` tambem anunciava `500 Mapbox token not configured`
e uma variavel `MAPBOX_SECRET_TOKEN` que a edge nao usa: o escopo `temporary` le
`MAPBOX_TEMPORARY_TOKEN` (`tokenRules.ts:55`). Corrigido.

## E022 - registros de WhatsApp e Slack que o sistema nao enviou

Medido na copia do banco de 2026-12-26 (projeto `jgnmwvzephsozsqmcpzb`, leitura
01:47-01:55 de 27/12), lida das tabelas despejadas em `banco/dados/`. So contagens:
nenhum telefone, mensagem ou id de terceiro foi copiado.

`whatsapp_message_logs`: 483 linhas; 306 com `whatsapp_message_id`; `created_at`
entre 2026-08-09 17:31 e 2026-08-11 17:21 UTC. Status: 306 `delivered`, 108 `sent`,
45 `failed`, 24 `pending`. `message_type`: 483 `alert`. Todas as 306 com id tem status
`delivered` (mais 1 com id e status `sent`); nenhuma linha `sent`, `failed` ou
`pending` tem id do provedor - sao registros da epoca anterior ao gravador.

`slack_delivery_events`: 504 linhas; `created_at` entre 2026-08-04 18:11 e
2026-08-11 17:25 UTC. 487 com `status_code` 200 e 17 com 503 (`webhook_timeout`).
3 integracoes, 1 empresa. Evento unico: `violation_created`.

Regra aplicada: WhatsApp so lista linha com id `wamid.` do provedor; Slack conta
envio so com `status_code` 200 (`src/lib/registroDeEnvioReal.ts`). Nenhuma linha
foi apagada ou alterada.
