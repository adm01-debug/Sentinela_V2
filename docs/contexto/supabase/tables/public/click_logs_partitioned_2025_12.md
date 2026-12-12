# public.click_logs_partitioned_2025_12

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
| partição de | public.click_logs_partitioned |
| bound | `FOR VALUES FROM ('2025-12-01 00:00:00+00') TO ('2026-01-01 00:00:00+00')` |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `click_type` | `text` | não | `'left'::text` |  |  |
| 4 | `x_position` | `integer` | sim |  |  |  |
| 5 | `y_position` | `integer` | sim |  |  |  |
| 6 | `target_element` | `text` | sim |  |  |  |
| 7 | `url` | `text` | sim |  |  |  |
| 8 | `window_title` | `text` | sim |  |  |  |
| 9 | `app_name` | `text` | sim |  |  |  |
| 10 | `device` | `text` | sim |  |  |  |
| 11 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| click_logs_partitioned_2025_12_pkey | PRIMARY KEY | `PRIMARY KEY (id, recorded_at)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| click_logs_partitioned_2025_12_employee_name_idx | btree | {employee_name} | não | sim |  | `CREATE INDEX click_logs_partitioned_2025_12_employee_name_idx ON public.click_logs_partitioned_2025_12 USING btree (employee_name)` |
| click_logs_partitioned_2025_12_pkey | btree | {id,recorded_at} | sim | sim |  | `CREATE UNIQUE INDEX click_logs_partitioned_2025_12_pkey ON public.click_logs_partitioned_2025_12 USING btree (id, recorded_at)` |
| click_logs_partitioned_2025_12_recorded_at_idx | btree | {recorded_at} | não | sim |  | `CREATE INDEX click_logs_partitioned_2025_12_recorded_at_idx ON public.click_logs_partitioned_2025_12 USING btree (recorded_at)` |


## Policies (RLS)

### `Admins can insert click_logs_partitioned_2025_12`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view click_logs_partitioned_2025_12`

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
