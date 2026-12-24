# public.plan_change_requests

> Solicitacoes de mudanca de plano criadas em /settings/billing e triadas pelo admin.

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
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `requested_plan` | `text` | não |  |  |  |
| 5 | `current_plan` | `text` | sim |  |  |  |
| 6 | `notes` | `text` | sim |  |  |  |
| 7 | `status` | `text` | não | `'pending'::text` |  |  |
| 8 | `admin_notes` | `text` | sim |  |  |  |
| 9 | `reviewed_by` | `uuid` | sim |  |  |  |
| 10 | `reviewed_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| plan_change_requests_admin_notes_check | CHECK | `CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 1000)` |  |  | sim |
| plan_change_requests_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| plan_change_requests_notes_check | CHECK | `CHECK (notes IS NULL OR char_length(notes) <= 1000)` |  |  | sim |
| plan_change_requests_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| plan_change_requests_requested_plan_check | CHECK | `CHECK (requested_plan = ANY (ARRAY['free'::text, 'starter'::text, 'professional'::text, 'enterprise'::text]))` |  |  | sim |
| plan_change_requests_reviewed_by_fkey | FOREIGN KEY | `FOREIGN KEY (reviewed_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| plan_change_requests_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'contacted'::text, 'approved'::text, 'rejected'::text, 'cancelled'::text]))` |  |  | sim |
| plan_change_requests_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| plan_change_requests_pending_uniq | btree | {user_id} | sim | sim | `(status = 'pending'::text)` | `CREATE UNIQUE INDEX plan_change_requests_pending_uniq ON public.plan_change_requests USING btree (user_id) WHERE (status = 'pending'::text)` |
| plan_change_requests_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX plan_change_requests_pkey ON public.plan_change_requests USING btree (id)` |
| plan_change_requests_status_created_idx | btree | {status,created_at} | não | sim |  | `CREATE INDEX plan_change_requests_status_created_idx ON public.plan_change_requests USING btree (status, created_at DESC)` |


## Policies (RLS)

### `Admins can manage plan requests`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users can cancel own pending plan requests`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((user_id = auth.uid()) AND (status = 'pending'::text))` |
| WITH CHECK | `((user_id = auth.uid()) AND (status = 'cancelled'::text))` |

### `Users can create own plan requests`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `((user_id = auth.uid()) AND (status = 'pending'::text) AND (reviewed_by IS NULL) AND (reviewed_at IS NULL))` |

### `Users can view own plan requests`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_id = auth.uid())` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_plan_change_requests_aplica_plano | AFTER | UPDATE | ROW | enabled | public.aplicar_plano_aprovado |
| trg_plan_change_requests_updated_at | BEFORE | UPDATE | ROW | enabled | public.touch_plan_change_requests_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
