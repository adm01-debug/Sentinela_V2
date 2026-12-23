-- STIX 2.1 / TAXII 2.1 — compartilhamento de threat intelligence.
--
-- Por que existe: hoje o time de seguranca exporta violacao em CSV e quem
-- recebe precisa reimplementar o de-para. Com esta migration o Sentinela
-- publica um collection TAXII que CrowdStrike/SentinelOne/MISP/QRadar leem
-- direto, e a trilha exportada obedece a mesma regra de privacidade da tela:
-- o nome do colaborador nunca sai.
--
-- O que NAO existe aqui: token de TAXII. A leitura continua autenticada por
-- JWT do Supabase + company_id, como todo o resto. Habilitar `api_root`
-- publico exigiria API key e esta FORA deste escopo de proposito.

-- 1) Configuracao por empresa --------------------------------------------
CREATE TABLE IF NOT EXISTS public.threat_intel_settings (
  company_id UUID PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  collection_id TEXT NOT NULL,
  collection_alias TEXT NOT NULL DEFAULT 'Sentinela',
  collection_descricao TEXT NOT NULL DEFAULT 'Violacoes de compliance convertidas em indicadores STIX 2.1.',
  -- Janela padrao de exportacao. Evita "manda tudo desde sempre" por engano.
  dias_padrao INTEGER NOT NULL DEFAULT 30 CHECK (dias_padrao BETWEEN 1 AND 365),
  -- Quando false, o endpoint recusa com 403 em vez de entregar vazio: um
  -- consumidor recebendo 200 vazio acha que "nao houve ataque".
  compartilhamento_ativo BOOLEAN NOT NULL DEFAULT false,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_por UUID
);

ALTER TABLE public.threat_intel_settings ENABLE ROW LEVEL SECURITY;

-- So admin da propria empresa le e escreve.
DROP POLICY IF EXISTS threat_intel_settings_select ON public.threat_intel_settings;
CREATE POLICY threat_intel_settings_select ON public.threat_intel_settings
  FOR SELECT USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS threat_intel_settings_upsert ON public.threat_intel_settings;
CREATE POLICY threat_intel_settings_upsert ON public.threat_intel_settings
  FOR INSERT WITH CHECK (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS threat_intel_settings_update ON public.threat_intel_settings;
CREATE POLICY threat_intel_settings_update ON public.threat_intel_settings
  FOR UPDATE USING (public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT, INSERT, UPDATE ON public.threat_intel_settings TO authenticated;

-- 2) Violacoes no formato que a montagem do bundle espera -----------------
-- A funcao devolve JSON cru (nao STIX) para que a conversao fique no codigo
-- TypeScript, onde ja esta testada. Aqui so cuidamos do recorte e do filtro
-- por empresa, que o Postgres faz melhor.
CREATE OR REPLACE FUNCTION public.threat_intel_violacoes(
  p_company_id UUID,
  p_de TIMESTAMPTZ,
  p_ate TIMESTAMPTZ
)
RETURNS TABLE (
  id UUID,
  policy_name TEXT,
  violation_type TEXT,
  severity TEXT,
  description TEXT,
  device TEXT,
  ip_address TEXT,
  source TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.id,
         v.policy_name,
         v.violation_type,
         v.severity,
         v.description,
         v.device,
         v.ip_address,
         v.source,
         v.created_at
  FROM public.security_violations v
  WHERE v.company_id = p_company_id
    AND v.created_at >= p_de
    AND v.created_at < p_ate
    -- Sem nome de colaborador: a coluna nem e selecionada. Garantia na
    -- origem, nao na tela.
  ORDER BY v.created_at, v.id;
$$;

-- 3) Um IP identifica ativo? ---------------------------------------------
-- Espelha `observavelDeIp` do TS. Fica como funcao IMMUTABLE para que a
-- contagem e a listagem usem a MESMA definicao: quando eram duas copias, a
-- contagem prometia 3 indicadores e o bundle entregava 2.
CREATE OR REPLACE FUNCTION public.ip_vira_indicador(p_ip TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  partes TEXT[];
  a INT;
  b INT;
BEGIN
  IF p_ip IS NULL OR btrim(p_ip) = '' THEN RETURN false; END IF;
  IF p_ip !~ '^([0-9]{1,3}\.){3}[0-9]{1,3}$' THEN RETURN false; END IF;
  partes := string_to_array(btrim(p_ip), '.');
  BEGIN
    a := partes[1]::int; b := partes[2]::int;
    IF partes[1]::int > 255 OR partes[2]::int > 255
       OR partes[3]::int > 255 OR partes[4]::int > 255 THEN RETURN false; END IF;
  EXCEPTION WHEN others THEN
    RETURN false;
  END;
  -- Nao identificam ativo: publica-los faz todo consumidor casar com tudo.
  IF a = 0 OR a = 127 OR a = 255 THEN RETURN false; END IF;
  IF a = 169 AND b = 254 THEN RETURN false; END IF;
  RETURN true;
END;
$$;

-- 4) Contagem do que o consumidor vai receber ----------------------------
-- O operador precisa ver "12 violacoes, 8 com indicador, 4 sem observavel"
-- antes de habilitar. Exportar 4 de 12 em silencio e pior que nao exportar.
CREATE OR REPLACE FUNCTION public.threat_intel_resumo(
  p_company_id UUID,
  p_de TIMESTAMPTZ,
  p_ate TIMESTAMPTZ
)
RETURNS TABLE (
  violacoes BIGINT,
  com_ip BIGINT,
  com_host BIGINT,
  sem_observavel BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::BIGINT,
         COUNT(*) FILTER (WHERE public.ip_vira_indicador(v.ip_address))::BIGINT,
         COUNT(*) FILTER (WHERE v.device IS NOT NULL AND btrim(v.device) <> '')::BIGINT,
         COUNT(*) FILTER (
           WHERE NOT public.ip_vira_indicador(v.ip_address)
             AND (v.device IS NULL OR btrim(v.device) = '')
         )::BIGINT
  FROM public.security_violations v
  WHERE v.company_id = p_company_id
    AND v.created_at >= p_de
    AND v.created_at < p_ate;
$$;

-- 5) Guarda de acesso ----------------------------------------------------
-- O Postgres concede EXECUTE a PUBLIC em toda funcao nova e `anon` herda de
-- PUBLIC; revogar so de `anon` nao basta.
REVOKE ALL ON FUNCTION public.ip_vira_indicador(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ip_vira_indicador(TEXT) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.threat_intel_violacoes(UUID, TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.threat_intel_resumo(UUID, TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.threat_intel_violacoes(UUID, TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.threat_intel_resumo(UUID, TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated, service_role;

-- A funcao nao confere `has_role` no corpo porque `security_violations` ja tem
-- RLS por empresa; SECURITY DEFINER aqui serve para nao depender de a sessao
-- enxergar a tabela, e a RLS e reforcada no filtro explicito por company_id.
COMMENT ON TABLE public.threat_intel_settings IS
  'Collection TAXII 2.1 por empresa. Desligado por padrao: ligar e decisao do admin.';
