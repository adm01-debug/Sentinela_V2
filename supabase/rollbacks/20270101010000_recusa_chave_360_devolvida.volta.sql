-- Volta da 20270101010000_recusa_chave_360_devolvida.sql
-- Devolve a porta indicadores-360 ao corpo EXATO que esta em producao
-- (20261230120000_vigia_indicadores_360.sql): chave invalida volta a LAN?AR
-- excecao 42501 e a recusa nao e gravada.
\set ON_ERROR_STOP on

CREATE OR REPLACE FUNCTION public.indicadores_360_sentinela(p_chave text)
RETURNS jsonb
LANGUAGE plpgsql
-- VOLATILE (era STABLE): a porta agora grava a propria leitura em
-- `indicadores_360_leituras`, e o Postgres recusa INSERT em funcao STABLE
-- ("INSERT is not allowed in a non-volatile function"). Medido em ensaio
-- antes de subir. Nada muda para quem chama: a assinatura e o retorno sao os
-- mesmos; perde-se apenas o cache de plano que o STABLE permitia.
VOLATILE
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
    -- Recusa tambem e leitura: entra na vigilia com ok = false, para o job
    -- perceber quando o consumidor comeca a errar a chave e parar de ler.
    --
    -- Precisa gravar por fora da transacao: o RAISE abaixo desfaz tudo que a
    -- chamada gravou, inclusive dentro de bloco EXCEPTION (medido em ensaio,
    -- Postgres 17). dblink grava e confirma na propria conexao; a senha vive
    -- em `cron_secrets`, que so service_role le. Se o dblink falhar, a recusa
    -- continua respondendo 42501 -- so nao fica registrada.
    BEGIN
      PERFORM dblink_exec(
        'vigia360-receita',
        $sql$INSERT INTO public.indicadores_360_leituras (consumidor, ok, erro)
             VALUES (NULL, false, 'chave_invalida')$sql$
      );
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
    RAISE EXCEPTION 'chave invalida para indicadores-360' USING ERRCODE = '42501';
  END IF;

  -- Recorte: so a empresa que a chave enxerga.
  v_recorte := jsonb_build_object('empresa', v_empresa, 'setor', NULL, 'pessoa', NULL, 'cliente', NULL, 'ramo', NULL, 'produto', NULL);

  -- Antes da estreia nada e real: responde o envelope, sem item.
  -- Mesmo sem item a chamada e leitura: grava antes do RETURN, senao a vigilia
  -- so comecaria a contar em 2027-01-05 e o dia de prova ficaria em branco.
  IF v_hoje < c_estreia THEN
    INSERT INTO public.indicadores_360_leituras (consumidor, ok, itens, contrato_versao)
    VALUES (v_nome, true, 0, '1');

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

  -- Saida normal: registra a leitura bem-sucedida para a vigilia (E318).
  INSERT INTO public.indicadores_360_leituras (consumidor, ok, itens, contrato_versao)
  VALUES (v_nome, true, jsonb_array_length(v_itens), '1');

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

DROP FUNCTION IF EXISTS public.indicadores_360_registrar_recusa();
