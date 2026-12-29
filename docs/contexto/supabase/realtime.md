# Realtime

> ⚠️ Seção `realtime` não pôde ser atualizada nesta coleta (ver errors.md); mostrando a versão anterior.

## Publications

| publication | all tables | insert | update | delete | truncate |
|---|---|---|---|---|---|
| supabase_realtime | não | sim | sim | sim | sim |
| supabase_realtime_messages_publication | não | sim | sim | sim | sim |

## Tabelas publicadas (Postgres Changes)

| publication | tabela | replica identity |
|---|---|---|
| supabase_realtime | public.blocked_ips | full |
| supabase_realtime | public.click_logs | default |
| supabase_realtime | public.employee_status | default |
| supabase_realtime | public.geofence_violations | default |
| supabase_realtime | public.keystroke_details | default |
| supabase_realtime | public.live_view_sessions | full |
| supabase_realtime | public.mobile_activity_logs | default |
| supabase_realtime | public.mobile_devices | full |
| supabase_realtime | public.overtime_requests | default |
| supabase_realtime | public.rate_limit_logs | full |
| supabase_realtime | public.rate_limit_violations | default |
| supabase_realtime | public.security_violations | full |
| supabase_realtime | public.session_recordings | default |
| supabase_realtime | public.user_risk_scores | default |
| supabase_realtime_messages_publication | realtime.messages_2026_08_09 |  |
| supabase_realtime_messages_publication | realtime.messages_2026_08_10 |  |
| supabase_realtime_messages_publication | realtime.messages_2026_08_11 |  |
| supabase_realtime_messages_publication | realtime.messages_2026_08_12 |  |
| supabase_realtime_messages_publication | realtime.messages_2026_08_13 |  |
| supabase_realtime_messages_publication | realtime.messages_2026_08_14 |  |

## Broadcast / Presence (policies em realtime.messages)

_nenhum_
