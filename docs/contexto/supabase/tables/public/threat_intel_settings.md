# public.threat_intel_settings

> Collection TAXII 2.1 por empresa. Desligado por padrao: ligar e decisao do admin.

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
| 1 | `company_id` | `uuid` | não |  |  |  |
| 2 | `collection_id` | `text` | não |  |  |  |
| 3 | `collection_alias` | `text` | não | `'Sentinela'::text` |  |  |
| 4 | `collection_descricao` | `text` | não | `'Violacoes de compliance convertidas em indicadores STIX 2.1.'::text` |  |  |
| 5 | `dias_padrao` | `integer` | não | `30` |  |  |
| 6 | `compartilhamento_ativo` | `boolean` | não | `false` |  |  |
| 7 | `atualizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `atualizado_por` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| threat_intel_settings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| threat_intel_settings_dias_padrao_check | CHECK | `CHECK (dias_padrao >= 1 AND dias_padrao <= 365)` |  |  | sim |
| threat_intel_settings_pkey | PRIMARY KEY | `PRIMARY KEY (company_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| threat_intel_settings_pkey | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX threat_intel_settings_pkey ON public.threat_intel_settings USING btree (company_id)` |


## Policies (RLS)

### `threat_intel_settings_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `threat_intel_settings_update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `threat_intel_settings_upsert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
