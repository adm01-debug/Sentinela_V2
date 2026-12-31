# public.attendance_records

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
| 3 | `date` | `date` | não |  |  |  |
| 4 | `scheduled_start` | `time without time zone` | sim |  |  |  |
| 5 | `scheduled_end` | `time without time zone` | sim |  |  |  |
| 6 | `actual_start` | `timestamp with time zone` | sim |  |  |  |
| 7 | `actual_end` | `timestamp with time zone` | sim |  |  |  |
| 8 | `status` | `text` | não | `'present'::text` |  |  |
| 9 | `late_minutes` | `integer` | sim | `0` |  |  |
| 10 | `early_departure_minutes` | `integer` | sim | `0` |  |  |
| 11 | `overtime_minutes` | `integer` | sim | `0` |  |  |
| 12 | `total_worked_minutes` | `integer` | sim | `0` |  |  |
| 13 | `notes` | `text` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| attendance_records_employee_id_date_key | UNIQUE | `UNIQUE (employee_id, date)` |  |  | sim |
| attendance_records_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| attendance_records_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| attendance_records_employee_id_date_key | btree | {employee_id,date} | sim | sim |  | `CREATE UNIQUE INDEX attendance_records_employee_id_date_key ON public.attendance_records USING btree (employee_id, date)` |
| attendance_records_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX attendance_records_pkey ON public.attendance_records USING btree (id)` |
| idx_attendance_employee_date | btree | {employee_id,date} | não | sim |  | `CREATE INDEX idx_attendance_employee_date ON public.attendance_records USING btree (employee_id, date)` |
| idx_attendance_records_date | btree | {date} | não | sim |  | `CREATE INDEX idx_attendance_records_date ON public.attendance_records USING btree (date DESC)` |


## Policies (RLS)

### `Admins can delete attendance`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert attendance`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update attendance`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `View attendance in own company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = attendance_records.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
