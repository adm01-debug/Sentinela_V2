# public.keystroke_logs_partitioned_2026_07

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
| partição de | public.keystroke_logs_partitioned |
| bound | `FOR VALUES FROM ('2026-07-01 00:00:00+00') TO ('2026-08-01 00:00:00+00')` |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `keystrokes_count` | `integer` | não | `0` |  |  |
| 4 | `active_time_seconds` | `integer` | não | `0` |  |  |
| 5 | `idle_time_seconds` | `integer` | não | `0` |  |  |
| 6 | `app_name` | `text` | sim |  |  |  |
| 7 | `device` | `text` | sim |  |  |  |
| 8 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| keystroke_logs_partitioned_2026_07_pkey | PRIMARY KEY | `PRIMARY KEY (id, recorded_at)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| keystroke_logs_partitioned_2026_07_employee_name_idx | btree | {employee_name} | não | sim |  | `CREATE INDEX keystroke_logs_partitioned_2026_07_employee_name_idx ON public.keystroke_logs_partitioned_2026_07 USING btree (employee_name)` |
| keystroke_logs_partitioned_2026_07_pkey | btree | {id,recorded_at} | sim | sim |  | `CREATE UNIQUE INDEX keystroke_logs_partitioned_2026_07_pkey ON public.keystroke_logs_partitioned_2026_07 USING btree (id, recorded_at)` |
| keystroke_logs_partitioned_2026_07_recorded_at_idx | btree | {recorded_at} | não | sim |  | `CREATE INDEX keystroke_logs_partitioned_2026_07_recorded_at_idx ON public.keystroke_logs_partitioned_2026_07 USING btree (recorded_at)` |


## Policies (RLS)

### `Admins can insert keystroke_logs_partitioned_2026_07`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view keystroke_logs_partitioned_2026_07`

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
