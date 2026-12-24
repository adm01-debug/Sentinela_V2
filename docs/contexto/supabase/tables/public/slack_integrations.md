# public.slack_integrations

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |
| usada por views | public.slack_webhook_mttr |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `name` | `text` | não |  |  |  |
| 3 | `webhook_url` | `text` | não |  |  |  |
| 4 | `event_types` | `text[]` | não | `ARRAY['dispute_sla_escalation'::text]` |  |  |
| 5 | `min_severity` | `text` | não | `'critical'::text` |  |  |
| 6 | `is_active` | `boolean` | não | `true` |  |  |
| 7 | `last_success_at` | `timestamp with time zone` | sim |  |  |  |
| 8 | `last_error` | `text` | sim |  |  |  |
| 9 | `last_error_at` | `timestamp with time zone` | sim |  |  |  |
| 10 | `failure_count` | `integer` | não | `0` |  |  |
| 11 | `created_by` | `uuid` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `auto_pause_threshold` | `integer` | não | `5` |  |  |
| 15 | `auto_paused_at` | `timestamp with time zone` | sim |  |  |  |
| 16 | `auto_pause_reason` | `text` | sim |  |  |  |
| 17 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| slack_integrations_auto_pause_threshold_check | CHECK | `CHECK (auto_pause_threshold >= 1 AND auto_pause_threshold <= 100)` |  |  | sim |
| slack_integrations_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| slack_integrations_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| slack_integrations_min_severity_check | CHECK | `CHECK (min_severity = ANY (ARRAY['warning'::text, 'critical'::text, 'breached'::text]))` |  |  | sim |
| slack_integrations_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.slack_delivery_events | slack_delivery_events_integration_id_fkey | {integration_id} | CASCADE |
| public.slack_notification_dlq | slack_notification_dlq_integration_id_fkey | {integration_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_slack_integrations_active | btree | {is_active} | não | sim | `(is_active = true)` | `CREATE INDEX idx_slack_integrations_active ON public.slack_integrations USING btree (is_active) WHERE (is_active = true)` |
| idx_slack_integrations_active_paused | btree | {is_active,auto_paused_at} | não | sim |  | `CREATE INDEX idx_slack_integrations_active_paused ON public.slack_integrations USING btree (is_active, auto_paused_at)` |
| idx_slack_integrations_company | btree | {company_id} | não | sim | `(company_id IS NOT NULL)` | `CREATE INDEX idx_slack_integrations_company ON public.slack_integrations USING btree (company_id) WHERE (company_id IS NOT NULL)` |
| slack_integrations_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX slack_integrations_pkey ON public.slack_integrations USING btree (id)` |


## Policies (RLS)

### `Admins manage slack integrations`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Escopo de empresa`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |
| WITH CHECK | `((company_id IS NULL) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_slack_integrations_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
