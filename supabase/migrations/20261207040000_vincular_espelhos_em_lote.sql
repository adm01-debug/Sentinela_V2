-- Liga cada contato espelhado ao espelho da empresa dele.
--
-- Por que: `contatos_empresa_espelho.empresa_espelho_id` e a FK para
-- `empresas_espelho.id` (a `origem_id` do pai nao serve de FK porque a unique
-- e composta `(fonte, origem_id)`). A edge function grava empresas e contatos
-- em lote — sem esta funcao, ou ela faz um SELECT por contato (4729 idas ao
-- banco no Singu) ou fica com a FK vazia e o painel mostra contato orfao.
--
-- Idaempotente: so toca linhas com empresa_espelho_id desatualizado para a
-- da empresa, e casa por `empresa_origem_id` (o id na fonte).
CREATE OR REPLACE FUNCTION public.fn_vincular_contatos_espelho(p_fonte TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_afetados INTEGER;
BEGIN
  UPDATE public.contatos_empresa_espelho c
     SET empresa_espelho_id = e.id
    FROM public.empresas_espelho e
   WHERE c.fonte = p_fonte
     AND e.fonte = p_fonte
     AND c.empresa_origem_id = e.origem_id
     AND c.empresa_espelho_id IS DISTINCT FROM e.id;

  GET DIAGNOSTICS v_afetados = ROW_COUNT;
  RETURN v_afetados;
END;
$$;

COMMENT ON FUNCTION public.fn_vincular_contatos_espelho(TEXT) IS
  'Resolve empresa_espelho_id dos contatos espelhados em lote, apos a carga.';

-- Mesma lacuna para produto_tecnicas_espelho: a linha nasce com
-- produto_espelho_id nulo porque produtos e posicoes sao gravados em lotes
-- separados, e `produto_origem_id` nao pode ser FK (a unique do pai e composta).
CREATE OR REPLACE FUNCTION public.fn_vincular_tecnicas_espelho(p_fonte TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_afetados INTEGER;
BEGIN
  UPDATE public.produto_tecnicas_espelho t
     SET produto_espelho_id = p.id
    FROM public.produtos_espelho p
   WHERE t.fonte = p_fonte
     AND p.fonte = p_fonte
     AND t.produto_origem_id = p.origem_id
     AND t.produto_espelho_id IS DISTINCT FROM p.id;

  GET DIAGNOSTICS v_afetados = ROW_COUNT;
  RETURN v_afetados;
END;
$$;

COMMENT ON FUNCTION public.fn_vincular_tecnicas_espelho(TEXT) IS
  'Resolve produto_espelho_id das posicoes espelhadas em lote, apos a carga.';

-- O painel filtra contatos por empresa; sem indice isso vira seq scan.
CREATE INDEX IF NOT EXISTS idx_contatos_espelho_empresa
  ON public.contatos_empresa_espelho (empresa_espelho_id);

CREATE INDEX IF NOT EXISTS idx_tecnicas_espelho_produto
  ON public.produto_tecnicas_espelho (produto_espelho_id);

REVOKE ALL ON FUNCTION public.fn_vincular_contatos_espelho(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_vincular_contatos_espelho(TEXT) TO service_role;
REVOKE ALL ON FUNCTION public.fn_vincular_tecnicas_espelho(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_vincular_tecnicas_espelho(TEXT) TO service_role;