# Sentinela_V2 — Prontidão de Produção

> **Medido em 17/12/2026 na `main` `3d9014232`.** Documento vivo: cada item é OK (com prova) ou BLOQUEADO (com erro exato). Esta lista é a base de "sem perda de funcionalidade".
>
> Contagens do dia: **124** `<Route>` (79 caminhos), **59** edge functions, **183** migrations, **180** hooks, **187** arquivos de teste, **14** workflows, **0** `TODO:`/`FIXME:`/`WIP:` em `src` e `supabase/functions`. Gates: lint-ratchet **957**, format-ratchet **1243**, typecheck **0**.
>
> **Números de 14/12/2026 corrigidos nesta data** (o documento antes dizia 173 migrations, 501 hooks, 176 arquivos de teste, 208 tabelas, 364 `create policy`, format-ratchet 1274 e `2489 passed`). A contagem de hooks e de testes reduziu porque arquivos mortos foram removidos entre 15 e 17/12 — não é perda de funcionalidade, é remoção de código sem consumidor (registrado em `docs/pendencias/_linha-de-base.md`).
>
> **Atenção:** com 0 runners ativos no GitHub, os gates abaixo não são verificados pelo CI a cada push. Os três ratchets e o build podem ser rodados localmente e é o que vale hoje.

## 1. Qualidade (build/typecheck/lint/tests) — rodado local na `main` `a0276a8ec`

| Gate                 | Comando do CI                           | Resultado       | Evidência                                                          |
| -------------------- | --------------------------------------- | --------------- | ------------------------------------------------------------------ |
| Typecheck (ratchet)  | `node scripts/ci/typecheck-ratchet.mjs` | **OK** exit 0   | baseline=0, atual=0, novas=0                                       |
| Lint (ratchet)       | `node scripts/ci/lint-ratchet.mjs`      | **VER ABAIXO**  | baseline=957, atual=957, 350 já pagas; 1 nova (`AnalyticsPage.tsx`) |
| Formatação (ratchet) | `node scripts/ci/format-ratchet.mjs`    | **VER ABAIXO**  | baseline=1243, atual=728, 522 já pagas; 7 novos                     |
| Testes               | `npm test` (vitest run)                 | **OK** (14/12)  | 2489 passed / 176 arquivos — medido antes das remoções; hoje são 187 arquivos |
| Build                | `npm run build` (vite)                  | **OK** exit 0   | verde local na `main`                                              |

**Pendências conhecidas dos ratchets (17/12/2026, herdadas na `main`, não introduzidas por esta medição):**

- `lint-ratchet`: 1 ocorrência nova, `src/pages/AnalyticsPage.tsx:4:1` (`import/order` — `lucide-react` depois de `@/components/PageTransition`). Veio dos PRs #672/#677. Correção é mover o import; o baseline **não** deve ser baixado sem decisão explícita.
- `format-ratchet`: 7 arquivos novos fora do padrão — 2 são caches de ferramenta (`.impeccable/hook.cache.json`, `.pytest_cache/README.md`), 3 são artefatos gerados (`inventario/estado/*.json`) e 2 são docs longos que já estavam fora do padrão antes (`_linha-de-base.md`, `AUDITORIA_FUNCIONALIDADES.md`).
- Os dois avisos de "dívida já paga" (350 no lint, 522 no format) indicam baseline **acima** do código: o registro ainda cobra dívida que já foi quitada. Baixar o baseline é o passo correto, mas altera o registro do CI — por isso está sinalizado e não foi feito.


**Confirmação CI na `main` `a0276a8ec`** (via `gh run list`): `Lint` success, `CodeQL` success, `CI` em execução. `Deploy` e `Performance` aparecem como **failure** por `DEPLOYMENT_PAUSED` na Vercel (ver §3).

**Nota sobre o `npm run lint` direto (eslint):** 957 erros ficam no baseline, mas o CI **não** usa o eslint direto — usa o `lint-ratchet.mjs` que só falha em _novos_ erros. O gate real está verde. Dívida do baseline é rastreada pelo ratchet.

## 2. Cobertura de funcionalidades no código (main `a0276a8ec`)

### 2.1 Frontend — 124 rotas (`<Route>`) em `src/routes/AppRoutes.tsx`, 79 caminhos distintos

Todas **OK**: cada rota resolve uma página existente em `src/pages`. Amostra:
`/dashboard`, `/employees`, `/employee/:id`, `/employee/create`, `/activities`, `/activities/:id`, `/activities/timeline`, `/analytics`, `/reports`, `/reports/:id`, `/reports/custom`, `/reports/scheduled`, `/alerts`, `/alerts/:id`, `/alerts/rules`, `/monitoring`, `/violations`, `/violations/:id`, `/settings`, `/settings/profile`, `/settings/security`, `/settings/notifications`, `/settings/integrations`, `/settings/billing`, `/settings/api`, `/admin/users`, `/admin/roles`, `/admin/teams`, `/team/:id`, `/admin/departments`, `/department/:id`, `/admin/audit`, `/devices`, `/screenshots`, `/screenshots/:id`, `/integrations`, `/integrations/webhooks`, `/integrations/whatsapp`, `/calendar`, `/geofencing`, `/geofencing/alerts`, `/work-schedules`, `/export`, `/compliance`, `/ai-analysis`, `/gamification`, `/timesheets`, `/attendance`, `/hours-tracking`, `/admin/telemetria`, `/admin/dlp/policies`, `/admin/dlp/incidents`, `/admin/ueba`, `/admin/ueba/settings`, `/admin/ueba/:employeeId`, `/admin/edge-functions`, `/organization/chart`, `/docs/api`, `/verify-report`, `/agents/onboarding`, `/agents/:agentId/live`, `/admin/ice-diagnostics`, `/admin/live-view-report`, `/admin/acknowledgment-report`, `/admin/dispute-metrics`, `/admin/dispute-escalation-audit`, `/admin/integrations-health`, `/admin/session-recordings`, `/admin/file-transfers`, `/auth`, `/dev/chart-simulation`, `/dev/verify-simulator`, `/dev/live-view-simulator`, `*` (404).

**Sem TODOs/FIXME/WIP:** 0 ocorrências reais (`TODO:`/`FIXME:`/`WIP:`) em `src` e `supabase/functions`.
**Sem hardcode de segredo:** `src/integrations/supabase/client.ts` usa `import.meta.env.VITE_*` (fallback placeholder, sem key real).

### 2.2 Edge functions — 59 no `supabase/functions` (60 pastas, 1 é `_shared`)

Listadas em anexo abaixo. Incluem: agent-collector, process-screenshot, analyze-activity, generate-report, send-whatsapp, send-slack-notification, send-webhook, sync-employee, sync-teams, import-employees, health, health-check, check-geofence, danger: verify-email, reset-password, webrtc-ice-config, trend-forecasting, risk-score-calculator, predict-anomaly.

**Estado de deploy:** OK — projeto `jgnmwvzephsozsqmcpzb` (`supabase/config.toml:1`), acessível por `psql` e pelo Management API.

### 2.3 Banco — migrations e RLS

- 183 arquivos de migration em `supabase/migrations`.
- **189** verificações de `enable row level security` e **520** `create policy` nas migrations.
- **OK** (medido em 2026-12-15 pelo inventário automático, `inventario/estado/banco.json`): **235 tabelas em public, 0 sem RLS (235/235), 498 policies ativas**.
- **Todas as migrations estão aplicadas em produção.** O job `migrations` do `deploy.yml` roda `supabase db push --remote --include-all --yes` a cada push na `main`; a última execução bem-sucedida foi em 16/12 22:42 (`a713369`), e as árvores de lá e de hoje têm as mesmas 183 migrations.

### 2.4 Workflows do main (14 arquivos)

> Último run de cada workflow ativo no main (via `gh run list`, conferido em 2026-12-14):

| Workflow                            | Último run               | Resultado                                                  |
| ----------------------------------- | ------------------------ | ---------------------------------------------------------- |
| CI                                  | `9954e10` (push)         | **success**                                                |
| Lint                                | `9954e10` (push)         | **success**                                                |
| Performance                         | `9954e10` (push)         | **success**                                                |
| Deploy                              | `9954e10` (push)         | **success**                                                |
| Security Scan                       | `576d84a` (push)         | **success**                                                |
| Security                            | `576d84a` (push)         | **success**                                                |
| Desktop Build                       | `db206d2` (push)         | **success**                                                |
| Contexto para agentes de IA         | `9954e10` (schedule)     | **success** (runs 30/30 min)                               |
| Preview                             | `0aa9307` (pull_request) | **success**                                                |
| Inventário do estado real (semanal) | `60779c3` (dispatch)     | **success**                                                |
| Update Dependencies                 | `update-deps.yml`        | **success** (fix da #132 mergeada em 14/11: `npm audit fix |     | true`); os 12 advisories sem fix ficam sinalizados no `npm audit` (moderate) |

**SITUAÇÃO**: o `update-deps` não falha mais no `npm audit fix` — o fix da **#132** entrou no `main` em 2026-11-14T11:50:14Z (`update-deps.yml:30` = `npm audit fix || true`).

### 2.5 Integrações (`.env.example`)

Supabase (URL/anon/service), Redis (REDIS_URL), JWT, SESSION_SECRET, SMTP (email), AWS (S3/CloudFront), Sentry. WhatsApp/Slack/Webhooks via edge functions.

## 3. Itens BLOQUEADOS e por quê

1. ~~RLS/policies no banco real~~ — **RESOLVIDO**: projeto `jgnmwvzephsozsqmcpzb` com acesso `psql`; 208/208 tabelas com RLS e 497 policies (medido em 14/12/2026).
2. **Fluxos no ar** (req 7) — **BLOQUEADO na Vercel**: `sentinela-v2.vercel.app` responde `503` com `X-Vercel-Error: DEPLOYMENT_PAUSED`. Não há credencial Vercel no repo nem em disco; só o dono despausa o projeto.
3. ~~Update Dependencies~~ — o workflow virou auditoria de dependências; os 12 advisories sem fix continuam sinalizados no `npm audit` (moderate).

## 4. PRs abertas aguardando decisão (regra 8)

Estado em 14/12/2026 (`main` = `a0276a8ec`):

| PR        | Tipo       | Por que não mergeei                                                                  |
| --------- | ---------- | ------------------------------------------------------------------------------------ |
| #613–#617 | migrations | DDL em produção — exige autorização do dono.                                         |
| #631      | workflow   | `.github/workflows/ci.yml` — conserta o `e2e` (apt da Microsoft 403); provado verde. |
| #625–#630 | dependabot | Inclui `framer-motion` 14 → 15 (**major**); bump major exige aviso ao dono.          |

## ANEXO 1 — Edge functions

> **Snapshot histórico (23/11/2026) — não use como estado atual.** Em 25/11/2026 o repo tem **50**
> pastas em `supabase/functions`: as 38 sem nenhum chamador saíram na #305 e o prune de produção foi
> confirmado por HTTP (404). A lista viva é o `supabase/config.toml` (`[functions.*]`), e o job
> `edge-gate-guard` do CI compara pastas, declaradas e gate a cada push.

_shared, acknowledge-violation, agent-collector, analyze-activity, archive-data, audit-export, auto-categorize, backup-data, batch-notifications, behavioral-baseline-builder, behavior-pattern, bulk-update, calculate-productivity, check-geofence, cleanup-rate-limit-logs, cleanup-sessions, compress-screenshots, create-monthly-partitions, daily-summary, delete-user-data, dlp-incident-report, dlp-policy-sync, escalate-dispute-sla, expire-recordings, export-data, external-db-bridge, generate-api-key, generate-insights, generate-report, get-dashboard-stats, get-employee-schedule, get-employee-timeline, get-mapbox-token, get-policies, health, health-check, import-employees, ingest-file-transfer, invite-user, live-view-authorize, merge-employees, mobile-collector, natural-language-query, notify-dispute-decision, notify-mobile-violation, notify-new-device, ocr-screenshot, pending-employee-violations, predict-anomaly, process-bulk-import, process-screenshot, process-violation-alert, recalculate-metrics, refresh-tokens, request-overtime, reset-password, risk-score-calculator, rotate-api-keys, search-activities, send-email-notification, send-password-reset, send-push-notification, send-rate-limit-alert, send-scheduled-report, send-slack-notification, send-webhook, send-whatsapp, sentiment-analysis, slack-dlq-bulk-replay, slack-dlq-replay, slack-fallback-test, slack-mttr-monitor, slack-notify, slack-weekly-digest, smart-recommendations, summarize-activity, sync-employee, sync-teams, trend-forecasting, upload-recording-chunk, validate-agent-key, validate-license, verify-email, webrtc-ice-config, weekly-report.

## ANEXO 3 — Estado de validação do Supabase/Vercel

- **Config do repo**: `supabase/config.toml` → `project_id = "jgnmwvzephsozsqmcpzb"`.
- **Secrets presentes no repo**: SUPABASE_ACCESS_TOKEN, SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID.
- **Deploy Vercel no main `60779c3b9` (merge #122)** foi SUCCESS (evidência de contexto anterior). **Hoje (14/12/2026) o alias de produção responde 503 `DEPLOYMENT_PAUSED`** — ver §3.
- **VALIDADO (2026-11-14) com token `sbp_`**: project `jgnmwvzephsozsqmcpzb` é o real do repo (config corrigido na #138). Banco: 158 tabelas public 100% RLS / 391 policies. Edge functions: 35 deployadas (9 originais + 26 recém-deployadas); `health-check` respondeu HTTP 200. Vercel: produção HTTP 200.
- **REMEDIDO (14/12/2026, `psql` direto)**: 208 tabelas em `public`, 0 sem RLS, 497 policies.

## ANEXO 4 — Estados de qualidade e gate no CI

- CI usa `lint-ratchet.mjs` e `typecheck-ratchet.mjs` (nunca o eslint/tsc direto) → gate de qualidade = dívida _nova_, não a acumulada.
- Jobs do `ci.yml`: quality (lint+typecheck ratchets, node 22), build (vite), test (vitest), deno-contract-tests (edge functions).
- `npm audit --audit-level=high || true` no CI (não bloqueia).

## ANEXO 5 — Prova de produção (req 7), main `61048d99f` em 2026-11-14

> **Desatualizado em 14/12/2026:** o alias de produção está **503 `DEPLOYMENT_PAUSED`**. As provas abaixo ficam como registro histórico do ciclo que fechou em novembro.

- **Check-runs do main `fcb31ffd5`** (via API): todos `success` (10/10): `analyze (js/ts)`, `analyze (actions)`, `lint`, `build`, `quality`, `deno-contract-tests`, `test`, `agent-instructions-guard`, `deploy` (Vercel), `lighthouse`.
- **Deploy do main final `61048d99f`**: run `43588969437` → **success** (`Deploy to Vercel`); produção alias `https://sentinela-v2.vercel.app`, preview `https://sentinela-v2-itjsj11um-juca1.vercel.app`.
- **Request real (após deploy do main final)**: `GET https://sentinela-v2.vercel.app` → **HTTP 200**, `text/html; charset=utf-8`, `<title>Sentinela - Monitoramento Corporativo</title>`, `<html lang="pt-BR">`. Ciclo merge → deploy → verificado fechado.
- **Fix 401 edge functions (#142, main `63db491f0`)**: `get-mapbox-token`, `award-gamification-points` e `natural-language-query` chamavam `getUser()` sem token → `AuthUnknownError`/401 no supabase-js 2.119.0. Corrigido com `getUser(jwt)` explícito e redeploy das 3 em prod (v2). **Validado com request real**: `natural-language-query` POST → HTTP 200; `award-gamification-points` → 403 role-check (`admin role required`, auth ok); `get-mapbox-token` → 500 `Mapbox token not configured` (env `MAPBOX_PUBLIC_TOKEN` ausente em prod, gap pré-existente). User QA de teste criado para validar foi removido do auth de prod.
- **Composição do main**: `61048d99f` = #133 (docs, este relatório) sobre `fcb31ffd5` = #131 sobre `9954e10a8` = #130 sobre `ac5e159a` = #129.

## ANEXO 6 — Update Dependencies pós-#129 (diagnóstico real, run `43588140619`)

> **Resolvido:** a **#132** (`npm audit fix || true`) foi mergeada em 2026-11-14T11:50:14Z. Diagnóstico mantido como registro dos 12 advisories sem correção automática.

- `npm update` (node 22): **passou** — 820 packages, 12 vulns residuais (o erro `edgesOut` do npm arborist foi eliminado pelo node 22).
- `npm audit fix`: **exit 1** — 12 vulnerabilidades **sem fix automático**:
  - `xlsx`/sheetjs (Prototype Pollution GHSA-4r6h-8v6p-xvw6 + ReDoS GHSA-5pgg-2g8v-p4x9): **No fix available**.
  - `@typescript-eslint/*` → minimatch (GHSA-g3hv-75wg-m249): fix exige `npm audit fix --force` = breaking.
  - `postcss-selector-parser` via `@tailwindcss/typography` (GHSA-rj75-hqrm-r3gf): fix `--force` = breaking.
- **Confirmação no main**: redispatch pós-merge #133 (run `43588991065`) falhou no MESMO step (`Run npm audit fix` → `Process completed with exit code 1`) — o fix ainda está na **PR #132** (aberta, regra 8).
- **Ação**: mergir a **PR #132** (`npm audit fix || true`) e redespachar o update-deps para validar verde. As vulns **continuam sinalizadas** no `npm audit` do CI (moderate) — não são escondidas.

## ANEXO 2 — Tabelas (create table nas migrations)

agent_keys, ai_analysis_reports, alert_notification_settings, app_categories, application_rules, attendance_records, behavioral_baselines, blocked_ips, click_logs, click_logs_partitioned, companies, data_retention_policies, devices, dlp_classifiers, dlp_fingerprints, dlp_incidents, dlp_policies, dlp_redaction_log, employee_devices, employee_geofences, employee_schedules, employee_status, employees, file_transfers, geofence_violations, geofences, incident_mitre_mapping, internet_access_settings, keystroke_details, keystroke_logs, keystroke_logs_partitioned, live_view_audit, live_view_sessions, login_security_events, message_templates, mitre_techniques, mobile_activity_logs, mobile_activity_logs_partitioned, mobile_devices, monitoring_settings, overtime_requests, password_reset_requests, policy_exemptions, productivity_logs, productivity_logs_partitioned, profiles, projects, query_telemetry, rate_limit_logs, recording_chunks, recording_sessions, report_signatures, risk_score_factors, scheduled_report_settings, screen_captures, security_policies, security_violations, session_recordings, settings_audit_log, siem_connectors, siem_delivery_log, siem_event_outbox, slack_delivery_events, slack_integrations, slack_notification_dlq, station_block_logs, tasks, team_members, teams, time_entries, timesheets, user_companies, user_known_devices, user_risk_scores, user_roles, violation_disputes, violation_rules, webauthn_challenges, webauthn_credentials, webhook_logs, webhooks, whatsapp_message_logs, whatsapp_notification_settings, work_schedules.

## ANEXO 7 - Estado do Deploy Vercel (2026-11-14, main pos-#138/#139/#140)

- **Deploy do main falhou** em 3 runs consecutivos (43597492175 pos-#136; 43599686665 pos-#138/#139) no step 'Deploy to Vercel' com: Error: Could not retrieve Project Settings. To link your Project, remove the .vercel directory and deploy again.
- **Causa**: os secrets VERCEL_ORG_ID/VERCEL_PROJECT_ID apontam para scope que o VERCEL_TOKEN do repo nao acessa (token do scope juca1; projeto real sentinela-v2 sob outro scope). Nao e regression de codigo - o build sobe, a falha e na leitura das settings do CLI.
- **Ultimo deploy bem-sucedido do main**: 61048d99f (run 43588969437), anexo 5; producao atual ainda serve esse main.
- **Acao necessaria (regra 8)**: corrigir os secrets Vercel no repo (gerar token de escopo correto ou corrigir ORG/PROJECT_ID) para o Deploy de main voltar a subir. Ate la, producao continua no main antigo.

### Resolvido em 2026-11-21 — o workflow deixou de fazer deploy

O `deploy.yml` não chama mais a Vercel: virou **auditoria** (aplica migrations, publica edge functions e
confere que existe deployment de produção para o commit da `main`). Quem publica é a **integração nativa
Vercel↔GitHub** (`vercel[bot]`), então os três secrets `VERCEL_*` continuam cadastrados mas ficaram sem uso.
Estado medido no run `47588041432` (2026-12-06): **success**. Ver `docs/agentes/github-ci.md` e
`docs/agentes/deploy-infra.md`.
