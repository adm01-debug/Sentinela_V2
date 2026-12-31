# public.dlp_redaction_log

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
| 2 | `company_id` | `uuid` | sim |  |  |  |
| 3 | `incident_id` | `uuid` | sim |  |  |  |
| 4 | `classifier_code` | `text` | não |  |  |  |
| 5 | `action` | `text` | não |  |  |  |
| 6 | `bbox_count` | `integer` | sim | `0` |  |  |
| 7 | `evidence_hash` | `text` | sim |  |  |  |
| 8 | `occurred_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dlp_redaction_log_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dlp_redaction_log_incident_id_fkey | FOREIGN KEY | `FOREIGN KEY (incident_id) REFERENCES dlp_incidents(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dlp_redaction_log_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dlp_redaction_log_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dlp_redaction_log_pkey ON public.dlp_redaction_log USING btree (id)` |
| idx_dlp_redaction_company_time | btree | {company_id,occurred_at} | não | sim |  | `CREATE INDEX idx_dlp_redaction_company_time ON public.dlp_redaction_log USING btree (company_id, occurred_at DESC)` |


## Policies (RLS)

### `Admins view company redaction log`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `Service role can insert dlp_redaction_log`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING |  |
| WITH CHECK | `true` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
