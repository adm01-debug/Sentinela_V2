# public.empresas_espelho

> Espelho somente-leitura de companies (Singu_V2). Fonte da verdade permanece no Singu; nunca editar aqui.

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
| 2 | `fonte` | `text` | não | `'singu'::text` |  |  |
| 3 | `origem_id` | `uuid` | não |  |  |  |
| 4 | `origem_user_id` | `uuid` | sim |  |  |  |
| 5 | `razao_social` | `text` | não |  |  |  |
| 6 | `nome_fantasia` | `text` | sim |  |  |  |
| 7 | `cnpj` | `text` | sim |  |  |  |
| 8 | `email` | `text` | sim |  |  |  |
| 9 | `telefone` | `text` | sim |  |  |  |
| 10 | `site` | `text` | sim |  |  |  |
| 11 | `endereco` | `text` | sim |  |  |  |
| 12 | `cidade` | `text` | sim |  |  |  |
| 13 | `uf` | `text` | sim |  |  |  |
| 14 | `papeis` | `text[]` | não | `'{}'::text[]` |  |  |
| 15 | `segmento` | `text` | sim |  |  |  |
| 16 | `tags` | `text[]` | sim | `'{}'::text[]` |  |  |
| 17 | `observacoes` | `text` | sim |  |  |  |
| 18 | `metadata_json` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 19 | `origem_atualizada_em` | `timestamp with time zone` | sim |  |  |  |
| 20 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 21 | `ativo` | `boolean` | não | `true` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| empresas_espelho_origem_uk | UNIQUE | `UNIQUE (fonte, origem_id)` |  |  | sim |
| empresas_espelho_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.contatos_empresa_espelho | contatos_empresa_espelho_empresa_espelho_id_fkey | {empresa_espelho_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| empresas_espelho_cnpj_idx | btree | {cnpj} | não | sim |  | `CREATE INDEX empresas_espelho_cnpj_idx ON public.empresas_espelho USING btree (cnpj)` |
| empresas_espelho_origem_uk | btree | {fonte,origem_id} | sim | sim |  | `CREATE UNIQUE INDEX empresas_espelho_origem_uk ON public.empresas_espelho USING btree (fonte, origem_id)` |
| empresas_espelho_papeis_idx | gin | {papeis} | não | sim |  | `CREATE INDEX empresas_espelho_papeis_idx ON public.empresas_espelho USING gin (papeis)` |
| empresas_espelho_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX empresas_espelho_pkey ON public.empresas_espelho USING btree (id)` |
| empresas_espelho_razao_idx | btree | {razao_social} | não | sim |  | `CREATE INDEX empresas_espelho_razao_idx ON public.empresas_espelho USING btree (razao_social)` |


## Policies (RLS)

### `empresas_espelho_select_auth`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `true` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
