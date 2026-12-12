# public.keystroke_logs_partitioned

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
| usada por views | public.all_keystroke_logs |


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
| keystroke_logs_partitioned_pkey | PRIMARY KEY | `PRIMARY KEY (id, recorded_at)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_keystroke_logs_part_employee | btree | {employee_name} | não | sim |  | `CREATE INDEX idx_keystroke_logs_part_employee ON ONLY public.keystroke_logs_partitioned USING btree (employee_name)` |
| idx_keystroke_logs_part_recorded | btree | {recorded_at} | não | sim |  | `CREATE INDEX idx_keystroke_logs_part_recorded ON ONLY public.keystroke_logs_partitioned USING btree (recorded_at)` |
| keystroke_logs_partitioned_pkey | btree | {id,recorded_at} | sim | sim |  | `CREATE UNIQUE INDEX keystroke_logs_partitioned_pkey ON ONLY public.keystroke_logs_partitioned USING btree (id, recorded_at)` |


## Policies (RLS)

### `Admins can insert keystroke logs partitioned`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view keystroke logs partitioned`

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
