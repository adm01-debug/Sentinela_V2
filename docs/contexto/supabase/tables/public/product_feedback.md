# public.product_feedback

> Feedback de produto enviado pelo usuario (menu da conta). Somente insercao.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `user_id` | `uuid` | não |  |  |  |
| 4 | `rating` | `smallint` | não |  |  |  |
| 5 | `category` | `text` | não | `'geral'::text` |  |  |
| 6 | `message` | `text` | sim |  |  |  |
| 7 | `page_path` | `text` | sim |  |  |  |
| 8 | `user_agent` | `text` | sim |  |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| product_feedback_category_check | CHECK | `CHECK (category = ANY (ARRAY['geral'::text, 'bug'::text, 'sugestao'::text, 'elogio'::text]))` |  |  | sim |
| product_feedback_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| product_feedback_message_check | CHECK | `CHECK (message IS NULL OR char_length(message) <= 4000)` |  |  | sim |
| product_feedback_page_path_check | CHECK | `CHECK (page_path IS NULL OR char_length(page_path) <= 500)` |  |  | sim |
| product_feedback_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| product_feedback_rating_check | CHECK | `CHECK (rating >= 1 AND rating <= 5)` |  |  | sim |
| product_feedback_user_agent_check | CHECK | `CHECK (user_agent IS NULL OR char_length(user_agent) <= 500)` |  |  | sim |
| product_feedback_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_product_feedback_company_created | btree | {company_id,created_at} | não | sim |  | `CREATE INDEX idx_product_feedback_company_created ON public.product_feedback USING btree (company_id, created_at DESC)` |
| idx_product_feedback_user_created | btree | {user_id,created_at} | não | sim |  | `CREATE INDEX idx_product_feedback_user_created ON public.product_feedback USING btree (user_id, created_at DESC)` |
| product_feedback_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX product_feedback_pkey ON public.product_feedback USING btree (id)` |


## Policies (RLS)

### `product_feedback_insert_own`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `((user_id = auth.uid()) AND user_in_company(auth.uid(), company_id))` |

### `product_feedback_select_admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `product_feedback_select_own`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_id = auth.uid())` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
