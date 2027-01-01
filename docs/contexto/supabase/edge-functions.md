# Edge Functions

URL base: `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/<slug>`. Metadados por função em `edge-functions/<slug>/README.md`. A Management API devolve só o bundle compilado; o fonte canônico é `supabase/functions/<slug>/` no repo.

| slug | nome | status | versão | verify_jwt | entrypoint |
|---|---|---|---|---|---|
| acknowledge-violation | acknowledge-violation | ACTIVE | 786 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_f9925d13-9d16-446d-bfbb-8295f2385458_786/source/supabase/functions/acknowledge-violation/index.ts |
| admin-invite-user | admin-invite-user | ACTIVE | 640 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_a1e9116e-dd3f-403b-8e14-9bb87e1dffa0_640/source/supabase/functions/admin-invite-user/index.ts |
| admin-remove-user | admin-remove-user | ACTIVE | 629 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_015aa254-e151-430e-9fbf-89999a936f93_629/source/supabase/functions/admin-remove-user/index.ts |
| agent-collector | agent-collector | ACTIVE | 775 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_43c68ef1-e013-4aaa-80c3-8e2e291f911a_775/source/supabase/functions/agent-collector/index.ts |
| analyze-activity | analyze-activity | ACTIVE | 792 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_fb38a1b3-656a-4db8-9547-e1d1e006969b_792/source/supabase/functions/analyze-activity/index.ts |
| award-gamification-points | award-gamification-points | ACTIVE | 788 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1b3504e2-4595-4e41-b803-55523132337d_788/source/supabase/functions/award-gamification-points/index.ts |
| behavior-pattern | behavior-pattern | ACTIVE | 791 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_aaeb9f71-7d11-45a6-a57d-19193559fb54_791/source/supabase/functions/behavior-pattern/index.ts |
| behavioral-baseline-builder | behavioral-baseline-builder | ACTIVE | 601 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_4786f579-b2d3-4e8f-aaa6-bc9e8124b409_601/source/supabase/functions/behavioral-baseline-builder/index.ts |
| check-geofence | check-geofence | ACTIVE | 802 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_399a4a5c-7b60-4aae-ad91-02c5ff7733b2_802/source/supabase/functions/check-geofence/index.ts |
| coaching-nudge | coaching-nudge | ACTIVE | 197 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_aae1d7a9-b856-4f12-9e8e-25ca7fea2e62_197/source/supabase/functions/coaching-nudge/index.ts |
| data-retention-enforcer | data-retention-enforcer | ACTIVE | 595 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_829edfdb-d261-4ff3-89b9-e2184f5ab606_595/source/supabase/functions/data-retention-enforcer/index.ts |
| delete-user-data | delete-user-data | ACTIVE | 628 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_776d62af-8e90-4241-a733-3c343b3d0205_628/source/supabase/functions/delete-user-data/index.ts |
| dlp-incident-report | dlp-incident-report | ACTIVE | 789 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_10b2de2d-f951-4358-87e0-ea2ba08ce1cf_789/source/supabase/functions/dlp-incident-report/index.ts |
| dlp-policy-sync | dlp-policy-sync | ACTIVE | 783 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_4c9466b0-306a-4b3e-a683-398e2cb967e0_783/source/supabase/functions/dlp-policy-sync/index.ts |
| edr-sync | edr-sync | ACTIVE | 187 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_ad41ed72-604d-4c1c-bca2-a5f695391451_187/source/supabase/functions/edr-sync/index.ts |
| escalate-dispute-sla | escalate-dispute-sla | ACTIVE | 806 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_a20648e8-3145-4db5-a206-6d221eabd023_806/source/supabase/functions/escalate-dispute-sla/index.ts |
| expire-recordings | expire-recordings | ACTIVE | 797 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_afc5f4c1-e464-4711-af7c-b9528cfd3b61_797/source/supabase/functions/expire-recordings/index.ts |
| export-data | export-data | ACTIVE | 808 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_10247fc6-b0fa-4151-b1ca-9c55bfbcdd41_808/source/supabase/functions/export-data/index.ts |
| generate-insights | generate-insights | ACTIVE | 804 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_37e9eeef-e15e-4876-97bf-6be2839ff360_804/source/supabase/functions/generate-insights/index.ts |
| generate-report | generate-report | ACTIVE | 793 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b4c07214-5b85-47eb-82fe-d96b789f151a_793/source/supabase/functions/generate-report/index.ts |
| get-mapbox-token | get-mapbox-token | ACTIVE | 803 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_7e8a8e3d-1d33-49d3-bea6-dca178de78c7_803/source/supabase/functions/get-mapbox-token/index.ts |
| health-check | health-check | ACTIVE | 818 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_85a0e981-effa-4486-9bbe-eaa70fe2fd8e_818/source/supabase/functions/health-check/index.ts |
| indicadores-360 | indicadores-360 | ACTIVE | 52 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_284bb843-c581-435c-9a2e-30ebbf9ad4cf_52/source/supabase/functions/indicadores-360/index.ts |
| ingest-collaboration-event | ingest-collaboration-event | ACTIVE | 191 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_d5ab1833-f0ce-4499-819f-5a8191923fde_191/source/supabase/functions/ingest-collaboration-event/index.ts |
| ingest-file-transfer | ingest-file-transfer | ACTIVE | 807 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_46de3b52-4db6-49c6-85f0-357269578f5c_807/source/supabase/functions/ingest-file-transfer/index.ts |
| live-view-agent | live-view-agent | ACTIVE | 463 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_169a1318-ba49-477e-ada5-9eda9d33b2c7_463/source/supabase/functions/live-view-agent/index.ts |
| live-view-authorize | live-view-authorize | ACTIVE | 820 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_69fdd60e-ac06-48de-8b35-3da9aae340d2_820/source/supabase/functions/live-view-authorize/index.ts |
| mcp-query | mcp-query | ACTIVE | 772 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_d0fe2fee-24e9-40ad-b541-f6162a2a2ce1_772/source/supabase/functions/mcp-query/index.ts |
| mobile-collector | mobile-collector | ACTIVE | 827 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1563ab55-804d-4c19-800d-c73c95d63d3a_827/source/supabase/functions/mobile-collector/index.ts |
| natural-language-query | natural-language-query | ACTIVE | 821 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_ff449d3e-21b7-4f23-8ca3-7e6ee53efbd3_821/source/supabase/functions/natural-language-query/index.ts |
| notify-dispute-decision | notify-dispute-decision | ACTIVE | 832 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_474afdab-0ba1-43b1-a6a8-90660a86af72_832/source/supabase/functions/notify-dispute-decision/index.ts |
| notify-new-device | notify-new-device | ACTIVE | 815 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_65e1c856-cd44-4282-8727-29f1f9be9760_815/source/supabase/functions/notify-new-device/index.ts |
| ocr-screenshot | ocr-screenshot | ACTIVE | 820 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_3554c303-6294-48f3-8db6-4d4d247799a1_820/source/supabase/functions/ocr-screenshot/index.ts |
| pending-employee-violations | pending-employee-violations | ACTIVE | 820 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_66a64300-b1c5-484f-86de-590839df684a_820/source/supabase/functions/pending-employee-violations/index.ts |
| predict-anomaly | predict-anomaly | ACTIVE | 822 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_c34a043a-9885-45f2-b2c0-99bcc830b008_822/source/supabase/functions/predict-anomaly/index.ts |
| process-violation-alert | process-violation-alert | ACTIVE | 837 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_79d26424-9328-4e24-9b89-0ee3c00ce805_837/source/supabase/functions/process-violation-alert/index.ts |
| rate-limit-logs | rate-limit-logs | ACTIVE | 735 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b77526a2-854d-4f6e-a002-f31531342848_735/source/supabase/functions/rate-limit-logs/index.ts |
| risk-score-calculator | risk-score-calculator | ACTIVE | 825 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1757f31f-f95f-4a1c-805f-31497f8a9024_825/source/supabase/functions/risk-score-calculator/index.ts |
| scim-v2 | scim-v2 | ACTIVE | 553 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1f1b2507-fea6-41aa-894e-98e235834af3_553/source/supabase/functions/scim-v2/index.ts |
| send-email-notification | send-email-notification | ACTIVE | 829 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_b67e58b3-aa48-40fb-9532-e0d8e23883c0_829/source/supabase/functions/send-email-notification/index.ts |
| send-password-reset | send-password-reset | ACTIVE | 824 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_20276370-682a-462e-9fd2-d7e28a7d44a2_824/source/supabase/functions/send-password-reset/index.ts |
| send-push-notification | send-push-notification | ACTIVE | 839 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_34f1c3c2-4360-4fea-87e4-0869659383d8_839/source/supabase/functions/send-push-notification/index.ts |
| send-scheduled-report | send-scheduled-report | ACTIVE | 831 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_3fe09dbb-32ff-48f1-9b0e-257c84bb8567_831/source/supabase/functions/send-scheduled-report/index.ts |
| send-slack-notification | send-slack-notification | ACTIVE | 839 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_2b48a36b-83b3-43ce-8e11-89db460fe8eb_839/source/supabase/functions/send-slack-notification/index.ts |
| send-webhook | send-webhook | ACTIVE | 822 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_f37f7b93-deb0-4441-80e4-28b580e60097_822/source/supabase/functions/send-webhook/index.ts |
| send-whatsapp | send-whatsapp | ACTIVE | 838 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_37a50399-2c36-45aa-8034-df718917b457_838/source/supabase/functions/send-whatsapp/index.ts |
| siem-forwarder | siem-forwarder | ACTIVE | 605 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_5b992494-a4cd-40e1-bd27-05d9b18accf6_605/source/supabase/functions/siem-forwarder/index.ts |
| slack-dlq-bulk-replay | slack-dlq-bulk-replay | ACTIVE | 846 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_e0937ba5-a628-4e47-9034-4e67036b611d_846/source/supabase/functions/slack-dlq-bulk-replay/index.ts |
| slack-dlq-replay | slack-dlq-replay | ACTIVE | 859 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_dd7dd8c6-33b9-47eb-89cf-463deaaed336_859/source/supabase/functions/slack-dlq-replay/index.ts |
| slack-fallback-test | slack-fallback-test | ACTIVE | 851 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_fddb7886-3783-47a3-bdae-6141539a0627_851/source/supabase/functions/slack-fallback-test/index.ts |
| slack-mttr-monitor | slack-mttr-monitor | ACTIVE | 859 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_02f080b0-ed54-4562-a8f5-a5a61ba8e379_859/source/supabase/functions/slack-mttr-monitor/index.ts |
| slack-notify | slack-notify | ACTIVE | 851 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1bdd7825-2292-4ec8-80ed-dbaec1cf380d_851/source/supabase/functions/slack-notify/index.ts |
| slack-weekly-digest | slack-weekly-digest | ACTIVE | 852 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_f7f27aae-ae2c-434b-bc1d-1124272d1616_852/source/supabase/functions/slack-weekly-digest/index.ts |
| smart-recommendations | smart-recommendations | ACTIVE | 844 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_58b12671-2252-45b9-9036-4f0b8d9fbd60_844/source/supabase/functions/smart-recommendations/index.ts |
| sso-provision | sso-provision | ACTIVE | 478 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_8b9dbf34-fc7b-4b05-bad3-be5c83fc81ca_478/source/supabase/functions/sso-provision/index.ts |
| stix-taxii | stix-taxii | ACTIVE | 190 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_eaa6d012-65c2-48cd-b463-9a28e1761139_190/source/supabase/functions/stix-taxii/index.ts |
| summarize-activity | summarize-activity | ACTIVE | 842 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_a34086ec-27be-4ec2-b222-e5566caa5f47_842/source/supabase/functions/summarize-activity/index.ts |
| sync-fonte-externa | sync-fonte-externa | ACTIVE | 504 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_9ee7467d-37aa-4518-a822-2a831f7cd294_504/source/supabase/functions/sync-fonte-externa/index.ts |
| sync-whatsapp-templates | sync-whatsapp-templates | ACTIVE | 840 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_bef0d77e-6694-4225-ab61-953472271452_840/source/supabase/functions/sync-whatsapp-templates/index.ts |
| trend-forecasting | trend-forecasting | ACTIVE | 845 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_39740263-c5d3-424a-b943-f86f573231c9_845/source/supabase/functions/trend-forecasting/index.ts |
| upload-recording-chunk | upload-recording-chunk | ACTIVE | 848 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_f3ae039d-5e4e-4ba8-b865-6a2cff343f5b_848/source/supabase/functions/upload-recording-chunk/index.ts |
| validate-agent-key | validate-agent-key | ACTIVE | 839 | sim | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_3e8bfd61-6ebd-4434-afb8-ae08440c4aa2_839/source/supabase/functions/validate-agent-key/index.ts |
| verify-report | verify-report | ACTIVE | 595 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_87dbd3be-1668-4db3-b942-7b7e6e6b8874_595/source/supabase/functions/verify-report/index.ts |
| webrtc-ice-config | webrtc-ice-config | ACTIVE | 850 | não | file:///tmp/user_fn_jgnmwvzephsozsqmcpzb_1d22a665-c85d-4e9d-bc3f-7b62831c0167_850/source/supabase/functions/webrtc-ice-config/index.ts |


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
