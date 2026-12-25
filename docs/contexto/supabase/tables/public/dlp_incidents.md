# public.dlp_incidents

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
| 3 | `policy_id` | `uuid` | sim |  |  |  |
| 4 | `classifier_code` | `text` | sim |  |  |  |
| 5 | `source_type` | `text` | não |  |  |  |
| 6 | `action_taken` | `text` | não |  |  |  |
| 7 | `severity` | `text` | não | `'medium'::text` |  |  |
| 8 | `employee_name` | `text` | sim |  |  |  |
| 9 | `device_name` | `text` | sim |  |  |  |
| 10 | `agent_key_id` | `uuid` | sim |  |  |  |
| 11 | `app_name` | `text` | sim |  |  |  |
| 12 | `window_title` | `text` | sim |  |  |  |
| 13 | `match_count` | `integer` | não | `1` |  |  |
| 14 | `match_summary` | `text` | sim |  |  |  |
| 15 | `evidence_url` | `text` | sim |  |  |  |
| 16 | `metadata` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 17 | `detected_at` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dlp_incidents_action_taken_check | CHECK | `CHECK (action_taken = ANY (ARRAY['alert'::text, 'redact'::text, 'block'::text]))` |  |  | sim |
| dlp_incidents_agent_key_id_fkey | FOREIGN KEY | `FOREIGN KEY (agent_key_id) REFERENCES agent_keys(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dlp_incidents_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| dlp_incidents_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| dlp_incidents_policy_id_fkey | FOREIGN KEY | `FOREIGN KEY (policy_id) REFERENCES dlp_policies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dlp_incidents_severity_check | CHECK | `CHECK (severity = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |
| dlp_incidents_source_type_check | CHECK | `CHECK (source_type = ANY (ARRAY['clipboard'::text, 'screenshot'::text, 'file'::text, 'email'::text, 'upload'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.dlp_redaction_log | dlp_redaction_log_incident_id_fkey | {incident_id} | SET NULL |
| public.file_transfers | file_transfers_dlp_incident_id_fkey | {dlp_incident_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dlp_incidents_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dlp_incidents_pkey ON public.dlp_incidents USING btree (id)` |
| idx_dlp_incidents_company_time | btree | {company_id,detected_at} | não | sim |  | `CREATE INDEX idx_dlp_incidents_company_time ON public.dlp_incidents USING btree (company_id, detected_at DESC)` |
| idx_dlp_incidents_severity | btree | {company_id,severity,detected_at} | não | sim |  | `CREATE INDEX idx_dlp_incidents_severity ON public.dlp_incidents USING btree (company_id, severity, detected_at DESC)` |


## Policies (RLS)

### `Admins update company incidents`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `Admins view company incidents`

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
| trg_siem_dispatch_dlp_incident | AFTER | INSERT | ROW | enabled | public.enqueue_siem_event |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
