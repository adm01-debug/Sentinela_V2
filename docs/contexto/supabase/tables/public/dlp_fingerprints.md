# public.dlp_fingerprints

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
| 3 | `document_name` | `text` | não |  |  |  |
| 4 | `document_type` | `text` | sim |  |  |  |
| 5 | `chunk_hash` | `text` | não |  |  |  |
| 6 | `chunk_index` | `integer` | não | `0` |  |  |
| 7 | `total_chunks` | `integer` | não | `1` |  |  |
| 8 | `severity` | `text` | não | `'high'::text` |  |  |
| 9 | `action` | `text` | não | `'block'::text` |  |  |
| 10 | `is_active` | `boolean` | não | `true` |  |  |
| 11 | `created_by` | `uuid` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dlp_fingerprints_action_check | CHECK | `CHECK (action = ANY (ARRAY['alert'::text, 'redact'::text, 'block'::text]))` |  |  | sim |
| dlp_fingerprints_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| dlp_fingerprints_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| dlp_fingerprints_severity_check | CHECK | `CHECK (severity = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dlp_fingerprints_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dlp_fingerprints_pkey ON public.dlp_fingerprints USING btree (id)` |
| idx_dlp_fingerprints_hash | btree | {company_id,chunk_hash} | não | sim |  | `CREATE INDEX idx_dlp_fingerprints_hash ON public.dlp_fingerprints USING btree (company_id, chunk_hash)` |


## Policies (RLS)

### `Admins manage company fingerprints`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `Admins view company fingerprints`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
