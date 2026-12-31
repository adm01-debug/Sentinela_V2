# public.employee_status

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `status` | `text` | não | `'offline'::text` |  |  |
| 4 | `current_task` | `text` | sim |  |  |  |
| 5 | `current_project` | `text` | sim |  |  |  |
| 6 | `last_activity_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 7 | `clock_in_at` | `timestamp with time zone` | sim |  |  |  |
| 8 | `total_today_minutes` | `numeric` | sim | `0` |  |  |
| 9 | `idle_minutes` | `numeric` | sim | `0` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_status_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_status_employee_id_key | UNIQUE | `UNIQUE (employee_id)` |  |  | sim |
| employee_status_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_status_employee_id_key | btree | {employee_id} | sim | sim |  | `CREATE UNIQUE INDEX employee_status_employee_id_key ON public.employee_status USING btree (employee_id)` |
| employee_status_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employee_status_pkey ON public.employee_status USING btree (id)` |
| idx_employee_status_status | btree | {status} | não | sim |  | `CREATE INDEX idx_employee_status_status ON public.employee_status USING btree (status)` |


## Policies (RLS)

### `Admins can delete employee_status`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert employee_status`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update employee_status`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `View employee_status in own company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = employee_status.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
