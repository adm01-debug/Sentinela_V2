# public.mobile_devices

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | sim |
| replica identity | full |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device_id` | `text` | não |  |  |  |
| 4 | `device_model` | `text` | sim |  |  |  |
| 5 | `os_type` | `text` | não |  |  |  |
| 6 | `os_version` | `text` | sim |  |  |  |
| 7 | `app_version` | `text` | sim |  |  |  |
| 8 | `push_token` | `text` | sim |  |  |  |
| 9 | `last_location_lat` | `numeric(10,8)` | sim |  |  |  |
| 10 | `last_location_lng` | `numeric(11,8)` | sim |  |  |  |
| 11 | `last_seen_at` | `timestamp with time zone` | sim |  |  |  |
| 12 | `is_active` | `boolean` | não | `true` |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| mobile_devices_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| mobile_devices_device_id_key | UNIQUE | `UNIQUE (device_id)` |  |  | sim |
| mobile_devices_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.mobile_activity_logs | mobile_activity_logs_device_id_fkey | {device_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_mobile_devices_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_mobile_devices_company_id ON public.mobile_devices USING btree (company_id)` |
| mobile_devices_device_id_key | btree | {device_id} | sim | sim |  | `CREATE UNIQUE INDEX mobile_devices_device_id_key ON public.mobile_devices USING btree (device_id)` |
| mobile_devices_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX mobile_devices_pkey ON public.mobile_devices USING btree (id)` |


## Policies (RLS)

### `Admins can manage mobile devices`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view mobile devices`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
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
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_funcionario |
| update_mobile_devices_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
