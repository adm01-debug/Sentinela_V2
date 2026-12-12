# public.mobile_activity_logs_partitioned

| propriedade | valor |
|---|---|
| tipo | partitioned |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |
| chave de partição | `RANGE (recorded_at)` |
| usada por views | public.all_mobile_activity_logs |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `activity_type` | `text` | não |  |  |  |
| 4 | `app_name` | `text` | sim |  |  |  |
| 5 | `duration_seconds` | `integer` | sim |  |  |  |
| 6 | `latitude` | `numeric` | sim |  |  |  |
| 7 | `longitude` | `numeric` | sim |  |  |  |
| 8 | `device_id` | `uuid` | sim |  |  |  |
| 9 | `metadata` | `jsonb` | sim |  |  |  |
| 10 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| mobile_activity_logs_partitioned_pkey | PRIMARY KEY | `PRIMARY KEY (id, recorded_at)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_mobile_activity_part_employee | btree | {employee_name} | não | sim |  | `CREATE INDEX idx_mobile_activity_part_employee ON ONLY public.mobile_activity_logs_partitioned USING btree (employee_name)` |
| idx_mobile_activity_part_recorded | btree | {recorded_at} | não | sim |  | `CREATE INDEX idx_mobile_activity_part_recorded ON ONLY public.mobile_activity_logs_partitioned USING btree (recorded_at)` |
| mobile_activity_logs_partitioned_pkey | btree | {id,recorded_at} | sim | sim |  | `CREATE UNIQUE INDEX mobile_activity_logs_partitioned_pkey ON ONLY public.mobile_activity_logs_partitioned USING btree (id, recorded_at)` |


## Policies (RLS)

### `Admins can insert mobile activity logs partitioned`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view mobile activity logs partitioned`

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
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
