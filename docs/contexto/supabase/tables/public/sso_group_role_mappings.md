# public.sso_group_role_mappings

> Traduz grupo do IdP (claim groups / SCIM Group) em papel do Sentinela no login e no push do SCIM.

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
| 2 | `provider_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | não |  |  |  |
| 4 | `idp_group` | `text` | não |  |  |  |
| 5 | `app_role` | `app_role` | não | `'user'::app_role` |  |  |
| 6 | `company_role` | `text` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| sso_group_role_mappings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| sso_group_role_mappings_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| sso_group_role_mappings_provider_id_fkey | FOREIGN KEY | `FOREIGN KEY (provider_id) REFERENCES sso_identity_providers(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| sso_group_role_mappings_provider_id_idp_group_key | UNIQUE | `UNIQUE (provider_id, idp_group)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| sso_group_role_mappings_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX sso_group_role_mappings_pkey ON public.sso_group_role_mappings USING btree (id)` |
| sso_group_role_mappings_provider_id_idp_group_key | btree | {provider_id,idp_group} | sim | sim |  | `CREATE UNIQUE INDEX sso_group_role_mappings_provider_id_idp_group_key ON public.sso_group_role_mappings USING btree (provider_id, idp_group)` |


## Policies (RLS)

### `Admins manage company SSO group mappings`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
