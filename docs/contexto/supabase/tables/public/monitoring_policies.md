# public.monitoring_policies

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `version` | `text` | não |  |  |  |
| 4 | `collected_items` | `text[]` | não | `'{}'::text[]` |  |  |
| 5 | `published` | `boolean` | não | `false` |  |  |
| 6 | `published_at` | `timestamp with time zone` | sim |  |  |  |
| 7 | `published_by` | `uuid` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| monitoring_policies_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id)` | NO ACTION | NO ACTION | sim |
| monitoring_policies_company_id_version_key | UNIQUE | `UNIQUE (company_id, version)` |  |  | sim |
| monitoring_policies_id_company_id_version_key | UNIQUE | `UNIQUE (id, company_id, version)` |  |  | sim |
| monitoring_policies_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| monitoring_policies_published_by_fkey | FOREIGN KEY | `FOREIGN KEY (published_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| monitoring_policies_version_nao_vazia | CHECK | `CHECK (length(btrim(version)) > 0)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.monitoring_policy_consents | monitoring_policy_consents_politica_fk | {company_id,policy_id,policy_version} | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| monitoring_policies_company_id_version_key | btree | {company_id,version} | sim | sim |  | `CREATE UNIQUE INDEX monitoring_policies_company_id_version_key ON public.monitoring_policies USING btree (company_id, version)` |
| monitoring_policies_empresa_idx | btree | {company_id,published_at} | não | sim |  | `CREATE INDEX monitoring_policies_empresa_idx ON public.monitoring_policies USING btree (company_id, published_at DESC NULLS LAST)` |
| monitoring_policies_id_company_id_version_key | btree | {id,company_id,version} | sim | sim |  | `CREATE UNIQUE INDEX monitoring_policies_id_company_id_version_key ON public.monitoring_policies USING btree (id, company_id, version)` |
| monitoring_policies_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX monitoring_policies_pkey ON public.monitoring_policies USING btree (id)` |


## Policies (RLS)

### `monitoring_policies_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `monitoring_policies_select_empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| monitoring_policies_protege_conteudo | BEFORE | UPDATE | ROW | enabled | public.monitoring_policies_protege_conteudo |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
