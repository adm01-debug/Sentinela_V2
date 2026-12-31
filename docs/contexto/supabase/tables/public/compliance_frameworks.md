# public.compliance_frameworks

> Catalogo global de normas (SOC 2, ISO 27001, LGPD, ...). Sem tenant por desenho.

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
| 2 | `code` | `text` | não |  |  |  |
| 3 | `name` | `text` | não |  |  |  |
| 4 | `version` | `text` | sim |  |  |  |
| 5 | `description` | `text` | sim |  |  |  |
| 6 | `authority` | `text` | sim |  |  |  |
| 7 | `source_url` | `text` | sim |  |  |  |
| 8 | `sort_order` | `integer` | não | `100` |  |  |
| 9 | `is_active` | `boolean` | não | `true` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| compliance_frameworks_authority_check | CHECK | `CHECK (authority IS NULL OR char_length(authority) <= 160)` |  |  | sim |
| compliance_frameworks_code_check | CHECK | `CHECK (code ~ '^[a-z0-9_-]{2,40}$'::text)` |  |  | sim |
| compliance_frameworks_code_key | UNIQUE | `UNIQUE (code)` |  |  | sim |
| compliance_frameworks_description_check | CHECK | `CHECK (description IS NULL OR char_length(description) <= 2000)` |  |  | sim |
| compliance_frameworks_name_check | CHECK | `CHECK (char_length(name) >= 2 AND char_length(name) <= 160)` |  |  | sim |
| compliance_frameworks_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| compliance_frameworks_source_url_check | CHECK | `CHECK (source_url IS NULL OR source_url ~ '^https://'::text)` |  |  | sim |
| compliance_frameworks_version_check | CHECK | `CHECK (version IS NULL OR char_length(version) <= 40)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.compliance_controls | compliance_controls_framework_id_fkey | {framework_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| compliance_frameworks_code_key | btree | {code} | sim | sim |  | `CREATE UNIQUE INDEX compliance_frameworks_code_key ON public.compliance_frameworks USING btree (code)` |
| compliance_frameworks_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX compliance_frameworks_pkey ON public.compliance_frameworks USING btree (id)` |


## Policies (RLS)

### `compliance_frameworks_select_auth`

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
| trg_compliance_frameworks_touch | BEFORE | UPDATE | ROW | enabled | public.touch_compliance_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
