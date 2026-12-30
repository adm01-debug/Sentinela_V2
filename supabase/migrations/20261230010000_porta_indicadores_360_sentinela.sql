-- Porta `indicadores-360` do Sentinela (decisao do dono Q70, 23/12/2026; etapa E318).
--
-- O Promo 360 le os sistemas donos por esta porta, em intervalo fixo, e nao
-- recalcula conta de outro sistema. O contrato e o modelo em
-- docs/contratos/indicadores-360/_modelo.md (Promo_360_V1).
--
-- Regras que a funcao respeita:
--   * devolve indicador JA CALCULADO. Nada de linha crua.
--   * sem dado -> o item NAO vai na resposta. Nunca zero no lugar de "sem dado".
--   * so vale o que aconteceu a partir da data de estreia (Q51, Q55).
--   * sem dado pessoal: nao devolve nome de colaborador, de dispositivo nem
--     conteudo de arquivo. So contagem, valor, prazo e o codigo da regra.
--   * o que o Sentinela nao consegue medir sozinho (depende do DP) nao sai
--     por esta porta: fica para o Promo 360 cruzar.
--
-- Chave: uma por consumidor, em `indicadores_360_chaves` (Vault do consumidor).
-- Sem registro ativo, a funcao recusa com 42501 (401 no PostgREST).


-- ---------------------------------------------------------------------------
-- Chaves de leitura da porta, uma por consumidor. Guarda so o hash: o valor
-- em claro fica no Vault do consumidor, nunca aqui.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.indicadores_360_chaves (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       text NOT NULL,
  empresa_id text,
  chave_hash text NOT NULL UNIQUE,
  ativo      boolean NOT NULL DEFAULT true,
  expira_em  timestamptz,
  criado_em  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.indicadores_360_chaves IS
  'Chaves de leitura da porta indicadores-360 (Q70). Uma por consumidor; guarda so o hash sha256.';

ALTER TABLE public.indicadores_360_chaves ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.indicadores_360_chaves FROM anon, authenticated;

-- Ninguem le a tabela por PostgREST: a funcao SECURITY DEFINER e a unica porta.

CREATE OR REPLACE FUNCTION public.indicadores_360_sentinela(p_chave text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  -- Data de estreia (Q55): antes dela o dado nao e real e nao entra na conta.
  c_estreia      constant date := DATE '2027-01-05';
  -- Agente parado: sem sinal de vida ha mais que isto.
  c_agente_parado constant interval := interval '24 hours';
  v_empresa     text;
  v_nome        text;
  v_itens       jsonb := '[]'::jsonb;
  v_hoje        date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_inicio_mes  date := date_trunc('month', (now() AT TIME ZONE 'America/Sao_Paulo'))::date;
  v_fim_mes     date := (date_trunc('month', (now() AT TIME ZONE 'America/Sao_Paulo')) + interval '1 month - 1 day')::date;
  v_n           int;
  v_resp        int;
  v_valor       numeric;
  v_total       int;
  v_rec         record;
  v_recorte     jsonb;
BEGIN
  -- ---- 1. autenticacao da chave ----
  SELECT c.nome, c.empresa_id INTO v_nome, v_empresa
    FROM public.indicadores_360_chaves c
   WHERE c.chave_hash = encode(extensions.digest(p_chave, 'sha256'), 'hex')
     AND c.ativo
     AND (c.expira_em IS NULL OR c.expira_em > now())
   LIMIT 1;

  IF v_nome IS NULL THEN
    RAISE EXCEPTION 'chave invalida para indicadores-360' USING ERRCODE = '42501';
  END IF;

  -- Recorte: so a empresa que a chave enxerga.
  v_recorte := jsonb_build_object('empresa', v_empresa, 'setor', NULL, 'pessoa', NULL, 'cliente', NULL, 'ramo', NULL, 'produto', NULL);

  -- Antes da estreia nada e real: responde o envelope, sem item.
  IF v_hoje < c_estreia THEN
    RETURN jsonb_build_object(
      'contrato_versao', '1',
      'fonte', 'sentinela',
      'gerado_em', (to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00'),
      'sinal_de_vida', (to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00'),
      'data_de_estreia', to_char(c_estreia, 'YYYY-MM-DD'),
      'itens', '[]'::jsonb
    );
  END IF;

  -- ---- 2. P11.F1.I01 computadores com agente ativo ----
  SELECT count(*) INTO v_n
    FROM public.devices d
   WHERE d.is_active
     AND d.last_seen IS NOT NULL
     AND d.last_seen >= now() - c_agente_parado;
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F1.I01', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_n, 'unidade', 'computadores', 'n_amostra', v_n,
      'referencia_abrir', '/devices?status=ativo'
    );
  END IF;

  -- ---- 3. P11.F1.I02 agentes parados ----
  SELECT count(*) INTO v_n
    FROM public.devices d
   WHERE d.is_active
     AND (d.last_seen IS NULL OR d.last_seen < now() - c_agente_parado);
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F1.I02', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_n, 'unidade', 'computadores', 'n_amostra', v_n,
      'referencia_abrir', '/devices?status=parado'
    );
  END IF;

  -- ---- 4. P11.F1.I05 agente desligado ou removido ----
  SELECT count(*) INTO v_n
    FROM public.devices d
   WHERE NOT d.is_active;
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F1.I05', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_n, 'unidade', 'computadores', 'n_amostra', v_n,
      'referencia_abrir', '/devices?status=desligado'
    );
  END IF;

  -- ---- 5. P11.F2.I01 violacoes abertas por gravidade ----
  FOR v_rec IN
    SELECT v.severity AS gravidade, count(*) AS qtd
      FROM public.security_violations v
     WHERE v.status = 'open'
       AND (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date >= c_estreia
     GROUP BY 1
     ORDER BY 1
  LOOP
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F2.I01',
      'recorte', v_recorte || jsonb_build_object('setor', v_rec.gravidade),
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_rec.qtd, 'unidade', 'violacoes', 'n_amostra', v_rec.qtd,
      'referencia_abrir', '/violations?status=open&severity=' || v_rec.gravidade
    );
  END LOOP;

  -- ---- 6. P11.F2.I02 violacoes por tipo de regra (mes corrente) ----
  FOR v_rec IN
    SELECT v.violation_type AS tipo, count(*) AS qtd
      FROM public.security_violations v
     WHERE (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes
     GROUP BY 1
     ORDER BY 2 DESC, 1
  LOOP
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F2.I02',
      'recorte', v_recorte || jsonb_build_object('setor', v_rec.tipo),
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_rec.qtd, 'unidade', 'violacoes', 'n_amostra', v_rec.qtd,
      'referencia_abrir', '/violations?tipo=' || v_rec.tipo
    );
  END LOOP;

  -- ---- 7. P11.F2.I03 saida de arquivos para fora da empresa (mes) ----
  SELECT count(*) INTO v_n
    FROM public.file_transfers f
   WHERE f.direction = 'out'
     AND (f.occurred_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes;
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F2.I03', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_n, 'unidade', 'arquivos', 'n_amostra', v_n,
      'referencia_abrir', '/file-transfers?direction=out'
    );
  END IF;

  -- ---- 8. P11.F2.I04 saidas bloqueadas x apenas registradas (mes) ----
  FOR v_rec IN
    SELECT f.verdict AS desfecho, count(*) AS qtd
      FROM public.file_transfers f
     WHERE f.direction = 'out'
       AND f.verdict IN ('blocked', 'allowed')
       AND (f.occurred_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes
     GROUP BY 1
  LOOP
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F2.I04',
      'recorte', v_recorte || jsonb_build_object('setor', v_rec.desfecho),
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_rec.qtd, 'unidade', 'arquivos', 'n_amostra', v_rec.qtd,
      'referencia_abrir', '/file-transfers?direction=out&verdict=' || v_rec.desfecho
    );
  END LOOP;

  -- ---- 9. P11.F3.I03 violacoes nao lidas ----
  SELECT count(*) INTO v_n
    FROM public.security_violations v
   WHERE v.read IS FALSE
     AND (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date >= c_estreia;
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I03', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_n, 'unidade', 'violacoes', 'n_amostra', v_n,
      'referencia_abrir', '/violations?lida=nao'
    );
  END IF;

  -- ---- 10. P11.F3.I01 tempo ate a primeira analise (horas, mes) ----
  SELECT count(*), round(avg(EXTRACT(EPOCH FROM (a.primeiro - v.created_at)) / 3600.0)::numeric, 2)
    INTO v_n, v_valor
    FROM public.security_violations v
    JOIN LATERAL (
      SELECT MIN(va.created_at) AS primeiro
        FROM public.violation_actions va
       WHERE va.violation_id = v.id
    ) a ON a.primeiro IS NOT NULL
   WHERE (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes
     AND a.primeiro >= v.created_at;
  IF v_n > 0 AND v_valor IS NOT NULL THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I01', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_valor, 'unidade', 'horas', 'n_amostra', v_n,
      'referencia_abrir', '/violations?ordenar=primeira-analise'
    );
  END IF;

  -- ---- 11. P11.F3.I02 tempo ate o tratamento: primeira analise -> resolucao ----
  SELECT count(*), round(avg(EXTRACT(EPOCH FROM (v.resolved_at - a.primeiro)) / 3600.0)::numeric, 2)
    INTO v_n, v_valor
    FROM public.security_violations v
    JOIN LATERAL (
      SELECT MIN(va.created_at) AS primeiro
        FROM public.violation_actions va
       WHERE va.violation_id = v.id
    ) a ON a.primeiro IS NOT NULL
   WHERE v.resolved_at IS NOT NULL
     AND v.resolved_at >= a.primeiro
     AND (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes;
  IF v_n > 0 AND v_valor IS NOT NULL THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I02', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_valor, 'unidade', 'horas', 'n_amostra', v_n,
      'referencia_abrir', '/violations?status=resolvida'
    );
  END IF;

  -- ---- 12. P11.F3.I04 contestacoes abertas ----
  SELECT count(*) INTO v_n
    FROM public.violation_disputes d
   WHERE d.status IN ('pending', 'under_review')
     AND (d.created_at AT TIME ZONE 'America/Sao_Paulo')::date >= c_estreia;
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I04', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_n, 'unidade', 'contestacoes', 'n_amostra', v_n,
      'referencia_abrir', '/disputes?status=aberta'
    );
  END IF;

  -- ---- 13. P11.F3.I04 prazo de resposta das contestacoes (horas, mes) ----
  SELECT count(*), round(avg(EXTRACT(EPOCH FROM (d.resolved_at - d.created_at)) / 3600.0)::numeric, 2)
    INTO v_n, v_valor
    FROM public.violation_disputes d
   WHERE d.resolved_at IS NOT NULL
     AND d.resolved_at >= d.created_at
     AND (d.created_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes;
  IF v_n > 0 AND v_valor IS NOT NULL THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I04', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_valor, 'unidade', 'horas', 'n_amostra', v_n,
      'referencia_abrir', '/disputes?status=respondida'
    );
  END IF;

  -- ---- 14. P11.F3.I05 taxa de violacoes derrubadas (mes) ----
  SELECT count(*) FILTER (WHERE d.resolved_at IS NOT NULL),
         count(*) FILTER (WHERE d.status = 'approved' AND d.resolved_at IS NOT NULL)
    INTO v_resp, v_total
    FROM public.violation_disputes d
   WHERE (d.created_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes;
  IF v_resp > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I05', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', round((v_total / v_resp::numeric) * 100, 2), 'unidade', 'percentual', 'n_amostra', v_resp,
      'referencia_abrir', '/disputes?resultado=derrubada'
    );
  END IF;

  -- ---- 15. P11.F3.I06 regras que mais erram (mes, dez primeiras) ----
  FOR v_rec IN
    SELECT v.policy_name AS regra, count(*) AS qtd
      FROM public.security_violations v
     WHERE (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date BETWEEN GREATEST(v_inicio_mes, c_estreia) AND v_fim_mes
     GROUP BY 1
     ORDER BY 2 DESC, 1
     LIMIT 10
  LOOP
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F3.I06',
      'recorte', v_recorte || jsonb_build_object('setor', v_rec.regra),
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', GREATEST(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_rec.qtd, 'unidade', 'violacoes', 'n_amostra', v_rec.qtd,
      'referencia_abrir', '/violations?regra=' || v_rec.regra
    );
  END LOOP;

  -- ---- 16. P11.F6.I06 pedidos de colaboradores sobre seus dados (DSAR) ----
  SELECT count(*) INTO v_n
    FROM public.dsar_requests r
   WHERE r.status NOT IN ('completed', 'rejected', 'cancelled')
     AND (r.created_at AT TIME ZONE 'America/Sao_Paulo')::date >= c_estreia;
  IF v_n > 0 THEN
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P11.F6.I06', 'recorte', v_recorte,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', c_estreia, 'fim', v_hoje),
      'valor', v_n, 'unidade', 'pedidos', 'n_amostra', v_n,
      'referencia_abrir', '/dsar?status=aberto'
    );
  END IF;

  RETURN jsonb_build_object(
    'contrato_versao', '1',
    'fonte', 'sentinela',
    'gerado_em', (to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00'),
    'sinal_de_vida', (to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00'),
    'data_de_estreia', to_char(c_estreia, 'YYYY-MM-DD'),
    'itens', v_itens
  );
END;
$fn$;

REVOKE ALL ON FUNCTION public.indicadores_360_sentinela(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.indicadores_360_sentinela(text) TO anon, authenticated;