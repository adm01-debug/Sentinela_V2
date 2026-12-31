# public.edr_deteccoes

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
| 3 | `console_id` | `uuid` | sim |  |  |  |
| 4 | `fornecedor` | `text` | não |  |  |  |
| 5 | `id_externo` | `text` | não |  |  |  |
| 6 | `hostname` | `text` | não |  |  |  |
| 7 | `host_id` | `text` | sim |  |  |  |
| 8 | `severidade` | `text` | não |  |  |  |
| 9 | `titulo` | `text` | não |  |  |  |
| 10 | `tecnica_mitre` | `text` | sim |  |  |  |
| 11 | `ip_origem` | `text` | sim |  |  |  |
| 12 | `ip_destino` | `text` | sim |  |  |  |
| 13 | `ocorrida_em` | `timestamp with time zone` | não |  |  |  |
| 14 | `correlacionada` | `boolean` | não | `false` |  |  |
| 15 | `violacao_ids` | `uuid[]` | não | `'{}'::uuid[]` |  |  |
| 16 | `motivo_correlacao` | `text` | sim |  |  |  |
| 17 | `severidade_caso` | `text` | não |  |  |  |
| 18 | `bruto` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 19 | `importada_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| edr_deteccoes_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| edr_deteccoes_console_id_fkey | FOREIGN KEY | `FOREIGN KEY (console_id) REFERENCES edr_consoles(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| edr_deteccoes_fornecedor_check | CHECK | `CHECK (fornecedor = ANY (ARRAY['crowdstrike'::text, 'sentinelone'::text, 'defender'::text]))` |  |  | sim |
| edr_deteccoes_motivo_correlacao_check | CHECK | `CHECK (motivo_correlacao = ANY (ARRAY['ip'::text, 'host'::text, 'nenhuma'::text]))` |  |  | sim |
| edr_deteccoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| edr_deteccoes_severidade_caso_check | CHECK | `CHECK (severidade_caso = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |
| edr_deteccoes_severidade_check | CHECK | `CHECK (severidade = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |
| edr_deteccoes_unica_por_console | UNIQUE | `UNIQUE (company_id, fornecedor, id_externo)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| edr_deteccoes_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX edr_deteccoes_pkey ON public.edr_deteccoes USING btree (id)` |
| edr_deteccoes_unica_por_console | btree | {company_id,fornecedor,id_externo} | sim | sim |  | `CREATE UNIQUE INDEX edr_deteccoes_unica_por_console ON public.edr_deteccoes USING btree (company_id, fornecedor, id_externo)` |
| idx_edr_deteccoes_caso | btree | {company_id,severidade_caso} | não | sim | `(correlacionada = true)` | `CREATE INDEX idx_edr_deteccoes_caso ON public.edr_deteccoes USING btree (company_id, severidade_caso) WHERE (correlacionada = true)` |
| idx_edr_deteccoes_empresa_data | btree | {company_id,ocorrida_em} | não | sim |  | `CREATE INDEX idx_edr_deteccoes_empresa_data ON public.edr_deteccoes USING btree (company_id, ocorrida_em DESC)` |
| idx_edr_deteccoes_host | btree | {company_id,hostname} | não | sim |  | `CREATE INDEX idx_edr_deteccoes_host ON public.edr_deteccoes USING btree (company_id, hostname)` |


## Policies (RLS)

### `edr_deteccoes_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
