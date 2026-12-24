# public.edr_consoles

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `fornecedor` | `text` | não |  |  |  |
| 4 | `nome` | `text` | não |  |  |  |
| 5 | `endpoint` | `text` | não |  |  |  |
| 6 | `credenciais_cifradas` | `text` | sim |  |  |  |
| 7 | `config` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 8 | `permite_isolamento` | `boolean` | não | `false` |  |  |
| 9 | `ativo` | `boolean` | não | `true` |  |  |
| 10 | `pausado_ate` | `timestamp with time zone` | sim |  |  |  |
| 11 | `falhas_consecutivas` | `integer` | não | `0` |  |  |
| 12 | `ultimo_sucesso_em` | `timestamp with time zone` | sim |  |  |  |
| 13 | `ultimo_erro` | `text` | sim |  |  |  |
| 14 | `ultimo_erro_em` | `timestamp with time zone` | sim |  |  |  |
| 15 | `dias_retroativos` | `integer` | não | `7` |  |  |
| 16 | `criado_por` | `uuid` | sim |  |  |  |
| 17 | `criado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `atualizado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| edr_consoles_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| edr_consoles_dias_retroativos_check | CHECK | `CHECK (dias_retroativos >= 1 AND dias_retroativos <= 90)` |  |  | sim |
| edr_consoles_empresa_fornecedor_unico | UNIQUE | `UNIQUE (company_id, fornecedor, nome)` |  |  | sim |
| edr_consoles_fornecedor_check | CHECK | `CHECK (fornecedor = ANY (ARRAY['crowdstrike'::text, 'sentinelone'::text, 'defender'::text]))` |  |  | sim |
| edr_consoles_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.edr_acoes | edr_acoes_console_id_fkey | {console_id} | SET NULL |
| public.edr_deteccoes | edr_deteccoes_console_id_fkey | {console_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| edr_consoles_empresa_fornecedor_unico | btree | {company_id,fornecedor,nome} | sim | sim |  | `CREATE UNIQUE INDEX edr_consoles_empresa_fornecedor_unico ON public.edr_consoles USING btree (company_id, fornecedor, nome)` |
| edr_consoles_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX edr_consoles_pkey ON public.edr_consoles USING btree (id)` |
| idx_edr_consoles_empresa | btree | {company_id} | não | sim | `(ativo = true)` | `CREATE INDEX idx_edr_consoles_empresa ON public.edr_consoles USING btree (company_id) WHERE (ativo = true)` |


## Policies (RLS)

### `edr_consoles_delete`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `edr_consoles_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `edr_consoles_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `edr_consoles_update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |


Grants por coluna:

| coluna | role | privilégios |
|---|---|---|
| ativo | authenticated | SELECT |
| atualizado_em | authenticated | SELECT |
| company_id | authenticated | SELECT |
| config | authenticated | SELECT |
| criado_em | authenticated | SELECT |
| dias_retroativos | authenticated | SELECT |
| endpoint | authenticated | SELECT |
| falhas_consecutivas | authenticated | SELECT |
| fornecedor | authenticated | SELECT |
| id | authenticated | SELECT |
| nome | authenticated | SELECT |
| pausado_ate | authenticated | SELECT |
| permite_isolamento | authenticated | SELECT |
| ultimo_erro | authenticated | SELECT |
| ultimo_erro_em | authenticated | SELECT |
| ultimo_sucesso_em | authenticated | SELECT |
