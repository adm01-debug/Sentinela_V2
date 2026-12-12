# public.time_entries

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
| 3 | `project_id` | `uuid` | sim |  |  |  |
| 4 | `task_id` | `uuid` | sim |  |  |  |
| 5 | `clock_in` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `clock_out` | `timestamp with time zone` | sim |  |  |  |
| 7 | `duration_minutes` | `numeric` | sim |  |  |  |
| 8 | `break_minutes` | `numeric` | sim | `0` |  |  |
| 9 | `notes` | `text` | sim |  |  |  |
| 10 | `is_manual` | `boolean` | sim | `false` |  |  |
| 11 | `status` | `text` | não | `'active'::text` |  |  |
| 12 | `created_by` | `uuid` | sim |  |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| time_entries_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| time_entries_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| time_entries_project_id_fkey | FOREIGN KEY | `FOREIGN KEY (project_id) REFERENCES projects(id)` | NO ACTION | NO ACTION | sim |
| time_entries_task_id_fkey | FOREIGN KEY | `FOREIGN KEY (task_id) REFERENCES tasks(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_time_entries_clock_in | btree | {clock_in} | não | sim |  | `CREATE INDEX idx_time_entries_clock_in ON public.time_entries USING btree (clock_in)` |
| idx_time_entries_employee | btree | {employee_id} | não | sim |  | `CREATE INDEX idx_time_entries_employee ON public.time_entries USING btree (employee_id)` |
| idx_time_entries_employee_clock_in | btree | {employee_id,clock_in} | não | sim |  | `CREATE INDEX idx_time_entries_employee_clock_in ON public.time_entries USING btree (employee_id, clock_in DESC)` |
| idx_time_entries_project | btree | {project_id} | não | sim |  | `CREATE INDEX idx_time_entries_project ON public.time_entries USING btree (project_id)` |
| time_entries_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX time_entries_pkey ON public.time_entries USING btree (id)` |


## Policies (RLS)

### `Admins can delete time_entries`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert time_entries`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update time_entries`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `View time_entries in own company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = time_entries.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
