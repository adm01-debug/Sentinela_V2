# Edge Functions

URL base: `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/<slug>`. Metadados por função em `edge-functions/<slug>/README.md`. A Management API devolve só o bundle compilado; o fonte canônico é `supabase/functions/<slug>/` no repo.

| slug | nome | status | versão | verify_jwt | entrypoint |
|---|---|---|---|---|---|
| acknowledge-violation | acknowledge-violation | ACTIVE | 729 | não | file:///app/supabase/functions/acknowledge-violation/index.ts |
| admin-invite-user | admin-invite-user | ACTIVE | 582 | sim | file:///app/supabase/functions/admin-invite-user/index.ts |
| admin-remove-user | admin-remove-user | ACTIVE | 572 | sim | file:///app/supabase/functions/admin-remove-user/index.ts |
| agent-collector | agent-collector | ACTIVE | 718 | sim | file:///app/supabase/functions/agent-collector/index.ts |
| analyze-activity | analyze-activity | ACTIVE | 734 | sim | file:///app/supabase/functions/analyze-activity/index.ts |
| award-gamification-points | award-gamification-points | ACTIVE | 729 | sim | file:///app/supabase/functions/award-gamification-points/index.ts |
| behavior-pattern | behavior-pattern | ACTIVE | 732 | sim | file:///app/supabase/functions/behavior-pattern/index.ts |
| behavioral-baseline-builder | behavioral-baseline-builder | ACTIVE | 543 | não | file:///app/supabase/functions/behavioral-baseline-builder/index.ts |
| check-geofence | check-geofence | ACTIVE | 743 | sim | file:///app/supabase/functions/check-geofence/index.ts |
| coaching-nudge | coaching-nudge | ACTIVE | 138 | sim | file:///app/supabase/functions/coaching-nudge/index.ts |
| data-retention-enforcer | data-retention-enforcer | ACTIVE | 536 | não | file:///app/supabase/functions/data-retention-enforcer/index.ts |
| delete-user-data | delete-user-data | ACTIVE | 570 | sim | file:///app/supabase/functions/delete-user-data/index.ts |
| dlp-incident-report | dlp-incident-report | ACTIVE | 730 | não | file:///app/supabase/functions/dlp-incident-report/index.ts |
| dlp-policy-sync | dlp-policy-sync | ACTIVE | 724 | não | file:///app/supabase/functions/dlp-policy-sync/index.ts |
| edr-sync | edr-sync | ACTIVE | 128 | sim | file:///app/supabase/functions/edr-sync/index.ts |
| escalate-dispute-sla | escalate-dispute-sla | ACTIVE | 748 | sim | file:///app/supabase/functions/escalate-dispute-sla/index.ts |
| expire-recordings | expire-recordings | ACTIVE | 738 | sim | file:///app/supabase/functions/expire-recordings/index.ts |
| export-data | export-data | ACTIVE | 749 | sim | file:///app/supabase/functions/export-data/index.ts |
| generate-insights | generate-insights | ACTIVE | 745 | sim | file:///app/supabase/functions/generate-insights/index.ts |
| generate-report | generate-report | ACTIVE | 734 | não | file:///app/supabase/functions/generate-report/index.ts |
| get-mapbox-token | get-mapbox-token | ACTIVE | 744 | sim | file:///app/supabase/functions/get-mapbox-token/index.ts |
| health-check | health-check | ACTIVE | 759 | não | file:///app/supabase/functions/health-check/index.ts |
| ingest-collaboration-event | ingest-collaboration-event | ACTIVE | 132 | não | file:///app/supabase/functions/ingest-collaboration-event/index.ts |
| ingest-file-transfer | ingest-file-transfer | ACTIVE | 748 | não | file:///app/supabase/functions/ingest-file-transfer/index.ts |
| live-view-agent | live-view-agent | ACTIVE | 404 | não | file:///app/supabase/functions/live-view-agent/index.ts |
| live-view-authorize | live-view-authorize | ACTIVE | 761 | não | file:///app/supabase/functions/live-view-authorize/index.ts |
| mcp-query | mcp-query | ACTIVE | 713 | sim | file:///app/supabase/functions/mcp-query/index.ts |
| mobile-collector | mobile-collector | ACTIVE | 768 | sim | file:///app/supabase/functions/mobile-collector/index.ts |
| natural-language-query | natural-language-query | ACTIVE | 762 | sim | file:///app/supabase/functions/natural-language-query/index.ts |
| notify-dispute-decision | notify-dispute-decision | ACTIVE | 773 | sim | file:///app/supabase/functions/notify-dispute-decision/index.ts |
| notify-new-device | notify-new-device | ACTIVE | 756 | sim | file:///app/supabase/functions/notify-new-device/index.ts |
| ocr-screenshot | ocr-screenshot | ACTIVE | 761 | sim | file:///app/supabase/functions/ocr-screenshot/index.ts |
| pending-employee-violations | pending-employee-violations | ACTIVE | 761 | não | file:///app/supabase/functions/pending-employee-violations/index.ts |
| predict-anomaly | predict-anomaly | ACTIVE | 763 | sim | file:///app/supabase/functions/predict-anomaly/index.ts |
| process-violation-alert | process-violation-alert | ACTIVE | 778 | não | file:///app/supabase/functions/process-violation-alert/index.ts |
| rate-limit-logs | rate-limit-logs | ACTIVE | 676 | sim | file:///app/supabase/functions/rate-limit-logs/index.ts |
| risk-score-calculator | risk-score-calculator | ACTIVE | 766 | sim | file:///app/supabase/functions/risk-score-calculator/index.ts |
| scim-v2 | scim-v2 | ACTIVE | 494 | não | file:///app/supabase/functions/scim-v2/index.ts |
| send-email-notification | send-email-notification | ACTIVE | 770 | sim | file:///app/supabase/functions/send-email-notification/index.ts |
| send-password-reset | send-password-reset | ACTIVE | 765 | sim | file:///app/supabase/functions/send-password-reset/index.ts |
| send-push-notification | send-push-notification | ACTIVE | 780 | sim | file:///app/supabase/functions/send-push-notification/index.ts |
| send-scheduled-report | send-scheduled-report | ACTIVE | 772 | sim | file:///app/supabase/functions/send-scheduled-report/index.ts |
| send-slack-notification | send-slack-notification | ACTIVE | 781 | sim | file:///app/supabase/functions/send-slack-notification/index.ts |
| send-webhook | send-webhook | ACTIVE | 763 | sim | file:///app/supabase/functions/send-webhook/index.ts |
| send-whatsapp | send-whatsapp | ACTIVE | 779 | não | file:///app/supabase/functions/send-whatsapp/index.ts |
| siem-forwarder | siem-forwarder | ACTIVE | 546 | não | file:///app/supabase/functions/siem-forwarder/index.ts |
| slack-dlq-bulk-replay | slack-dlq-bulk-replay | ACTIVE | 787 | sim | file:///app/supabase/functions/slack-dlq-bulk-replay/index.ts |
| slack-dlq-replay | slack-dlq-replay | ACTIVE | 800 | sim | file:///app/supabase/functions/slack-dlq-replay/index.ts |
| slack-fallback-test | slack-fallback-test | ACTIVE | 792 | sim | file:///app/supabase/functions/slack-fallback-test/index.ts |
| slack-mttr-monitor | slack-mttr-monitor | ACTIVE | 800 | sim | file:///app/supabase/functions/slack-mttr-monitor/index.ts |
| slack-notify | slack-notify | ACTIVE | 793 | sim | file:///app/supabase/functions/slack-notify/index.ts |
| slack-weekly-digest | slack-weekly-digest | ACTIVE | 794 | sim | file:///app/supabase/functions/slack-weekly-digest/index.ts |
| smart-recommendations | smart-recommendations | ACTIVE | 785 | sim | file:///app/supabase/functions/smart-recommendations/index.ts |
| sso-provision | sso-provision | ACTIVE | 419 | sim | file:///app/supabase/functions/sso-provision/index.ts |
| stix-taxii | stix-taxii | ACTIVE | 131 | sim | file:///app/supabase/functions/stix-taxii/index.ts |
| summarize-activity | summarize-activity | ACTIVE | 783 | sim | file:///app/supabase/functions/summarize-activity/index.ts |
| sync-fonte-externa | sync-fonte-externa | ACTIVE | 446 | sim | file:///app/supabase/functions/sync-fonte-externa/index.ts |
| sync-whatsapp-templates | sync-whatsapp-templates | ACTIVE | 781 | sim | file:///app/supabase/functions/sync-whatsapp-templates/index.ts |
| trend-forecasting | trend-forecasting | ACTIVE | 786 | sim | file:///app/supabase/functions/trend-forecasting/index.ts |
| upload-recording-chunk | upload-recording-chunk | ACTIVE | 789 | não | file:///app/supabase/functions/upload-recording-chunk/index.ts |
| validate-agent-key | validate-agent-key | ACTIVE | 780 | sim | file:///app/supabase/functions/validate-agent-key/index.ts |
| verify-report | verify-report | ACTIVE | 536 | não | file:///app/supabase/functions/verify-report/index.ts |
| webrtc-ice-config | webrtc-ice-config | ACTIVE | 791 | não | file:///app/supabase/functions/webrtc-ice-config/index.ts |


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
