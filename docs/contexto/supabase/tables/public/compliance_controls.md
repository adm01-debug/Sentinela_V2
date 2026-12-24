# public.compliance_controls

> Catalogo global de controles por norma. `check_key` liga o controle a medicao automatica do app.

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
| 2 | `framework_id` | `uuid` | não |  |  |  |
| 3 | `code` | `text` | não |  |  |  |
| 4 | `title` | `text` | não |  |  |  |
| 5 | `description` | `text` | sim |  |  |  |
| 6 | `category` | `text` | não | `'geral'::text` |  |  |
| 7 | `is_core` | `boolean` | não | `true` |  |  |
| 8 | `check_key` | `text` | sim |  |  |  |
| 9 | `sort_order` | `integer` | não | `100` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| compliance_controls_category_check | CHECK | `CHECK (char_length(category) <= 60)` |  |  | sim |
| compliance_controls_check_key_check | CHECK | `CHECK (check_key IS NULL OR check_key ~ '^[a-z][a-z0-9_]{2,50}$'::text)` |  |  | sim |
| compliance_controls_code_check | CHECK | `CHECK (char_length(code) >= 1 AND char_length(code) <= 40)` |  |  | sim |
| compliance_controls_description_check | CHECK | `CHECK (description IS NULL OR char_length(description) <= 2000)` |  |  | sim |
| compliance_controls_framework_id_code_key | UNIQUE | `UNIQUE (framework_id, code)` |  |  | sim |
| compliance_controls_framework_id_fkey | FOREIGN KEY | `FOREIGN KEY (framework_id) REFERENCES compliance_frameworks(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| compliance_controls_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| compliance_controls_title_check | CHECK | `CHECK (char_length(title) >= 3 AND char_length(title) <= 200)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.compliance_evidence | compliance_evidence_control_id_fkey | {control_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| compliance_controls_framework_id_code_key | btree | {framework_id,code} | sim | sim |  | `CREATE UNIQUE INDEX compliance_controls_framework_id_code_key ON public.compliance_controls USING btree (framework_id, code)` |
| compliance_controls_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX compliance_controls_pkey ON public.compliance_controls USING btree (id)` |
| idx_compliance_controls_framework | btree | {framework_id,sort_order} | não | sim |  | `CREATE INDEX idx_compliance_controls_framework ON public.compliance_controls USING btree (framework_id, sort_order)` |


## Policies (RLS)

### `compliance_controls_select_auth`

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
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
