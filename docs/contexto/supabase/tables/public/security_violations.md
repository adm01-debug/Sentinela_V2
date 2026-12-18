# public.security_violations

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 6 |
| realtime (publication) | sim |
| replica identity | full |
| vem de extensão | não |
| usada por views | public.violations |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `policy_name` | `text` | não |  |  |  |
| 4 | `violation_type` | `text` | não |  |  |  |
| 5 | `severity` | `text` | não | `'medium'::text` |  |  |
| 6 | `description` | `text` | sim |  |  |  |
| 7 | `device` | `text` | sim |  |  |  |
| 8 | `ip_address` | `text` | sim |  |  |  |
| 9 | `read` | `boolean` | não | `false` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `screenshot_url` | `text` | sim |  |  |  |
| 12 | `location` | `text` | sim |  |  |  |
| 13 | `notified_employee` | `boolean` | sim | `false` |  |  |
| 14 | `notified_admin` | `boolean` | sim | `false` |  |  |
| 15 | `status` | `text` | não | `'open'::text` |  |  |
| 16 | `assigned_to` | `uuid` | sim |  |  |  |
| 17 | `resolved_at` | `timestamp with time zone` | sim |  |  |  |
| 18 | `resolved_by` | `uuid` | sim |  |  |  |
| 19 | `company_id` | `uuid` | sim |  |  |  |
| 20 | `resolution_notes` | `text` | sim |  |  |  |
| 21 | `employee_notified_at` | `timestamp with time zone` | sim |  |  |  |
| 22 | `employee_acknowledged_at` | `timestamp with time zone` | sim |  |  |  |
| 23 | `employee_ack_reason` | `text` | sim |  |  |  |
| 24 | `employee_ack_signature` | `text` | sim |  |  |  |
| 25 | `employee_ack_ip` | `text` | sim |  |  |  |
| 26 | `employee_ack_device` | `text` | sim |  |  |  |
| 27 | `dispute_status` | `text` | sim |  |  |  |
| 28 | `source` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| security_violations_assigned_to_fkey | FOREIGN KEY | `FOREIGN KEY (assigned_to) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| security_violations_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| security_violations_dispute_status_check | CHECK | `CHECK (dispute_status IS NULL OR (dispute_status = ANY (ARRAY['pending'::text, 'under_review'::text, 'approved'::text, 'rejected'::text, 'withdrawn'::text])))` |  |  | sim |
| security_violations_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| security_violations_resolved_by_fkey | FOREIGN KEY | `FOREIGN KEY (resolved_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| security_violations_status_check | CHECK | `CHECK (status = ANY (ARRAY['open'::text, 'investigating'::text, 'resolved'::text, 'dismissed'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.file_transfers | file_transfers_violation_id_fkey | {violation_id} | SET NULL |
| public.violation_actions | violation_actions_violation_id_fkey | {violation_id} | CASCADE |
| public.violation_comments | violation_comments_violation_id_fkey | {violation_id} | CASCADE |
| public.violation_disputes | violation_disputes_violation_id_fkey | {violation_id} | CASCADE |
| public.whatsapp_message_logs | whatsapp_message_logs_violation_id_fkey | {violation_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_security_violations_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_security_violations_company_id ON public.security_violations USING btree (company_id)` |
| idx_security_violations_created_at | btree | {created_at} | não | sim |  | `CREATE INDEX idx_security_violations_created_at ON public.security_violations USING btree (created_at DESC)` |
| idx_security_violations_dispute_status | btree | {dispute_status} | não | sim | `(dispute_status IS NOT NULL)` | `CREATE INDEX idx_security_violations_dispute_status ON public.security_violations USING btree (dispute_status) WHERE (dispute_status IS NOT NULL)` |
| idx_security_violations_employee_ack | btree | {employee_acknowledged_at} | não | sim | `(employee_acknowledged_at IS NULL)` | `CREATE INDEX idx_security_violations_employee_ack ON public.security_violations USING btree (employee_acknowledged_at) WHERE (employee_acknowledged_at IS NULL)` |
| idx_security_violations_read | btree | {read} | não | sim | `(read = false)` | `CREATE INDEX idx_security_violations_read ON public.security_violations USING btree (read) WHERE (read = false)` |
| idx_security_violations_status | btree | {status} | não | sim |  | `CREATE INDEX idx_security_violations_status ON public.security_violations USING btree (status)` |
| idx_violations_status | btree | {status} | não | sim |  | `CREATE INDEX idx_violations_status ON public.security_violations USING btree (status)` |
| security_violations_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX security_violations_pkey ON public.security_violations USING btree (id)` |
| security_violations_source_idx | btree | {source} | não | sim |  | `CREATE INDEX security_violations_source_idx ON public.security_violations USING btree (source)` |


## Policies (RLS)

### `Admins can delete violations`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert violations`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update violations`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view violations`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Escopo de empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | RESTRICTIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |
| WITH CHECK |  |

### `Users can view own company violations`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_funcionario |
| trg_siem_dispatch_security_violation | AFTER | INSERT | ROW | enabled | public.enqueue_siem_event |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
