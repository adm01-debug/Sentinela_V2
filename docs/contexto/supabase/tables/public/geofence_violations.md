# public.geofence_violations

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device` | `text` | sim |  |  |  |
| 4 | `latitude` | `double precision` | não |  |  |  |
| 5 | `longitude` | `double precision` | não |  |  |  |
| 6 | `detected_address` | `text` | sim |  |  |  |
| 7 | `nearest_geofence_id` | `uuid` | sim |  |  |  |
| 8 | `distance_meters` | `integer` | sim |  |  |  |
| 9 | `action_taken` | `text` | sim | `'alert'::text` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| geofence_violations_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| geofence_violations_nearest_geofence_id_fkey | FOREIGN KEY | `FOREIGN KEY (nearest_geofence_id) REFERENCES geofences(id)` | NO ACTION | NO ACTION | sim |
| geofence_violations_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| geofence_violations_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX geofence_violations_pkey ON public.geofence_violations USING btree (id)` |
| idx_geofence_violations_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_geofence_violations_company_id ON public.geofence_violations USING btree (company_id)` |
| idx_geofence_violations_created_at | btree | {created_at} | não | sim |  | `CREATE INDEX idx_geofence_violations_created_at ON public.geofence_violations USING btree (created_at DESC)` |


## Policies (RLS)

### `Admins can insert geofence violations`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view geofence violations`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Escopo de empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | RESTRICTIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_funcionario |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
