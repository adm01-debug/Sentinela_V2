# public.monitoring_policy_consents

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
| 3 | `policy_id` | `uuid` | não |  |  |  |
| 4 | `policy_version` | `text` | não |  |  |  |
| 5 | `employee_name` | `text` | não |  |  |  |
| 6 | `signer_name` | `text` | não |  |  |  |
| 7 | `actor_user_id` | `uuid` | sim |  |  |  |
| 8 | `terms_hash` | `text` | sim |  |  |  |
| 9 | `accepted_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `revoked_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `revoked_by` | `uuid` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| monitoring_policy_consents_actor_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (actor_user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| monitoring_policy_consents_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id)` | NO ACTION | NO ACTION | sim |
| monitoring_policy_consents_employee_name_check | CHECK | `CHECK (length(btrim(employee_name)) > 0)` |  |  | sim |
| monitoring_policy_consents_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| monitoring_policy_consents_politica_fk | FOREIGN KEY | `FOREIGN KEY (policy_id, company_id, policy_version) REFERENCES monitoring_policies(id, company_id, version)` | NO ACTION | NO ACTION | sim |
| monitoring_policy_consents_revoked_by_fkey | FOREIGN KEY | `FOREIGN KEY (revoked_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| monitoring_policy_consents_signer_name_check | CHECK | `CHECK (length(btrim(signer_name)) > 0)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.screen_captures | screen_captures_consent_id_fkey | {consent_id} | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| monitoring_policy_consents_empresa_idx | btree | {company_id,accepted_at} | não | sim |  | `CREATE INDEX monitoring_policy_consents_empresa_idx ON public.monitoring_policy_consents USING btree (company_id, accepted_at DESC)` |
| monitoring_policy_consents_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX monitoring_policy_consents_pkey ON public.monitoring_policy_consents USING btree (id)` |
| monitoring_policy_consents_um_vigente | btree | {company_id,policy_version} | sim | sim | `(revoked_at IS NULL)` | `CREATE UNIQUE INDEX monitoring_policy_consents_um_vigente ON public.monitoring_policy_consents USING btree (company_id, policy_version) WHERE (revoked_at IS NULL)` |
| monitoring_policy_consents_vigente_idx | btree | {company_id,policy_version} | não | sim | `(revoked_at IS NULL)` | `CREATE INDEX monitoring_policy_consents_vigente_idx ON public.monitoring_policy_consents USING btree (company_id, policy_version) WHERE (revoked_at IS NULL)` |


## Policies (RLS)

### `monitoring_policy_consents_admin_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) AND (EXISTS ( SELECT 1    FROM monitoring_policies p   WHERE ((p.id = monitoring_policy_consents.policy_id) AND (p.company_id = monitoring_policy_consents.company_id) AND (p.version = monitoring_policy_consents.policy_version) AND p.published))) AND ((actor_user_id IS NULL) OR (actor_user_id = auth.uid())))` |

### `monitoring_policy_consents_select_empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |


Grants por coluna:

| coluna | role | privilégios |
|---|---|---|
| actor_user_id | authenticated | INSERT |
| company_id | authenticated | INSERT |
| employee_name | authenticated | INSERT |
| policy_id | authenticated | INSERT |
| policy_version | authenticated | INSERT |
| signer_name | authenticated | INSERT |
| terms_hash | authenticated | INSERT |
