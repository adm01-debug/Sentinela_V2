# public.employee_geofences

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


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `geofence_id` | `uuid` | não |  |  |  |
| 4 | `assigned_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `assigned_by` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_geofences_assigned_by_fkey | FOREIGN KEY | `FOREIGN KEY (assigned_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| employee_geofences_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_geofences_employee_id_geofence_id_key | UNIQUE | `UNIQUE (employee_id, geofence_id)` |  |  | sim |
| employee_geofences_geofence_id_fkey | FOREIGN KEY | `FOREIGN KEY (geofence_id) REFERENCES geofences(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_geofences_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_geofences_employee_id_geofence_id_key | btree | {employee_id,geofence_id} | sim | sim |  | `CREATE UNIQUE INDEX employee_geofences_employee_id_geofence_id_key ON public.employee_geofences USING btree (employee_id, geofence_id)` |
| employee_geofences_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employee_geofences_pkey ON public.employee_geofences USING btree (id)` |
| idx_employee_geofences_geofence | btree | {geofence_id} | não | sim |  | `CREATE INDEX idx_employee_geofences_geofence ON public.employee_geofences USING btree (geofence_id)` |


## Policies (RLS)

### `Admin can manage employee_geofences`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `View employee_geofences in own company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = employee_geofences.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
