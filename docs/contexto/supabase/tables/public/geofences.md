# public.geofences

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
| 2 | `name` | `text` | não |  |  |  |
| 3 | `description` | `text` | sim |  |  |  |
| 4 | `latitude` | `double precision` | não |  |  |  |
| 5 | `longitude` | `double precision` | não |  |  |  |
| 6 | `radius_meters` | `integer` | não | `100` |  |  |
| 7 | `address` | `text` | sim |  |  |  |
| 8 | `is_active` | `boolean` | não | `true` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `created_by` | `uuid` | sim |  |  |  |
| 12 | `company_id` | `uuid` | sim |  |  |  |
| 13 | `type` | `text` | sim | `'circle'::text` |  |  |
| 14 | `geometry` | `jsonb` | sim |  |  |  |
| 15 | `color` | `text` | sim | `'#3b82f6'::text` |  |  |
| 16 | `restricted` | `boolean` | sim | `false` |  |  |
| 17 | `required` | `boolean` | sim | `false` |  |  |
| 18 | `points_count` | `integer` | sim | `0` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| geofences_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| geofences_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| geofences_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| geofences_type_check | CHECK | `CHECK (type = ANY (ARRAY['circle'::text, 'polygon'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.employee_geofences | employee_geofences_geofence_id_fkey | {geofence_id} | CASCADE |
| public.geofence_violations | geofence_violations_nearest_geofence_id_fkey | {nearest_geofence_id} | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| geofences_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX geofences_pkey ON public.geofences USING btree (id)` |
| idx_geofences_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_geofences_company_id ON public.geofences USING btree (company_id)` |


## Policies (RLS)

### `Admin can manage geofences`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users can view own company geofences`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| audit_geofences | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_trigger_func |
| update_geofences_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
