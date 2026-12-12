# public.sso_identity_providers

> Provedor de identidade (SAML 2.0 ou OIDC) configurado por empresa para login federado.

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
| 3 | `name` | `text` | não |  |  |  |
| 4 | `protocol` | `text` | não |  |  |  |
| 5 | `entity_id` | `text` | sim |  |  | Entity ID / SP identifier enviado ao IdP no SAML AuthnRequest. |
| 6 | `acs_url` | `text` | sim |  |  | Assertion Consumer Service URL que o IdP usa para devolver a assercao. |
| 7 | `idp_metadata_url` | `text` | sim |  |  |  |
| 8 | `idp_metadata_xml` | `text` | sim |  |  |  |
| 9 | `idp_certificate` | `text` | sim |  |  |  |
| 10 | `issuer_url` | `text` | sim |  |  |  |
| 11 | `client_id` | `text` | sim |  |  |  |
| 12 | `client_secret_ref` | `text` | sim |  |  | Referencia ao segredo do cliente OIDC guardado em secret do Supabase (nunca o valor). |
| 13 | `scopes` | `text` | não | `'openid email profile'::text` |  |  |
| 14 | `domains` | `text[]` | não | `'{}'::text[]` |  | Dominios de e-mail roteados para este IdP (ex.: {cliente.com.br}). |
| 15 | `default_role` | `text` | não | `'user'::text` |  |  |
| 16 | `auto_provision` | `boolean` | não | `true` |  |  |
| 17 | `default_company_role` | `text` | sim |  |  |  |
| 18 | `attribute_mapping` | `jsonb` | não | `'{}'::jsonb` |  | Mapa claim/atributo do IdP -> campo do Sentinela (email, full_name, department, company_role). |
| 19 | `is_active` | `boolean` | não | `true` |  |  |
| 20 | `created_by` | `uuid` | sim |  |  |  |
| 21 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 22 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| sso_identity_providers_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| sso_identity_providers_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| sso_identity_providers_protocol_check | CHECK | `CHECK (protocol = ANY (ARRAY['saml'::text, 'oidc'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.profiles | profiles_idp_id_fkey | {idp_id} | SET NULL |
| public.sso_group_role_mappings | sso_group_role_mappings_provider_id_fkey | {provider_id} | CASCADE |
| public.sso_provider_domains | sso_provider_domains_provider_id_fkey | {provider_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_sso_identity_providers_company | btree | {company_id,is_active} | não | sim |  | `CREATE INDEX idx_sso_identity_providers_company ON public.sso_identity_providers USING btree (company_id, is_active)` |
| sso_identity_providers_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX sso_identity_providers_pkey ON public.sso_identity_providers USING btree (id)` |


## Policies (RLS)

### `Admins manage company SSO providers`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_sso_sync_provider_domains | AFTER | INSERT OR UPDATE | ROW | enabled | public.sso_sync_provider_domains |


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
