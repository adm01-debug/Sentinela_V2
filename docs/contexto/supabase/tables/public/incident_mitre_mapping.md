# public.incident_mitre_mapping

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
| 2 | `incident_type` | `text` | não |  |  |  |
| 3 | `incident_id` | `uuid` | sim |  |  |  |
| 4 | `technique_id` | `text` | não |  |  |  |
| 5 | `confidence` | `numeric` | não | `0.5` |  |  |
| 6 | `company_id` | `uuid` | sim |  |  |  |
| 7 | `metadata` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| incident_mitre_mapping_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| incident_mitre_mapping_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| incident_mitre_mapping_technique_id_fkey | FOREIGN KEY | `FOREIGN KEY (technique_id) REFERENCES mitre_techniques(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_incident_mitre_incident | btree | {incident_id} | não | sim |  | `CREATE INDEX idx_incident_mitre_incident ON public.incident_mitre_mapping USING btree (incident_id)` |
| idx_incident_mitre_technique | btree | {technique_id} | não | sim |  | `CREATE INDEX idx_incident_mitre_technique ON public.incident_mitre_mapping USING btree (technique_id)` |
| incident_mitre_mapping_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX incident_mitre_mapping_pkey ON public.incident_mitre_mapping USING btree (id)` |


## Policies (RLS)

### `Admins manage incident MITRE mappings`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users view incident MITRE mappings in their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
