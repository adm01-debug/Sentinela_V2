# public.reports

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
| 3 | `type` | `text` | não |  |  |  |
| 4 | `status` | `text` | não | `'pending'::text` |  |  |
| 5 | `file_url` | `text` | sim |  |  |  |
| 6 | `error_message` | `text` | sim |  |  |  |
| 7 | `requested_by` | `uuid` | sim | `auth.uid()` |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| reports_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| reports_requested_by_fkey | FOREIGN KEY | `FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| reports_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'generating'::text, 'completed'::text, 'failed'::text]))` |  |  | sim |
| reports_type_check | CHECK | `CHECK (type = ANY (ARRAY['productivity'::text, 'violations'::text, 'attendance'::text, 'summary'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_reports_created | btree | {created_at} | não | sim |  | `CREATE INDEX idx_reports_created ON public.reports USING btree (created_at DESC)` |
| idx_reports_requested_by | btree | {requested_by} | não | sim |  | `CREATE INDEX idx_reports_requested_by ON public.reports USING btree (requested_by)` |
| reports_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX reports_pkey ON public.reports USING btree (id)` |


## Policies (RLS)

### `Admins can manage reports`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users can view own reports`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(requested_by = auth.uid())` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
