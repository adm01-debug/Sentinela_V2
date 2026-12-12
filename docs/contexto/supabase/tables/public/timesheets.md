# public.timesheets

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
| 3 | `period_type` | `text` | não | `'weekly'::text` |  |  |
| 4 | `period_start` | `date` | não |  |  |  |
| 5 | `period_end` | `date` | não |  |  |  |
| 6 | `total_hours` | `numeric` | sim | `0` |  |  |
| 7 | `regular_hours` | `numeric` | sim | `0` |  |  |
| 8 | `overtime_hours` | `numeric` | sim | `0` |  |  |
| 9 | `break_hours` | `numeric` | sim | `0` |  |  |
| 10 | `status` | `text` | não | `'pending'::text` |  |  |
| 11 | `approved_by` | `uuid` | sim |  |  |  |
| 12 | `approved_at` | `timestamp with time zone` | sim |  |  |  |
| 13 | `notes` | `text` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| timesheets_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| timesheets_employee_id_period_start_period_end_key | UNIQUE | `UNIQUE (employee_id, period_start, period_end)` |  |  | sim |
| timesheets_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_timesheets_employee | btree | {employee_id} | não | sim |  | `CREATE INDEX idx_timesheets_employee ON public.timesheets USING btree (employee_id)` |
| idx_timesheets_period | btree | {period_start,period_end} | não | sim |  | `CREATE INDEX idx_timesheets_period ON public.timesheets USING btree (period_start, period_end)` |
| idx_timesheets_status | btree | {status} | não | sim |  | `CREATE INDEX idx_timesheets_status ON public.timesheets USING btree (status)` |
| timesheets_employee_id_period_start_period_end_key | btree | {employee_id,period_start,period_end} | sim | sim |  | `CREATE UNIQUE INDEX timesheets_employee_id_period_start_period_end_key ON public.timesheets USING btree (employee_id, period_start, period_end)` |
| timesheets_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX timesheets_pkey ON public.timesheets USING btree (id)` |


## Policies (RLS)

### `Admins can delete timesheets`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert timesheets`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update timesheets`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `View timesheets in own company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = timesheets.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
