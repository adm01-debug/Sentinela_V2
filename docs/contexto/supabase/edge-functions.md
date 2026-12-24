# Edge Functions

URL base: `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/<slug>`. Metadados por função em `edge-functions/<slug>/README.md`. A Management API devolve só o bundle compilado; o fonte canônico é `supabase/functions/<slug>/` no repo.

| slug | nome | status | versão | verify_jwt | entrypoint |
|---|---|---|---|---|---|
| acknowledge-violation | acknowledge-violation | ACTIVE | 575 | não | file:///app/supabase/functions/acknowledge-violation/index.ts |
| admin-invite-user | admin-invite-user | ACTIVE | 426 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_a1e9116e-dd3f-403b-8e14-9bb87e1dffa0_426/source/supabase/functions/admin-invite-user/index.ts |
| admin-remove-user | admin-remove-user | ACTIVE | 422 | sim | file:///app/supabase/functions/admin-remove-user/index.ts |
| agent-collector | agent-collector | ACTIVE | 572 | sim | file:///app/supabase/functions/agent-collector/index.ts |
| analyze-activity | analyze-activity | ACTIVE | 582 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_fb38a1b3-656a-4db8-9547-e1d1e006969b_582/source/supabase/functions/analyze-activity/index.ts |
| award-gamification-points | award-gamification-points | ACTIVE | 577 | sim | file:///app/supabase/functions/award-gamification-points/index.ts |
| behavior-pattern | behavior-pattern | ACTIVE | 582 | sim | file:///app/supabase/functions/behavior-pattern/index.ts |
| behavioral-baseline-builder | behavioral-baseline-builder | ACTIVE | 385 | não | file:///app/supabase/functions/behavioral-baseline-builder/index.ts |
| check-geofence | check-geofence | ACTIVE | 584 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_399a4a5c-7b60-4aae-ad91-02c5ff7733b2_584/source/supabase/functions/check-geofence/index.ts |
| data-retention-enforcer | data-retention-enforcer | ACTIVE | 375 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_829edfdb-d261-4ff3-89b9-e2184f5ab606_375/source/supabase/functions/data-retention-enforcer/index.ts |
| delete-user-data | delete-user-data | ACTIVE | 419 | sim | file:///app/supabase/functions/delete-user-data/index.ts |
| dlp-incident-report | dlp-incident-report | ACTIVE | 578 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_10b2de2d-f951-4358-87e0-ea2ba08ce1cf_578/source/supabase/functions/dlp-incident-report/index.ts |
| dlp-policy-sync | dlp-policy-sync | ACTIVE | 573 | não | file:///app/supabase/functions/dlp-policy-sync/index.ts |
| escalate-dispute-sla | escalate-dispute-sla | ACTIVE | 595 | sim | file:///app/supabase/functions/escalate-dispute-sla/index.ts |
| expire-recordings | expire-recordings | ACTIVE | 589 | sim | file:///app/supabase/functions/expire-recordings/index.ts |
| export-data | export-data | ACTIVE | 593 | sim | file:///app/supabase/functions/export-data/index.ts |
| generate-insights | generate-insights | ACTIVE | 590 | sim | file:///app/supabase/functions/generate-insights/index.ts |
| generate-report | generate-report | ACTIVE | 583 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b4c07214-5b85-47eb-82fe-d96b789f151a_583/source/supabase/functions/generate-report/index.ts |
| get-mapbox-token | get-mapbox-token | ACTIVE | 597 | sim | file:///app/supabase/functions/get-mapbox-token/index.ts |
| health-check | health-check | ACTIVE | 604 | não | file:///app/supabase/functions/health-check/index.ts |
| ingest-file-transfer | ingest-file-transfer | ACTIVE | 595 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_46de3b52-4db6-49c6-85f0-357269578f5c_595/source/supabase/functions/ingest-file-transfer/index.ts |
| live-view-agent | live-view-agent | ACTIVE | 247 | não | file:///app/supabase/functions/live-view-agent/index.ts |
| live-view-authorize | live-view-authorize | ACTIVE | 605 | não | file:///app/supabase/functions/live-view-authorize/index.ts |
| mcp-query | mcp-query | ACTIVE | 559 | sim | file:///app/supabase/functions/mcp-query/index.ts |
| mobile-collector | mobile-collector | ACTIVE | 612 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1563ab55-804d-4c19-800d-c73c95d63d3a_612/source/supabase/functions/mobile-collector/index.ts |
| natural-language-query | natural-language-query | ACTIVE | 603 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_ff449d3e-21b7-4f23-8ca3-7e6ee53efbd3_603/source/supabase/functions/natural-language-query/index.ts |
| notify-dispute-decision | notify-dispute-decision | ACTIVE | 618 | sim | file:///app/supabase/functions/notify-dispute-decision/index.ts |
| notify-new-device | notify-new-device | ACTIVE | 606 | sim | file:///app/supabase/functions/notify-new-device/index.ts |
| ocr-screenshot | ocr-screenshot | ACTIVE | 613 | sim | file:///app/supabase/functions/ocr-screenshot/index.ts |
| pending-employee-violations | pending-employee-violations | ACTIVE | 607 | não | file:///app/supabase/functions/pending-employee-violations/index.ts |
| predict-anomaly | predict-anomaly | ACTIVE | 611 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_c34a043a-9885-45f2-b2c0-99bcc830b008_611/source/supabase/functions/predict-anomaly/index.ts |
| process-violation-alert | process-violation-alert | ACTIVE | 619 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_79d26424-9328-4e24-9b89-0ee3c00ce805_619/source/supabase/functions/process-violation-alert/index.ts |
| rate-limit-logs | rate-limit-logs | ACTIVE | 525 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b77526a2-854d-4f6e-a002-f31531342848_525/source/supabase/functions/rate-limit-logs/index.ts |
| risk-score-calculator | risk-score-calculator | ACTIVE | 613 | sim | file:///app/supabase/functions/risk-score-calculator/index.ts |
| scim-v2 | scim-v2 | ACTIVE | 341 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1f1b2507-fea6-41aa-894e-98e235834af3_341/source/supabase/functions/scim-v2/index.ts |
| send-email-notification | send-email-notification | ACTIVE | 617 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b67e58b3-aa48-40fb-9532-e0d8e23883c0_617/source/supabase/functions/send-email-notification/index.ts |
| send-password-reset | send-password-reset | ACTIVE | 611 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_20276370-682a-462e-9fd2-d7e28a7d44a2_611/source/supabase/functions/send-password-reset/index.ts |
| send-push-notification | send-push-notification | ACTIVE | 623 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_34f1c3c2-4360-4fea-87e4-0869659383d8_623/source/supabase/functions/send-push-notification/index.ts |
| send-scheduled-report | send-scheduled-report | ACTIVE | 618 | sim | file:///app/supabase/functions/send-scheduled-report/index.ts |
| send-slack-notification | send-slack-notification | ACTIVE | 624 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_2b48a36b-83b3-43ce-8e11-89db460fe8eb_624/source/supabase/functions/send-slack-notification/index.ts |
| send-webhook | send-webhook | ACTIVE | 612 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_f37f7b93-deb0-4441-80e4-28b580e60097_612/source/supabase/functions/send-webhook/index.ts |
| send-whatsapp | send-whatsapp | ACTIVE | 624 | não | file:///app/supabase/functions/send-whatsapp/index.ts |
| siem-forwarder | siem-forwarder | ACTIVE | 389 | não | file:///app/supabase/functions/siem-forwarder/index.ts |
| slack-dlq-bulk-replay | slack-dlq-bulk-replay | ACTIVE | 631 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_e0937ba5-a628-4e47-9034-4e67036b611d_631/source/supabase/functions/slack-dlq-bulk-replay/index.ts |
| slack-dlq-replay | slack-dlq-replay | ACTIVE | 642 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_dd7dd8c6-33b9-47eb-89cf-463deaaed336_642/source/supabase/functions/slack-dlq-replay/index.ts |
| slack-fallback-test | slack-fallback-test | ACTIVE | 641 | sim | file:///app/supabase/functions/slack-fallback-test/index.ts |
| slack-mttr-monitor | slack-mttr-monitor | ACTIVE | 648 | sim | file:///app/supabase/functions/slack-mttr-monitor/index.ts |
| slack-notify | slack-notify | ACTIVE | 639 | sim | file:///app/supabase/functions/slack-notify/index.ts |
| slack-weekly-digest | slack-weekly-digest | ACTIVE | 638 | sim | file:///app/supabase/functions/slack-weekly-digest/index.ts |
| smart-recommendations | smart-recommendations | ACTIVE | 634 | sim | file:///app/supabase/functions/smart-recommendations/index.ts |
| sso-provision | sso-provision | ACTIVE | 261 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_8b9dbf34-fc7b-4b05-bad3-be5c83fc81ca_261/source/supabase/functions/sso-provision/index.ts |
| summarize-activity | summarize-activity | ACTIVE | 628 | sim | file:///app/supabase/functions/summarize-activity/index.ts |
| sync-fonte-externa | sync-fonte-externa | ACTIVE | 291 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_9ee7467d-37aa-4518-a822-2a831f7cd294_291/source/supabase/functions/sync-fonte-externa/index.ts |
| sync-whatsapp-templates | sync-whatsapp-templates | ACTIVE | 627 | sim | file:///app/supabase/functions/sync-whatsapp-templates/index.ts |
| trend-forecasting | trend-forecasting | ACTIVE | 629 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_39740263-c5d3-424a-b943-f86f573231c9_629/source/supabase/functions/trend-forecasting/index.ts |
| upload-recording-chunk | upload-recording-chunk | ACTIVE | 627 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_f3ae039d-5e4e-4ba8-b865-6a2cff343f5b_627/source/supabase/functions/upload-recording-chunk/index.ts |
| validate-agent-key | validate-agent-key | ACTIVE | 632 | sim | file:///app/supabase/functions/validate-agent-key/index.ts |
| verify-report | verify-report | ACTIVE | 376 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_87dbd3be-1668-4db3-b942-7b7e6e6b8874_376/source/supabase/functions/verify-report/index.ts |
| webrtc-ice-config | webrtc-ice-config | ACTIVE | 633 | não | file:///app/supabase/functions/webrtc-ice-config/index.ts |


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
