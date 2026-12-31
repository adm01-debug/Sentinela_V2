# public.audit_logs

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
| 2 | `user_id` | `uuid` | sim |  |  |  |
| 3 | `user_email` | `text` | sim |  |  |  |
| 4 | `user_role` | `text` | sim |  |  |  |
| 5 | `action` | `text` | não |  |  |  |
| 6 | `entity_type` | `text` | não |  |  |  |
| 7 | `entity_id` | `text` | sim |  |  |  |
| 8 | `entity_name` | `text` | sim |  |  |  |
| 9 | `old_values` | `jsonb` | sim |  |  |  |
| 10 | `new_values` | `jsonb` | sim |  |  |  |
| 11 | `changes` | `jsonb` | sim |  |  |  |
| 12 | `ip_address` | `inet` | sim |  |  |  |
| 13 | `user_agent` | `text` | sim |  |  |  |
| 14 | `request_id` | `text` | sim |  |  |  |
| 15 | `module` | `text` | sim |  |  |  |
| 16 | `description` | `text` | sim |  |  |  |
| 17 | `severity` | `text` | sim | `'info'::text` |  |  |
| 18 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `chain_seq` | `bigint` | sim |  |  |  |
| 20 | `prev_hash` | `text` | sim |  |  |  |
| 21 | `record_hash` | `text` | sim |  |  | SHA-256 de chain_seq + prev_hash + conteudo canonico (public.audit_log_content). Confira com public.verify_audit_chain(). |
| 22 | `redacted_at` | `timestamp with time zone` | sim |  |  |  |
| 23 | `redaction_reason` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| audit_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| audit_logs_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| audit_logs_chain_seq_uniq | btree | {chain_seq} | sim | sim | `(chain_seq IS NOT NULL)` | `CREATE UNIQUE INDEX audit_logs_chain_seq_uniq ON public.audit_logs USING btree (chain_seq) WHERE (chain_seq IS NOT NULL)` |
| audit_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX audit_logs_pkey ON public.audit_logs USING btree (id)` |
| idx_audit_logs_action | btree | {action} | não | sim |  | `CREATE INDEX idx_audit_logs_action ON public.audit_logs USING btree (action)` |
| idx_audit_logs_created_at | btree | {created_at} | não | sim |  | `CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at DESC)` |
| idx_audit_logs_entity | btree | {entity_type,entity_id} | não | sim |  | `CREATE INDEX idx_audit_logs_entity ON public.audit_logs USING btree (entity_type, entity_id)` |
| idx_audit_logs_severity | btree | {severity} | não | sim | `(severity <> 'info'::text)` | `CREATE INDEX idx_audit_logs_severity ON public.audit_logs USING btree (severity) WHERE (severity <> 'info'::text)` |
| idx_audit_logs_user_id | btree | {user_id} | não | sim |  | `CREATE INDEX idx_audit_logs_user_id ON public.audit_logs USING btree (user_id)` |


## Policies (RLS)

### `Admins can view audit logs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Service role full access on audit_logs`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING | `true` |
| WITH CHECK | `true` |

### `Service role inserts audit logs`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING |  |
| WITH CHECK | `true` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_audit_logs_seal | BEFORE | INSERT | ROW | enabled | public.audit_logs_seal |
| trg_audit_logs_worm_delete | BEFORE | DELETE | ROW | enabled | public.audit_logs_worm |
| trg_audit_logs_worm_update | BEFORE | UPDATE | ROW | enabled | public.audit_logs_worm |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
