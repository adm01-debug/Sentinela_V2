# public.live_view_audit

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
| 3 | `company_id` | `uuid` | não |  |  |  |
| 4 | `event` | `text` | não |  |  |  |
| 5 | `payload` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| live_view_audit_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| live_view_audit_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| live_view_audit_session_id_fkey | FOREIGN KEY | `FOREIGN KEY (session_id) REFERENCES live_view_sessions(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_lva_company | btree | {company_id,created_at} | não | sim |  | `CREATE INDEX idx_lva_company ON public.live_view_audit USING btree (company_id, created_at DESC)` |
| idx_lva_session | btree | {session_id,created_at} | não | sim |  | `CREATE INDEX idx_lva_session ON public.live_view_audit USING btree (session_id, created_at)` |
| live_view_audit_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX live_view_audit_pkey ON public.live_view_audit USING btree (id)` |


## Policies (RLS)

### `Admins view audit in their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `Authenticated in company insert audit`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `user_in_company(auth.uid(), company_id)` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
