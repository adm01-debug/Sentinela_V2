# public.screen_captures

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
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device` | `text` | sim |  |  |  |
| 4 | `capture_url` | `text` | não |  |  |  |
| 5 | `app_name` | `text` | sim |  |  |  |
| 6 | `window_title` | `text` | sim |  |  |  |
| 7 | `captured_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `extracted_text` | `text` | sim |  |  |  |
| 10 | `ocr_processed_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `company_id` | `uuid` | sim |  |  |  |
| 12 | `privacy_mode` | `text` | não | `'off'::text` |  | Politica de privacidade aplicada na captura: off = imagem crua, blur = regioes sensiveis mascaradas no agente antes do upload. |
| 13 | `redacted` | `boolean` | não | `false` |  | true quando a imagem enviada ja saiu com redacao aplicada pelo agente. |
| 14 | `redaction_classifiers` | `text[]` | não | `'{}'::text[]` |  | Codigos dos classificadores DLP que geraram redacao nesta captura (ex.: pii_cpf, secret_aws_key). |
| 15 | `redaction_regions` | `integer` | não | `0` |  | Quantidade de retangulos mascarados na imagem. |
| 16 | `watermark_id` | `uuid` | sim |  |  | Identificador unico embutido na marca d'agua da imagem (rastreio de vazamento). |
| 17 | `content_hash` | `text` | sim |  |  | SHA-256 do conteudo apos redacao, para deduplicacao e prova de integridade. |
| 18 | `dlp_unverified` | `boolean` | não | `true` |  | true quando nem o OCR local nem o de nuvem conseguiram ler a captura. |
| 19 | `ocr_ms` | `integer` | sim |  |  | Latencia do OCR local, em ms. NULL quando o OCR nao rodou. |
| 20 | `ocr_cloud_ms` | `integer` | sim |  |  | Latencia do OCR em nuvem (US-F3-03), em ms. NULL quando nao foi acionado. |
| 21 | `ocr_cloud_reason` | `text` | sim |  |  | Por que a nuvem foi acionada: sem_motor_local \| imagem_grande \| confianca_baixa. |
| 22 | `original_hash` | `text` | sim |  |  | SHA-256 da imagem como capturada, antes de redacao e marca d'agua (US-F2-03). Prova qual tela foi capturada; a imagem original nunca sai da maquina do usuario. |
| 23 | `consent_id` | `uuid` | sim |  |  |  |
| 24 | `policy_version` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| screen_captures_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE NOT VALID` | CASCADE | NO ACTION | não |
| screen_captures_consent_id_fkey | FOREIGN KEY | `FOREIGN KEY (consent_id) REFERENCES monitoring_policy_consents(id)` | NO ACTION | NO ACTION | sim |
| screen_captures_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| screen_captures_privacy_mode_check | CHECK | `CHECK (privacy_mode = ANY (ARRAY['off'::text, 'blur'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_screen_captures_captured_at | btree | {captured_at} | não | sim |  | `CREATE INDEX idx_screen_captures_captured_at ON public.screen_captures USING btree (captured_at DESC)` |
| idx_screen_captures_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_screen_captures_company ON public.screen_captures USING btree (company_id)` |
| idx_screen_captures_employee_name_trgm | gin | {employee_name} | não | sim |  | `CREATE INDEX idx_screen_captures_employee_name_trgm ON public.screen_captures USING gin (employee_name gin_trgm_ops)` |
| idx_screen_captures_empresa_data | btree | {company_id,captured_at} | não | sim |  | `CREATE INDEX idx_screen_captures_empresa_data ON public.screen_captures USING btree (company_id, captured_at DESC)` |
| idx_screen_captures_extracted_text_trgm | gin | {extracted_text} | não | sim |  | `CREATE INDEX idx_screen_captures_extracted_text_trgm ON public.screen_captures USING gin (extracted_text gin_trgm_ops)` |
| idx_screen_captures_ocr_latencia | btree | {company_id,captured_at} | não | sim | `(ocr_ms IS NOT NULL)` | `CREATE INDEX idx_screen_captures_ocr_latencia ON public.screen_captures USING btree (company_id, captured_at DESC) WHERE (ocr_ms IS NOT NULL)` |
| idx_screen_captures_redacted | btree | {company_id,captured_at} | não | sim | `redacted` | `CREATE INDEX idx_screen_captures_redacted ON public.screen_captures USING btree (company_id, captured_at DESC) WHERE redacted` |
| screen_captures_captured_at_idx | btree | {captured_at} | não | sim |  | `CREATE INDEX screen_captures_captured_at_idx ON public.screen_captures USING btree (captured_at)` |
| screen_captures_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX screen_captures_pkey ON public.screen_captures USING btree (id)` |


## Policies (RLS)

### `screen_captures_delete_empresa`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `screen_captures_insert_empresa`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |

### `screen_captures_select_empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `screen_captures_update_empresa`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_funcionario |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
