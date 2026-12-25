# public.compliance_evidence

> Situacao de cada controle NA EMPRESA. Escrita pelo admin da propria empresa.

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `control_id` | `uuid` | não |  |  |  |
| 4 | `status` | `text` | não | `'pending'::text` |  |  |
| 5 | `evidence_ref` | `text` | sim |  |  |  |
| 6 | `notes` | `text` | sim |  |  |  |
| 7 | `attested_by` | `uuid` | sim |  |  |  |
| 8 | `attested_at` | `timestamp with time zone` | sim |  |  |  |
| 9 | `expires_at` | `date` | sim |  |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| compliance_evidence_attested_by_fkey | FOREIGN KEY | `FOREIGN KEY (attested_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| compliance_evidence_company_id_control_id_key | UNIQUE | `UNIQUE (company_id, control_id)` |  |  | sim |
| compliance_evidence_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| compliance_evidence_control_id_fkey | FOREIGN KEY | `FOREIGN KEY (control_id) REFERENCES compliance_controls(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| compliance_evidence_evidence_ref_check | CHECK | `CHECK (evidence_ref IS NULL OR char_length(evidence_ref) <= 500)` |  |  | sim |
| compliance_evidence_notes_check | CHECK | `CHECK (notes IS NULL OR char_length(notes) <= 2000)` |  |  | sim |
| compliance_evidence_notes_required | CHECK | `CHECK (status <> 'not_applicable'::text OR notes IS NOT NULL AND char_length(TRIM(BOTH FROM notes)) >= 10)` |  |  | sim |
| compliance_evidence_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| compliance_evidence_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'met'::text, 'not_met'::text, 'not_applicable'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| compliance_evidence_company_id_control_id_key | btree | {company_id,control_id} | sim | sim |  | `CREATE UNIQUE INDEX compliance_evidence_company_id_control_id_key ON public.compliance_evidence USING btree (company_id, control_id)` |
| compliance_evidence_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX compliance_evidence_pkey ON public.compliance_evidence USING btree (id)` |
| idx_compliance_evidence_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_compliance_evidence_company ON public.compliance_evidence USING btree (company_id)` |
| idx_compliance_evidence_control | btree | {control_id} | não | sim |  | `CREATE INDEX idx_compliance_evidence_control ON public.compliance_evidence USING btree (control_id)` |


## Policies (RLS)

### `compliance_evidence_delete_company_admin`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `is_company_admin(company_id)` |
| WITH CHECK |  |

### `compliance_evidence_insert_company_admin`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `is_company_admin(company_id)` |

### `compliance_evidence_select_tenant`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |

### `compliance_evidence_update_company_admin`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `is_company_admin(company_id)` |
| WITH CHECK | `is_company_admin(company_id)` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_compliance_evidence_touch | BEFORE | UPDATE | ROW | enabled | public.touch_compliance_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
