# public.recording_sessions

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
| 3 | `employee_id` | `uuid` | sim |  |  |  |
| 4 | `employee_name` | `text` | não |  |  |  |
| 5 | `device` | `text` | sim |  |  |  |
| 6 | `device_id` | `uuid` | sim |  |  |  |
| 7 | `started_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `ended_at` | `timestamp with time zone` | sim |  |  |  |
| 9 | `duration_seconds` | `integer` | não | `0` |  |  |
| 10 | `total_bytes` | `bigint` | não | `0` |  |  |
| 11 | `chunk_count` | `integer` | não | `0` |  |  |
| 12 | `status` | `text` | não | `'recording'::text` |  |  |
| 13 | `reason` | `text` | sim |  |  |  |
| 14 | `authorized_by` | `uuid` | sim |  |  |  |
| 15 | `consent_acknowledged` | `boolean` | não | `false` |  |  |
| 16 | `expires_at` | `timestamp with time zone` | sim |  |  |  |
| 17 | `error_summary` | `text` | sim |  |  |  |
| 18 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 20 | `consent_accepted_at` | `timestamp with time zone` | sim |  |  | Instante em que o colaborador aceitou o termo de gravacao nesta estacao. |
| 21 | `consent_signer_name` | `text` | sim |  |  | Nome digitado por quem aceitou o termo de gravacao nesta estacao. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| recording_sessions_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| recording_sessions_device_id_fkey | FOREIGN KEY | `FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| recording_sessions_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| recording_sessions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| recording_sessions_status_check | CHECK | `CHECK (status = ANY (ARRAY['recording'::text, 'completed'::text, 'failed'::text, 'expired'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.file_transfers | file_transfers_recording_session_id_fkey | {recording_session_id} | SET NULL |
| public.recording_chunks | recording_chunks_session_id_fkey | {session_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_recording_sessions_company_started | btree | {company_id,started_at} | não | sim |  | `CREATE INDEX idx_recording_sessions_company_started ON public.recording_sessions USING btree (company_id, started_at DESC)` |
| idx_recording_sessions_employee | btree | {employee_id,started_at} | não | sim |  | `CREATE INDEX idx_recording_sessions_employee ON public.recording_sessions USING btree (employee_id, started_at DESC)` |
| idx_recording_sessions_employee_name | btree | {employee_name} | não | sim |  | `CREATE INDEX idx_recording_sessions_employee_name ON public.recording_sessions USING btree (employee_name)` |
| idx_recording_sessions_expires | btree | {expires_at} | não | sim | `(expires_at IS NOT NULL)` | `CREATE INDEX idx_recording_sessions_expires ON public.recording_sessions USING btree (expires_at) WHERE (expires_at IS NOT NULL)` |
| idx_recording_sessions_status | btree | {status} | não | sim | `(status = 'recording'::text)` | `CREATE INDEX idx_recording_sessions_status ON public.recording_sessions USING btree (status) WHERE (status = 'recording'::text)` |
| recording_sessions_company_started_idx | btree | {company_id,started_at} | não | sim |  | `CREATE INDEX recording_sessions_company_started_idx ON public.recording_sessions USING btree (company_id, started_at DESC)` |
| recording_sessions_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX recording_sessions_pkey ON public.recording_sessions USING btree (id)` |
| recording_sessions_sem_aceite_idx | btree | {started_at} | não | sim | `(consent_acknowledged = false)` | `CREATE INDEX recording_sessions_sem_aceite_idx ON public.recording_sessions USING btree (started_at DESC) WHERE (consent_acknowledged = false)` |
| recording_sessions_status_expires_idx | btree | {status,expires_at} | não | sim |  | `CREATE INDEX recording_sessions_status_expires_idx ON public.recording_sessions USING btree (status, expires_at)` |


## Policies (RLS)

### `recording_sessions_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `recording_sessions_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_recording_sessions_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
