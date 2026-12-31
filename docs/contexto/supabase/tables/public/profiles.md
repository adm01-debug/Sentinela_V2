# public.profiles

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
| 1 | `id` | `uuid` | não |  |  |  |
| 2 | `email` | `text` | não |  |  |  |
| 3 | `full_name` | `text` | sim |  |  |  |
| 4 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `external_id` | `text` | sim |  |  | ID do usuario no IdP. Chave de idempotencia do SCIM: sem ela o IdP recria o usuario a cada sync. |
| 7 | `idp_id` | `uuid` | sim |  |  |  |
| 8 | `provisioned_by` | `text` | não | `'manual'::text` |  | Origem do cadastro: manual, saml/oidc (JIT no primeiro login) ou scim (push do IdP). |
| 9 | `department` | `text` | sim |  |  |  |
| 10 | `last_sso_login_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `deprovisioned_at` | `timestamp with time zone` | sim |  |  | Preenchido quando o IdP desativa o usuario (SCIM active=false). Preserva o historico em vez de apagar. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| profiles_id_fkey | FOREIGN KEY | `FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| profiles_idp_id_fkey | FOREIGN KEY | `FOREIGN KEY (idp_id) REFERENCES sso_identity_providers(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| profiles_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| profiles_provisioned_by_check | CHECK | `CHECK (provisioned_by = ANY (ARRAY['manual'::text, 'saml'::text, 'oidc'::text, 'scim'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| profiles_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id)` |
| uq_profiles_idp_external_id | btree | {idp_id,external_id} | sim | sim | `((external_id IS NOT NULL) AND (idp_id IS NOT NULL))` | `CREATE UNIQUE INDEX uq_profiles_idp_external_id ON public.profiles USING btree (idp_id, external_id) WHERE ((external_id IS NOT NULL) AND (idp_id IS NOT NULL))` |


## Policies (RLS)

### `Users can update own profile`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(auth.uid() = id)` |
| WITH CHECK |  |

### `Users can view own profile`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(auth.uid() = id)` |
| WITH CHECK |  |

### `profiles_select_escopo`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((auth.uid() = id) OR ((EXISTS ( SELECT 1    FROM user_roles ur   WHERE ((ur.user_id = auth.uid()) AND ((ur.role)::text = ANY (ARRAY['admin'::text, 'Admin'::text]))))) AND (get_user_company_id(id) IS NOT NULL) AND (get_user_company_id(id) = get_user_company_id(auth.uid()))))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| audit_profiles | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_trigger_func |
| update_profiles_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
