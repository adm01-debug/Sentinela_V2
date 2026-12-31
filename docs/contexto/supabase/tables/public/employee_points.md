# public.employee_points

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
| 3 | `total_points` | `integer` | não | `0` |  |  |
| 4 | `level` | `integer` | não | `1` |  |  |
| 5 | `experience` | `integer` | não | `0` |  |  |
| 6 | `current_streak` | `integer` | não | `0` |  |  |
| 7 | `longest_streak` | `integer` | não | `0` |  |  |
| 8 | `last_activity_date` | `date` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_points_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_points_employee_id_key | UNIQUE | `UNIQUE (employee_id)` |  |  | sim |
| employee_points_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_points_employee_id_key | btree | {employee_id} | sim | sim |  | `CREATE UNIQUE INDEX employee_points_employee_id_key ON public.employee_points USING btree (employee_id)` |
| employee_points_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employee_points_pkey ON public.employee_points USING btree (id)` |
| idx_employee_points_employee | btree | {employee_id} | não | sim |  | `CREATE INDEX idx_employee_points_employee ON public.employee_points USING btree (employee_id)` |


## Policies (RLS)

### `Admins can manage employee points`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view employee points`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `employee_points_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |
| WITH CHECK |  |

### `employee_points_write_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_employee_points_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
