# public.dsar_requests

> Pedidos do titular dos dados (LGPD art. 18). due_at nasce com o prazo legal de 15 dias; a triagem e do admin em /admin/dsar.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `requested_by` | `uuid` | sim |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `subject_email` | `text` | não |  |  |  |
| 5 | `subject_name` | `text` | sim |  |  |  |
| 6 | `employee_id` | `uuid` | sim |  |  |  |
| 7 | `request_type` | `text` | não |  |  |  |
| 8 | `details` | `text` | sim |  |  |  |
| 9 | `status` | `text` | não | `'pending'::text` |  |  |
| 10 | `resolution_notes` | `text` | sim |  |  |  |
| 11 | `evidence_ref` | `text` | sim |  |  |  |
| 12 | `handled_by` | `uuid` | sim |  |  |  |
| 13 | `handled_at` | `timestamp with time zone` | sim |  |  |  |
| 14 | `due_at` | `timestamp with time zone` | não | `(now() + '15 days'::interval)` |  |  |
| 15 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dsar_requests_atendido_datado | CHECK | `CHECK ((status <> ALL (ARRAY['fulfilled'::text, 'rejected'::text])) OR handled_at IS NOT NULL)` |  |  | sim |
| dsar_requests_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dsar_requests_details_check | CHECK | `CHECK (details IS NULL OR char_length(details) <= 2000)` |  |  | sim |
| dsar_requests_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dsar_requests_evidence_ref_check | CHECK | `CHECK (evidence_ref IS NULL OR char_length(evidence_ref) <= 500)` |  |  | sim |
| dsar_requests_handled_by_fkey | FOREIGN KEY | `FOREIGN KEY (handled_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dsar_requests_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| dsar_requests_recusa_justificada | CHECK | `CHECK (status <> 'rejected'::text OR resolution_notes IS NOT NULL AND btrim(resolution_notes) <> ''::text)` |  |  | sim |
| dsar_requests_request_type_check | CHECK | `CHECK (request_type = ANY (ARRAY['access'::text, 'portability'::text, 'erasure'::text, 'rectification'::text, 'objection'::text]))` |  |  | sim |
| dsar_requests_requested_by_fkey | FOREIGN KEY | `FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| dsar_requests_resolution_notes_check | CHECK | `CHECK (resolution_notes IS NULL OR char_length(resolution_notes) <= 2000)` |  |  | sim |
| dsar_requests_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'in_progress'::text, 'fulfilled'::text, 'rejected'::text, 'cancelled'::text]))` |  |  | sim |
| dsar_requests_subject_email_check | CHECK | `CHECK (char_length(subject_email) >= 3 AND char_length(subject_email) <= 320)` |  |  | sim |
| dsar_requests_subject_name_check | CHECK | `CHECK (subject_name IS NULL OR char_length(subject_name) <= 200)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dsar_requests_open_uniq | btree | {request_type} | sim | sim | `(status = ANY (ARRAY['pending'::text, 'in_progress'::text]))` | `CREATE UNIQUE INDEX dsar_requests_open_uniq ON public.dsar_requests USING btree (lower(subject_email), request_type) WHERE (status = ANY (ARRAY['pending'::text, 'in_progress'::text]))` |
| dsar_requests_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dsar_requests_pkey ON public.dsar_requests USING btree (id)` |
| dsar_requests_requested_by_idx | btree | {requested_by,created_at} | não | sim |  | `CREATE INDEX dsar_requests_requested_by_idx ON public.dsar_requests USING btree (requested_by, created_at DESC)` |
| dsar_requests_status_due_idx | btree | {status,due_at} | não | sim |  | `CREATE INDEX dsar_requests_status_due_idx ON public.dsar_requests USING btree (status, due_at)` |


## Policies (RLS)

### `Admins manage dsar requests`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users cancel own open dsar requests`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((requested_by = auth.uid()) AND (status = ANY (ARRAY['pending'::text, 'in_progress'::text])))` |
| WITH CHECK | `((requested_by = auth.uid()) AND (status = 'cancelled'::text))` |

### `Users create own dsar requests`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `((requested_by = auth.uid()) AND (status = 'pending'::text) AND (handled_by IS NULL) AND (handled_at IS NULL))` |

### `Users view own dsar requests`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_dsar_requests_updated_at | BEFORE | UPDATE | ROW | enabled | public.touch_dsar_requests_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
