# public.internet_access_rules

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
| 2 | `name` | `text` | não |  |  |  |
| 3 | `rule_type` | `text` | não |  |  |  |
| 4 | `pattern` | `text` | não |  |  |  |
| 5 | `pattern_type` | `text` | não | `'domain'::text` |  |  |
| 6 | `applies_to` | `text` | não | `'all'::text` |  |  |
| 7 | `target_ids` | `uuid[]` | sim | `'{}'::uuid[]` |  |  |
| 8 | `is_active` | `boolean` | não | `true` |  |  |
| 9 | `created_by` | `uuid` | sim | `auth.uid()` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| internet_access_rules_applies_to_check | CHECK | `CHECK (applies_to = ANY (ARRAY['all'::text, 'teams'::text, 'employees'::text]))` |  |  | sim |
| internet_access_rules_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| internet_access_rules_pattern_type_check | CHECK | `CHECK (pattern_type = ANY (ARRAY['domain'::text, 'url'::text, 'regex'::text]))` |  |  | sim |
| internet_access_rules_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| internet_access_rules_rule_type_check | CHECK | `CHECK (rule_type = ANY (ARRAY['allow'::text, 'block'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_internet_access_rules_active | btree | {is_active,rule_type} | não | sim |  | `CREATE INDEX idx_internet_access_rules_active ON public.internet_access_rules USING btree (is_active, rule_type)` |
| internet_access_rules_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX internet_access_rules_pkey ON public.internet_access_rules USING btree (id)` |


## Policies (RLS)

### `Admins can manage internet access rules`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view internet access rules`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
