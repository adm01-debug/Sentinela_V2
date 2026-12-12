# public.productivity_logs_partitioned_2026_03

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
| partição de | public.productivity_logs_partitioned |
| bound | `FOR VALUES FROM ('2026-03-01') TO ('2026-04-01')` |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `productive_time_seconds` | `integer` | não | `0` |  |  |
| 4 | `unproductive_time_seconds` | `integer` | não | `0` |  |  |
| 5 | `neutral_time_seconds` | `integer` | não | `0` |  |  |
| 6 | `apps_used` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 7 | `device` | `text` | sim |  |  |  |
| 8 | `recorded_date` | `date` | não | `CURRENT_DATE` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| productivity_logs_partitioned_2026_03_pkey | PRIMARY KEY | `PRIMARY KEY (id, recorded_date)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| productivity_logs_partitioned_2026_03_employee_name_idx | btree | {employee_name} | não | sim |  | `CREATE INDEX productivity_logs_partitioned_2026_03_employee_name_idx ON public.productivity_logs_partitioned_2026_03 USING btree (employee_name)` |
| productivity_logs_partitioned_2026_03_pkey | btree | {id,recorded_date} | sim | sim |  | `CREATE UNIQUE INDEX productivity_logs_partitioned_2026_03_pkey ON public.productivity_logs_partitioned_2026_03 USING btree (id, recorded_date)` |
| productivity_logs_partitioned_2026_03_recorded_date_idx | btree | {recorded_date} | não | sim |  | `CREATE INDEX productivity_logs_partitioned_2026_03_recorded_date_idx ON public.productivity_logs_partitioned_2026_03 USING btree (recorded_date)` |


## Policies (RLS)

### `Admins can insert productivity_logs_partitioned_2026_03`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view productivity_logs_partitioned_2026_03`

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
