-- EDR/XDR — o Sentinela fala com o console de endpoint da empresa.
--
-- Por que existe: hoje a deteccao de endpoint (CrowdStrike Falcon, SentinelOne,
-- Defender for Endpoint) vive num painel separado do compliance. O analista ve
-- "colaborador copiou arquivo" aqui e "host com PowerShell suspeito" la, e nao
-- consegue juntar. Estas tabelas trazem a deteccao para dentro do Sentinela e a
-- correlacionam com security_violations pelo host/IP, que e o que transforma
-- alerta isolado em caso.
--
-- O que NAO existe aqui: credencial do console em texto. O campo
-- credenciais_cifradas guarda o blob que a edge ja cifra; nenhum grant o expoe.

-- 1) Configuracao por empresa ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.edr_consoles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  fornecedor TEXT NOT NULL CHECK (fornecedor IN ('crowdstrike', 'sentinelone', 'defender')),
  nome TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  credenciais_cifradas TEXT,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  permite_isolamento BOOLEAN NOT NULL DEFAULT false,
  ativo BOOLEAN NOT NULL DEFAULT true,
  pausado_ate TIMESTAMPTZ,
  falhas_consecutivas INTEGER NOT NULL DEFAULT 0,
  ultimo_sucesso_em TIMESTAMPTZ,
  ultimo_erro TEXT,
  ultimo_erro_em TIMESTAMPTZ,
  dias_retroativos INTEGER NOT NULL DEFAULT 7 CHECK (dias_retroativos BETWEEN 1 AND 90),
  criado_por UUID,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT edr_consoles_empresa_fornecedor_unico UNIQUE (company_id, fornecedor, nome)
);

CREATE INDEX IF NOT EXISTS idx_edr_consoles_empresa ON public.edr_consoles(company_id) WHERE ativo = true;

ALTER TABLE public.edr_consoles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS edr_consoles_select ON public.edr_consoles;
CREATE POLICY edr_consoles_select ON public.edr_consoles
  FOR SELECT USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS edr_consoles_insert ON public.edr_consoles;
CREATE POLICY edr_consoles_insert ON public.edr_consoles
  FOR INSERT WITH CHECK (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS edr_consoles_update ON public.edr_consoles;
CREATE POLICY edr_consoles_update ON public.edr_consoles
  FOR UPDATE USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS edr_consoles_delete ON public.edr_consoles;
CREATE POLICY edr_consoles_delete ON public.edr_consoles
  FOR DELETE USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

-- A credencial cifrada nunca volta para o cliente: o grant e por coluna.
REVOKE ALL ON public.edr_consoles FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, company_id, fornecedor, nome, endpoint, config, permite_isolamento,
              ativo, pausado_ate, falhas_consecutivas, ultimo_sucesso_em, ultimo_erro,
              ultimo_erro_em, dias_retroativos, criado_em, atualizado_em),
      INSERT, UPDATE, DELETE ON public.edr_consoles TO authenticated;

-- 2) Deteccoes normalizadas ------------------------------------------------
-- Nome de colaborador NAO existe nesta tabela de proposito: endpoint identifica
-- maquina. O caso aponta para a violacao; o nome sai da tela que tem permissao.
CREATE TABLE IF NOT EXISTS public.edr_deteccoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  console_id UUID REFERENCES public.edr_consoles(id) ON DELETE SET NULL,
  fornecedor TEXT NOT NULL CHECK (fornecedor IN ('crowdstrike', 'sentinelone', 'defender')),
  id_externo TEXT NOT NULL,
  hostname TEXT NOT NULL,
  host_id TEXT,
  severidade TEXT NOT NULL CHECK (severidade IN ('low', 'medium', 'high', 'critical')),
  titulo TEXT NOT NULL,
  tecnica_mitre TEXT,
  ip_origem TEXT,
  ip_destino TEXT,
  ocorrida_em TIMESTAMPTZ NOT NULL,
  correlacionada BOOLEAN NOT NULL DEFAULT false,
  violacao_ids UUID[] NOT NULL DEFAULT '{}'::uuid[],
  motivo_correlacao TEXT CHECK (motivo_correlacao IN ('ip', 'host', 'nenhuma')),
  severidade_caso TEXT NOT NULL CHECK (severidade_caso IN ('low', 'medium', 'high', 'critical')),
  bruto JSONB NOT NULL DEFAULT '{}'::jsonb,
  importada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT edr_deteccoes_unica_por_console UNIQUE (company_id, fornecedor, id_externo)
);

CREATE INDEX IF NOT EXISTS idx_edr_deteccoes_empresa_data ON public.edr_deteccoes(company_id, ocorrida_em DESC);
CREATE INDEX IF NOT EXISTS idx_edr_deteccoes_host ON public.edr_deteccoes(company_id, hostname);
CREATE INDEX IF NOT EXISTS idx_edr_deteccoes_caso ON public.edr_deteccoes(company_id, severidade_caso) WHERE correlacionada = true;

ALTER TABLE public.edr_deteccoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS edr_deteccoes_select ON public.edr_deteccoes;
CREATE POLICY edr_deteccoes_select ON public.edr_deteccoes
  FOR SELECT USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT ON public.edr_deteccoes TO authenticated;

-- 3) Trilha de acoes pedidas ao console -------------------------------------
CREATE TABLE IF NOT EXISTS public.edr_acoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  console_id UUID REFERENCES public.edr_consoles(id) ON DELETE SET NULL,
  fornecedor TEXT NOT NULL,
  acao TEXT NOT NULL CHECK (acao IN ('isolar_host', 'liberar_host', 'coletar_triagem', 'varrer_host')),
  hostname TEXT NOT NULL,
  host_id TEXT,
  motivo TEXT,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'enviada', 'falhou', 'recusada')),
  erro TEXT,
  solicitada_por UUID,
  solicitada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  respondida_em TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_edr_acoes_empresa ON public.edr_acoes(company_id, solicitada_em DESC);

ALTER TABLE public.edr_acoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS edr_acoes_select ON public.edr_acoes;
CREATE POLICY edr_acoes_select ON public.edr_acoes
  FOR SELECT USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT ON public.edr_acoes TO authenticated;

-- 4) Correlacao com security_violations -------------------------------------
CREATE OR REPLACE FUNCTION public.edr_violacoes_correlacionaveis(
  p_company_id UUID,
  p_de TIMESTAMPTZ,
  p_ate TIMESTAMPTZ
)
RETURNS TABLE (
  id UUID,
  device TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.id, v.device, v.ip_address, v.created_at
  FROM public.security_violations v
  WHERE public.user_in_company(auth.uid(), p_company_id)
    AND v.created_at BETWEEN p_de AND p_ate;
$$;

CREATE OR REPLACE FUNCTION public.edr_resumo(
  p_company_id UUID,
  p_desde TIMESTAMPTZ
)
RETURNS TABLE (
  total BIGINT,
  criticas BIGINT,
  correlacionadas BIGINT,
  hosts BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::BIGINT,
         count(*) FILTER (WHERE severidade = 'critical')::BIGINT,
         count(*) FILTER (WHERE correlacionada)::BIGINT,
         count(DISTINCT hostname)::BIGINT
  FROM public.edr_deteccoes
  WHERE company_id = p_company_id
    AND public.user_in_company(auth.uid(), p_company_id)
    AND ocorrida_em >= p_desde;
$$;

REVOKE ALL ON FUNCTION public.edr_violacoes_correlacionaveis(UUID, TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.edr_resumo(UUID, TIMESTAMPTZ) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.edr_violacoes_correlacionaveis(UUID, TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION public.edr_resumo(UUID, TIMESTAMPTZ) TO authenticated;

-- 5) Expurgo: deteccao de endpoint e dado de operacao, violacao e compliance.
CREATE OR REPLACE FUNCTION public.edr_expurgar_antigas(p_dias INTEGER DEFAULT 180)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_apagadas INTEGER;
BEGIN
  IF p_dias < 30 THEN
    RAISE EXCEPTION 'janela_minima_30_dias';
  END IF;
  DELETE FROM public.edr_deteccoes
  WHERE ocorrida_em < now() - make_interval(days => p_dias);
  GET DIAGNOSTICS v_apagadas = ROW_COUNT;
  RETURN v_apagadas;
END;
$$;

REVOKE ALL ON FUNCTION public.edr_expurgar_antigas(INTEGER) FROM PUBLIC, anon, authenticated;
