# public.live_view_sessions

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | sim |
| replica identity | full |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `agent_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | não |  |  |  |
| 4 | `requested_by` | `uuid` | não |  |  |  |
| 5 | `status` | `text` | não | `'pending'::text` |  |  |
| 6 | `consent_required` | `boolean` | não | `true` |  |  |
| 7 | `consent_granted` | `boolean` | sim |  |  |  |
| 8 | `ip` | `text` | sim |  |  |  |
| 9 | `user_agent` | `text` | sim |  |  |  |
| 10 | `started_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `ended_at` | `timestamp with time zone` | sim |  |  |  |
| 12 | `end_reason` | `text` | sim |  |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `consent_state` | `text` | não | `'pending'::text` |  |  |
| 16 | `consent_reason` | `text` | sim |  |  |  |
| 17 | `consent_decided_at` | `timestamp with time zone` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| live_view_sessions_agent_id_fkey | FOREIGN KEY | `FOREIGN KEY (agent_id) REFERENCES agent_keys(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| live_view_sessions_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| live_view_sessions_consent_state_check | CHECK | `CHECK (consent_state = ANY (ARRAY['pending'::text, 'granted'::text, 'denied'::text, 'not_required'::text, 'timeout'::text]))` |  |  | sim |
| live_view_sessions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| live_view_sessions_requested_by_fkey | FOREIGN KEY | `FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| live_view_sessions_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'ended'::text, 'denied'::text, 'error'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.live_view_audit | live_view_audit_session_id_fkey | {session_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_lvs_agent | btree | {agent_id,status} | não | sim |  | `CREATE INDEX idx_lvs_agent ON public.live_view_sessions USING btree (agent_id, status)` |
| idx_lvs_company | btree | {company_id,created_at} | não | sim |  | `CREATE INDEX idx_lvs_company ON public.live_view_sessions USING btree (company_id, created_at DESC)` |
| idx_lvs_consent_state | btree | {consent_state} | não | sim |  | `CREATE INDEX idx_lvs_consent_state ON public.live_view_sessions USING btree (consent_state)` |
| idx_lvs_requester | btree | {requested_by,created_at} | não | sim |  | `CREATE INDEX idx_lvs_requester ON public.live_view_sessions USING btree (requested_by, created_at DESC)` |
| live_view_sessions_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX live_view_sessions_pkey ON public.live_view_sessions USING btree (id)` |


## Policies (RLS)

### `Admins create sessions in their company`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `((requested_by = auth.uid()) AND user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `Admins view sessions in their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `Requester or admin updates session`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_lvs_updated | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
