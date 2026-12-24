# public.collaboration_settings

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
| 1 | `company_id` | `uuid` | não |  |  |  |
| 2 | `retention_days` | `integer` | não | `180` |  |  |
| 3 | `fora_do_expediente` | `boolean` | não | `true` |  |  |
| 4 | `min_eventos_por_par` | `integer` | não | `3` |  |  |
| 5 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| collaboration_settings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| collaboration_settings_min_eventos_por_par_check | CHECK | `CHECK (min_eventos_por_par >= 1 AND min_eventos_por_par <= 1000)` |  |  | sim |
| collaboration_settings_pkey | PRIMARY KEY | `PRIMARY KEY (company_id)` |  |  | sim |
| collaboration_settings_retention_days_check | CHECK | `CHECK (retention_days >= 7 AND retention_days <= 3650)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| collaboration_settings_pkey | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX collaboration_settings_pkey ON public.collaboration_settings USING btree (company_id)` |


## Policies (RLS)

### `collaboration_settings_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `collaboration_settings_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| collaboration_settings_touch | BEFORE | UPDATE | ROW | enabled | public.collaboration_touch |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
