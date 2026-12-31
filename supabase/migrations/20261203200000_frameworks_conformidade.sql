-- Frameworks de conformidade: catalogo de controles, evidencia e cobertura.
--
-- Estado encontrado (medido em producao em 2026-12-03):
--   * `compliance_frameworks`, `compliance_controls` e `compliance_evidence` NAO
--     existem no banco nem em migration nenhuma.
--   * `/compliance` (`src/hooks/useCompliance.ts`) tem 11 regras escritas no
--     codigo. O painel diz que a empresa esta "92% conforme", mas nao diz em
--     relacao a QUE norma, e cada cliente pergunta por uma diferente (SOC 2 de
--     um, ISO 27001 de outro, LGPD de todos). Numa auditoria a primeira pergunta
--     e "qual controle, com qual evidencia, desde quando" -- hoje nao ha onde
--     responder.
--
-- Desenho:
--   * `compliance_frameworks` e `compliance_controls` sao CATALOGO GLOBAL
--     (sem `company_id`): a norma e a mesma para todos os clientes. Leitura para
--     todo autenticado, escrita so `service_role` (seed/migration).
--   * `compliance_evidence` e POR EMPRESA: um controle pode estar satisfeito na
--     empresa A e nao na B. Escrita e do admin daquela empresa
--     (`is_company_admin`, criada na 20261203190000).
--   * `control_key` liga um controle ao checador automatico do app
--     (ex.: `retention_active`, `policy_published`). `NULL` = controle
--     manual/documental (politica de RH, contrato, treinamento), que so existe
--     com evidencia anexada pelo admin.
--
-- A relacao controle -> checador fica em `compliance_controls.check_key` e o
-- mapa de checadores vive no front (`src/hooks/useComplianceFrameworks.ts`), onde
-- as consultas ja existem. Sem essa ligacao o catalogo seria uma checklist
-- estatica -- exatamente o defeito que o painel atual tinha.

-- ---------------------------------------------------------------------------
-- 1. Catalogos globais.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.compliance_frameworks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9_-]{2,40}$'),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 160),
  version text CHECK (version IS NULL OR char_length(version) <= 40),
  description text CHECK (description IS NULL OR char_length(description) <= 2000),
  -- Quem fiscaliza, para a tela dizer a consequencia de nao conformidade.
  authority text CHECK (authority IS NULL OR char_length(authority) <= 160),
  -- Url do texto oficial da norma.
  source_url text CHECK (source_url IS NULL OR source_url ~ '^https://'),
  -- Ordem de exibicao: as normas mais pedidas primeiro.
  sort_order integer NOT NULL DEFAULT 100,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.compliance_frameworks IS
  'Catalogo global de normas (SOC 2, ISO 27001, LGPD, ...). Sem tenant por desenho.';

CREATE TABLE IF NOT EXISTS public.compliance_controls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  framework_id uuid NOT NULL REFERENCES public.compliance_frameworks(id) ON DELETE CASCADE,
  code text NOT NULL CHECK (char_length(code) BETWEEN 1 AND 40),
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 200),
  description text CHECK (description IS NULL OR char_length(description) <= 2000),
  category text NOT NULL DEFAULT 'geral' CHECK (char_length(category) <= 60),
  -- Controle de nucleo: sem ele a norma nao fecha. Os demais sao complementares.
  is_core boolean NOT NULL DEFAULT true,
  -- Checador automatico do app. `NULL` = controle manual/documental.
  -- Os valores validos estao em CHECKS de `useComplianceFrameworks.ts`; a
  -- constraint aqui so barra lixo obvio (sem espaco, sem maiuscula).
  check_key text CHECK (check_key IS NULL OR check_key ~ '^[a-z][a-z0-9_]{2,50}$'),
  sort_order integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (framework_id, code)
);

COMMENT ON TABLE public.compliance_controls IS
  'Catalogo global de controles por norma. `check_key` liga o controle a medicao automatica do app.';

-- ---------------------------------------------------------------------------
-- 2. Evidencia por empresa.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.compliance_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  control_id uuid NOT NULL REFERENCES public.compliance_controls(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',      -- ainda nao tratado
    'met',          -- atendido (automatico ou com prova anexada)
    'not_met',      -- nao atendido / com falha
    'not_applicable'-- controle nao se aplica a esta empresa, com justificativa
  )),
  -- Prova textual: protocolo de auditoria, link do relatorio, nome do documento.
  evidence_ref text CHECK (evidence_ref IS NULL OR char_length(evidence_ref) <= 500),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 2000),
  -- Quando o admin marcou o controle manualmente. NULL = medido automaticamente.
  attested_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  attested_at timestamptz,
  -- Validade da evidencia: certificacao vence, e a tela precisa cobrar a renovacao.
  expires_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, control_id),
  -- Not applicable sem justificativa nao se sustenta numa auditoria.
  CONSTRAINT compliance_evidence_notes_required CHECK (
    status <> 'not_applicable' OR (notes IS NOT NULL AND char_length(trim(notes)) >= 10)
  )
);

COMMENT ON TABLE public.compliance_evidence IS
  'Situacao de cada controle NA EMPRESA. Escrita pelo admin da propria empresa.';

CREATE INDEX IF NOT EXISTS idx_compliance_evidence_company
  ON public.compliance_evidence (company_id);
CREATE INDEX IF NOT EXISTS idx_compliance_evidence_control
  ON public.compliance_evidence (control_id);
CREATE INDEX IF NOT EXISTS idx_compliance_controls_framework
  ON public.compliance_controls (framework_id, sort_order);

-- ---------------------------------------------------------------------------
-- 3. `updated_at` -- sem trigger, o campo mente. Uma funcao so, reaproveitada.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.touch_compliance_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.touch_compliance_updated_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_compliance_frameworks_touch ON public.compliance_frameworks;
CREATE TRIGGER trg_compliance_frameworks_touch
  BEFORE UPDATE ON public.compliance_frameworks
  FOR EACH ROW EXECUTE FUNCTION public.touch_compliance_updated_at();

DROP TRIGGER IF EXISTS trg_compliance_evidence_touch ON public.compliance_evidence;
CREATE TRIGGER trg_compliance_evidence_touch
  BEFORE UPDATE ON public.compliance_evidence
  FOR EACH ROW EXECUTE FUNCTION public.touch_compliance_updated_at();

-- ---------------------------------------------------------------------------
-- 4. RLS.
--    `anon` nao recebe privilegio nenhum: o catalogo so e lido por quem esta
--    logado no produto.
-- ---------------------------------------------------------------------------
ALTER TABLE public.compliance_frameworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_evidence ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.compliance_frameworks FROM anon;
REVOKE ALL ON public.compliance_controls FROM anon;
REVOKE ALL ON public.compliance_evidence FROM anon;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.compliance_frameworks FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.compliance_controls FROM authenticated;
GRANT SELECT ON public.compliance_frameworks TO authenticated, service_role;
GRANT SELECT ON public.compliance_controls TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.compliance_evidence TO authenticated, service_role;

DROP POLICY IF EXISTS compliance_frameworks_select_auth ON public.compliance_frameworks;
CREATE POLICY compliance_frameworks_select_auth
  ON public.compliance_frameworks FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS compliance_controls_select_auth ON public.compliance_controls;
CREATE POLICY compliance_controls_select_auth
  ON public.compliance_controls FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS compliance_evidence_select_tenant ON public.compliance_evidence;
CREATE POLICY compliance_evidence_select_tenant
  ON public.compliance_evidence FOR SELECT
  TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS compliance_evidence_insert_company_admin ON public.compliance_evidence;
CREATE POLICY compliance_evidence_insert_company_admin
  ON public.compliance_evidence FOR INSERT
  TO authenticated
  WITH CHECK (public.is_company_admin(company_id));

DROP POLICY IF EXISTS compliance_evidence_update_company_admin ON public.compliance_evidence;
CREATE POLICY compliance_evidence_update_company_admin
  ON public.compliance_evidence FOR UPDATE
  TO authenticated
  USING (public.is_company_admin(company_id))
  WITH CHECK (public.is_company_admin(company_id));

DROP POLICY IF EXISTS compliance_evidence_delete_company_admin ON public.compliance_evidence;
CREATE POLICY compliance_evidence_delete_company_admin
  ON public.compliance_evidence FOR DELETE
  TO authenticated
  USING (public.is_company_admin(company_id));

-- ---------------------------------------------------------------------------
-- 5. Seed das normas e dos controles.
--    Idempotente por `code` do framework e `(framework_id, code)` do controle:
--    rodar de novo atualiza o texto em vez de duplicar.
-- ---------------------------------------------------------------------------
INSERT INTO public.compliance_frameworks (code, name, version, description, authority, source_url, sort_order)
VALUES
  ('lgpd', 'LGPD - Lei 13.709/2018', '2018',
   'Lei Geral de Protecao de Dados Pessoais. Aplica-se a todo cliente: e a norma base do produto.',
   'ANPD', 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm', 10),
  ('iso27001', 'ISO/IEC 27001', '2022',
   'Sistema de gestao de seguranca da informacao. Exigido em contratos enterprise e pre-requisito de muitos processos de compra.',
   'ISO/IEC', 'https://www.iso.org/standard/27001', 20),
  ('soc2', 'SOC 2', '2023',
   'Relatorio de controles de servico (Trust Services Criteria). Pedido por clientes dos EUA antes de contratar SaaS.',
   'AICPA', 'https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2', 30),
  ('pci_dss', 'PCI DSS', '4.0',
   'Seguranca de dados de cartao. Aplica-se quando o cliente processa pagamento.',
   'PCI SSC', 'https://www.pcisecuritystandards.org/document_library/', 40),
  ('hipaa', 'HIPAA', '2013',
   'Protecao de informacoes de saude. Aplica-se a clientes da area da saude.',
   'HHS', 'https://www.hhs.gov/hipaa/index.html', 50)
ON CONFLICT (code) DO UPDATE
  SET name = EXCLUDED.name,
      version = EXCLUDED.version,
      description = EXCLUDED.description,
      authority = EXCLUDED.authority,
      source_url = EXCLUDED.source_url,
      sort_order = EXCLUDED.sort_order;

WITH controles (framework_code, code, title, description, category, is_core, check_key, sort_order) AS (
  VALUES
  -- LGPD -------------------------------------------------------------------
  ('lgpd', 'LGPD-1', 'Base legal e consentimento registrado',
   'Ha registro de aceite de politica de monitoramento pelos titulares.',
   'dados_pessoais', true, 'consent_recorded', 10),
  ('lgpd', 'LGPD-2', 'Transparencia: politica de monitoramento vigente',
   'Politica de seguranca publicada e habilitada, legivel pelo funcionario.',
   'dados_pessoais', true, 'policy_published', 20),
  ('lgpd', 'LGPD-3', 'Definicao de prazos de retencao',
   'Prazo de descarte definido e ativo por tipo de dado.',
   'armazenamento', true, 'retention_active', 30),
  ('lgpd', 'LGPD-4', 'Atendimento ao titular em 15 dias',
   'Pedidos de acesso, portabilidade e eliminacao com prazo e responsavel.',
   'dados_pessoais', true, 'dsar_no_overdue', 40),
  ('lgpd', 'LGPD-5', 'Canal de exclusao do titular disponivel',
   'Rotina de eliminacao dos dados do titular operacional no gateway.',
   'dados_pessoais', true, 'erasure_available', 50),
  ('lgpd', 'LGPD-6', 'Registro das operacoes de tratamento',
   'Trilha de auditoria preenchida e com integridade verificada.',
   'auditoria', false, 'audit_chain_integrity', 60),
  ('lgpd', 'LGPD-7', 'Nomeacao de encarregado (DPO)',
   'Encarregado nomeado e divulgado; controle documental.',
   'governanca', false, null, 70),
  -- ISO 27001 ----------------------------------------------------------------
  ('iso27001', 'A.5.15', 'Controle de acesso',
   'Acesso a dados e funcoes concedido por papel e limitado ao necessario.',
   'acesso', true, 'rbac_in_use', 10),
  ('iso27001', 'A.5.33', 'Protecao de registros',
   'Registros de auditoria protegidos contra alteracao e exclusao.',
   'auditoria', true, 'audit_chain_integrity', 20),
  ('iso27001', 'A.8.10', 'Exclusao de informacao',
   'Informacao descartada quando deixa de ser necessaria, conforme prazo definido.',
   'armazenamento', true, 'retention_active', 30),
  ('iso27001', 'A.8.24', 'Uso de criptografia',
   'Criptografia em transito e em repouso nas comunicacoes e no armazenamento.',
   'seguranca', true, 'crypto_platform', 40),
  ('iso27001', 'A.5.7', 'Inteligencia de ameacas',
   'Ameacas conhecidas mapeadas em tecnicas MITRE ATT&CK.',
   'operacoes', false, 'mitre_mapping', 50),
  ('iso27001', 'A.8.16', 'Monitoramento de atividades',
   'Eventos de seguranca encaminhados para monitoramento (SIEM).',
   'operacoes', false, 'siem_configured', 60),
  ('iso27001', 'A.5.34', 'Privacidade e protecao de dados pessoais',
   'Pedidos de titular tratados dentro do prazo legal.',
   'dados_pessoais', true, 'dsar_no_overdue', 70),
  -- SOC 2 --------------------------------------------------------------------
  ('soc2', 'CC6.1', 'Controle de acesso logico',
   'Autorizacao por papel aplicada sobre os dados de cada empresa.',
   'acesso', true, 'rbac_in_use', 10),
  ('soc2', 'CC6.6', 'Restricao de acesso por localizacao',
   'Acesso de origem geografica nao autorizada bloqueado.',
   'acesso', false, 'geo_blocking_enabled', 20),
  ('soc2', 'CC7.1', 'Deteccao de configuracao indevida',
   'Dispositivo nao reconhecido gera alerta ao administrador.',
   'operacoes', false, 'device_alerts', 30),
  ('soc2', 'CC7.2', 'Monitoramento de eventos de seguranca',
   'Eventos relevantes coletados e disponiveis para analise.',
   'operacoes', true, 'siem_configured', 40),
  ('soc2', 'CC7.3', 'Avaliacao de incidentes',
   'Violacoes classificadas por tecnica de ataque e tratadas.',
   'operacoes', false, 'mitre_mapping', 50),
  ('soc2', 'CC7.4', 'Resposta a incidentes',
   'Violacoes com resposta registrada e prazo de atendimento acompanhado.',
   'operacoes', false, 'incident_response', 60),
  ('soc2', 'CC9.1', 'Avaliacao de risco',
   'Risco de usuarios avaliado e acompanhado (motor de risco).',
   'governanca', false, 'risk_scoring_active', 70),
  ('soc2', 'A1.2', 'Disponibilidade e capacidade',
   'Politica de retencao e descarte mantem o ambiente dentro da capacidade.',
   'armazenamento', false, 'retention_active', 80),
  -- PCI DSS ------------------------------------------------------------------
  ('pci_dss', '3.2.1', 'Nao armazenar dados sensiveis de autenticacao',
   'Dados de cartao e segredos nao sao capturados pela monitoracao.',
   'dados_pessoais', true, 'dlp_classifiers_active', 10),
  ('pci_dss', '3.4.2', 'Mascaramento em exibicao',
   'Dado sensivel identificado em tela e redigido antes de ser gravado.',
   'dados_pessoais', true, 'dlp_redaction', 20),
  ('pci_dss', '7.2', 'Acesso por necessidade de conhecer',
   'Acesso limitado por papel e por empresa.',
   'acesso', true, 'rbac_in_use', 30),
  ('pci_dss', '10.5', 'Trilha de auditoria protegida',
   'Registros de auditoria nao podem ser alterados.',
   'auditoria', true, 'audit_chain_integrity', 40),
  -- HIPAA --------------------------------------------------------------------
  ('hipaa', '164.312(a)(1)', 'Controle de acesso a informacao de saude',
   'Acesso a dados de saude limitado por papel.',
   'acesso', true, 'rbac_in_use', 10),
  ('hipaa', '164.312(b)', 'Registros de auditoria',
   'Acesso e alteracao registrados de forma integra.',
   'auditoria', true, 'audit_chain_integrity', 20),
  ('hipaa', '164.312(e)(1)', 'Criptografia em transito',
   'Dados em transito protegidos por TLS.',
   'seguranca', true, 'crypto_platform', 30),
  ('hipaa', '164.530(j)', 'Retencao de documentacao',
   'Documentacao e registros mantidos pelo prazo definido.',
   'armazenamento', false, 'retention_active', 40)
)
INSERT INTO public.compliance_controls (framework_id, code, title, description, category, is_core, check_key, sort_order)
SELECT f.id, c.code, c.title, c.description, c.category, c.is_core, c.check_key, c.sort_order
FROM controles c
JOIN public.compliance_frameworks f ON f.code = c.framework_code
ON CONFLICT (framework_id, code) DO UPDATE
  SET title = EXCLUDED.title,
      description = EXCLUDED.description,
      category = EXCLUDED.category,
      is_core = EXCLUDED.is_core,
      check_key = EXCLUDED.check_key,
      sort_order = EXCLUDED.sort_order;
