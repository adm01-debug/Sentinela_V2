# public.rate_limit_buckets

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 0 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `bucket_key` | `text` | não |  |  |  |
| 2 | `endpoint` | `text` | não |  |  |  |
| 3 | `window_seconds` | `integer` | não |  |  |  |
| 4 | `bucket_start` | `timestamp with time zone` | não |  |  |  |
| 5 | `hits` | `integer` | não | `0` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| rate_limit_buckets_pkey | PRIMARY KEY | `PRIMARY KEY (bucket_key, endpoint)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| rate_limit_buckets_pkey | btree | {bucket_key,endpoint} | sim | sim |  | `CREATE UNIQUE INDEX rate_limit_buckets_pkey ON public.rate_limit_buckets USING btree (bucket_key, endpoint)` |
| rate_limit_buckets_start_idx | btree | {bucket_start} | não | sim |  | `CREATE INDEX rate_limit_buckets_start_idx ON public.rate_limit_buckets USING btree (bucket_start)` |


## Policies (RLS)

> ⚠️ RLS habilitado **sem policies**: nenhum acesso via API (anon/authenticated).



## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
