-- is_country_blocked tinha dois defeitos, medidos em Postgres descartavel com a
-- definicao exata que esta em producao (`pg_get_functiondef`):
--
--   1. Ignorava `geo_blocks.block_type`. No modo allowlist, um pais que o admin
--      marcou como 'block' virava o unico pais liberado, e todo o resto era
--      bloqueado -- o inverso exato da intencao.
--   2. Com o modo allowlist ligado e `geo_blocks` vazia, devolvia true para
--      qualquer pais: bloqueio total, inclusive do Brasil.
--
-- Hoje nenhuma edge chama a funcao, entao o estrago e latente; ele arma no
-- momento em que alguem ligar a aplicacao do geobloqueio. Por isso o conserto
-- vem antes de qualquer fiacao de bloqueio.
--
-- Lista vazia no modo allowlist passa a nao bloquear ninguem: uma allowlist sem
-- nenhuma entrada so pode significar "ainda nao configurado", nunca "nao
-- liberar ninguem" -- nenhum operador quer derrubar 100% do trafego, o proprio
-- incluido. Quem quiser a postura oposta (negar por padrao) precisa dizer isso
-- explicitamente, cadastrando o pais permitido.
--
-- A regra final honra o admin nos dois modos: um pais marcado como 'block' e
-- valendo bloqueia em qualquer modo (antes, no allowlist, essa marcacao era
-- silenciosamente ignorada); no allowlist, alem disso, so passa quem esta
-- marcado como 'allow', desde que exista ao menos uma entrada 'allow'.

CREATE OR REPLACE FUNCTION public.is_country_blocked(p_country_code text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_tem_allowlist BOOLEAN;
  v_liberado BOOLEAN;
BEGIN
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;

  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN false;
  END IF;

  -- Bloqueio explicito vale em qualquer modo.
  IF EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE country_code = UPPER(p_country_code)
      AND block_type = 'block'
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) THEN
    RETURN true;
  END IF;

  IF v_settings.mode = 'blocklist' THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE block_type = 'allow'
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_tem_allowlist;

  IF NOT v_tem_allowlist THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE country_code = UPPER(p_country_code)
      AND block_type = 'allow'
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_liberado;

  RETURN NOT v_liberado;
END;
$function$;

-- get_geo_blocking_info delega o campo `blocked` para is_country_blocked, entao
-- herda o conserto acima. O que ela resolvia sozinha era o `reason`, pegando
-- qualquer linha ativa do pais: com uma entrada 'allow' cadastrada, o motivo
-- exibido na tela podia ser o da liberacao, nao o do bloqueio. Passa a preferir
-- a linha 'block', que e a unica que explica um bloqueio.
CREATE OR REPLACE FUNCTION public.get_geo_blocking_info(p_country_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_block RECORD;
  v_is_blocked BOOLEAN;
BEGIN
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;

  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN jsonb_build_object('enabled', false, 'blocked', false);
  END IF;

  SELECT * INTO v_block FROM geo_blocks
  WHERE country_code = UPPER(p_country_code)
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  ORDER BY (block_type = 'block') DESC
  LIMIT 1;

  v_is_blocked := is_country_blocked(p_country_code);

  RETURN jsonb_build_object(
    'enabled', true,
    'blocked', v_is_blocked,
    'mode', v_settings.mode,
    'reason', v_block.reason,
    'block_vpn', v_settings.block_vpn,
    'block_tor', v_settings.block_tor,
    'block_proxy', v_settings.block_proxy
  );
END;
$function$;
