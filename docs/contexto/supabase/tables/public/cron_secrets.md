# public.cron_secrets

> Segredos de cron: RLS ligada sem policy. Acesso somente por service_role.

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
| 1 | `name` | `text` | não |  |  |  |
| 2 | `secret` | `text` | não | `replace((gen_random_uuid())::text, '-'::text, ''::text)` |  |  |
| 3 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| cron_secrets_pkey | PRIMARY KEY | `PRIMARY KEY (name)` |  |  | sim |
| cron_secrets_secret_len | CHECK | `CHECK (length(secret) >= 32)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| cron_secrets_pkey | btree | {name} | sim | sim |  | `CREATE UNIQUE INDEX cron_secrets_pkey ON public.cron_secrets USING btree (name)` |


## Policies (RLS)

> ⚠️ RLS habilitado **sem policies**: nenhum acesso via API (anon/authenticated).



## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
