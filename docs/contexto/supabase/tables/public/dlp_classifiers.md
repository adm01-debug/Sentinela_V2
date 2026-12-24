# public.dlp_classifiers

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
| 2 | `code` | `text` | não |  |  |  |
| 3 | `name` | `text` | não |  |  |  |
| 4 | `description` | `text` | sim |  |  |  |
| 5 | `category` | `text` | não | `'pii'::text` |  |  |
| 6 | `pattern` | `text` | não |  |  |  |
| 7 | `validator` | `text` | sim |  |  |  |
| 8 | `default_severity` | `text` | não | `'medium'::text` |  |  |
| 9 | `default_action` | `text` | não | `'alert'::text` |  |  |
| 10 | `is_builtin` | `boolean` | não | `true` |  |  |
| 11 | `is_active` | `boolean` | não | `true` |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dlp_classifiers_code_key | UNIQUE | `UNIQUE (code)` |  |  | sim |
| dlp_classifiers_default_action_check | CHECK | `CHECK (default_action = ANY (ARRAY['alert'::text, 'redact'::text, 'block'::text]))` |  |  | sim |
| dlp_classifiers_default_severity_check | CHECK | `CHECK (default_severity = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |
| dlp_classifiers_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.dlp_policies | dlp_policies_classifier_id_fkey | {classifier_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dlp_classifiers_code_key | btree | {code} | sim | sim |  | `CREATE UNIQUE INDEX dlp_classifiers_code_key ON public.dlp_classifiers USING btree (code)` |
| dlp_classifiers_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dlp_classifiers_pkey ON public.dlp_classifiers USING btree (id)` |


## Policies (RLS)

### `Admins can manage classifiers`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Authenticated can view classifiers`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `true` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_dlp_classifiers_updated | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
