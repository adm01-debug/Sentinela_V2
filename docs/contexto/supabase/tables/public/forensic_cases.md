# public.forensic_cases

> Caso forense: agrupa eventos de origens diferentes num incidente com dono, prazo e conclusao.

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
| 3 | `title` | `text` | não |  |  |  |
| 4 | `summary` | `text` | sim |  |  |  |
| 5 | `severity` | `text` | não | `'medium'::text` |  |  |
| 6 | `status` | `text` | não | `'open'::text` |  |  |
| 7 | `employee_name` | `text` | sim |  |  |  |
| 8 | `owner_user_id` | `uuid` | sim |  |  | Analista responsavel pelo caso. NULL = sem dono, o caso aparece como pendente de atribuicao. |
| 9 | `due_at` | `timestamp with time zone` | sim |  |  |  |
| 10 | `resolution` | `text` | sim |  |  | Conclusao registrada ao fechar o caso. Obrigatoria na aplicacao (nao no banco) para nao travar casos legados. |
| 11 | `closed_at` | `timestamp with time zone` | sim |  |  |  |
| 12 | `closed_by` | `uuid` | sim |  |  |  |
| 13 | `created_by` | `uuid` | sim |  |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| forensic_cases_closed_by_fkey | FOREIGN KEY | `FOREIGN KEY (closed_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| forensic_cases_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| forensic_cases_conclusao_coerente | CHECK | `CHECK (status = 'closed'::text AND closed_at IS NOT NULL OR status <> 'closed'::text AND closed_at IS NULL)` |  |  | sim |
| forensic_cases_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| forensic_cases_owner_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (owner_user_id) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| forensic_cases_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| forensic_cases_severity_check | CHECK | `CHECK (severity = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text]))` |  |  | sim |
| forensic_cases_status_check | CHECK | `CHECK (status = ANY (ARRAY['open'::text, 'investigating'::text, 'pending_action'::text, 'closed'::text]))` |  |  | sim |
| forensic_cases_titulo_nao_vazio | CHECK | `CHECK (length(btrim(title)) > 0)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.forensic_case_activity | forensic_case_activity_case_id_fkey | {case_id} | CASCADE |
| public.forensic_case_events | forensic_case_events_case_id_fkey | {case_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| forensic_cases_atrasados_idx | btree | {company_id,due_at} | não | sim | `((status <> 'closed'::text) AND (due_at IS NOT NULL))` | `CREATE INDEX forensic_cases_atrasados_idx ON public.forensic_cases USING btree (company_id, due_at) WHERE ((status <> 'closed'::text) AND (due_at IS NOT NULL))` |
| forensic_cases_dono_idx | btree | {owner_user_id,status} | não | sim | `(owner_user_id IS NOT NULL)` | `CREATE INDEX forensic_cases_dono_idx ON public.forensic_cases USING btree (owner_user_id, status) WHERE (owner_user_id IS NOT NULL)` |
| forensic_cases_empresa_status_idx | btree | {company_id,status,created_at} | não | sim |  | `CREATE INDEX forensic_cases_empresa_status_idx ON public.forensic_cases USING btree (company_id, status, created_at DESC)` |
| forensic_cases_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX forensic_cases_pkey ON public.forensic_cases USING btree (id)` |


## Policies (RLS)

### `forensic_cases_delete`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |

### `forensic_cases_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `forensic_cases_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |

### `forensic_cases_update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND (has_role(auth.uid(), 'admin'::app_role) OR (owner_user_id = auth.uid())))` |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND (has_role(auth.uid(), 'admin'::app_role) OR (owner_user_id = auth.uid())))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| forensic_cases_activity | AFTER | INSERT OR UPDATE | ROW | enabled | public.forensic_cases_registrar_activity |
| forensic_cases_touch | BEFORE | UPDATE | ROW | enabled | public.forensic_cases_touch_updated_at |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
