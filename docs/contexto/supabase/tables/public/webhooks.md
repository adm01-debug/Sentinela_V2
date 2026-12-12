# public.webhooks

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 5 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `name` | `text` | não |  |  |  |
| 3 | `url` | `text` | não |  |  |  |
| 4 | `secret` | `text` | sim |  |  |  |
| 5 | `events` | `text[]` | não | `'{}'::text[]` |  |  |
| 6 | `headers` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 7 | `is_active` | `boolean` | não | `true` |  |  |
| 8 | `retry_count` | `integer` | não | `3` |  |  |
| 9 | `timeout_seconds` | `integer` | não | `30` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `created_by` | `uuid` | sim |  |  |  |
| 13 | `last_triggered_at` | `timestamp with time zone` | sim |  |  |  |
| 14 | `last_status` | `text` | sim |  |  |  |
| 15 | `last_response_code` | `integer` | sim |  |  |  |
| 16 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| webhooks_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| webhooks_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| webhooks_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.webhook_logs | webhook_logs_webhook_id_fkey | {webhook_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_webhooks_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_webhooks_company_id ON public.webhooks USING btree (company_id)` |
| idx_webhooks_events | gin | {events} | não | sim |  | `CREATE INDEX idx_webhooks_events ON public.webhooks USING gin (events)` |
| idx_webhooks_is_active | btree | {is_active} | não | sim |  | `CREATE INDEX idx_webhooks_is_active ON public.webhooks USING btree (is_active)` |
| webhooks_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX webhooks_pkey ON public.webhooks USING btree (id)` |


## Policies (RLS)

### `Admins can create webhooks`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |

### `Admins can delete webhooks`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
| WITH CHECK |  |

### `Admins can update webhooks`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
| WITH CHECK |  |

### `Admins can view webhooks`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
| WITH CHECK |  |

### `Escopo de empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | RESTRICTIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| audit_webhooks | AFTER | INSERT OR DELETE | ROW | enabled | public.audit_trigger_func |
| audit_webhooks_update | AFTER | UPDATE | ROW | enabled | public.audit_trigger_func |
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_criador |
| update_webhooks_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
