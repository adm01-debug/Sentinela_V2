# public.coaching_nudges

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `employee_id` | `uuid` | não |  |  |  |
| 4 | `nudge_id` | `text` | não |  |  |  |
| 5 | `tom` | `text` | não |  |  |  |
| 6 | `titulo` | `text` | não |  |  |  |
| 7 | `mensagem` | `text` | não |  |  |  |
| 8 | `acao` | `text` | não |  |  |  |
| 9 | `prioridade` | `integer` | não | `0` |  |  |
| 10 | `ja_enviado_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `resolvido_at` | `timestamp with time zone` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| coaching_nudges_company_id_employee_id_nudge_id_key | UNIQUE | `UNIQUE (company_id, employee_id, nudge_id)` |  |  | sim |
| coaching_nudges_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| coaching_nudges_nudge_id_check | CHECK | `CHECK (nudge_id = ANY (ARRAY['pausa'::text, 'foco'::text, 'conversa'::text]))` |  |  | sim |
| coaching_nudges_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| coaching_nudges_tom_check | CHECK | `CHECK (tom = ANY (ARRAY['pausa'::text, 'foco'::text, 'conversa'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| coaching_nudges_company_abertos_idx | btree | {company_id,prioridade} | não | sim | `(resolvido_at IS NULL)` | `CREATE INDEX coaching_nudges_company_abertos_idx ON public.coaching_nudges USING btree (company_id, prioridade DESC) WHERE (resolvido_at IS NULL)` |
| coaching_nudges_company_id_employee_id_nudge_id_key | btree | {company_id,employee_id,nudge_id} | sim | sim |  | `CREATE UNIQUE INDEX coaching_nudges_company_id_employee_id_nudge_id_key ON public.coaching_nudges USING btree (company_id, employee_id, nudge_id)` |
| coaching_nudges_employee_idx | btree | {employee_id} | não | sim |  | `CREATE INDEX coaching_nudges_employee_idx ON public.coaching_nudges USING btree (employee_id)` |
| coaching_nudges_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX coaching_nudges_pkey ON public.coaching_nudges USING btree (id)` |


## Policies (RLS)

### `coaching_nudges_leitura_da_empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |

### `coaching_nudges_resolver`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND (EXISTS ( SELECT 1    FROM user_roles ur   WHERE ((ur.user_id = auth.uid()) AND (lower((ur.role)::text) = ANY (ARRAY['admin'::text, 'manager'::text]))))))` |
| WITH CHECK | `user_in_company(auth.uid(), company_id)` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| coaching_nudges_touch | BEFORE | UPDATE | ROW | enabled | public.coaching_nudges_touch |


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
