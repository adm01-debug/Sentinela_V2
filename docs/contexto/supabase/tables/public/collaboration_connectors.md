# public.collaboration_connectors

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
| 3 | `provider` | `text` | não |  |  |  |
| 4 | `label` | `text` | sim |  |  |  |
| 5 | `secret_ref` | `text` | sim |  |  | Nome do secret (Vault/edge env). O token em si nunca e gravado nesta tabela. |
| 6 | `enabled` | `boolean` | não | `true` |  |  |
| 7 | `last_sync_at` | `timestamp with time zone` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| collaboration_connectors_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| collaboration_connectors_company_id_provider_label_key | UNIQUE | `UNIQUE (company_id, provider, label)` |  |  | sim |
| collaboration_connectors_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| collaboration_connectors_provider_check | CHECK | `CHECK (provider = ANY (ARRAY['slack'::text, 'teams'::text, 'jira'::text, 'salesforce'::text, 'o365'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.collaboration_events | collaboration_events_connector_id_fkey | {connector_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| collaboration_connectors_company_id_provider_label_key | btree | {company_id,provider,label} | sim | sim |  | `CREATE UNIQUE INDEX collaboration_connectors_company_id_provider_label_key ON public.collaboration_connectors USING btree (company_id, provider, label)` |
| collaboration_connectors_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX collaboration_connectors_pkey ON public.collaboration_connectors USING btree (id)` |


## Policies (RLS)

### `collaboration_connectors_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `collaboration_connectors_select`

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
| collaboration_connectors_touch | BEFORE | UPDATE | ROW | enabled | public.collaboration_touch |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
