# public.app_categories

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `app_identifier` | `text` | não |  |  |  |
| 4 | `app_type` | `text` | não | `'application'::text` |  |  |
| 5 | `category` | `text` | não | `'neutral'::text` |  |  |
| 6 | `display_name` | `text` | sim |  |  |  |
| 7 | `created_by` | `uuid` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| app_categories_app_type_check | CHECK | `CHECK (app_type = ANY (ARRAY['application'::text, 'website'::text, 'domain'::text]))` |  |  | sim |
| app_categories_category_check | CHECK | `CHECK (category = ANY (ARRAY['productive'::text, 'neutral'::text, 'unproductive'::text]))` |  |  | sim |
| app_categories_company_id_app_identifier_app_type_key | UNIQUE | `UNIQUE (company_id, app_identifier, app_type)` |  |  | sim |
| app_categories_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| app_categories_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| app_categories_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| app_categories_company_id_app_identifier_app_type_key | btree | {company_id,app_identifier,app_type} | sim | sim |  | `CREATE UNIQUE INDEX app_categories_company_id_app_identifier_app_type_key ON public.app_categories USING btree (company_id, app_identifier, app_type)` |
| app_categories_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX app_categories_pkey ON public.app_categories USING btree (id)` |
| idx_app_categories_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_app_categories_company ON public.app_categories USING btree (company_id)` |
| idx_app_categories_lookup | btree | {company_id,app_identifier} | não | sim |  | `CREATE INDEX idx_app_categories_lookup ON public.app_categories USING btree (company_id, app_identifier)` |


## Policies (RLS)

### `Admins delete app_categories`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `Users insert own company app_categories`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `user_in_company(auth.uid(), company_id)` |

### `Users read own company app_categories`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |

### `Users update own company app_categories`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK | `user_in_company(auth.uid(), company_id)` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_app_categories_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
