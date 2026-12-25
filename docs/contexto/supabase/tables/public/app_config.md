# public.app_config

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


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | sim |  |  |  |
| 3 | `maintenance_mode` | `boolean` | não | `false` |  |  |
| 4 | `maintenance_message` | `text` | sim |  |  |  |
| 5 | `allowed_ips` | `text[]` | sim | `'{}'::text[]` |  |  |
| 6 | `max_upload_size` | `integer` | não | `10485760` |  |  |
| 7 | `session_timeout` | `integer` | não | `3600` |  |  |
| 8 | `mfa_required` | `boolean` | não | `false` |  |  |
| 9 | `default_language` | `text` | não | `'pt-BR'::text` |  |  |
| 10 | `supported_languages` | `text[]` | não | `'{pt-BR,en,es}'::text[]` |  |  |
| 11 | `theme` | `jsonb` | não | `'{"primaryColor": "#1890ff", "secondaryColor": "#52c41a"}'::jsonb` |  |  |
| 12 | `features` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 13 | `updated_by` | `uuid` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| app_config_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| app_config_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| app_config_updated_by_fkey | FOREIGN KEY | `FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| app_config_company_uniq | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX app_config_company_uniq ON public.app_config USING btree (company_id)` |
| app_config_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX app_config_pkey ON public.app_config USING btree (id)` |


## Policies (RLS)

### `Admins can manage app config`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view app config`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (NOT (company_id IS DISTINCT FROM get_user_company_id(auth.uid()))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
