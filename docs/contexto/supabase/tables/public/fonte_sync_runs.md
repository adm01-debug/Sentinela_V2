# public.fonte_sync_runs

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
| 2 | `fonte` | `text` | não |  |  |  |
| 3 | `entidade` | `text` | não |  |  |  |
| 4 | `iniciado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `finalizado_em` | `timestamp with time zone` | sim |  |  |  |
| 6 | `status` | `text` | não | `'em_andamento'::text` |  |  |
| 7 | `registros_lidos` | `integer` | não | `0` |  |  |
| 8 | `registros_gravados` | `integer` | não | `0` |  |  |
| 9 | `registros_ignorados` | `integer` | não | `0` |  |  |
| 10 | `watermark` | `timestamp with time zone` | sim |  |  |  |
| 11 | `erro` | `text` | sim |  |  |  |
| 12 | `detalhes` | `jsonb` | sim | `'{}'::jsonb` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| fonte_sync_runs_fonte_check | CHECK | `CHECK (fonte = ANY (ARRAY['singu'::text, 'departamento_pessoal'::text, 'promo_gifts'::text]))` |  |  | sim |
| fonte_sync_runs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| fonte_sync_runs_status_check | CHECK | `CHECK (status = ANY (ARRAY['em_andamento'::text, 'sucesso'::text, 'parcial'::text, 'falha'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| fonte_sync_runs_fonte_idx | btree | {fonte,entidade,iniciado_em} | não | sim |  | `CREATE INDEX fonte_sync_runs_fonte_idx ON public.fonte_sync_runs USING btree (fonte, entidade, iniciado_em DESC)` |
| fonte_sync_runs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX fonte_sync_runs_pkey ON public.fonte_sync_runs USING btree (id)` |
| fonte_sync_runs_uma_em_andamento | btree | {fonte} | sim | sim | `(status = 'em_andamento'::text)` | `CREATE UNIQUE INDEX fonte_sync_runs_uma_em_andamento ON public.fonte_sync_runs USING btree (fonte) WHERE (status = 'em_andamento'::text)` |


## Policies (RLS)

### `fonte_sync_runs_select_auth`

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
