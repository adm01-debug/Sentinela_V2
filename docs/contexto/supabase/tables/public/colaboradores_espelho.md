# public.colaboradores_espelho

> Espelho somente-leitura de colaboradores (Departamento_Pessoal_V3). CPF sempre mascarado.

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
| 2 | `fonte` | `text` | não | `'departamento_pessoal'::text` |  |  |
| 3 | `origem_id` | `uuid` | não |  |  |  |
| 4 | `nome` | `text` | não |  |  |  |
| 5 | `email_corporativo` | `text` | sim |  |  |  |
| 6 | `celular` | `text` | sim |  |  |  |
| 7 | `matricula` | `text` | sim |  |  |  |
| 8 | `cpf_mascarado` | `text` | sim |  |  |  |
| 9 | `cargo` | `text` | sim |  |  |  |
| 10 | `departamento` | `text` | sim |  |  |  |
| 11 | `gestor_nome` | `text` | sim |  |  |  |
| 12 | `foto_url` | `text` | sim |  |  |  |
| 13 | `data_admissao` | `date` | sim |  |  |  |
| 14 | `data_desligamento` | `date` | sim |  |  |  |
| 15 | `status` | `text` | sim |  |  |  |
| 16 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 17 | `ativo` | `boolean` | não | `true` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| colaboradores_espelho_origem_uk | UNIQUE | `UNIQUE (fonte, origem_id)` |  |  | sim |
| colaboradores_espelho_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| colaboradores_espelho_nome_idx | btree | {nome} | não | sim |  | `CREATE INDEX colaboradores_espelho_nome_idx ON public.colaboradores_espelho USING btree (nome)` |
| colaboradores_espelho_origem_uk | btree | {fonte,origem_id} | sim | sim |  | `CREATE UNIQUE INDEX colaboradores_espelho_origem_uk ON public.colaboradores_espelho USING btree (fonte, origem_id)` |
| colaboradores_espelho_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX colaboradores_espelho_pkey ON public.colaboradores_espelho USING btree (id)` |


## Policies (RLS)

### `colaboradores_espelho_select_auth`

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
