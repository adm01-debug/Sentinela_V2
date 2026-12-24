# Edge Functions

URL base: `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/<slug>`. Metadados por função em `edge-functions/<slug>/README.md`. A Management API devolve só o bundle compilado; o fonte canônico é `supabase/functions/<slug>/` no repo.

| slug | nome | status | versão | verify_jwt | entrypoint |
|---|---|---|---|---|---|
| acknowledge-violation | acknowledge-violation | ACTIVE | 569 | não | file:///app/supabase/functions/acknowledge-violation/index.ts |
| admin-invite-user | admin-invite-user | ACTIVE | 420 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_a1e9116e-dd3f-403b-8e14-9bb87e1dffa0_420/source/supabase/functions/admin-invite-user/index.ts |
| admin-remove-user | admin-remove-user | ACTIVE | 416 | sim | file:///app/supabase/functions/admin-remove-user/index.ts |
| agent-collector | agent-collector | ACTIVE | 566 | sim | file:///app/supabase/functions/agent-collector/index.ts |
| analyze-activity | analyze-activity | ACTIVE | 577 | sim | file:///app/supabase/functions/analyze-activity/index.ts |
| award-gamification-points | award-gamification-points | ACTIVE | 571 | sim | file:///app/supabase/functions/award-gamification-points/index.ts |
| behavior-pattern | behavior-pattern | ACTIVE | 576 | sim | file:///app/supabase/functions/behavior-pattern/index.ts |
| behavioral-baseline-builder | behavioral-baseline-builder | ACTIVE | 379 | não | file:///app/supabase/functions/behavioral-baseline-builder/index.ts |
| check-geofence | check-geofence | ACTIVE | 579 | sim | file:///app/supabase/functions/check-geofence/index.ts |
| data-retention-enforcer | data-retention-enforcer | ACTIVE | 369 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_829edfdb-d261-4ff3-89b9-e2184f5ab606_369/source/supabase/functions/data-retention-enforcer/index.ts |
| delete-user-data | delete-user-data | ACTIVE | 413 | sim | file:///app/supabase/functions/delete-user-data/index.ts |
| dlp-incident-report | dlp-incident-report | ACTIVE | 573 | não | file:///app/supabase/functions/dlp-incident-report/index.ts |
| dlp-policy-sync | dlp-policy-sync | ACTIVE | 567 | não | file:///app/supabase/functions/dlp-policy-sync/index.ts |
| escalate-dispute-sla | escalate-dispute-sla | ACTIVE | 588 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_a20648e8-3145-4db5-a206-6d221eabd023_588/source/supabase/functions/escalate-dispute-sla/index.ts |
| expire-recordings | expire-recordings | ACTIVE | 583 | sim | file:///app/supabase/functions/expire-recordings/index.ts |
| export-data | export-data | ACTIVE | 587 | sim | file:///app/supabase/functions/export-data/index.ts |
| generate-insights | generate-insights | ACTIVE | 583 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_37e9eeef-e15e-4876-97bf-6be2839ff360_583/source/supabase/functions/generate-insights/index.ts |
| generate-report | generate-report | ACTIVE | 578 | não | file:///app/supabase/functions/generate-report/index.ts |
| get-mapbox-token | get-mapbox-token | ACTIVE | 591 | sim | file:///app/supabase/functions/get-mapbox-token/index.ts |
| health-check | health-check | ACTIVE | 598 | não | file:///app/supabase/functions/health-check/index.ts |
| ingest-file-transfer | ingest-file-transfer | ACTIVE | 589 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_46de3b52-4db6-49c6-85f0-357269578f5c_589/source/supabase/functions/ingest-file-transfer/index.ts |
| live-view-agent | live-view-agent | ACTIVE | 240 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_169a1318-ba49-477e-ada5-9eda9d33b2c7_240/source/supabase/functions/live-view-agent/index.ts |
| live-view-authorize | live-view-authorize | ACTIVE | 599 | não | file:///app/supabase/functions/live-view-authorize/index.ts |
| mcp-query | mcp-query | ACTIVE | 552 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_d0fe2fee-24e9-40ad-b541-f6162a2a2ce1_552/source/supabase/functions/mcp-query/index.ts |
| mobile-collector | mobile-collector | ACTIVE | 607 | sim | file:///app/supabase/functions/mobile-collector/index.ts |
| natural-language-query | natural-language-query | ACTIVE | 598 | sim | file:///app/supabase/functions/natural-language-query/index.ts |
| notify-dispute-decision | notify-dispute-decision | ACTIVE | 612 | sim | file:///app/supabase/functions/notify-dispute-decision/index.ts |
| notify-new-device | notify-new-device | ACTIVE | 599 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_65e1c856-cd44-4282-8727-29f1f9be9760_599/source/supabase/functions/notify-new-device/index.ts |
| ocr-screenshot | ocr-screenshot | ACTIVE | 606 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_3554c303-6294-48f3-8db6-4d4d247799a1_606/source/supabase/functions/ocr-screenshot/index.ts |
| pending-employee-violations | pending-employee-violations | ACTIVE | 600 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_66a64300-b1c5-484f-86de-590839df684a_600/source/supabase/functions/pending-employee-violations/index.ts |
| predict-anomaly | predict-anomaly | ACTIVE | 606 | sim | file:///app/supabase/functions/predict-anomaly/index.ts |
| process-violation-alert | process-violation-alert | ACTIVE | 614 | não | file:///app/supabase/functions/process-violation-alert/index.ts |
| rate-limit-logs | rate-limit-logs | ACTIVE | 519 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b77526a2-854d-4f6e-a002-f31531342848_519/source/supabase/functions/rate-limit-logs/index.ts |
| risk-score-calculator | risk-score-calculator | ACTIVE | 607 | sim | file:///app/supabase/functions/risk-score-calculator/index.ts |
| scim-v2 | scim-v2 | ACTIVE | 336 | não | file:///app/supabase/functions/scim-v2/index.ts |
| send-email-notification | send-email-notification | ACTIVE | 612 | sim | file:///app/supabase/functions/send-email-notification/index.ts |
| send-password-reset | send-password-reset | ACTIVE | 606 | sim | file:///app/supabase/functions/send-password-reset/index.ts |
| send-push-notification | send-push-notification | ACTIVE | 617 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_34f1c3c2-4360-4fea-87e4-0869659383d8_617/source/supabase/functions/send-push-notification/index.ts |
| send-scheduled-report | send-scheduled-report | ACTIVE | 612 | sim | file:///app/supabase/functions/send-scheduled-report/index.ts |
| send-slack-notification | send-slack-notification | ACTIVE | 619 | sim | file:///app/supabase/functions/send-slack-notification/index.ts |
| send-webhook | send-webhook | ACTIVE | 607 | sim | file:///app/supabase/functions/send-webhook/index.ts |
| send-whatsapp | send-whatsapp | ACTIVE | 618 | não | file:///app/supabase/functions/send-whatsapp/index.ts |
| siem-forwarder | siem-forwarder | ACTIVE | 382 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_5b992494-a4cd-40e1-bd27-05d9b18accf6_382/source/supabase/functions/siem-forwarder/index.ts |
| slack-dlq-bulk-replay | slack-dlq-bulk-replay | ACTIVE | 626 | sim | file:///app/supabase/functions/slack-dlq-bulk-replay/index.ts |
| slack-dlq-replay | slack-dlq-replay | ACTIVE | 636 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_dd7dd8c6-33b9-47eb-89cf-463deaaed336_636/source/supabase/functions/slack-dlq-replay/index.ts |
| slack-fallback-test | slack-fallback-test | ACTIVE | 634 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_fddb7886-3783-47a3-bdae-6141539a0627_634/source/supabase/functions/slack-fallback-test/index.ts |
| slack-mttr-monitor | slack-mttr-monitor | ACTIVE | 642 | sim | file:///app/supabase/functions/slack-mttr-monitor/index.ts |
| slack-notify | slack-notify | ACTIVE | 633 | sim | file:///app/supabase/functions/slack-notify/index.ts |
| slack-weekly-digest | slack-weekly-digest | ACTIVE | 632 | sim | file:///app/supabase/functions/slack-weekly-digest/index.ts |
| smart-recommendations | smart-recommendations | ACTIVE | 627 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_58b12671-2252-45b9-9036-4f0b8d9fbd60_627/source/supabase/functions/smart-recommendations/index.ts |
| sso-provision | sso-provision | ACTIVE | 256 | sim | file:///app/supabase/functions/sso-provision/index.ts |
| summarize-activity | summarize-activity | ACTIVE | 622 | sim | file:///app/supabase/functions/summarize-activity/index.ts |
| sync-fonte-externa | sync-fonte-externa | ACTIVE | 286 | sim | file:///app/supabase/functions/sync-fonte-externa/index.ts |
| sync-whatsapp-templates | sync-whatsapp-templates | ACTIVE | 621 | sim | file:///app/supabase/functions/sync-whatsapp-templates/index.ts |
| trend-forecasting | trend-forecasting | ACTIVE | 623 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_39740263-c5d3-424a-b943-f86f573231c9_623/source/supabase/functions/trend-forecasting/index.ts |
| upload-recording-chunk | upload-recording-chunk | ACTIVE | 622 | não | file:///app/supabase/functions/upload-recording-chunk/index.ts |
| validate-agent-key | validate-agent-key | ACTIVE | 625 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_3e8bfd61-6ebd-4434-afb8-ae08440c4aa2_625/source/supabase/functions/validate-agent-key/index.ts |
| verify-report | verify-report | ACTIVE | 370 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_87dbd3be-1668-4db3-b942-7b7e6e6b8874_370/source/supabase/functions/verify-report/index.ts |
| webrtc-ice-config | webrtc-ice-config | ACTIVE | 626 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1d22a665-c85d-4e9d-bc3f-7b62831c0167_626/source/supabase/functions/webrtc-ice-config/index.ts |


## Secrets (apenas nomes)

| nome |
|---|
| DP_SERVICE_KEY |
| DP_SUPABASE_URL |
| MCP_SECRET |
| PROMO_GIFTS_SERVICE_KEY |
| PROMO_GIFTS_SUPABASE_URL |
| SINGU_SERVICE_KEY |
| SINGU_SUPABASE_URL |
| SITE_URL |
| SUPABASE_ANON_KEY |
| SUPABASE_DB_URL |
| SUPABASE_JWKS |
| SUPABASE_PUBLISHABLE_KEYS |
| SUPABASE_SECRET_KEYS |
| SUPABASE_SERVICE_ROLE_KEY |
| SUPABASE_URL |
