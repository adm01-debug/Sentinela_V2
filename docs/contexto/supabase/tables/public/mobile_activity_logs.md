# public.mobile_activity_logs

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |
| usada por views | public.all_mobile_activity_logs |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `device_id` | `uuid` | sim |  |  |  |
| 3 | `employee_name` | `text` | não |  |  |  |
| 4 | `activity_type` | `text` | não |  |  |  |
| 5 | `app_name` | `text` | sim |  |  |  |
| 6 | `duration_seconds` | `integer` | sim |  |  |  |
| 7 | `latitude` | `numeric(10,8)` | sim |  |  |  |
| 8 | `longitude` | `numeric(11,8)` | sim |  |  |  |
| 9 | `metadata` | `jsonb` | sim |  |  |  |
| 10 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| mobile_activity_logs_device_id_fkey | FOREIGN KEY | `FOREIGN KEY (device_id) REFERENCES mobile_devices(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| mobile_activity_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| mobile_activity_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX mobile_activity_logs_pkey ON public.mobile_activity_logs USING btree (id)` |


## Policies (RLS)

### `Admins can insert mobile activity logs`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view mobile activity logs`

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
