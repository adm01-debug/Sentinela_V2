# Audit Trail Guide

> **Uma tabela, escrito por trigger.** `public.audit_logs` guarda alteracao de cadastro feita pelo
> usuario. Nao existe SIEM, S3 nem Glacier, e eventos de autenticacao (`login_success`,
> `login_failure`, `2fa_enabled`) **nao sao registrados aqui**: quem cuida disso e o Supabase Auth,
> que nao emite trigger para esta tabela.

## Estrutura

Colunas reais (medidas em 15/12/2026): `id`, `user_id`, `user_email`, `user_role`, `action`,
`entity_type`, `entity_id`, `entity_name`, `old_values`, `new_values`, `changes`, `ip_address`,
`user_agent`, `request_id`, `module`, `description`, `severity`, `created_at`, `chain_seq`,
`prev_hash`, `record_hash`, `redacted_at`, `redaction_reason`.

`chain_seq`/`prev_hash`/`record_hash` formam **encadeamento por hash**: cada linha referencia o hash
da anterior, entao alterar uma linha antiga quebra a cadeia. Em 15/12/2026 as 3 linhas existentes
tinham `record_hash` preenchido.

## Quem escreve

11 triggers ativos, todos por `audit_trigger_func` (`20261127150000_ligar_triggers_de_auditoria.sql`):

| Tabela               | Trigger                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `employees`          | `audit_employees`                                                                                                                       |
| `teams`              | `audit_teams`                                                                                                                           |
| `violation_rules`    | `audit_violation_rules`                                                                                                                 |
| `work_schedules`     | `audit_work_schedules`                                                                                                                  |
| `employee_schedules` | `audit_employee_schedules`                                                                                                              |
| `geofences`          | `audit_geofences`                                                                                                                       |
| `profiles`           | `audit_profiles`                                                                                                                        |
| `departments`        | `audit_departments`                                                                                                                     |
| `webhooks`           | `audit_webhooks` (INSERT/DELETE) e `audit_webhooks_update` (UPDATE, ignorando `last_status`, `last_response_code`, `last_triggered_at`) |
| `user_roles`         | `audit_user_roles`                                                                                                                      |

Escrita administrativa direta: `supabase/functions/admin-remove-user`, `supabase/functions/delete-user-data`
e `supabase/functions/_shared/lgpdPurge.ts` (apagamento LGPD).

## Quem le

- `src/hooks/useAuditTrail.ts:189-194` — 200 ultimas linhas (`created_at` desc).
- `src/components/audit/AuditTrailPanel.tsx` — a tela.
- SELECT e **admin-only**: policy `Admins can view audit logs` com
  `has_role(auth.uid(), 'admin'::app_role)`; `service_role` tem acesso total. Confere no banco,
  nenhuma policy libera `authenticated` sem ser admin.

## O que nao entra na trilha

| Evento ausente                 | Motivo                                             |
| ------------------------------ | -------------------------------------------------- |
| login, logout, falha de login  | acontece no GoTrue, sem trigger em `audit_logs`    |
| ativacao/desativacao de MFA    | idem                                               |
| exportacao de dado / DSAR      | registrado em `dsar_requests`, nao em `audit_logs` |
| leitura de dado (view de tela) | nenhuma instrumentacao de leitura                  |

## Retencao

Nao ha politica de retencao para `audit_logs`: as unicas linhas em `data_retention_policies` sao
`recordings` (7 dias) e `file_transfers` (90 dias). A trilha cresce sem expurgo.

## Related Documentation

- [SECURITY_PRACTICES.md](./SECURITY_PRACTICES.md)
- [AUTHENTICATION.md](./AUTHENTICATION.md)
- [DATA_PRIVACY.md](./DATA_PRIVACY.md)
