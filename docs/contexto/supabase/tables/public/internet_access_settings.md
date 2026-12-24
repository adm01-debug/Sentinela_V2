# public.internet_access_settings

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
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `access_level` | `text` | não | `'full'::text` |  |  |
| 4 | `allowed_sites` | `text[]` | sim | `'{}'::text[]` |  |  |
| 5 | `blocked_sites` | `text[]` | sim | `'{}'::text[]` |  |  |
| 6 | `allowed_categories` | `text[]` | sim | `'{}'::text[]` |  |  |
| 7 | `blocked_categories` | `text[]` | sim | `'{}'::text[]` |  |  |
| 8 | `bandwidth_limit_mbps` | `integer` | sim |  |  |  |
| 9 | `active_hours_start` | `time without time zone` | sim |  |  |  |
| 10 | `active_hours_end` | `time without time zone` | sim |  |  |  |
| 11 | `notes` | `text` | sim |  |  |  |
| 12 | `updated_by` | `uuid` | sim |  |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| internet_access_settings_access_level_check | CHECK | `CHECK (access_level = ANY (ARRAY['restricted'::text, 'partial'::text, 'full'::text]))` |  |  | sim |
| internet_access_settings_employee_name_key | UNIQUE | `UNIQUE (employee_name)` |  |  | sim |
| internet_access_settings_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| internet_access_settings_updated_by_fkey | FOREIGN KEY | `FOREIGN KEY (updated_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| internet_access_settings_employee_name_key | btree | {employee_name} | sim | sim |  | `CREATE UNIQUE INDEX internet_access_settings_employee_name_key ON public.internet_access_settings USING btree (employee_name)` |
| internet_access_settings_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX internet_access_settings_pkey ON public.internet_access_settings USING btree (id)` |


## Policies (RLS)

### `Admins can manage internet settings`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view internet settings`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_internet_access_settings_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
