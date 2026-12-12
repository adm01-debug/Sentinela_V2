# public.cost_rates

> Preco por unidade de cada categoria de custo. `company_id` NULL = preco global.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | sim |  |  |  |
| 3 | `category` | `text` | não |  |  |  |
| 4 | `unit` | `text` | não |  |  |  |
| 5 | `unit_price_usd` | `numeric(14,6)` | não |  |  |  |
| 6 | `effective_from` | `date` | não | `CURRENT_DATE` |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| cost_rates_category_check | CHECK | `CHECK (category = ANY (ARRAY['storage'::text, 'ai'::text, 'edge'::text, 'ocr'::text, 'bandwidth'::text]))` |  |  | sim |
| cost_rates_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| cost_rates_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| cost_rates_price_nonneg | CHECK | `CHECK (unit_price_usd >= 0::numeric)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| cost_rates_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX cost_rates_pkey ON public.cost_rates USING btree (id)` |
| uq_cost_rates_scope | btree | {category,effective_from} | sim | sim |  | `CREATE UNIQUE INDEX uq_cost_rates_scope ON public.cost_rates USING btree (COALESCE(company_id, '00000000-0000-0000-0000-000000000000'::uuid), category, effective_from)` |


## Policies (RLS)

### `Admin escreve preco da empresa`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NOT NULL) AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `((company_id IS NOT NULL) AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `Precos globais visiveis ao admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
