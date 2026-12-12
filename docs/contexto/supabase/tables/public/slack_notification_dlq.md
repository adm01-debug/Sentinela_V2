# public.slack_notification_dlq

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |
| usada por views | public.slack_webhook_mttr |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `integration_id` | `uuid` | sim |  |  |  |
| 3 | `event_type` | `text` | não |  |  |  |
| 4 | `severity` | `text` | não |  |  |  |
| 5 | `title` | `text` | não |  |  |  |
| 6 | `message` | `text` | não |  |  |  |
| 7 | `fields` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 8 | `url` | `text` | sim |  |  |  |
| 9 | `last_error` | `text` | não |  |  |  |
| 10 | `last_status` | `integer` | sim |  |  |  |
| 11 | `attempts` | `integer` | não | `1` |  |  |
| 12 | `permanent` | `boolean` | não | `false` |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `replayed_at` | `timestamp with time zone` | sim |  |  |  |
| 15 | `replayed_by` | `uuid` | sim |  |  |  |
| 16 | `replay_success` | `boolean` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| slack_notification_dlq_integration_id_fkey | FOREIGN KEY | `FOREIGN KEY (integration_id) REFERENCES slack_integrations(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| slack_notification_dlq_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| slack_notification_dlq_replayed_by_fkey | FOREIGN KEY | `FOREIGN KEY (replayed_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| slack_notification_dlq_severity_check | CHECK | `CHECK (severity = ANY (ARRAY['warning'::text, 'critical'::text, 'breached'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_slack_dlq_integration | btree | {integration_id} | não | sim |  | `CREATE INDEX idx_slack_dlq_integration ON public.slack_notification_dlq USING btree (integration_id)` |
| idx_slack_dlq_pending | btree | {created_at} | não | sim | `(replayed_at IS NULL)` | `CREATE INDEX idx_slack_dlq_pending ON public.slack_notification_dlq USING btree (created_at DESC) WHERE (replayed_at IS NULL)` |
| slack_notification_dlq_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX slack_notification_dlq_pkey ON public.slack_notification_dlq USING btree (id)` |


## Policies (RLS)

### `Admins can delete DLQ`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can update DLQ (replay)`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view DLQ`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
