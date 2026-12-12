# public.sso_provider_domains

> Dominios de e-mail por IdP. RLS habilitada; leitura so pelo admin da propria empresa.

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
| 1 | `domain` | `text` | não |  |  |  |
| 2 | `provider_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | não |  |  |  |
| 4 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| sso_provider_domains_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| sso_provider_domains_lowercase | CHECK | `CHECK (domain = lower(domain))` |  |  | sim |
| sso_provider_domains_pkey | PRIMARY KEY | `PRIMARY KEY (domain)` |  |  | sim |
| sso_provider_domains_provider_id_fkey | FOREIGN KEY | `FOREIGN KEY (provider_id) REFERENCES sso_identity_providers(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_sso_provider_domains_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_sso_provider_domains_company ON public.sso_provider_domains USING btree (company_id)` |
| sso_provider_domains_pkey | btree | {domain} | sim | sim |  | `CREATE UNIQUE INDEX sso_provider_domains_pkey ON public.sso_provider_domains USING btree (domain)` |


## Policies (RLS)

### `Admins view company SSO domains`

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
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
