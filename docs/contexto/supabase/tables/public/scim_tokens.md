# public.scim_tokens

> Token Bearer para o endpoint SCIM 2.0. Apenas o SHA-256 e guardado; o valor cru aparece uma vez.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `label` | `text` | não |  |  |  |
| 4 | `token_hash` | `text` | não |  |  |  |
| 5 | `token_prefix` | `text` | não |  |  | Primeiros caracteres do token, para o admin identificar qual token revogar. |
| 6 | `scopes` | `text[]` | não | `ARRAY['users'::text, 'groups'::text]` |  |  |
| 7 | `created_by` | `uuid` | sim |  |  |  |
| 8 | `last_used_at` | `timestamp with time zone` | sim |  |  |  |
| 9 | `expires_at` | `timestamp with time zone` | sim |  |  |  |
| 10 | `revoked_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| scim_tokens_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| scim_tokens_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| scim_tokens_token_hash_key | UNIQUE | `UNIQUE (token_hash)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_scim_tokens_company | btree | {company_id} | não | sim | `(revoked_at IS NULL)` | `CREATE INDEX idx_scim_tokens_company ON public.scim_tokens USING btree (company_id) WHERE (revoked_at IS NULL)` |
| scim_tokens_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX scim_tokens_pkey ON public.scim_tokens USING btree (id)` |
| scim_tokens_token_hash_key | btree | {token_hash} | sim | sim |  | `CREATE UNIQUE INDEX scim_tokens_token_hash_key ON public.scim_tokens USING btree (token_hash)` |


## Policies (RLS)

### `Admins view company SCIM tokens`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
