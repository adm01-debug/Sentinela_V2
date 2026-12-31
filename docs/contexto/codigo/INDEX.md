# Contexto do projeto para agentes de IA

GERADO AUTOMATICAMENTE por scripts/ai-context/gerar.mjs — não editar à mão; será sobrescrito.
Publicado em `docs/contexto/codigo/` na branch `contexto` (gerada, nunca abra PR dela) a cada push em `main` e a cada 30 minutos pelo workflow `contexto.yml`. Gere local com `node scripts/ai-context/gerar.mjs`. Commit-base: `5a686f9464a6268647a24c0bab956c0c01707f43` (2026-12-31T09:42:22Z).

## Como usar (leia antes de planejar ou executar qualquer tarefa)
1. **Tela/rota/menu** → `rotas.json` (url/vista/menu → arquivo → hooks → tabelas → edges; `rotas_http_backend` para APIs) e `modulos.json` (módulo inteiro + dependências entre módulos).
2. **Hook/serviço/lógica** → `hooks.json`, `logica.json` (quem usa, o que toca, se tem teste).
3. **Edge function / serverless** → `edge-functions.json` (verify_jwt, tabelas, env, quem chama, órfãs).
4. **Banco** → `banco.json` (colunas, RLS, policies, índices, FKs, triggers, cron jobs, buckets, drift migration×types, uso no código) — visão do código; para o banco vivo use o MCP.
5. **Antes de criar arquivo** → `convencoes.json` (onde ficam as coisas, nomenclatura, alias), `componentes.json` (nomes duplicados, órfãos), `grafo.json` (hubs, ciclos de import) e `grafo-graphify.json` (grafo por AST: comunidades, símbolos mais chamados, comunidade de cada arquivo).
6. **CI/scripts/deploy/env/integrações/permissões/flags** → `ferramentas.json` e `scripts.json`.
7. **Antes de abrir PR** → `testes.json` (o que tem e não tem teste, onde os testes ficam), `baseline.json` (alertas, TODOs, hotspots, últimos commits).
Os JSONs são grandes: filtre com `grep`/`jq` pelo caminho/arquivo/tabela da sua tarefa; não carregue tudo.

## Stack
- linguagens: TypeScript (1299), SQL (494), Markdown (476), JSON (69), JavaScript (51), YAML (43), Shell (26), HTML (8)
- linguagem_principal: TypeScript
- framework: React
- backend_http: n/d
- bundler: Vite
- roteador: react-router
- banco: Supabase
- testes: vitest, playwright
- ui: tailwind, radix/shadcn
- estado: react-query, zustand
- gerenciador_pacotes: bun
- node: 20
- python: n/d
- deploy: vercel, docker, compose/swarm
- monorepo: n/d
- pastas_fonte: src

## Números
| item | qtd |
|---|---|
| arquivos_total | 2530 |
| arquivos_codigo | 1353 |
| linhas_codigo | 243742 |
| rotas | 81 |
| rotas_http_backend | 12 |
| vistas_por_id | 0 |
| itens_menu | 0 |
| modulos | 64 |
| componentes | 366 |
| hooks | 189 |
| edge_functions | 64 |
| tabelas | 252 |
| migrations | 203 |
| cron_jobs | 6 |
| testes | 265 |
| workflows | 14 |
| scripts | 65 |
| docs_md | 476 |

## Onde ficam as coisas
- telas: src/pages (79)
- componentes: src/components (223), src/pages (127), src/providers (7)
- hooks: src/hooks (176), src/providers (5), src/lib (3)
- servicos_logica: src/lib (34), src/utils (12), src/services (6)
- testes: co-localizado (*.test) (174), co-localizado (__tests__) (62), outro (22)
- edge_functions: supabase/functions
- migrations: supabase/migrations
- scripts: scripts/ci (17), scripts/sql-tests (12), scripts/inventario (5)
- docs: docs (96), (raiz) (16), .github (1)
- nomenclatura: {"componentes":"PascalCase (89%)","hooks":"use + PascalCase","servicos":"camelCase (94%)","edge_functions":"kebab-case (100%)","tabelas":"snake_case (92%)"}
- instruções para agentes no repo: AGENTS.md, CLAUDE.md

## Módulos (menu → domínio)
| módulo | itens de menu | telas/rotas | arquivos | hooks locais | edges | tabelas |
|---|---|---|---|---|---|---|
| components | 0 | 0 | 65 | 69 | 6 | 25 |
| components/admin | 0 | 0 | 9 | 10 | 6 | 11 |
| components/auth | 0 | 0 | 5 | 3 | 1 | 1 |
| components/charts | 0 | 0 | 12 | 2 | 0 | 0 |
| components/dashboard | 0 | 0 | 14 | 11 | 1 | 9 |
| components/employees | 0 | 0 | 9 | 23 | 0 | 10 |
| components/geofence | 0 | 0 | 7 | 10 | 2 | 5 |
| components/layout | 0 | 0 | 6 | 0 | 0 | 1 |
| components/productivity | 0 | 0 | 6 | 9 | 0 | 4 |
| components/security | 0 | 0 | 19 | 31 | 1 | 14 |
| components/ui | 0 | 0 | 51 | 6 | 0 | 0 |
| constants | 0 | 0 | 5 | 0 | 0 | 0 |
| hooks | 0 | 0 | 178 | 303 | 26 | 137 |
| lib | 0 | 0 | 20 | 0 | 0 | 3 |
| lib/utils | 0 | 0 | 7 | 0 | 0 | 0 |
| pages | 0 | 37 | 73 | 225 | 23 | 89 |
| pages/admin | 0 | 37 | 47 | 106 | 14 | 83 |
| pages/dev | 0 | 5 | 5 | 14 | 0 | 3 |
| providers | 0 | 0 | 8 | 11 | 0 | 3 |
| services | 0 | 0 | 6 | 10 | 2 | 10 |
| types | 0 | 0 | 53 | 0 | 0 | 0 |
| utils | 0 | 0 | 11 | 5 | 0 | 7 |

## Rotas (url → arquivo)
- `/*` [tela] → src/pages/NotFoundPage.tsx
- `/activities/:id` [tela] → src/pages/ActivityDetailPage.tsx
- `/activities/timeline` [tela] → src/pages/ActivityTimelinePage.tsx
- `/admin/acknowledgment-report` [tela] → src/pages/admin/AcknowledgmentReportPage.tsx (protegida)
- `/admin/app-config` [tela] → src/pages/admin/AppConfigPage.tsx (protegida)
- `/admin/compliance-frameworks` [tela] → src/pages/admin/ComplianceFrameworksPage.tsx (protegida)
- `/admin/disaster-recovery` [tela] → src/pages/admin/DisasterRecoveryPage.tsx (protegida)
- `/admin/dispute-escalation-audit` [tela] → src/pages/admin/DisputeEscalationAuditPage.tsx (protegida)
- `/admin/dispute-metrics` [tela] → src/pages/admin/DisputeMetricsPage.tsx (protegida)
- `/admin/dlp/fingerprints` [tela] → src/pages/admin/DlpFingerprintsPage.tsx (protegida)
- `/admin/dlp/incidents` [tela] → src/pages/admin/DLPIncidentsPage.tsx (protegida)
- `/admin/dlp/keywords` [tela] → src/pages/admin/SensitiveKeywordsPage.tsx (protegida)
- `/admin/dlp/policies` [tela] → src/pages/admin/DLPPoliciesPage.tsx (protegida)
- `/admin/dlp/redactions` [tela] → src/pages/admin/DLPRedactionLogPage.tsx (protegida)
- `/admin/dsar` [tela] → src/pages/admin/DsarRequestsPage.tsx (protegida)
- `/admin/edge-functions` [tela] → src/pages/admin/EdgeFunctionDashboard.tsx (protegida)
- `/admin/edr` [tela] → src/pages/admin/EdrConsolesPage.tsx (protegida)
- `/admin/feature-flags` [tela] → src/pages/admin/FeatureFlagsPage.tsx (protegida)
- `/admin/file-transfers` [tela] → src/pages/admin/FileTransfersPage.tsx (protegida)
- `/admin/finops` [tela] → src/pages/admin/FinopsPage.tsx (protegida)
- `/admin/ice-diagnostics` [tela] → src/pages/admin/IceDiagnosticsPage.tsx (protegida)
- `/admin/integrations-health` [tela] → src/pages/admin/IntegrationsHealthPage.tsx (protegida)
- `/admin/keystrokes` [tela] → src/pages/admin/KeystrokeDetailsPage.tsx (protegida)
- `/admin/live-view-report` [tela] → src/pages/admin/LiveViewReportPage.tsx (protegida)
- `/admin/message-templates` [tela] → src/pages/admin/MessageTemplatesPage.tsx (protegida)
- `/admin/mitre` [tela] → src/pages/admin/MitreMappingPage.tsx (protegida)
- `/admin/mobile-monitoring` [tela] → src/pages/admin/MobileMonitoringPage.tsx (protegida)
- `/admin/monitoring-policies` [tela] → src/pages/admin/MonitoringPoliciesPage.tsx (protegida)
- `/admin/plan-requests` [tela] → src/pages/admin/PlanRequestsPage.tsx (protegida)
- `/admin/policy-exemptions` [tela] → src/pages/admin/PolicyExemptionsPage.tsx (protegida)
- `/admin/rate-limits` [tela] → src/pages/admin/RateLimitDashboardPage.tsx (protegida)
- `/admin/retention` [tela] → src/pages/admin/RetentionPoliciesPage.tsx (protegida)
- `/admin/screen-capture-privacy` [tela] → src/pages/admin/ScreenCapturePrivacyPage.tsx (protegida)
- `/admin/session-recordings` [tela] → src/pages/admin/SessionRecordingsPage.tsx (protegida)
- `/admin/siem` [tela] → src/pages/admin/SIEMPage.tsx (protegida)
- `/admin/sso` [tela] → src/pages/admin/SsoSettingsPage.tsx (protegida)
- `/admin/telemetria` [tela] → src/pages/AdminTelemetriaPage.tsx (protegida)
- `/admin/ueba` [tela] → src/pages/admin/ueba/UEBADashboardPage.tsx (protegida)
- `/admin/ueba/:employeeId` [tela] → src/pages/admin/ueba/EmployeeRiskProfilePage.tsx (protegida)
- `/admin/ueba/settings` [tela] → src/pages/admin/ueba/UEBASettingsPage.tsx (protegida)
- `/admin/violation-rules` [tela] → src/pages/admin/ViolationRulesPage.tsx (protegida)
- `/agents/:agentId/live` [tela] → src/pages/LiveViewPage.tsx (protegida)
- `/agents/onboarding` [tela] → src/pages/AgentOnboardingPage.tsx (protegida)
- `/ai-analysis` [tela] → src/pages/AIAnalysisPage.tsx
- `/alerts/:id` [tela] → src/pages/AlertDetailPage.tsx
- `/alerts/rules` [redirect] → **ARQUIVO NÃO RESOLVIDO**
- `/alerts/rules/new` [redirect] → **ARQUIVO NÃO RESOLVIDO**
- `/attendance` [tela] → src/pages/AttendancePage.tsx
- `/auth` [tela] → src/pages/Auth.tsx (protegida)
- `/calendar` [tela] → src/pages/CalendarPage.tsx
- `/compliance` [tela] → src/pages/CompliancePage.tsx
- `/dev/chart-simulation` [tela] → src/pages/dev/ChartSimulationPage.tsx
- `/dev/design-system` [tela] → src/pages/dev/DesignSystemPage.tsx
- `/dev/layout-table` [tela] → src/pages/dev/LayoutTableHarnessPage.tsx
- `/dev/live-view-simulator` [tela] → src/pages/dev/LiveViewSimulatorPage.tsx
- `/dev/verify-simulator` [tela] → src/pages/dev/VerifyReportSimulatorPage.tsx
- `/devices` [tela] → src/pages/DevicesPage.tsx
- `/docs/api` [tela] → src/pages/ApiDocsPage.tsx
- `/gamification` [tela] → src/pages/GamificationPage.tsx
- `/geofencing` [tela] → src/pages/GeofencingPage.tsx (protegida)
- `/geofencing/alerts` [tela] → src/pages/GeofenceViolationsPage.tsx (protegida)
- `/hours-tracking` [tela] → src/pages/HoursTrackingPage.tsx
- `/integrations` [tela] → src/pages/IntegrationsPage.tsx
- `/integrations/webhooks` [tela] → src/pages/WebhooksPage.tsx
- `/integrations/whatsapp` [tela] → src/pages/WhatsAppIntegrationPage.tsx
- `/internet-access` [tela] → src/pages/InternetAccessPage.tsx
- `/monitoring` [tela] → src/pages/MonitoringPage.tsx
- `/monitoring-policies` [tela] → src/pages/MonitoringPoliciesPage.tsx
- `/organization/chart` [tela] → src/pages/OrgChartPage.tsx
- `/projects` [tela] → src/pages/ProjectsPage.tsx
- `/reports/:id` [tela] → src/pages/ReportDetailPage.tsx
- `/reports/custom` [tela] → src/pages/CustomReportsPage.tsx
- `/reports/metrics` [tela] → src/pages/CustomMetricsPage.tsx
- `/reports/scheduled` [tela] → src/pages/ScheduledReportsPage.tsx (protegida)
- `/screenshots/:id` [tela] → src/pages/ScreenshotDetailPage.tsx
- `/time-clock` [tela] → src/pages/TimeClockPage.tsx
- `/timesheets` [tela] → src/pages/TimesheetsPage.tsx
- `/verify-report` [tela] → src/pages/VerifyReportPage.tsx
- `/violations` [tela] → src/pages/ViolationsPage.tsx
- `/violations/:id` [tela] → src/pages/ViolationDetailPage.tsx
- `/work-schedules` [tela] → src/pages/WorkSchedulesPage.tsx

## Rotas HTTP de backend
- `GET /{t}` → scripts/ai-context/cenarios.mjs
- `GET /a` → scripts/ai-context/cenarios.mjs
- `GET /a` → scripts/ai-context/cenarios.mjs
- `POST /b` → scripts/ai-context/cenarios.mjs
- `POST /b` → scripts/ai-context/cenarios.mjs
- `DELETE /c` → scripts/ai-context/cenarios.mjs
- `PUT /d` → scripts/ai-context/cenarios.mjs
- `GET /items` → scripts/ai-context/gerar.unit.mjs
- `GET /u` → scripts/ai-context/cenarios.mjs
- `GET /users` → scripts/ai-context/cenarios.mjs
- `POST /users/:id` → scripts/ai-context/cenarios.mjs
- `GET /x` → scripts/ai-context/cenarios.mjs

## Vistas por id (menu/ViewRouter → arquivo)
- (nenhum)

## Edge functions
- `acknowledge-violation` (verify_jwt=false) — tabelas: agent_keys, security_violations, settings_audit_log; chamada por 1 arquivo(s) do front
- `admin-invite-user` — tabelas: profiles, user_companies, user_roles; chamada por 1 arquivo(s) do front
- `admin-remove-user` — tabelas: audit_logs, profiles, user_companies, user_roles; chamada por 1 arquivo(s) do front
- `agent-collector` — tabelas: agent_keys, attendance_records, click_logs, dlp_incidents, employees, keystroke_logs, productivity_logs, screen_captures, security_violations; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `analyze-activity` — tabelas: -; chamada por 1 arquivo(s) do front
- `award-gamification-points` — tabelas: employee_points, employees, points_history, user_roles; chamada por 1 arquivo(s) do front
- `behavior-pattern` — tabelas: attrition_risk_snapshots, employees, keystroke_logs; chamada por 1 arquivo(s) do front
- `behavioral-baseline-builder` (verify_jwt=false) — tabelas: behavioral_baselines, employees; chamada por 0 arquivo(s) do front
- `check-geofence` — tabelas: employees, geofence_events, geofence_states, geofence_violations, geofences; chamada por 1 arquivo(s) do front
- `coaching-nudge` — tabelas: coaching_nudges, employees, keystrokes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `data-retention-enforcer` (verify_jwt=false) — tabelas: data_retention_policies; chamada por 0 arquivo(s) do front
- `delete-user-data` — tabelas: audit_logs, employees, user_roles; chamada por 1 arquivo(s) do front
- `dlp-incident-report` (verify_jwt=false) — tabelas: agent_keys, dlp_incidents, dlp_redaction_log; chamada por 0 arquivo(s) do front
- `dlp-policy-sync` (verify_jwt=false) — tabelas: agent_keys, companies, dlp_classifiers, dlp_fingerprints, dlp_policies, monitoring_settings; chamada por 0 arquivo(s) do front
- `edr-sync` — tabelas: edr_acoes, edr_consoles, edr_deteccoes; chamada por 1 arquivo(s) do front
- `escalate-dispute-sla` — tabelas: edge_function_logs, mobile_devices, violation_disputes; chamada por 1 arquivo(s) do front
- `expire-recordings` — tabelas: data_retention_policies, file_transfers, recording_chunks, recording_sessions; chamada por 0 arquivo(s) do front, por SQL/cron
- `export-data` — tabelas: dsar_requests; chamada por 1 arquivo(s) do front
- `generate-insights` — tabelas: employees, keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `generate-report` (verify_jwt=false) — tabelas: ai_analysis_reports, attendance_records, keystroke_logs, productivity_logs, reports, security_violations; chamada por 2 arquivo(s) do front
- `get-mapbox-token` — tabelas: edge_function_logs; chamada por 1 arquivo(s) do front
- `health-check` (verify_jwt=false) — tabelas: employees; chamada por 1 arquivo(s) do front
- `indicadores-360` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front
- `ingest-collaboration-event` (verify_jwt=false) — tabelas: collaboration_connectors, collaboration_events; chamada por 0 arquivo(s) do front
- `ingest-file-transfer` (verify_jwt=false) — tabelas: agent_keys, dlp_incidents, dlp_policies, employees, file_transfers; chamada por 0 arquivo(s) do front
- `live-view-agent` (verify_jwt=false) — tabelas: agent_keys, live_view_audit, live_view_sessions; chamada por 0 arquivo(s) do front
- `live-view-authorize` (verify_jwt=false) — tabelas: agent_keys, live_view_audit, live_view_sessions; chamada por 0 arquivo(s) do front
- `mcp-query` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `mobile-collector` — tabelas: agent_keys, mobile_activity_logs, mobile_devices; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `natural-language-query` — tabelas: employees, keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `notify-dispute-decision` — tabelas: mobile_devices, settings_audit_log, violation_disputes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notify-new-device` — tabelas: login_security_events; chamada por 1 arquivo(s) do front
- `ocr-screenshot` — tabelas: screen_captures, sensitive_keywords; chamada por 1 arquivo(s) do front
- `pending-employee-violations` (verify_jwt=false) — tabelas: agent_keys, security_violations; chamada por 0 arquivo(s) do front
- `predict-anomaly` — tabelas: keystroke_logs; chamada por 1 arquivo(s) do front
- `process-violation-alert` (verify_jwt=false) — tabelas: alert_notification_settings, app_config, employees, policy_exemptions, security_violations, settings_audit_log, webhooks; chamada por 0 arquivo(s) do front
- `rate-limit-logs` — tabelas: rate_limit_logs, user_roles; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `risk-score-calculator` — tabelas: behavioral_baselines, click_logs, dlp_incidents, employees, keystroke_logs, risk_score_factors, security_violations, user_risk_scores; chamada por 1 arquivo(s) do front
- `scim-v2` (verify_jwt=false) — tabelas: profiles, scim_tokens, sso_group_role_mappings, sso_identity_providers, user_companies, user_roles; chamada por 1 arquivo(s) do front
- `send-email-notification` — tabelas: user_roles; chamada por 1 arquivo(s) do front
- `send-password-reset` — tabelas: -; chamada por 1 arquivo(s) do front
- `send-push-notification` — tabelas: employees, mobile_devices, push_subscriptions, user_roles; chamada por 3 arquivo(s) do front
- `send-scheduled-report` — tabelas: attendance_records, employees, keystroke_logs, productivity_logs, report_logs, scheduled_reports, security_violations, user_roles; chamada por 1 arquivo(s) do front
- `send-slack-notification` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `send-webhook` — tabelas: user_roles, webhook_logs, webhooks; chamada por 1 arquivo(s) do front
- `send-whatsapp` (verify_jwt=false) — tabelas: user_roles, whatsapp_config; chamada por 1 arquivo(s) do front
- `siem-forwarder` (verify_jwt=false) — tabelas: siem_connectors, siem_delivery_log, siem_event_outbox; chamada por 0 arquivo(s) do front
- `slack-dlq-bulk-replay` — tabelas: edge_function_logs, slack_integrations, slack_notification_dlq; chamada por 1 arquivo(s) do front
- `slack-dlq-replay` — tabelas: edge_function_logs, slack_integrations, slack_notification_dlq; chamada por 1 arquivo(s) do front
- `slack-fallback-test` — tabelas: alert_notification_settings, edge_function_logs; chamada por 1 arquivo(s) do front
- `slack-mttr-monitor` — tabelas: edge_function_logs, slack_webhook_mttr, user_roles; chamada por 1 arquivo(s) do front, por SQL/cron
- `slack-notify` — tabelas: alert_notification_settings, edge_function_logs, slack_delivery_events, slack_integrations, slack_notification_dlq; chamada por 1 arquivo(s) do front
- `slack-weekly-digest` — tabelas: edge_function_logs, security_violations, slack_integrations, slack_notification_dlq, slack_webhook_mttr, user_roles, violation_disputes; chamada por 1 arquivo(s) do front, por SQL/cron
- `smart-recommendations` — tabelas: employees, keystroke_logs, security_violations; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `sso-provision` — tabelas: sso_identity_providers; chamada por 1 arquivo(s) do front
- `stix-taxii` — tabelas: threat_intel_settings; chamada por 1 arquivo(s) do front
- `summarize-activity` — tabelas: keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `sync-fonte-externa` — tabelas: fonte_sync_runs; chamada por 0 arquivo(s) do front, por SQL/cron
- `sync-whatsapp-templates` — tabelas: user_roles, whatsapp_config, whatsapp_templates; chamada por 1 arquivo(s) do front
- `trend-forecasting` — tabelas: keystroke_logs, security_violations; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `upload-recording-chunk` (verify_jwt=false) — tabelas: agent_keys, data_retention_policies, employees, recording_chunks, recording_sessions; chamada por 0 arquivo(s) do front
- `validate-agent-key` — tabelas: agent_keys, monitoring_settings; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `verify-report` (verify_jwt=false) — tabelas: report_signatures; chamada por 0 arquivo(s) do front
- `webrtc-ice-config` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front

## Cron jobs (pg_cron / vercel)
- `cleanup-slack-dlq-daily` 0 3 * * * (20260723160924_fcd89e01-e870-403c-92ff-9f0d7cebf3a9.sql)
- `escalate-dispute-sla-every-15min` */15 * * * * (20261121201500_schedule_cron_no_collision.sql)
- `expire-recordings-hourly` 15 * * * * → edge expire-recordings (20261121190000_fix_expire_recordings_cron_auth.sql)
- `slack-mttr-monitor-hourly` 15 * * * * → edge slack-mttr-monitor (20261121200500_fix_slack_cron_auth.sql)
- `slack-weekly-digest-monday` 0 9 * * 1 → edge slack-weekly-digest (20261121200500_fix_slack_cron_auth.sql)
- `vigia-indicadores-360-hourly` 9 * * * * (20261230120000_vigia_indicadores_360.sql)

## Integrações externas
- SDKs: HTTP (axios), Sentry, Supabase, i18next, react-query, zod
- hosts mais citados: api.resend.com, hooks.slack.com, exemplo.test, jgnmwvzephsozsqmcpzb.supabase.co, projeto.supabase.co, edge.local, edge.test, exemplo.supabase.co, fcm.googleapis.com, graph.facebook.com, p.supabase.co, sentinela-v2.vercel.app, tile.openstreetmap.org, x.com, x.supabase.co
- webhooks recebidos: acknowledge-violation, behavioral-baseline-builder, data-retention-enforcer, dlp-incident-report, dlp-policy-sync, generate-report, health-check, indicadores-360, ingest-collaboration-event, ingest-file-transfer, live-view-agent, live-view-authorize, pending-employee-violations, process-violation-alert, scim-v2, send-whatsapp, siem-forwarder, upload-recording-chunk, verify-report, webrtc-ice-config
- env de integração (só nomes): AWS_SECRET_ACCESS_KEY, EVOLUTION_API_KEY, EVOLUTION_API_URL, EVOLUTION_INSTANCE_NAME, EVOLUTION_INSTANCE_TOKEN, HEALTH_STORAGE_BUCKET, JWT_SECRET, LOVABLE_API_KEY, MAPBOX_PUBLIC_TOKEN, MCP_SECRET, REDIS_URL, RESEND_API_KEY, RESEND_FROM_EMAIL, S3_BUCKET, S3_REGION, SENTRY_DSN, SESSION_SECRET, SLACK_WEBHOOK_URL, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER, VITE_SENTRY_DSN, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_PROVIDER

## Permissões / papéis
- papéis no código: admin (26), alert (22), status (12), user (12), button (10), Admin (4), img (4), authenticated (3), dialog (3), progressbar (3), anon (2), inactive (2), presentation (2), service_role (2), Analyst (1), Corpo (1), Legenda (1), agent (1), alertdialog (1), application (1), ausente (1), combobox (1), comprador (1), editor (1), group (1), link (1), main (1), navigation (1), null (1), object (1), region (1), string (1), sup (1), supervisor (1), tab (1), tablist (1), textbox (1), timer (1), viewer (1)
- enums de papel: app_role: admin|user|Admin|Analyst|Manager|User; user_role_type: viewer|supervisor|manager|admin|super_admin
- guards: src/guards/MFAGuard.tsx, src/guards/index.tsx, src/providers/SessionTimeoutGuard.tsx · rotas protegidas: 44 · públicas: /*, /activities/:id, /activities/timeline, /ai-analysis, /alerts/:id, /attendance, /calendar, /compliance, /dev/chart-simulation, /dev/design-system, /dev/layout-table, /dev/live-view-simulator, /dev/verify-simulator, /devices, /docs/api, /gamification, /hours-tracking, /integrations, /integrations/webhooks, /integrations/whatsapp, /internet-access, /monitoring, /monitoring-policies, /organization/chart, /projects, /reports/:id, /reports/custom, /reports/metrics, /screenshots/:id, /time-clock, /timesheets, /verify-report, /violations, /violations/:id, /work-schedules
- feature flags: mobileApp, newDashboard, FEATURE_KEYS, FEATURE_TO_FACTOR, FEATURE_X, advancedReports, darkMode, dark_mode, exportPDF, export_pdf, nao_existe, nova-tela, novo-inbox, pagamento_pix, realTimeUpdates

## Alertas (baseline.json → alertas)
- rotas_sem_arquivo: 0
- componentes_ambiguos: 0
- menu_sem_destino: 0
- edges_orfas: 10 — ex.: agent-collector, coaching-nudge, mcp-query
- edges_chamadas_sem_pasta: 2 — ex.: _gate, x
- tabelas_sem_rls: 0
- tabelas_usadas_sem_definicao: 1 — ex.: keystrokes
- tabelas_com_drift_migration_vs_types: 13 — ex.: badges, click_logs, edr_consoles
- rpcs_sem_definicao: 0
- componentes_orfaos: 3 — ex.: src/components/dashboard/DashboardSkeleton.tsx, src/components/forms/index.tsx, src/components/ui/PullToRefresh.tsx
- componentes_com_nome_duplicado: 9 — ex.: ChartLegend, ChartTooltipContent, ConnectionStatus
- scripts_orfaos: 1 — ex.: scripts/sql-tests/departamento-normalizado.sql
- env_usadas_nao_declaradas: 4 — ex.: DEV, MODE, PROD
- ciclos_de_import: 3
- possiveis_segredos_no_codigo: 1 — ex.: scripts/ai-context/cenarios.mjs:102

## Grafo de código (graphify)
- não gerado neste run. uvx --from "graphifyy[sql]" graphify update .  (ou: bun run graph:update); saída em graphify-out/ — graph.json e graph.html NÃO são versionados (dezenas de MB); use `graphify query/path/explain` localmente

## Hotspots (arquivos mais alterados, 90 dias)
- scripts/ci/prettier-baseline.json (96)
- docs/auditoria-design/PLANO-150.md (82)
- scripts/ci/eslint-baseline.json (79)
- docs/pendencias/_linha-de-base.md (69)
- src/routes/AppRoutes.tsx (54)
- src/components/AppSidebar.tsx (48)
- package-lock.json (44)
- package.json (38)
- .github/workflows/ci.yml (32)
- .github/workflows/deploy.yml (28)
- src/pages/ViolationsPage.tsx (26)
- supabase/config.toml (24)
- src/constants/routes.ts (21)
- src/integrations/supabase/types.ts (20)
- scripts/ci/orphan-baseline.json (19)

## Workflows
- `ci.yml` — CI (pull_request, push, workflow_dispatch)
- `contexto.yml` — Contexto para agentes de IA (30 min) (push, schedule, workflow_dispatch; cron 7-59/30 * * * *)
- `deploy.yml` — Deploy (push, workflow_dispatch)
- `desktop-build.yml` — Desktop Build (pull_request, push, workflow_dispatch)
- `estado-cron.yml` — Estado do agendador (schedule, workflow_dispatch; cron 17 11 * * 1)
- `inventario-estado-semanal.yml` — Inventário do estado real (semanal) (schedule, workflow_dispatch; cron 31 10 * * 1)
- `lint.yml` — Lint (pull_request, push)
- `performance.yml` — Performance (push)
- `preview.yml` — Preview (pull_request)
- `prune-edge-functions.yml` — Prune edge functions (workflow_dispatch)
- `release.yml` — Release (push)
- `security-scan.yml` — Security Scan (push, schedule; cron 0 0 * * *)
- `security.yml` — Security Scan (push, schedule; cron 0 0 * * 0)
- `update-deps.yml` — Update Dependencies (schedule, workflow_dispatch; cron 0 0 * * 0)

## Scripts npm
- `dev`: `vite`
- `build`: `bun scripts/generate-audit-pdf.js && vite build`
- `build:dev`: `vite build --mode development`
- `preview`: `vite preview`
- `lint`: `eslint . --ext .ts,.tsx`
- `lint:fix`: `eslint . --ext .ts,.tsx --fix`
- `format`: `prettier --write .`
- `format:check`: `prettier --check .`
- `type-check`: `tsc --noEmit`
- `prepare`: `husky`
- `analyze`: `vite-bundle-visualizer`
- `test`: `vitest run`
- `bundle-check`: `./scripts/check-bundle-size.sh`

## Documentos (raiz e docs/)
- `.github/pull_request_template.md` (17 linhas)
- `AGENTS.md` — AGENTS.md — Sentinela V2 (186 linhas)
- `AUDITORIA_ENTERPRISE_SENTINELA.md` — RELATÓRIO DE AUDITORIA ENTERPRISE - SENTINELA SECURITYWATCH V2 (85 linhas)
- `CHANGELOG.md` — Changelog (63 linhas)
- `CLAUDE.md` (2 linhas)
- `CODE_OF_CONDUCT.md` — Code of Conduct (30 linhas)
- `CONTRIBUTING.md` — Contributing to Sentinela (47 linhas)
- `DOCUMENTATION_API_CONTRACTS.md` — Documentação de Contratos de API - Edge Functions & Webhooks (115 linhas)
- `DOCUMENTATION_EDGE_FUNCTIONS.md` — Documentação Técnica: Edge Functions (76 linhas)
- `ESTADO_ATUAL.md` — ESTADO ATUAL DO SISTEMA — SENTINELA V2 (1014 linhas)
- `MIGRATION_PLAN_FOR_CLAUDE_WEB.md` — PROMPT PARA CLAUDE WEB — ANÁLISE DE MIGRAÇÃO SENTINELA V2 (255 linhas)
- `README.md` — Sentinela (36 linhas)
- `ROADMAP.md` — SENTINELA — Roadmap Executivo 2026 (35 linhas)
- `SECURITY.md` — Security Policy (39 linhas)
- `VERSION.md` — Version (34 linhas)
- `VPAT.md` — Voluntary Product Accessibility Template (VPAT) (17 linhas)
- `audit_report.md` — RELATÓRIO DE AUDITORIA ENTERPRISE - SENTINELA SECURITYWATCH V2 (85 linhas)
- `docs/A11Y_AUDIT.md` — Relatorio de auditoria de acessibilidade (52 linhas)
- `docs/ACCESSIBILITY.md` — Accessibility Guide (22 linhas)
- `docs/ADMIN_GUIDE.md` — Admin Guide (7 linhas)
- `docs/ADR.md` — 📐 Architecture Decision Records (ADRs) (83 linhas)
- `docs/AGENTE_MACOS_LINUX.md` — Agente desktop no macOS e no Linux (115 linhas)
- `docs/ANALYTICS.md` — Analytics & Monitoring (13 linhas)
- `docs/API.md` — API Reference (indice) (38 linhas)
- `docs/API_KEYS.md` — API Keys (40 linhas)
- `docs/API_VERSIONING.md` — API Versioning Guide (85 linhas)
- `docs/AUDITORIA_ENTERPRISE_SENTINELA.md` — RELATÓRIO DE AUDITORIA ENTERPRISE - SENTINELA SECURITYWATCH V2 (98 linhas)
- `docs/AUDITORIA_FUNCIONALIDADES.md` — 🔍 AUDITORIA EXAUSTIVA - Sentinela v20 (291 linhas)
- `docs/AUDIT_TRAIL.md` — Audit Trail Guide (66 linhas)
- `docs/AUTHENTICATION.md` — Authentication Guide (51 linhas)
- `docs/AUTHORIZATION.md` — Authorization Guide (176 linhas)
- `docs/BACKUP_RESTORE.md` — Backup & Restore Guide (63 linhas)
- `docs/BRANCHING_STRATEGY.md` — Branching Strategy (63 linhas)
- `docs/CACHING.md` — Cache (85 linhas)
- `docs/CODE_REVIEW.md` — Code Review Guide (73 linhas)
- `docs/CODE_REVIEW_GUIDELINES.md` — Code Review Guidelines — Sentinela (54 linhas)
- `docs/COMPLIANCE_GUIDE.md` — Compliance (48 linhas)
- `docs/COMPONENTS.md` — Sentinela Component Library (199 linhas)
- `docs/CONFIGURATION.md` — Configuration (5 linhas)
- `docs/CONTEXTS.md` — React Contexts (16 linhas)
- `docs/CONTRIBUTING_DETAILED.md` — Contributing (7 linhas)
- `docs/DATABASE.md` — Database Schema (49 linhas)
- `docs/DATA_PRIVACY.md` — Data Privacy Guide (54 linhas)
- `docs/DEPENDENCY_UPDATES.md` — Dependency Update Status (76 linhas)
- `docs/DESIGN_SYSTEM.md` — Sentinela Design System (161 linhas)
- `docs/DESKTOP_AGENT.md` — Sentinela Desktop Agent (62 linhas)
- `docs/DEVELOPMENT.md` — Sentinela Development Guide (225 linhas)
- `docs/DISASTER_RECOVERY.md` — Disaster Recovery Plan (173 linhas)
- `docs/DOCKER.md` — Docker e Compose (77 linhas)
- `docs/EDGE_FUNCTIONS.md` — Supabase Edge Functions (16 linhas)
- `docs/ENCRYPTION.md` — Criptografia e segredos (90 linhas)
- `docs/ERROR_HANDLING.md` — Error Handling Guide (159 linhas)
- `docs/FUNCIONALIDADES_COMPLETAS.md` — Sentinela - Levantamento Completo de Funcionalidades (324 linhas)
- `docs/GAP_ANALYSIS_ENTERPRISE.md` — Análise de Gaps — SENTINELA vs. Sistemas Enterprise de Classe Mundial (118 linhas)
- `docs/GETTING_STARTED.md` — Getting Started (38 linhas)
- `docs/GIT_FLOW.md` — Git Flow — Sentinela (49 linhas)
- `docs/GLOSSARY.md` — Glossary (4 linhas)
- `docs/HOOKS.md` — React Hooks Catalog (19 linhas)
- `docs/HOOKS_GUIDE.md` — Hooks Guide (68 linhas)
- `docs/HOTFIX_GUIDE.md` — Hotfix Guide (67 linhas)
- `docs/I18N.md` — Internationalization (i18n) (65 linhas)
- `docs/IMPLEMENTATION_COMPLETE_v20.md` — 🎉 SENTINELA v20 - IMPLEMENTAÇÃO COMPLETA (98 linhas)
- `docs/INCIDENT_RESPONSE.md` — Incident Response Guide (179 linhas)
- `docs/INTEGRATIONS.md` — Integrations Guide (23 linhas)
- `docs/KUBERNETES.md` — Kubernetes Deployment (33 linhas)
- `docs/LOGGING.md` — Logging Guide (172 linhas)
- `docs/MIGRATIONS.md` — Database Migrations (3 linhas)
- `docs/MOBILE_APP.md` — Sentinela Mobile App (21 linhas)
- `docs/MONITORING.md` — Monitoring Guide (49 linhas)
- `docs/MONITORING_GUIDE.md` — Monitoring Guide (historico) (9 linhas)
- `docs/ONBOARDING.md` — 🚀 Guia de Onboarding — Sentinela (70 linhas)
- `docs/PERFORMANCE.md` — Performance Guide (70 linhas)
- `docs/PERMISSIONS.md` — Permissions System (58 linhas)
- `docs/PLANO_IMPLEMENTACAO_COMPLETO.md` — 🔍 SENTINELA - ANÁLISE EXAUSTIVA E PLANO DE IMPLEMENTAÇÃO (508 linhas)
- `docs/PLANO_IMPLEMENTACAO_DEFINITIVO_v18.md` — 🎯 PLANO DE IMPLEMENTAÇÃO DEFINITIVO - SENTINELA v18 (587 linhas)
- `docs/PLANO_IMPLEMENTACAO_EXAUSTIVO.md` — 🔍 SENTINELA - ANÁLISE EXAUSTIVA E PLANO DE IMPLEMENTAÇÃO COMPLETO (1025 linhas)
- `docs/PLANO_IMPLEMENTACAO_v18.md` — 🎯 PLANO DE IMPLEMENTAÇÃO EXAUSTIVO - SENTINELA v18 (351 linhas)
- `docs/PLANO_MELHORIAS_PENDENTES_v20.md` — 🎯 SENTINELA v20 - PLANO EXAUSTIVO DE MELHORIAS PENDENTES (689 linhas)
- `docs/PLANO_MELHORIAS_v14.md` — 🎯 PLANO DE IMPLEMENTAÇÃO DE MELHORIAS - SENTINELA v14.0.0 (992 linhas)
- `docs/PROMPT_CONTINUACAO_v14.md` — 🚀 PROMPT DE CONTINUAÇÃO - SENTINELA v14.0.0 (207 linhas)
- `docs/QA-CLEANUP-REPORT.md` — 🏆 SENTINELA - PHD QA FINAL REPORT (134 linhas)
- `docs/QA-REPORT.md` — 🔬 SENTINELA v20 - QA ANALYSIS REPORT (198 linhas)
- `docs/QA_AUDIT_REPORT_v20.md` — 🔬 RELATÓRIO DE AUDITORIA QA - SENTINELA v20 (163 linhas)
- `docs/QUICK_START.md` — Quick Start Guide (75 linhas)
- `docs/RATE_LIMITING.md` — Rate Limiting Guide (96 linhas)
- `docs/README.md` — Sentinela Documentation (24 linhas)
- `docs/RELEASE_PROCESS.md` — Release Process Guide (69 linhas)
- `docs/ROADMAP_2026.md` — Roadmap 2026 — SENTINELA Enterprise (165 linhas)
- `docs/ROADMAP_Q1_2026.md` — Q1 2026 — Breakdown de User Stories (162 linhas)
- `docs/RUNBOOK.md` — Operations Runbook (159 linhas)
- `docs/SCALING.md` — Scaling Guide (153 linhas)
- `docs/SECURITY_AUDIT.md` — Security Audit Guide (67 linhas)
- `docs/SECURITY_PRACTICES.md` — Security Best Practices (62 linhas)
- `docs/SELF_HOSTING.md` — Self-Hosting Guide (50 linhas)
- `docs/SERVICES.md` — API Services (17 linhas)
- `docs/SLA.md` — Service Level Agreement (SLA) (120 linhas)
- `docs/SPONSORS.md` — Sponsors (8 linhas)
- `docs/STATE_MANAGEMENT.md` — State Management (49 linhas)
- `docs/STORES.md` — State Management (15 linhas)
- `docs/TESTING.md` — Guia de testes (71 linhas)
- `docs/TRIAGEM_PASSIVO_ARQUIVO.md` — Triagem do passivo `refs/arquivo` — Sentinela_V2 (93 linhas)
- `docs/TYPES.md` — TypeScript Types (16 linhas)
- `docs/USER_GUIDE.md` — User Guide (7 linhas)
- `docs/VPAT.md` — Voluntary Product Accessibility Template (VPAT) (67 linhas)
- `docs/WEBHOOKS.md` — Webhooks (50 linhas)
- `docs/api-reference.md` — API Reference (92 linhas)
- `docs/architecture.md` — Architecture (105 linhas)
- `docs/deployment.md` — Deployment Guide (118 linhas)
- `docs/faq.md` — FAQ (52 linhas)
- `docs/installation.md` — Installation Guide (61 linhas)
- `docs/prod-readiness.md` (157 linhas)
- `docs/troubleshooting.md` — Troubleshooting (180 linhas)
- `docs/user-guide.md` — User Guide (67 linhas)
- subpastas de docs/: docs/contexto (251), docs/plano-execucao-2026-12-25 (29), docs/guides (11), docs/tutorials (10), docs/adr (9), docs/examples (8), docs/agentes (7), docs/auditoria (4), docs/auditoria-design (4), docs/pendencias (4), docs/agent (1), docs/ci (1), docs/garimpo (1), docs/resgate-bd-docker (1)
- CHANGELOG topo: [19.0.0] - 2026-01-13

## Últimos commits
- 2026-12-31 `5a686f946` fix(vigia): recusa da porta 360 devolvida e gravada em mudanca nova (E319) (#1058)
- 2026-12-31 `9a027e254` docs(garimpo): destino do PullToRefresh fechado no inventario (#1068)
- 2026-12-31 `99dd019d9` fix(alertas): Enviar Teste passa a enviar de verdade (#1067)
- 2026-12-31 `503de0ee8` docs(garimpo): G022 com os numeros de hoje (34 -> 28 -> 27 e 18 que so teste importa) (#1066)
- 2026-12-31 `9aa969bd5` feat(alertas): ligar a fila de avisos na tela de configuracoes de alerta (#1065)
- 2026-12-31 `4f2705d5c` chore: fechar orfaos mortos provados e encolher a linha de base (#1064)
- 2026-12-31 `9241dc6c8` chore(design): limpar do estilo classes, animacoes e variaveis sem uso (E150) (#1063)
- 2026-12-31 `38975b2cc` test(e2e): prova a barreira da visualizacao ao vivo por papel (E175) (#1062)
- 2026-12-31 `2218008c4` docs: plano de 200 etapas do que foi planejado e falta executar (#1061)
- 2026-12-31 `373877ec7` chore(deps): bump softprops/action-gh-release from 3.0.6 to 3.1.1 (#958)
- 2026-12-31 `81b7f5444` chore(deps): bump treosh/lighthouse-ci-action from 13.8.0 to 13.9.0 (#957)
- 2026-12-31 `a877d175c` chore(docs): garimpo remede item a item e nenhum trabalho de agente ficou perdido (#1060)
- 2026-12-31 `fba8b9550` test(dashboard): teste do count-up deixa de depender do tempo do runner (#1059)
- 2026-12-31 `bdfbe5c31` fix(dashboard): contagem animada dos indicadores de volta, com numero formatado no rotulo (#1057)
- 2026-12-31 `b1bb628f5` style(garimpo): formata o inventario da onda 1 para o ratchet de formatacao (#1053)

## Arquivos deste diretório
- `docs/contexto/codigo/rotas.json`
- `docs/contexto/codigo/modulos.json`
- `docs/contexto/codigo/componentes.json`
- `docs/contexto/codigo/hooks.json`
- `docs/contexto/codigo/edge-functions.json`
- `docs/contexto/codigo/banco.json`
- `docs/contexto/codigo/ferramentas.json`
- `docs/contexto/codigo/scripts.json`
- `docs/contexto/codigo/testes.json`
- `docs/contexto/codigo/logica.json`
- `docs/contexto/codigo/grafo.json`
- `docs/contexto/codigo/grafo-arestas.json`
- `docs/contexto/codigo/convencoes.json`
- `docs/contexto/codigo/grafo-graphify.json`
- `docs/contexto/codigo/baseline.json`
- `docs/contexto/codigo/manifest.json` (commit, data, hashes, erros — único arquivo com data/hora)
