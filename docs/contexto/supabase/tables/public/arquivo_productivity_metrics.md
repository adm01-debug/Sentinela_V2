# public._arquivo_productivity_metrics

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
| 1 | `id` | `uuid` | sim |  |  |  |
| 2 | `employee_id` | `uuid` | sim |  |  |  |
| 3 | `date` | `date` | sim |  |  |  |
| 4 | `active_minutes` | `integer` | sim |  |  |  |
| 5 | `idle_minutes` | `integer` | sim |  |  |  |
| 6 | `total_minutes` | `integer` | sim |  |  |  |
| 7 | `productivity_score` | `numeric(5,2)` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | sim |  |  |  |


## Constraints

_nenhum_


## Índices

_nenhum_


## Policies (RLS)

> ⚠️ RLS habilitado **sem policies**: nenhum acesso via API (anon/authenticated).



## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
