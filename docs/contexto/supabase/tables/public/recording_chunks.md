# public.recording_chunks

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
| 2 | `session_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `sequence` | `integer` | não |  |  |  |
| 5 | `started_at` | `timestamp with time zone` | não |  |  |  |
| 6 | `duration_seconds` | `integer` | não | `60` |  |  |
| 7 | `storage_path` | `text` | não |  |  |  |
| 8 | `mime_type` | `text` | não | `'video/webm'::text` |  |  |
| 9 | `size_bytes` | `bigint` | não | `0` |  |  |
| 10 | `sha256` | `text` | sim |  |  |  |
| 11 | `app_name` | `text` | sim |  |  |  |
| 12 | `window_title` | `text` | sim |  |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| recording_chunks_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| recording_chunks_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| recording_chunks_session_id_fkey | FOREIGN KEY | `FOREIGN KEY (session_id) REFERENCES recording_sessions(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| recording_chunks_session_id_sequence_key | UNIQUE | `UNIQUE (session_id, sequence)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_recording_chunks_session_seq | btree | {session_id,sequence} | não | sim |  | `CREATE INDEX idx_recording_chunks_session_seq ON public.recording_chunks USING btree (session_id, sequence)` |
| idx_recording_chunks_started | btree | {started_at} | não | sim |  | `CREATE INDEX idx_recording_chunks_started ON public.recording_chunks USING btree (started_at DESC)` |
| recording_chunks_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX recording_chunks_pkey ON public.recording_chunks USING btree (id)` |
| recording_chunks_session_id_sequence_key | btree | {session_id,sequence} | sim | sim |  | `CREATE UNIQUE INDEX recording_chunks_session_id_sequence_key ON public.recording_chunks USING btree (session_id, sequence)` |
| recording_chunks_session_sequence_key | btree | {session_id,sequence} | sim | sim |  | `CREATE UNIQUE INDEX recording_chunks_session_sequence_key ON public.recording_chunks USING btree (session_id, sequence)` |


## Policies (RLS)

### `recording_chunks_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `recording_chunks_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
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
