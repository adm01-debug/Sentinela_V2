# public.employee_devices

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `device_name` | `text` | não |  |  |  |
| 4 | `device_type` | `text` | sim | `'desktop'::text` |  |  |
| 5 | `agent_key_id` | `uuid` | sim |  |  |  |
| 6 | `is_primary` | `boolean` | sim | `false` |  |  |
| 7 | `assigned_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_devices_agent_key_id_fkey | FOREIGN KEY | `FOREIGN KEY (agent_key_id) REFERENCES agent_keys(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| employee_devices_employee_id_device_name_key | UNIQUE | `UNIQUE (employee_id, device_name)` |  |  | sim |
| employee_devices_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_devices_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_devices_employee_id_device_name_key | btree | {employee_id,device_name} | sim | sim |  | `CREATE UNIQUE INDEX employee_devices_employee_id_device_name_key ON public.employee_devices USING btree (employee_id, device_name)` |
| employee_devices_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employee_devices_pkey ON public.employee_devices USING btree (id)` |
| idx_employee_devices_employee_id | btree | {employee_id} | não | sim |  | `CREATE INDEX idx_employee_devices_employee_id ON public.employee_devices USING btree (employee_id)` |


## Policies (RLS)

### `Admins can delete employee devices`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert employee devices`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update employee devices`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view employee devices`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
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
