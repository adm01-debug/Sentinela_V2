# public.devices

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
| 3 | `device_type` | `text` | não | `'desktop'::text` |  |  |
| 4 | `ip_address` | `text` | sim |  |  |  |
| 5 | `mac_address` | `text` | sim |  |  |  |
| 6 | `os_name` | `text` | sim |  |  |  |
| 7 | `os_version` | `text` | sim |  |  |  |
| 8 | `agent_version` | `text` | sim |  |  |  |
| 9 | `employee_id` | `uuid` | sim |  |  |  |
| 10 | `company_id` | `uuid` | sim |  |  |  |
| 11 | `is_active` | `boolean` | não | `true` |  |  |
| 12 | `last_seen` | `timestamp with time zone` | sim |  |  |  |
| 13 | `first_seen` | `timestamp with time zone` | sim | `now()` |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| devices_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| devices_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| devices_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.file_transfers | file_transfers_device_id_fkey | {device_id} | SET NULL |
| public.recording_sessions | recording_sessions_device_id_fkey | {device_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| devices_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX devices_pkey ON public.devices USING btree (id)` |
| idx_devices_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_devices_company_id ON public.devices USING btree (company_id)` |
| idx_devices_employee_id | btree | {employee_id} | não | sim |  | `CREATE INDEX idx_devices_employee_id ON public.devices USING btree (employee_id)` |
| idx_devices_is_active | btree | {is_active} | não | sim |  | `CREATE INDEX idx_devices_is_active ON public.devices USING btree (is_active)` |
| idx_devices_last_seen | btree | {last_seen} | não | sim |  | `CREATE INDEX idx_devices_last_seen ON public.devices USING btree (last_seen DESC)` |


## Policies (RLS)

### `Admins can delete devices`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert devices`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update devices`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view devices`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Users can view own company devices`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_devices_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
