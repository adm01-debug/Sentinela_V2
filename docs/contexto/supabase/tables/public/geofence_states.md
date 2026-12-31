# public.geofence_states

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `employee_id` | `uuid` | não |  |  |  |
| 2 | `device_id` | `text` | não |  |  |  |
| 3 | `geofence_id` | `uuid` | não |  |  |  |
| 4 | `is_inside` | `boolean` | não | `false` |  |  |
| 5 | `last_checked` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| geofence_states_pkey | PRIMARY KEY | `PRIMARY KEY (employee_id, device_id, geofence_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| geofence_states_pkey | btree | {employee_id,device_id,geofence_id} | sim | sim |  | `CREATE UNIQUE INDEX geofence_states_pkey ON public.geofence_states USING btree (employee_id, device_id, geofence_id)` |
| idx_geofence_states_geofence_id | btree | {geofence_id} | não | sim |  | `CREATE INDEX idx_geofence_states_geofence_id ON public.geofence_states USING btree (geofence_id)` |


## Policies (RLS)

### `Admins can manage geofence_states`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Escopo de empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(EXISTS ( SELECT 1    FROM geofences g   WHERE ((g.id = geofence_states.geofence_id) AND ((g.company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), g.company_id), false)))))` |
| WITH CHECK |  |

### `Service role full access on geofence_states`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING | `true` |
| WITH CHECK | `true` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
