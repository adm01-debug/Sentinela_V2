# public.agent_keys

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
| 2 | `key_name` | `text` | não |  |  |  |
| 3 | `agent_key` | `text` | não | `encode(gen_random_bytes(32), 'hex'::text)` |  |  |
| 4 | `employee_name` | `text` | sim |  |  |  |
| 5 | `device_name` | `text` | sim |  |  |  |
| 6 | `is_active` | `boolean` | não | `true` |  |  |
| 7 | `last_seen_at` | `timestamp with time zone` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `created_by` | `uuid` | sim |  |  |  |
| 10 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| agent_keys_agent_key_key | UNIQUE | `UNIQUE (agent_key)` |  |  | sim |
| agent_keys_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| agent_keys_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| agent_keys_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.dlp_incidents | dlp_incidents_agent_key_id_fkey | {agent_key_id} | SET NULL |
| public.edge_function_logs | edge_function_logs_agent_key_id_fkey | {agent_key_id} | NO ACTION |
| public.employee_devices | employee_devices_agent_key_id_fkey | {agent_key_id} | SET NULL |
| public.live_view_sessions | live_view_sessions_agent_id_fkey | {agent_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| agent_keys_agent_key_key | btree | {agent_key} | sim | sim |  | `CREATE UNIQUE INDEX agent_keys_agent_key_key ON public.agent_keys USING btree (agent_key)` |
| agent_keys_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX agent_keys_pkey ON public.agent_keys USING btree (id)` |
| idx_agent_keys_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_agent_keys_company_id ON public.agent_keys USING btree (company_id)` |


## Policies (RLS)

### `Admins can delete agent keys`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert agent keys`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update agent keys`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view agent keys`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Users can view own company agent keys`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
