# Contexto do projeto para agentes de IA

GERADO AUTOMATICAMENTE por scripts/ai-context/gerar.mjs — não editar à mão; será sobrescrito.
Publicado em `docs/contexto/codigo/` na branch `contexto` (gerada, nunca abra PR dela) a cada push em `main` e a cada 30 minutos pelo workflow `contexto.yml`. Gere local com `node scripts/ai-context/gerar.mjs`. Commit-base: `2205b0d22802a3092e25807e1dee3ac9a16c1159` (2026-12-08T11:04:47-03:00).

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
- linguagens: TypeScript (1576), Markdown (179), SQL (178), JSON (49), JavaScript (39), YAML (37), Shell (25), HTML (5)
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
| arquivos_total | 2143 |
| arquivos_codigo | 1613 |
| linhas_codigo | 207127 |
| rotas | 79 |
| rotas_http_backend | 12 |
| vistas_por_id | 0 |
| itens_menu | 0 |
| modulos | 68 |
| componentes | 485 |
| hooks | 548 |
| edge_functions | 57 |
| tabelas | 213 |
| migrations | 166 |
| cron_jobs | 5 |
| testes | 193 |
| workflows | 14 |
| scripts | 50 |
| docs_md | 179 |

## Onde ficam as coisas
- telas: src/pages (77)
- componentes: src/components (346), src/pages (120), src/providers (9)
- hooks: src/hooks (501), src/stores (33), src/lib (5)
- servicos_logica: src/utils (65), src/lib (39), src/stores (34)
- testes: co-localizado (*.test) (135), co-localizado (__tests__) (39), outro (14)
- edge_functions: supabase/functions
- migrations: supabase/migrations
- scripts: scripts/ci (12), scripts/sql-tests (9), scripts/ai-context (2)
- docs: docs (95), (raiz) (16), .github (1)
- nomenclatura: {"componentes":"PascalCase (88%)","hooks":"use + PascalCase","servicos":"camelCase (98%)","edge_functions":"kebab-case (100%)","tabelas":"snake_case (91%)"}
- instruções para agentes no repo: AGENTS.md, CLAUDE.md

## Módulos (menu → domínio)
| módulo | itens de menu | telas/rotas | arquivos | hooks locais | edges | tabelas |
|---|---|---|---|---|---|---|
| components | 0 | 0 | 79 | 86 | 5 | 25 |
| components/admin | 0 | 0 | 8 | 5 | 6 | 7 |
| components/auth | 0 | 0 | 5 | 9 | 1 | 4 |
| components/charts | 0 | 0 | 13 | 2 | 0 | 0 |
| components/dashboard | 0 | 0 | 29 | 6 | 0 | 5 |
| components/data-display | 0 | 0 | 10 | 0 | 0 | 0 |
| components/employees | 0 | 0 | 8 | 23 | 0 | 6 |
| components/geofence | 0 | 0 | 5 | 9 | 1 | 5 |
| components/layout | 0 | 0 | 6 | 1 | 0 | 1 |
| components/productivity | 0 | 0 | 6 | 10 | 0 | 4 |
| components/security | 0 | 0 | 34 | 29 | 1 | 14 |
| components/skeletons | 0 | 0 | 11 | 16 | 0 | 7 |
| components/ui | 0 | 0 | 127 | 14 | 0 | 0 |
| constants | 0 | 0 | 7 | 0 | 0 | 0 |
| hooks | 0 | 0 | 503 | 528 | 25 | 125 |
| lib | 0 | 0 | 18 | 0 | 0 | 4 |
| lib/utils | 0 | 0 | 13 | 0 | 0 | 0 |
| pages | 0 | 38 | 73 | 218 | 21 | 92 |
| pages/admin | 0 | 36 | 42 | 92 | 10 | 72 |
| pages/dev | 0 | 3 | 3 | 16 | 0 | 3 |
| providers | 0 | 0 | 10 | 8 | 0 | 3 |
| services | 0 | 0 | 7 | 12 | 2 | 10 |
| stores | 0 | 0 | 34 | 3 | 0 | 2 |
| types | 0 | 0 | 57 | 0 | 0 | 0 |
| utils | 0 | 0 | 64 | 12 | 0 | 12 |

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
- `/dev/live-view-simulator` [tela] → src/pages/dev/LiveViewSimulatorPage.tsx
- `/dev/verify-simulator` [tela] → src/pages/dev/VerifyReportSimulatorPage.tsx
- `/devices` [tela] → src/pages/DevicesPage.tsx
- `/docs/api` [tela] → src/pages/ApiDocsPage.tsx
- `/export` [tela] → src/pages/DataExportPage.tsx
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
- `analyze-activity` — tabelas: click_logs, keystroke_logs, productivity_logs; chamada por 2 arquivo(s) do front
- `award-gamification-points` — tabelas: employee_points, employees, points_history, user_roles; chamada por 1 arquivo(s) do front
- `behavior-pattern` — tabelas: keystroke_logs; chamada por 1 arquivo(s) do front
- `behavioral-baseline-builder` (verify_jwt=false) — tabelas: behavioral_baselines, click_logs, dlp_incidents, employees, keystroke_logs, security_violations; chamada por 0 arquivo(s) do front
- `check-geofence` — tabelas: geofence_events, geofence_states, geofence_violations, geofences; chamada por 1 arquivo(s) do front
- `data-retention-enforcer` (verify_jwt=false) — tabelas: data_retention_policies; chamada por 0 arquivo(s) do front
- `delete-user-data` — tabelas: audit_logs, employees, user_roles; chamada por 1 arquivo(s) do front
- `dlp-incident-report` (verify_jwt=false) — tabelas: agent_keys, dlp_incidents, dlp_redaction_log; chamada por 0 arquivo(s) do front
- `dlp-policy-sync` (verify_jwt=false) — tabelas: agent_keys, companies, dlp_classifiers, dlp_fingerprints, dlp_policies, monitoring_settings; chamada por 0 arquivo(s) do front
- `escalate-dispute-sla` — tabelas: edge_function_logs, mobile_devices, violation_disputes; chamada por 1 arquivo(s) do front
- `expire-recordings` — tabelas: data_retention_policies, file_transfers, recording_chunks, recording_sessions; chamada por 0 arquivo(s) do front, por SQL/cron
- `export-data` — tabelas: -; chamada por 1 arquivo(s) do front
- `generate-insights` — tabelas: employees, keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `generate-report` (verify_jwt=false) — tabelas: ai_analysis_reports, attendance_records, keystroke_logs, productivity_logs, reports, security_violations; chamada por 2 arquivo(s) do front
- `get-mapbox-token` — tabelas: -; chamada por 1 arquivo(s) do front
- `health-check` (verify_jwt=false) — tabelas: employees; chamada por 0 arquivo(s) do front
- `ingest-file-transfer` (verify_jwt=false) — tabelas: agent_keys, dlp_incidents, dlp_policies, employees, file_transfers; chamada por 0 arquivo(s) do front
- `live-view-authorize` (verify_jwt=false) — tabelas: agent_keys, live_view_audit, live_view_sessions; chamada por 0 arquivo(s) do front
- `mcp-query` — tabelas: -; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `mobile-collector` — tabelas: agent_keys, mobile_activity_logs, mobile_devices; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `natural-language-query` — tabelas: employees, keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `notify-dispute-decision` — tabelas: mobile_devices, settings_audit_log, violation_disputes; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `notify-new-device` — tabelas: login_security_events; chamada por 1 arquivo(s) do front
- `ocr-screenshot` — tabelas: screen_captures, sensitive_keywords; chamada por 1 arquivo(s) do front
- `pending-employee-violations` (verify_jwt=false) — tabelas: agent_keys, security_violations; chamada por 0 arquivo(s) do front
- `predict-anomaly` — tabelas: keystroke_logs; chamada por 1 arquivo(s) do front
- `process-violation-alert` (verify_jwt=false) — tabelas: alert_notification_settings, security_violations, settings_audit_log, webhooks; chamada por 0 arquivo(s) do front
- `rate-limit-logs` — tabelas: rate_limit_logs, user_roles; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `risk-score-calculator` — tabelas: behavioral_baselines, click_logs, dlp_incidents, employees, keystroke_logs, risk_score_factors, security_violations, user_risk_scores; chamada por 1 arquivo(s) do front
- `scim-v2` (verify_jwt=false) — tabelas: profiles, scim_tokens, sso_group_role_mappings, sso_identity_providers, user_companies, user_roles; chamada por 1 arquivo(s) do front
- `send-email-notification` — tabelas: -; chamada por 1 arquivo(s) do front
- `send-password-reset` — tabelas: -; chamada por 1 arquivo(s) do front
- `send-push-notification` — tabelas: employees, mobile_devices, push_subscriptions, user_roles; chamada por 3 arquivo(s) do front
- `send-scheduled-report` — tabelas: productivity_logs, report_logs, scheduled_reports, security_violations, user_roles; chamada por 2 arquivo(s) do front
- `send-slack-notification` — tabelas: -; chamada por 1 arquivo(s) do front
- `send-webhook` — tabelas: user_roles, webhook_logs, webhooks; chamada por 2 arquivo(s) do front
- `send-whatsapp` (verify_jwt=false) — tabelas: user_roles, whatsapp_config; chamada por 1 arquivo(s) do front
- `siem-forwarder` (verify_jwt=false) — tabelas: siem_connectors, siem_delivery_log, siem_event_outbox; chamada por 0 arquivo(s) do front
- `slack-dlq-bulk-replay` — tabelas: edge_function_logs, slack_integrations, slack_notification_dlq; chamada por 1 arquivo(s) do front
- `slack-dlq-replay` — tabelas: edge_function_logs, slack_integrations, slack_notification_dlq; chamada por 1 arquivo(s) do front
- `slack-fallback-test` — tabelas: alert_notification_settings, edge_function_logs; chamada por 1 arquivo(s) do front
- `slack-mttr-monitor` — tabelas: edge_function_logs, slack_webhook_mttr; chamada por 1 arquivo(s) do front, por SQL/cron
- `slack-notify` — tabelas: alert_notification_settings, edge_function_logs, slack_delivery_events, slack_integrations, slack_notification_dlq; chamada por 1 arquivo(s) do front
- `slack-weekly-digest` — tabelas: edge_function_logs, security_violations, slack_integrations, slack_notification_dlq, slack_webhook_mttr, violation_disputes; chamada por 1 arquivo(s) do front, por SQL/cron
- `smart-recommendations` — tabelas: employees, keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `summarize-activity` — tabelas: keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `sync-fonte-externa` — tabelas: carriers, colaboradores_espelho, companies, contacts, contatos_empresa_espelho, empresas_espelho, fonte_sync_runs, product_print_positions, produto_tecnicas_espelho, produtos_espelho, suppliers, v_products_complete, vw_colaboradores_completo; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `sync-whatsapp-templates` — tabelas: user_roles, whatsapp_config, whatsapp_templates; chamada por 1 arquivo(s) do front
- `trend-forecasting` — tabelas: keystroke_logs, security_violations; chamada por 1 arquivo(s) do front
- `upload-recording-chunk` (verify_jwt=false) — tabelas: agent_keys, data_retention_policies, employees, recording_chunks, recording_sessions; chamada por 0 arquivo(s) do front
- `validate-agent-key` — tabelas: agent_keys; chamada por 0 arquivo(s) do front — **ÓRFÃ**
- `verify-report` (verify_jwt=false) — tabelas: report_signatures; chamada por 0 arquivo(s) do front
- `webrtc-ice-config` (verify_jwt=false) — tabelas: -; chamada por 0 arquivo(s) do front

## Cron jobs (pg_cron / vercel)
- `cleanup-slack-dlq-daily` 0 3 * * * (20260723160924_fcd89e01-e870-403c-92ff-9f0d7cebf3a9.sql)
- `escalate-dispute-sla-every-15min` */15 * * * * (20261121201500_schedule_cron_no_collision.sql)
- `expire-recordings-hourly` 15 * * * * → edge expire-recordings (20261121190000_fix_expire_recordings_cron_auth.sql)
- `slack-mttr-monitor-hourly` 15 * * * * → edge slack-mttr-monitor (20261121200500_fix_slack_cron_auth.sql)
- `slack-weekly-digest-monday` 0 9 * * 1 → edge slack-weekly-digest (20261121200500_fix_slack_cron_auth.sql)

## Integrações externas
- SDKs: HTTP (axios), Sentry, Supabase, i18next, react-query, zod
- hosts mais citados: api.resend.com, fcm.googleapis.com, x.supabase.co, api.ipify.org, attack.mitre.org, graph.facebook.com, hooks.slack.com, jgnmwvzephsozsqmcpzb.supabase.co, projeto.supabase.co, push.test, releases.sentinela.app, sentinela-v2.vercel.app, webhook.exemplo.com, www.openstreetmap.org, x.com
- webhooks recebidos: acknowledge-violation, behavioral-baseline-builder, data-retention-enforcer, dlp-incident-report, dlp-policy-sync, generate-report, health-check, ingest-file-transfer, live-view-authorize, pending-employee-violations, process-violation-alert, scim-v2, send-whatsapp, siem-forwarder, upload-recording-chunk, verify-report, webrtc-ice-config
- env de integração (só nomes): AWS_SECRET_ACCESS_KEY, EVOLUTION_API_KEY, EVOLUTION_API_URL, EVOLUTION_INSTANCE_NAME, EVOLUTION_INSTANCE_TOKEN, HEALTH_STORAGE_BUCKET, JWT_SECRET, LOVABLE_API_KEY, MAPBOX_PUBLIC_TOKEN, MAPBOX_SECRET_TOKEN, MCP_SECRET, REDIS_URL, RESEND_API_KEY, RESEND_FROM_EMAIL, S3_BUCKET, S3_REGION, SENTRY_DSN, SESSION_SECRET, SLACK_WEBHOOK_URL, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER, VITE_SENTRY_DSN, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_PROVIDER

## Permissões / papéis
- papéis no código: alert (23), status (23), admin (21), user (10), button (7), Admin (6), combobox (3), presentation (3), progressbar (3), dialog (2), group (2), img (2), list (2), region (2), agent (1), application (1), developer (1), editor (1), inactive (1), link (1), main (1), navigation (1), null (1), object (1), separator (1), string (1), sup (1), super_admin (1), supervisor (1), tab (1), tablist (1), textbox (1), timer (1), viewer (1)
- enums de papel: app_role: admin|user; user_role_type: viewer|supervisor|manager|admin|super_admin
- guards: src/guards/MFAGuard.tsx, src/guards/index.tsx, src/providers/SessionTimeoutGuard.tsx · rotas protegidas: 43 · públicas: /*, /activities/:id, /activities/timeline, /ai-analysis, /alerts/:id, /attendance, /calendar, /compliance, /dev/chart-simulation, /dev/live-view-simulator, /dev/verify-simulator, /devices, /docs/api, /export, /gamification, /hours-tracking, /integrations, /integrations/webhooks, /integrations/whatsapp, /internet-access, /monitoring, /monitoring-policies, /organization/chart, /projects, /reports/:id, /reports/custom, /reports/metrics, /screenshots/:id, /time-clock, /timesheets, /verify-report, /violations, /violations/:id, /work-schedules
- feature flags: FEATURE_FLAGS, FEATURE_KEYS, FEATURE_TO_FACTOR, FEATURE_X, advancedReports, darkMode, exportPDF, mobileApp, newDashboard, nova-tela, novo-inbox

## Alertas (baseline.json → alertas)
- rotas_sem_arquivo: 0
- componentes_ambiguos: 0
- menu_sem_destino: 0
- edges_orfas: 7 — ex.: agent-collector, mcp-query, mobile-collector
- edges_chamadas_sem_pasta: 1 — ex.: _gate
- tabelas_sem_rls: 0
- tabelas_usadas_sem_definicao: 6 — ex.: carriers, contacts, product_print_positions
- tabelas_com_drift_migration_vs_types: 16 — ex.: audit_logs, badges, click_logs
- rpcs_sem_definicao: 0
- componentes_orfaos: 47 — ex.: src/components/Cards.tsx, src/components/Cards/StatsCard.tsx, src/components/dashboard/DashboardSkeleton.tsx
- componentes_com_nome_duplicado: 47 — ex.: AnalyticsProvider, AppProviders, AvatarGroup
- scripts_orfaos: 3 — ex.: scripts/generate-vapid-keys.ts, scripts/release.sh, scripts/sql-tests/departamento-normalizado.sql
- env_usadas_nao_declaradas: 9 — ex.: DEV, MODE, PROD
- ciclos_de_import: 3
- possiveis_segredos_no_codigo: 1 — ex.: scripts/ai-context/cenarios.mjs:102

## Grafo de código (graphify)
- não gerado neste run. uvx --from "graphifyy[sql]" graphify update .  (ou: bun run graph:update); saída em graphify-out/ — graph.json e graph.html NÃO são versionados (dezenas de MB); use `graphify query/path/explain` localmente

## Hotspots (arquivos mais alterados, 90 dias)
- src/routes/AppRoutes.tsx (44)
- package-lock.json (35)
- src/components/AppSidebar.tsx (33)
- package.json (32)
- docs/pendencias/_linha-de-base.md (29)
- scripts/ci/eslint-baseline.json (28)
- .github/workflows/deploy.yml (24)
- scripts/ci/prettier-baseline.json (24)
- .github/workflows/ci.yml (23)
- supabase/config.toml (17)
- src/constants/routes.ts (14)
- src/integrations/supabase/types.ts (11)
- .github/workflows/desktop-build.yml (9)
- desktop-agent/src/main.ts (9)
- docs/agentes/banco.md (9)

## Workflows
- `ci.yml` — CI (pull_request, push)
- `contexto.yml` — Contexto para agentes de IA (30 min) (push, schedule, workflow_dispatch; cron 7-59/30 * * * *)
- `deploy.yml` — Deploy (push, workflow_dispatch)
- `desktop-build.yml` — Desktop Build (pull_request, push)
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
- `AGENTS.md` — AGENTS.md — Sentinela V2 (169 linhas)
- `AUDITORIA_ENTERPRISE_SENTINELA.md` — RELATÓRIO DE AUDITORIA ENTERPRISE - SENTINELA SECURITYWATCH V2 (85 linhas)
- `CHANGELOG.md` — Changelog (63 linhas)
- `CLAUDE.md` (2 linhas)
- `CODE_OF_CONDUCT.md` — Code of Conduct (30 linhas)
- `CONTRIBUTING.md` — Contributing to Sentinela (47 linhas)
- `DOCUMENTATION_API_CONTRACTS.md` — Documentação de Contratos de API - Edge Functions & Webhooks (115 linhas)
- `DOCUMENTATION_EDGE_FUNCTIONS.md` — Documentação Técnica: Edge Functions (51 linhas)
- `ESTADO_ATUAL.md` — ESTADO ATUAL DO SISTEMA — SENTINELA V2 (983 linhas)
- `MIGRATION_PLAN_FOR_CLAUDE_WEB.md` — PROMPT PARA CLAUDE WEB — ANÁLISE DE MIGRAÇÃO SENTINELA V2 (255 linhas)
- `README.md` — Sentinela (37 linhas)
- `ROADMAP.md` — SENTINELA — Roadmap Executivo 2026 (35 linhas)
- `SECURITY.md` — Security Policy (39 linhas)
- `VERSION.md` — Version (34 linhas)
- `VPAT.md` — Voluntary Product Accessibility Template (VPAT) (17 linhas)
- `audit_report.md` — RELATÓRIO DE AUDITORIA ENTERPRISE - SENTINELA SECURITYWATCH V2 (85 linhas)
- `docs/A11Y_AUDIT.md` — Accessibility Audit Report (24 linhas)
- `docs/ACCESSIBILITY.md` — Accessibility Guide (22 linhas)
- `docs/ADMIN_GUIDE.md` — Admin Guide (7 linhas)
- `docs/ADR.md` — 📐 Architecture Decision Records (ADRs) (58 linhas)
- `docs/AGENTE_MACOS_LINUX.md` — Agente desktop no macOS e no Linux (115 linhas)
- `docs/ANALYTICS.md` — Analytics & Monitoring (13 linhas)
- `docs/API.md` — API Reference (43 linhas)
- `docs/API_KEYS.md` — API Keys (40 linhas)
- `docs/API_REFERENCE.md` — API Reference (6 linhas)
- `docs/API_VERSIONING.md` — API Versioning Guide (73 linhas)
- `docs/AUDITORIA_ENTERPRISE_SENTINELA.md` — RELATÓRIO DE AUDITORIA ENTERPRISE - SENTINELA SECURITYWATCH V2 (85 linhas)
- `docs/AUDITORIA_FUNCIONALIDADES.md` — 🔍 AUDITORIA EXAUSTIVA - Sentinela v20 (280 linhas)
- `docs/AUDIT_TRAIL.md` — Audit Trail Guide (161 linhas)
- `docs/AUTHENTICATION.md` — Authentication Guide (153 linhas)
- `docs/AUTHORIZATION.md` — Authorization Guide (176 linhas)
- `docs/BACKUP_RESTORE.md` — Backup & Restore Guide (136 linhas)
- `docs/BRANCHING_STRATEGY.md` — Branching Strategy (63 linhas)
- `docs/CACHING.md` — Caching Strategy (126 linhas)
- `docs/CODE_REVIEW.md` — Code Review Guide (73 linhas)
- `docs/CODE_REVIEW_GUIDELINES.md` — Code Review Guidelines — Sentinela (54 linhas)
- `docs/COMPLIANCE_GUIDE.md` — Compliance Guide (60 linhas)
- `docs/COMPONENTS.md` — Sentinela Component Library (199 linhas)
- `docs/CONFIGURATION.md` — Configuration (5 linhas)
- `docs/CONTEXTS.md` — React Contexts (16 linhas)
- `docs/CONTRIBUTING_DETAILED.md` — Contributing (7 linhas)
- `docs/DATABASE.md` — Database Schema (49 linhas)
- `docs/DATA_PRIVACY.md` — Data Privacy Guide (74 linhas)
- `docs/DEPENDENCY_UPDATES.md` — Dependency Update Status (53 linhas)
- `docs/DESIGN_SYSTEM.md` — Sentinela Design System (161 linhas)
- `docs/DESKTOP_AGENT.md` — Sentinela Desktop Agent (62 linhas)
- `docs/DEVELOPMENT.md` — Sentinela Development Guide (225 linhas)
- `docs/DISASTER_RECOVERY.md` — Disaster Recovery Plan (165 linhas)
- `docs/DOCKER.md` — Docker Deployment Guide (28 linhas)
- `docs/EDGE_FUNCTIONS.md` — Supabase Edge Functions (16 linhas)
- `docs/ENCRYPTION.md` — Encryption Guide (150 linhas)
- `docs/ERROR_HANDLING.md` — Error Handling Guide (159 linhas)
- `docs/FUNCIONALIDADES_COMPLETAS.md` — Sentinela - Levantamento Completo de Funcionalidades (305 linhas)
- `docs/GAP_ANALYSIS_ENTERPRISE.md` — Análise de Gaps — SENTINELA vs. Sistemas Enterprise de Classe Mundial (95 linhas)
- `docs/GETTING_STARTED.md` — Getting Started (38 linhas)
- `docs/GIT_FLOW.md` — Git Flow — Sentinela (49 linhas)
- `docs/GLOSSARY.md` — Glossary (4 linhas)
- `docs/HOOKS.md` — React Hooks Catalog (19 linhas)
- `docs/HOOKS_GUIDE.md` — Hooks Guide (68 linhas)
- `docs/HOTFIX_GUIDE.md` — Hotfix Guide (67 linhas)
- `docs/I18N.md` — Internationalization (i18n) (65 linhas)
- `docs/IMPLEMENTATION_COMPLETE_v20.md` — 🎉 SENTINELA v20 - IMPLEMENTAÇÃO COMPLETA (91 linhas)
- `docs/INCIDENT_RESPONSE.md` — Incident Response Guide (152 linhas)
- `docs/INTEGRATIONS.md` — Integrations Guide (14 linhas)
- `docs/KUBERNETES.md` — Kubernetes Deployment (12 linhas)
- `docs/LOGGING.md` — Logging Guide (172 linhas)
- `docs/MIGRATIONS.md` — Database Migrations (3 linhas)
- `docs/MOBILE_APP.md` — Sentinela Mobile App (13 linhas)
- `docs/MONITORING.md` — Monitoring Guide (11 linhas)
- `docs/MONITORING_GUIDE.md` — Monitoring Guide (53 linhas)
- `docs/ONBOARDING.md` — 🚀 Guia de Onboarding — Sentinela (70 linhas)
- `docs/PERFORMANCE.md` — Performance Guide (121 linhas)
- `docs/PERMISSIONS.md` — Permissions System (58 linhas)
- `docs/PLANO_IMPLEMENTACAO_COMPLETO.md` — 🔍 SENTINELA - ANÁLISE EXAUSTIVA E PLANO DE IMPLEMENTAÇÃO (438 linhas)
- `docs/PLANO_IMPLEMENTACAO_DEFINITIVO_v18.md` — 🎯 PLANO DE IMPLEMENTAÇÃO DEFINITIVO - SENTINELA v18 (587 linhas)
- `docs/PLANO_IMPLEMENTACAO_EXAUSTIVO.md` — 🔍 SENTINELA - ANÁLISE EXAUSTIVA E PLANO DE IMPLEMENTAÇÃO COMPLETO (1017 linhas)
- `docs/PLANO_IMPLEMENTACAO_v18.md` — 🎯 PLANO DE IMPLEMENTAÇÃO EXAUSTIVO - SENTINELA v18 (343 linhas)
- `docs/PLANO_MELHORIAS_PENDENTES_v20.md` — 🎯 SENTINELA v20 - PLANO EXAUSTIVO DE MELHORIAS PENDENTES (689 linhas)
- `docs/PLANO_MELHORIAS_v14.md` — 🎯 PLANO DE IMPLEMENTAÇÃO DE MELHORIAS - SENTINELA v14.0.0 (975 linhas)
- `docs/PROMPT_CONTINUACAO_v14.md` — 🚀 PROMPT DE CONTINUAÇÃO - SENTINELA v14.0.0 (196 linhas)
- `docs/QA-CLEANUP-REPORT.md` — 🏆 SENTINELA - PHD QA FINAL REPORT (124 linhas)
- `docs/QA-REPORT.md` — 🔬 SENTINELA v20 - QA ANALYSIS REPORT (185 linhas)
- `docs/QA_AUDIT_REPORT_v20.md` — 🔬 RELATÓRIO DE AUDITORIA QA - SENTINELA v20 (143 linhas)
- `docs/QUICK_START.md` — Quick Start Guide (63 linhas)
- `docs/RATE_LIMITING.md` — Rate Limiting Guide (77 linhas)
- `docs/README.md` — Sentinela Documentation (23 linhas)
- `docs/RELEASE_PROCESS.md` — Release Process Guide (69 linhas)
- `docs/ROADMAP_2026.md` — Roadmap 2026 — SENTINELA Enterprise (128 linhas)
- `docs/ROADMAP_Q1_2026.md` — Q1 2026 — Breakdown de User Stories (162 linhas)
- `docs/RUNBOOK.md` — Operations Runbook (140 linhas)
- `docs/SCALING.md` — Scaling Guide (134 linhas)
- `docs/SECURITY_AUDIT.md` — Security Audit Guide (52 linhas)
- `docs/SECURITY_PRACTICES.md` — Security Best Practices (6 linhas)
- `docs/SELF_HOSTING.md` — Self-Hosting Guide (29 linhas)
- `docs/SERVICES.md` — API Services (17 linhas)
- `docs/SLA.md` — Service Level Agreement (SLA) (98 linhas)
- `docs/SPONSORS.md` — Sponsors (8 linhas)
- `docs/STATE_MANAGEMENT.md` — State Management (49 linhas)
- `docs/STORES.md` — State Management (15 linhas)
- `docs/TYPES.md` — TypeScript Types (16 linhas)
- `docs/USER_GUIDE.md` — User Guide (7 linhas)
- `docs/VPAT.md` — Voluntary Product Accessibility Template (VPAT) (17 linhas)
- `docs/WEBHOOKS.md` — Webhooks (50 linhas)
- `docs/api-reference.md` — API Reference (91 linhas)
- `docs/architecture.md` — Architecture (104 linhas)
- `docs/deployment.md` — Deployment Guide (118 linhas)
- `docs/faq.md` — FAQ (52 linhas)
- `docs/installation.md` — Installation Guide (53 linhas)
- `docs/prod-readiness.md` (134 linhas)
- `docs/troubleshooting.md` — Troubleshooting (180 linhas)
- `docs/user-guide.md` — User Guide (67 linhas)
- subpastas de docs/: docs/guides (11), docs/tutorials (10), docs/adr (9), docs/examples (8), docs/agentes (7), docs/pendencias (2), docs/agent (1)
- CHANGELOG topo: [19.0.0] - 2026-01-13

## Últimos commits
- 2026-12-08 `2205b0d22` fix(db): normaliza departamento dos funcionarios
- 2026-12-08 `2405314cb` chore(ci): fixa todas as actions em SHA completo (destrava o CI do repo) (#552)
- 2026-12-06 `dc0f25a79` fix(sync): destravar o deploy e corrigir o espelho das 3 fontes (#547)
- 2026-12-06 `b1e900ce4` feat(sync): espelhar Singu, Departamento Pessoal e Promo Gifts (#546)
- 2026-12-06 `0b37bc873` test(hooks): cobrir useDebounce, useLocalStorage, useForm e usePagination (#545)
- 2026-12-06 `231aeb790` feat(desktop): empacotar e inicializar o agente no macOS e no Linux (#534)
- 2026-12-06 `c60e8714a` docs: troubleshooting do agente macOS/Linux (Gatekeeper, AppImage, deb) (#544)
- 2026-12-06 `800360d20` feat(seguranca): aviso de inatividade e auto-logout da sessao ligados (#543)
- 2026-12-06 `6bebfeab9` fix: ligar feature flags do banco, detalhe de funcionario, screenshot, violacao e live view (#542)
- 2026-12-06 `3bfa8323b` chore(ci): atualizar supabase/setup-cli para v3 e action-gh-release para v3 (#538)
- 2026-12-06 `e779cbc7d` feat(desktop): gerar e publicar o instalador de cada sistema no CI (#533)
- 2026-12-06 `6cfecdeea` feat(dlp): OCR em nuvem quando o local não lê a captura (#536)
- 2026-12-05 `cfa1c1dbc` docs(agentes): alinhar refs de projeto e estado do build do agente (#539)
- 2026-12-05 `90b010815` chore(deps): atualizacao semanal com Prettier 3.10.2 e baseline do ratchet (#541)
- 2026-12-05 `bf42d32f5` feat(telemetria): OCR do agente chega ao banco e aparece no monitoramento (#537)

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
