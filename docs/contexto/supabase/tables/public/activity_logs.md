# public.activity_logs

> OBSOLETA: segunda trilha de auditoria criada em 20260102000000, nunca ligada (nenhum CREATE TRIGGER usa auto_log_activity e nenhum consumidor vivo le). A trilha oficial e audit_logs, com triggers em employees/teams/violation_rules/work_schedules/geofences/webhooks/user_roles e tela em AuditLogPage. Mantida apenas com os dados historicos; escrita restrita a service_role.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |
| usada por views | public.activities |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `entity_type` | `text` | não |  |  |  |
| 3 | `entity_id` | `uuid` | não |  |  |  |
| 4 | `activity_type` | `text` | não |  |  |  |
| 5 | `description` | `text` | não |  |  |  |
| 6 | `changes` | `jsonb` | sim |  |  |  |
| 7 | `metadata` | `jsonb` | sim |  |  |  |
| 8 | `user_id` | `uuid` | sim |  |  |  |
| 9 | `ip_address` | `inet` | sim |  |  |  |
| 10 | `user_agent` | `text` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| activity_logs_activity_type_check | CHECK | `CHECK (activity_type = ANY (ARRAY['create'::text, 'update'::text, 'delete'::text, 'restore'::text, 'archive'::text, 'view'::text, 'export'::text, 'import'::text, 'share'::text, 'comment'::text, 'assign'::text, 'status_change'::text, 'custom'::text]))` |  |  | sim |
| activity_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| activity_logs_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| activity_logs_created_at_idx | btree | {created_at} | não | sim |  | `CREATE INDEX activity_logs_created_at_idx ON public.activity_logs USING btree (created_at)` |
| activity_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX activity_logs_pkey ON public.activity_logs USING btree (id)` |
| idx_activity_date | btree | {created_at} | não | sim |  | `CREATE INDEX idx_activity_date ON public.activity_logs USING btree (created_at DESC)` |
| idx_activity_entity | btree | {entity_type,entity_id} | não | sim |  | `CREATE INDEX idx_activity_entity ON public.activity_logs USING btree (entity_type, entity_id)` |
| idx_activity_entity_date | btree | {entity_type,entity_id,created_at} | não | sim |  | `CREATE INDEX idx_activity_entity_date ON public.activity_logs USING btree (entity_type, entity_id, created_at DESC)` |
| idx_activity_type | btree | {activity_type} | não | sim |  | `CREATE INDEX idx_activity_type ON public.activity_logs USING btree (activity_type)` |
| idx_activity_user | btree | {user_id} | não | sim |  | `CREATE INDEX idx_activity_user ON public.activity_logs USING btree (user_id)` |


## Policies (RLS)

### `activity_logs_select_tenant`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (user_id = auth.uid()) OR ((get_user_company_id(user_id) IS NOT NULL) AND (get_user_company_id(user_id) = get_user_company_id(auth.uid()))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
