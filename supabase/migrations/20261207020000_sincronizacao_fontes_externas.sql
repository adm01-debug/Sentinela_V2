-- Sincronização entre sistemas: as fontes (Singu_V2, Departamento_Pessoal_V3,
-- Promo_Gifts_V4) são a verdade; o Sentinela mantém um espelho somente-leitura
-- para não haver duas verdades sobre o mesmo tema.
--
-- Nada aqui é editável pela aplicação: o espelho só muda via a edge function
-- sync-fonte-externa, que grava com service_role. A UI lê.

-- 1. Ledger: uma linha por execução de sincronização de uma fonte.
CREATE TABLE IF NOT EXISTS public.fonte_sync_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte TEXT NOT NULL CHECK (fonte IN ('singu', 'departamento_pessoal', 'promo_gifts')),
  entidade TEXT NOT NULL,
  iniciado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalizado_em TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'em_andamento'
    CHECK (status IN ('em_andamento', 'sucesso', 'parcial', 'falha')),
  registros_lidos INTEGER NOT NULL DEFAULT 0,
  registros_gravados INTEGER NOT NULL DEFAULT 0,
  registros_ignorados INTEGER NOT NULL DEFAULT 0,
  watermark TIMESTAMPTZ,
  erro TEXT,
  detalhes JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS fonte_sync_runs_fonte_idx
  ON public.fonte_sync_runs (fonte, entidade, iniciado_em DESC);

-- 2. Espelho de empresas (clientes, fornecedores e transportadoras).
--    A origem é Singu_V2: companies + as tabelas 1:1 suppliers/carriers
--    discriminam o papel da empresa. Uma empresa pode ser fornecedora E
--    transportadora, por isso o papel é gravado como array.
CREATE TABLE IF NOT EXISTS public.empresas_espelho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte TEXT NOT NULL DEFAULT 'singu',
  origem_id UUID NOT NULL,
  origem_user_id UUID,
  razao_social TEXT NOT NULL,
  nome_fantasia TEXT,
  cnpj TEXT,
  email TEXT,
  telefone TEXT,
  site TEXT,
  endereco TEXT,
  cidade TEXT,
  uf TEXT,
  papeis TEXT[] NOT NULL DEFAULT '{}',
  segmento TEXT,
  tags TEXT[] DEFAULT '{}',
  observacoes TEXT,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  origem_atualizada_em TIMESTAMPTZ,
  sincronizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  ativo BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT empresas_espelho_origem_uk UNIQUE (fonte, origem_id)
);

CREATE INDEX IF NOT EXISTS empresas_espelho_razao_idx ON public.empresas_espelho (razao_social);
CREATE INDEX IF NOT EXISTS empresas_espelho_cnpj_idx ON public.empresas_espelho (cnpj);
CREATE INDEX IF NOT EXISTS empresas_espelho_papeis_idx ON public.empresas_espelho USING GIN (papeis);

-- 3. Espelho de contatos de empresas.
CREATE TABLE IF NOT EXISTS public.contatos_empresa_espelho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte TEXT NOT NULL DEFAULT 'singu',
  origem_id UUID NOT NULL,
  empresa_espelho_id UUID REFERENCES public.empresas_espelho (id) ON DELETE CASCADE,
  empresa_origem_id UUID NOT NULL,
  nome TEXT NOT NULL,
  sobrenome TEXT,
  cargo TEXT,
  papel TEXT,
  email TEXT,
  telefone TEXT,
  whatsapp TEXT,
  linkedin TEXT,
  aniversario DATE,
  observacoes TEXT,
  tags TEXT[] DEFAULT '{}',
  sincronizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  ativo BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT contatos_empresa_espelho_origem_uk UNIQUE (fonte, origem_id)
);

CREATE INDEX IF NOT EXISTS contatos_empresa_empresa_idx
  ON public.contatos_empresa_espelho (empresa_origem_id);

-- 4. Espelho de colaboradores da Promo Brindes (fonte: Departamento_Pessoal_V3).
CREATE TABLE IF NOT EXISTS public.colaboradores_espelho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte TEXT NOT NULL DEFAULT 'departamento_pessoal',
  origem_id UUID NOT NULL,
  nome TEXT NOT NULL,
  email_corporativo TEXT,
  celular TEXT,
  matricula TEXT,
  cpf_mascarado TEXT,
  cargo TEXT,
  departamento TEXT,
  gestor_nome TEXT,
  foto_url TEXT,
  data_admissao DATE,
  data_desligamento DATE,
  status TEXT,
  sincronizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  ativo BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT colaboradores_espelho_origem_uk UNIQUE (fonte, origem_id)
);

CREATE INDEX IF NOT EXISTS colaboradores_espelho_nome_idx ON public.colaboradores_espelho (nome);

-- 5. Espelho de catálogo: produtos + técnicas de personalização (Promo_Gifts_V4).
CREATE TABLE IF NOT EXISTS public.produtos_espelho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte TEXT NOT NULL DEFAULT 'promo_gifts',
  origem_id UUID NOT NULL,
  sku TEXT,
  nome TEXT NOT NULL,
  categoria TEXT,
  descricao TEXT,
  material TEXT,
  imagem_url TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  origem_atualizada_em TIMESTAMPTZ,
  sincronizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT produtos_espelho_origem_uk UNIQUE (fonte, origem_id)
);

CREATE INDEX IF NOT EXISTS produtos_espelho_sku_idx ON public.produtos_espelho (sku);

CREATE TABLE IF NOT EXISTS public.produto_tecnicas_espelho (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte TEXT NOT NULL DEFAULT 'promo_gifts',
  origem_id UUID NOT NULL,
  produto_espelho_id UUID REFERENCES public.produtos_espelho (id) ON DELETE CASCADE,
  produto_origem_id UUID NOT NULL,
  tecnica TEXT NOT NULL,
  max_cores TEXT,
  local_aplicacao TEXT,
  area_maxima TEXT,
  prazo_dias INTEGER,
  quantidade_minima INTEGER,
  sincronizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT produto_tecnicas_espelho_origem_uk UNIQUE (fonte, origem_id)
);

CREATE INDEX IF NOT EXISTS produto_tecnicas_produto_idx
  ON public.produto_tecnicas_espelho (produto_origem_id);

-- 6. Gravação idempotente. O espelho só é escrito pelo service_role; a função
--    resolve o que já existe e atualiza em vez de duplicar.
CREATE OR REPLACE FUNCTION public.fn_espelhar_empresa(
  p_origem_id UUID,
  p_razao_social TEXT,
  p_papeis TEXT[],
  p_payload JSONB DEFAULT '{}'::jsonb,
  p_origem_atualizada_em TIMESTAMPTZ DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.empresas_espelho (
    origem_id, razao_social, papeis, nome_fantasia, email, telefone,
    site, endereco, cidade, uf, segmento, tags, observacoes, metadata_json,
    origem_atualizada_em, sincronizado_em, ativo
  )
  VALUES (
    p_origem_id, p_razao_social, COALESCE(p_papeis, '{}'),
    p_payload->>'nome_fantasia', p_payload->>'email', p_payload->>'telefone',
    p_payload->>'site', p_payload->>'endereco', p_payload->>'cidade', p_payload->>'uf',
    p_payload->>'segmento',
    COALESCE(ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload->'tags', '[]'::jsonb))), '{}'),
    p_payload->>'observacoes', COALESCE(p_payload->'metadata', '{}'::jsonb),
    p_origem_atualizada_em, now(), true
  )
  ON CONFLICT (fonte, origem_id) DO UPDATE SET
    razao_social = EXCLUDED.razao_social,
    papeis = EXCLUDED.papeis,
    nome_fantasia = EXCLUDED.nome_fantasia,
    email = EXCLUDED.email,
    telefone = EXCLUDED.telefone,
    site = EXCLUDED.site,
    endereco = EXCLUDED.endereco,
    cidade = EXCLUDED.cidade,
    uf = EXCLUDED.uf,
    segmento = EXCLUDED.segmento,
    tags = EXCLUDED.tags,
    observacoes = EXCLUDED.observacoes,
    metadata_json = EXCLUDED.metadata_json,
    origem_atualizada_em = EXCLUDED.origem_atualizada_em,
    sincronizado_em = now(),
    ativo = true
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

-- 7. RLS: leitura para autenticados; escrita só via service_role.
ALTER TABLE public.fonte_sync_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.empresas_espelho ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contatos_empresa_espelho ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colaboradores_espelho ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos_espelho ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produto_tecnicas_espelho ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "empresas_espelho_select_auth" ON public.empresas_espelho;
CREATE POLICY "empresas_espelho_select_auth" ON public.empresas_espelho
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "contatos_espelho_select_auth" ON public.contatos_empresa_espelho;
CREATE POLICY "contatos_espelho_select_auth" ON public.contatos_empresa_espelho
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "colaboradores_espelho_select_auth" ON public.colaboradores_espelho;
CREATE POLICY "colaboradores_espelho_select_auth" ON public.colaboradores_espelho
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "produtos_espelho_select_auth" ON public.produtos_espelho;
CREATE POLICY "produtos_espelho_select_auth" ON public.produtos_espelho
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "produto_tecnicas_espelho_select_auth" ON public.produto_tecnicas_espelho;
CREATE POLICY "produto_tecnicas_espelho_select_auth" ON public.produto_tecnicas_espelho
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "fonte_sync_runs_select_auth" ON public.fonte_sync_runs;
CREATE POLICY "fonte_sync_runs_select_auth" ON public.fonte_sync_runs
  FOR SELECT TO authenticated USING (true);

REVOKE ALL ON public.empresas_espelho FROM anon;
REVOKE ALL ON public.contatos_empresa_espelho FROM anon;
REVOKE ALL ON public.colaboradores_espelho FROM anon;
REVOKE ALL ON public.produtos_espelho FROM anon;
REVOKE ALL ON public.produto_tecnicas_espelho FROM anon;
REVOKE ALL ON public.fonte_sync_runs FROM anon;

GRANT SELECT ON public.empresas_espelho TO authenticated;
GRANT SELECT ON public.contatos_empresa_espelho TO authenticated;
GRANT SELECT ON public.colaboradores_espelho TO authenticated;
GRANT SELECT ON public.produtos_espelho TO authenticated;
GRANT SELECT ON public.produto_tecnicas_espelho TO authenticated;
GRANT SELECT ON public.fonte_sync_runs TO authenticated;

COMMENT ON TABLE public.empresas_espelho IS
  'Espelho somente-leitura de companies (Singu_V2). Fonte da verdade permanece no Singu; nunca editar aqui.';
COMMENT ON TABLE public.colaboradores_espelho IS
  'Espelho somente-leitura de colaboradores (Departamento_Pessoal_V3). CPF sempre mascarado.';
COMMENT ON TABLE public.produtos_espelho IS
  'Espelho somente-leitura do catalogo de produtos (Promo_Gifts_V4), com tecnicas de personalizacao.';