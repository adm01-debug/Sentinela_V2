# public.dlp_policies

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `name` | `text` | não |  |  |  |
| 4 | `description` | `text` | sim |  |  |  |
| 5 | `classifier_id` | `uuid` | sim |  |  |  |
| 6 | `custom_pattern` | `text` | sim |  |  |  |
| 7 | `keywords` | `text[]` | sim |  |  |  |
| 8 | `severity` | `text` | não | `'medium'::text` |  |  |
| 9 | `action` | `text` | não | `'alert'::text` |  |  |
| 10 | `scope` | `text[]` | não | `ARRAY['clipboard'::text, 'screenshot'::text]` |  |  |
| 11 | `is_active` | `boolean` | não | `true` |  |  |
| 12 | `created_by` | `uuid` | sim |  |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dlp_policies_action_check | CHECK | `CHECK (action = ANY (ARRAY['alert'::text, 'redact'::text, 'block'::text]))` |  |  | sim |
| dlp_policies_classifier_id_fkey | FOREIGN KEY | `FOREIGN KEY (classifier_id) REFERENCES dlp_classifiers(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dlp_policies_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| dlp_policies_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| dlp_policies_severity_check | CHECK | `CHECK (severity = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.dlp_incidents | dlp_incidents_policy_id_fkey | {policy_id} | SET NULL |
| public.file_transfers | file_transfers_dlp_policy_id_fkey | {dlp_policy_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dlp_policies_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dlp_policies_pkey ON public.dlp_policies USING btree (id)` |
| idx_dlp_policies_company_active | btree | {company_id,is_active} | não | sim |  | `CREATE INDEX idx_dlp_policies_company_active ON public.dlp_policies USING btree (company_id, is_active)` |


## Policies (RLS)

### `Admins manage company policies`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `Admins view company policies`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_dlp_policies_updated | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
