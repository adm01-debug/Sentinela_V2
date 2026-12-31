# public.edr_acoes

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
| 5 | `acao` | `text` | não |  |  |  |
| 6 | `hostname` | `text` | não |  |  |  |
| 7 | `host_id` | `text` | sim |  |  |  |
| 8 | `motivo` | `text` | sim |  |  |  |
| 9 | `status` | `text` | não | `'pendente'::text` |  |  |
| 10 | `erro` | `text` | sim |  |  |  |
| 11 | `solicitada_por` | `uuid` | sim |  |  |  |
| 12 | `solicitada_em` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `respondida_em` | `timestamp with time zone` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| edr_acoes_acao_check | CHECK | `CHECK (acao = ANY (ARRAY['isolar_host'::text, 'liberar_host'::text, 'coletar_triagem'::text, 'varrer_host'::text]))` |  |  | sim |
| edr_acoes_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| edr_acoes_console_id_fkey | FOREIGN KEY | `FOREIGN KEY (console_id) REFERENCES edr_consoles(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| edr_acoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| edr_acoes_status_check | CHECK | `CHECK (status = ANY (ARRAY['pendente'::text, 'enviada'::text, 'falhou'::text, 'recusada'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| edr_acoes_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX edr_acoes_pkey ON public.edr_acoes USING btree (id)` |
| idx_edr_acoes_empresa | btree | {company_id,solicitada_em} | não | sim |  | `CREATE INDEX idx_edr_acoes_empresa ON public.edr_acoes USING btree (company_id, solicitada_em DESC)` |


## Policies (RLS)

### `edr_acoes_select`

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
