# public.violation_disputes

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `violation_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | não |  |  |  |
| 4 | `employee_name` | `text` | não |  |  |  |
| 5 | `submitted_by` | `uuid` | sim |  |  |  |
| 6 | `submitter_type` | `text` | não | `'employee'::text` |  |  |
| 7 | `reason` | `text` | não |  |  |  |
| 8 | `category` | `text` | não |  |  |  |
| 9 | `evidence_urls` | `text[]` | sim | `ARRAY[]::text[]` |  |  |
| 10 | `status` | `text` | não | `'pending'::text` |  |  |
| 11 | `resolution_notes` | `text` | sim |  |  |  |
| 12 | `resolved_by` | `uuid` | sim |  |  |  |
| 13 | `resolved_at` | `timestamp with time zone` | sim |  |  |  |
| 14 | `signature_sha256` | `text` | sim |  |  |  |
| 15 | `submitter_ip` | `text` | sim |  |  |  |
| 16 | `submitter_device` | `text` | sim |  |  |  |
| 17 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| violation_disputes_category_check | CHECK | `CHECK (category = ANY (ARRAY['false_positive'::text, 'misclassified'::text, 'context_missing'::text, 'policy_unclear'::text, 'technical_error'::text, 'other'::text]))` |  |  | sim |
| violation_disputes_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| violation_disputes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| violation_disputes_resolved_by_fkey | FOREIGN KEY | `FOREIGN KEY (resolved_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| violation_disputes_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'under_review'::text, 'approved'::text, 'rejected'::text, 'withdrawn'::text]))` |  |  | sim |
| violation_disputes_submitted_by_fkey | FOREIGN KEY | `FOREIGN KEY (submitted_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| violation_disputes_submitter_type_check | CHECK | `CHECK (submitter_type = ANY (ARRAY['employee'::text, 'manager'::text, 'admin'::text]))` |  |  | sim |
| violation_disputes_violation_id_fkey | FOREIGN KEY | `FOREIGN KEY (violation_id) REFERENCES security_violations(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_violation_disputes_company_status | btree | {company_id,status} | não | sim |  | `CREATE INDEX idx_violation_disputes_company_status ON public.violation_disputes USING btree (company_id, status)` |
| idx_violation_disputes_created | btree | {created_at} | não | sim |  | `CREATE INDEX idx_violation_disputes_created ON public.violation_disputes USING btree (created_at DESC)` |
| idx_violation_disputes_created_at | btree | {created_at} | não | sim |  | `CREATE INDEX idx_violation_disputes_created_at ON public.violation_disputes USING btree (created_at DESC)` |
| idx_violation_disputes_employee | btree | {employee_name} | não | sim |  | `CREATE INDEX idx_violation_disputes_employee ON public.violation_disputes USING btree (employee_name)` |
| idx_violation_disputes_open_sla | btree | {created_at} | não | sim | `(status = ANY (ARRAY['pending'::text, 'under_review'::text]))` | `CREATE INDEX idx_violation_disputes_open_sla ON public.violation_disputes USING btree (created_at) WHERE (status = ANY (ARRAY['pending'::text, 'under_review'::text]))` |
| idx_violation_disputes_resolved_at | btree | {resolved_at} | não | sim | `(resolved_at IS NOT NULL)` | `CREATE INDEX idx_violation_disputes_resolved_at ON public.violation_disputes USING btree (resolved_at) WHERE (resolved_at IS NOT NULL)` |
| idx_violation_disputes_status_created_at | btree | {status,created_at} | não | sim |  | `CREATE INDEX idx_violation_disputes_status_created_at ON public.violation_disputes USING btree (status, created_at DESC)` |
| idx_violation_disputes_violation | btree | {violation_id} | não | sim |  | `CREATE INDEX idx_violation_disputes_violation ON public.violation_disputes USING btree (violation_id)` |
| violation_disputes_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX violation_disputes_pkey ON public.violation_disputes USING btree (id)` |


## Policies (RLS)

### `Admins can update disputes`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `Company members can create disputes`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `user_in_company(auth.uid(), company_id)` |

### `Company members can view disputes`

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
| trg_sync_violation_dispute_status | AFTER | INSERT OR UPDATE | ROW | enabled | public.sync_violation_dispute_status |
| update_violation_disputes_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
