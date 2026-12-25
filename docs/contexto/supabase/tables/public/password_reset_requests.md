# public.password_reset_requests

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
| 2 | `user_email` | `text` | não |  |  |  |
| 3 | `user_name` | `text` | sim |  |  |  |
| 4 | `reason` | `text` | sim |  |  |  |
| 5 | `status` | `text` | não | `'pending'::text` |  |  |
| 6 | `requested_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `reviewed_at` | `timestamp with time zone` | sim |  |  |  |
| 8 | `reviewed_by` | `uuid` | sim |  |  |  |
| 9 | `reviewer_notes` | `text` | sim |  |  |  |
| 10 | `ip_address` | `text` | sim |  |  |  |
| 11 | `user_agent` | `text` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| password_reset_requests_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| password_reset_requests_status_check | CHECK | `CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_password_reset_email | btree | {user_email} | não | sim |  | `CREATE INDEX idx_password_reset_email ON public.password_reset_requests USING btree (user_email)` |
| idx_password_reset_status | btree | {status} | não | sim |  | `CREATE INDEX idx_password_reset_status ON public.password_reset_requests USING btree (status)` |
| password_reset_requests_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX password_reset_requests_pkey ON public.password_reset_requests USING btree (id)` |


## Policies (RLS)

### `Admins can delete password reset requests`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can update password reset requests`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view password reset requests`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Anyone can request password reset`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {anon,authenticated} |
| USING |  |
| WITH CHECK | `((user_email IS NOT NULL) AND ((length(user_email) >= 3) AND (length(user_email) <= 320)) AND (user_email ~~ '%_@_%'::text))` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | INSERT, SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
