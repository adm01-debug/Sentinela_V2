# public.mobile_activity_logs_partitioned_2026_09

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
| partição de | public.mobile_activity_logs_partitioned |
| bound | `FOR VALUES FROM ('2026-09-01 00:00:00+00') TO ('2026-10-01 00:00:00+00')` |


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
| mobile_activity_logs_partitioned_2026_09_pkey | PRIMARY KEY | `PRIMARY KEY (id, recorded_at)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| mobile_activity_logs_partitioned_2026_09_employee_name_idx | btree | {employee_name} | não | sim |  | `CREATE INDEX mobile_activity_logs_partitioned_2026_09_employee_name_idx ON public.mobile_activity_logs_partitioned_2026_09 USING btree (employee_name)` |
| mobile_activity_logs_partitioned_2026_09_pkey | btree | {id,recorded_at} | sim | sim |  | `CREATE UNIQUE INDEX mobile_activity_logs_partitioned_2026_09_pkey ON public.mobile_activity_logs_partitioned_2026_09 USING btree (id, recorded_at)` |
| mobile_activity_logs_partitioned_2026_09_recorded_at_idx | btree | {recorded_at} | não | sim |  | `CREATE INDEX mobile_activity_logs_partitioned_2026_09_recorded_at_idx ON public.mobile_activity_logs_partitioned_2026_09 USING btree (recorded_at)` |


## Policies (RLS)

### `Admins can insert mobile_activity_logs_partitioned_2026_09`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view mobile_activity_logs_partitioned_2026_09`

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
