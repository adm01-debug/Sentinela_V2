# public.employee_schedules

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
| 3 | `schedule_id` | `uuid` | não |  |  |  |
| 4 | `effective_from` | `date` | não | `CURRENT_DATE` |  |  |
| 5 | `effective_until` | `date` | sim |  |  |  |
| 6 | `assigned_by` | `uuid` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_schedules_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_schedules_employee_id_schedule_id_effective_from_key | UNIQUE | `UNIQUE (employee_id, schedule_id, effective_from)` |  |  | sim |
| employee_schedules_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| employee_schedules_schedule_id_fkey | FOREIGN KEY | `FOREIGN KEY (schedule_id) REFERENCES work_schedules(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_schedules_employee_id_schedule_id_effective_from_key | btree | {employee_id,schedule_id,effective_from} | sim | sim |  | `CREATE UNIQUE INDEX employee_schedules_employee_id_schedule_id_effective_from_key ON public.employee_schedules USING btree (employee_id, schedule_id, effective_from)` |
| employee_schedules_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employee_schedules_pkey ON public.employee_schedules USING btree (id)` |


## Policies (RLS)

### `Admins can delete employee schedules`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert employee schedules`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update employee schedules`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view employee schedules`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| audit_employee_schedules | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_trigger_func |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
