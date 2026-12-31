# public.employee_locations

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
| 1 | `employee_id` | `uuid` | não |  |  |  |
| 2 | `device_id` | `text` | não |  |  |  |
| 3 | `latitude` | `double precision` | não |  |  |  |
| 4 | `longitude` | `double precision` | não |  |  |  |
| 5 | `accuracy` | `double precision` | sim |  |  |  |
| 6 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_locations_pkey | PRIMARY KEY | `PRIMARY KEY (employee_id, device_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_locations_pkey | btree | {employee_id,device_id} | sim | sim |  | `CREATE UNIQUE INDEX employee_locations_pkey ON public.employee_locations USING btree (employee_id, device_id)` |


## Policies (RLS)

### `Admins can view employee_locations`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Service role full access on employee_locations`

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
