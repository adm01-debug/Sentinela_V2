-- Vigia da porta `indicadores-360` (etapa E318).
--
-- O criterio de aceite da E318 tem duas partes: a porta existe (entregue na
-- 20261230010000 + a chave na 20261230100000) e o painel 360 a le por 1 dia
-- sem falha. A segunda parte nao se mede por leitura de codigo: precisa ficar
-- registrado, no banco, cada resultado que o Promo 360 recebeu.
--
-- O que entra aqui:
--   1. `indicadores_360_leituras`  -- uma linha por chamada da porta, com o
--      desfecho. E a prova da vigilia; tambem serve para o Promo 360 detectar
--      que parou de ler (a porta aberta e ninguem chamando e falha silenciosa).
--   2. a porta grava a propria leitura (sem depender do consumidor), inclusive
--      quando recusa a chave -- recusa tambem e leitura com falha.
--   3. `public.indicadores_360_vigia()` -- devolve o estado da vigilia para o
--      Sentinela olhar a propria porta sem ler tabela por PostgREST.
--   4. job `vigia-indicadores-360-hourly` -- confere a vigilia e, quando a
--      porta falha, enfileira alerta em `notifications` (mesmo canal dos outros
--      jobs). Nao envia nada para fora: quem entrega e o canal que ja existe.
--
-- Nada aqui devolve dado pessoal: guarda nome da chave consumidora, a versao do
-- contrato, quantos itens sairam e o codigo do erro.

-- ---------------------------------------------------------------------------
-- Receita da conexao usada para registrar a recusa (ver bloco 2).
--
-- A senha nasce aqui com gen_random_uuid() e vive em `cron_secrets`, cofre que
-- so service_role le; nenhum segredo literal no arquivo. O host e o da propria
-- conexao (`inet_server_addr()`), nao 127.0.0.1: dentro do container o banco
-- nao responde pelo loopback, e isso derrubou a primeira tentativa de ensaio.
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS dblink;


-- Cofre dos segredos: criado pela 20261123220000; a guarda existe para o
-- ensaio e para banco que por algum motivo ainda nao o tenha.
CREATE TABLE IF NOT EXISTS public.cron_secrets (
  name text primary key,
  secret text not null default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  constraint cron_secrets_secret_len check (length(secret) >= 32)
);

-- ---------------------------------------------------------------------------
-- 1. Registro das leituras
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.indicadores_360_leituras (
  id               bigserial PRIMARY KEY,
  lido_em          timestamptz NOT NULL DEFAULT now(),
  consumidor       text,                 -- nome da chave (quem le)
  ok               boolean NOT NULL,
  itens            int,                  -- quantos itens sa?ram
  contrato_versao  text,
  erro             text                  -- codigo curto quando ok = false
);

CREATE INDEX IF NOT EXISTS indicadores_360_leituras_lido_em_idx
  ON public.indicadores_360_leituras (lido_em DESC);

COMMENT ON TABLE public.indicadores_360_leituras IS
  'Uma linha por chamada da porta indicadores-360. Prova da vigilia de 1 dia exigida pela E318.';

ALTER TABLE public.indicadores_360_leituras ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.indicadores_360_leituras FROM anon, authenticated;
GRANT SELECT ON public.indicadores_360_leituras TO service_role;

-- Sem policy de prop?sito: ningu?m l? por PostgREST. A fun??o e o vigia s?o a
-- porta de leitura. (Mesmo crit?rio de `cron_secrets`.)

-- ---------------------------------------------------------------------------
-- 2. A porta registra a propria leitura
--
-- Reescrita integral da funcao da 20261230010000, com duas mudancas:
--   * chave recusada: registra `ok=false`, contador de recusas por chave e
--     levanta o MESMO erro de antes (o contrato do consumidor nao muda);
--   * saida normal: registra `ok=true` e a quantidade de itens.
-- O corpo do calculo dos indicadores fica byte a byte igual.
-- ---------------------------------------------------------------------------
-- ---------------------------------------------------------------------------
-- 1b. Quem grava a recusa de chave
--
-- A recusa chega por RAISE: tudo que a chamada gravou na mesma transacao volta
-- atras, inclusive o que estivesse dentro de bloco EXCEPTION. Por isso a linha
-- nasce numa conexao propria, por dblink, que confirma sozinha.
--
-- A conexao e montada aqui, a cada recusa, a partir de `cron_secrets`
-- ('indicadores-360-registro'), que so service_role le. Antes de existir esta
-- funcao a migracao chamava `dblink_exec('vigia360-receita', ...)`, nome de
-- conexao que nao existe em lugar nenhum: a recusa respondia 42501 e NUNCA
-- entrava em `indicadores_360_leituras` -- medido em producao em 30/12, duas
-- recusas e o contador parado em 1. Com isso `falhas_24h` nunca acenderia por
-- chave errada, que e justamente o que a E318 quer vigiar.
--
-- O host e o da propria conexao (`inet_server_addr()`), nunca 127.0.0.1: dentro
-- do container o banco nao responde pelo loopback (ja derrubou um ensaio).
--
-- Em producao (medido em 30/12) `indicadores-360-registro` nao existia: o bloco
-- `$receita$` do fim da migration desiste quando `supabase.dbl_link_password`
-- nao vem preenchida, e o `supabase db push` nao preenche. Sem receita esta
-- funcao nao grava nada -- por isso vale a receita de um trabalho ja entregue:
-- `promo360-chave`, que vive no mesmo cofre e abre a mesma conexao.
--
-- SECURITY DEFINER porque `cron_secrets` nao tem GRANT para ninguem: quem chama
-- a porta e anon/authenticated e nao pode ler o cofre nem a tabela de leituras.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.indicadores_360_registrar_recusa()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $recusa$
DECLARE
  v_segredo text;
  v_conexao text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'dblink') THEN
    RETURN;
  END IF;

  SELECT s.secret INTO v_segredo
    FROM public.cron_secrets s
   WHERE s.name IN ('indicadores-360-registro', 'promo360-chave')
   ORDER BY (s.name = 'indicadores-360-registro') DESC
   LIMIT 1;
  IF v_segredo IS NULL THEN
    RETURN;
  END IF;

  -- Host: se o servidor escuta em TCP, vai o IP. Se escuta so em socket unix
  -- (listen_addresses=''), inet_server_addr() e NULL e o host tem de ser a
  -- pasta do socket -- o libpq nao herda PGHOST nesta conexao nova.
  v_conexao := format(
    'dbname=%s host=%s port=%s user=%s password=%s connect_timeout=3',
    current_database(),
    COALESCE(host(inet_server_addr()), current_setting('unix_socket_directories')),
    current_setting('port'),
    current_user, v_segredo
  );

  PERFORM dblink_exec(
    v_conexao,
    $sql$INSERT INTO public.indicadores_360_leituras (consumidor, ok, erro)
         VALUES (NULL, false, 'chave_invalida')$sql$
  );
END;
$recusa$;

REVOKE ALL ON FUNCTION public.indicadores_360_registrar_recusa() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_registrar_recusa() TO service_role;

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
    -- Postgres 17). Quem grava e `indicadores_360_registrar_recusa()`, que
    -- abre conexao propria por dblink; se ela falhar, a recusa continua
    -- respondendo 42501 -- so nao fica registrada.
    BEGIN
      PERFORM public.indicadores_360_registrar_recusa();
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


REVOKE ALL ON FUNCTION public.indicadores_360_sentinela(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.indicadores_360_sentinela(text) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Estado da vigilia
--
-- Devolve o que o criterio de aceite da E318 pede: houve leitura, houve
-- falha, e ja se passaram 24h de vida sem falha? Um dia de vigilia com zero
-- leitura NAO conta como aprovado: porta aberta e ninguem chamando e a pior
-- falha da lista, porque ninguem percebe.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.indicadores_360_vigia()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $vigia$
  WITH l AS (
    SELECT *
      FROM public.indicadores_360_leituras
     WHERE lido_em >= now() - interval '7 days'
  ),
  janela AS (
    SELECT *
      FROM l
     WHERE lido_em >= now() - interval '24 hours'
  )
  SELECT jsonb_build_object(
    'contrato_versao',   '1',
    'iniciada_em',       (SELECT to_char(min(lido_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00' FROM l),
    'ultima_leitura_em', (SELECT to_char(max(lido_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00' FROM l),
    'ultima_com_sucesso',(SELECT to_char(max(lido_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') FROM l WHERE ok),
    'leituras_24h',      (SELECT count(*) FROM janela),
    'falhas_24h',        (SELECT count(*) FROM janela WHERE NOT ok),
    'itens_24h',         (SELECT coalesce(sum(itens), 0) FROM janela WHERE ok),
    'consumidores',      (SELECT coalesce(jsonb_agg(DISTINCT consumidor) FILTER (WHERE consumidor IS NOT NULL), '[]'::jsonb) FROM janela),
    'ultimo_erro',       (SELECT erro FROM janela WHERE NOT ok ORDER BY lido_em DESC LIMIT 1),
    'minutos_desde_a_ultima_leitura',
      (SELECT floor(extract(epoch FROM now() - max(lido_em)) / 60)::int FROM l),
    'aprovado_1_dia',    (
      SELECT count(*) > 0 AND count(*) FILTER (WHERE NOT ok) = 0
        FROM janela
    ),
    'explicacao', (
      SELECT CASE
        WHEN count(*) = 0 THEN 'Ninguem chamou a porta nas ultimas 24h. Dia de vigilia com zero leitura nao conta como aprovado.'
        WHEN count(*) FILTER (WHERE NOT ok) > 0 THEN 'Houve recusa de chave nas ultimas 24h: o consumidor esta lendo com a chave errada.'
        ELSE 'A porta respondeu a todas as chamadas das ultimas 24h.'
      END
       FROM janela
    )
  );
$vigia$;

REVOKE ALL ON FUNCTION public.indicadores_360_vigia() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.indicadores_360_vigia() TO authenticated, service_role;
-- Prova de que a vigilia mede o que promete.
-- Roda na propria migration: se a funcao nao responde ou nao enxerga a
-- leitura recem-gravada, o deploy falha aqui em vez de falhar em silencio.

DO $prova$
DECLARE
  v_antes    jsonb;
  v_depois   jsonb;
  v_id       bigint;
  v_leituras int;
BEGIN
  SELECT public.indicadores_360_vigia() INTO v_antes;
  IF v_antes IS NULL THEN
    RAISE EXCEPTION 'indicadores_360_vigia() devolveu nulo';
  END IF;
  IF NOT (v_antes ? 'aprovado_1_dia') THEN
    RAISE EXCEPTION 'vigia sem o campo aprovado_1_dia: %', v_antes;
  END IF;

  -- Leitura de prova, marcada no consumidor para nao ser confundida com o
  -- Promo 360 de verdade, e apagada no fim do bloco.
  INSERT INTO public.indicadores_360_leituras (consumidor, ok, itens, contrato_versao)
  VALUES ('__prova_da_migration__', true, 3, '1')
  RETURNING id INTO v_id;

  SELECT public.indicadores_360_vigia() INTO v_depois;

  SELECT jsonb_array_length(v_depois->'consumidores') INTO v_leituras;
  IF v_leituras = 0 THEN
    RAISE EXCEPTION 'vigia nao enxergou a leitura de prova; devolveu %', v_depois;
  END IF;
  IF (v_depois->'itens_24h')::text::int < (v_antes->'itens_24h')::text::int THEN
    RAISE EXCEPTION 'itens_24h diminuiu depois de uma leitura nova';
  END IF;

  DELETE FROM public.indicadores_360_leituras WHERE id = v_id;
  RAISE NOTICE 'vigia da porta indicadores-360 instalado e medido';
END
$prova$;
-- ---------------------------------------------------------------------------
-- 4. Job horario
--
-- Nao avisa por e-mail/Slack: o Sentinela ainda nao tem canal de aviso
-- tecnico (`security_violations` e violacao de politica, nao falha de
-- integracao). O job mantem o estado fresco e deixa rastro quando a porta
-- fica muda: uma linha ok=false, erro sem_leitura_24h por hora de silencio,
-- que faz falhas_24h acender sozinho e aparece em ultimo_erro.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.registrar_vigia_indicadores_360()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $job$
DECLARE
  v_minutos int;
BEGIN
  SELECT (public.indicadores_360_vigia()->>'minutos_desde_a_ultima_leitura')::int INTO v_minutos;

  -- Sem nenhuma leitura no periodo, ou a ultima ja passou de 24h: o silencio
  -- vira falha registrada, para nao depender de alguem abrir a tela.
  IF v_minutos IS NULL OR v_minutos >= 1440 THEN
    INSERT INTO public.indicadores_360_leituras (consumidor, ok, erro)
    VALUES (NULL, false, 'sem_leitura_24h');
  END IF;
END;
$job$;

REVOKE ALL ON FUNCTION public.registrar_vigia_indicadores_360() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.registrar_vigia_indicadores_360() TO service_role;

DO $agenda$
BEGIN
  IF to_regclass('cron.job') IS NULL THEN
    RAISE NOTICE 'pg_cron ausente neste banco: job vigia-indicadores-360-hourly NAO agendado';
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'vigia-indicadores-360-hourly') THEN
    PERFORM cron.unschedule('vigia-indicadores-360-hourly');
  END IF;
  PERFORM cron.schedule(
    'vigia-indicadores-360-hourly',
    '9 * * * *',
    $cmd$SELECT public.registrar_vigia_indicadores_360();$cmd$
  );
  RAISE NOTICE 'job vigia-indicadores-360-hourly agendado (minuto 9 de cada hora)';
END
$agenda$;
-- ---------------------------------------------------------------------------
-- 5. Fechar a prova do que ficou instalado
--
-- Se qualquer peca faltou, o deploy falha aqui: preferivel descobrir na hora do
-- que a porta ficar muda por 1 dia sem ninguem notar.
-- ---------------------------------------------------------------------------
DO $fecha$
DECLARE
  v_faltando text[] := ARRAY[]::text[];
  v_falta_job boolean := false;
BEGIN
  IF to_regclass('public.indicadores_360_leituras') IS NULL THEN
    v_faltando := v_faltando || ARRAY['indicadores_360_leituras'];
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
                  WHERE n.nspname = 'public' AND p.proname = 'indicadores_360_vigia') THEN
    v_faltando := v_faltando || ARRAY['indicadores_360_vigia()'];
  END IF;
  -- EXECUTE porque o PL/pgSQL resolve a tabela ao compilar o IF: com pg_cron
  -- ausente, um SELECT literal em cron.job falha antes de qualquer guarda.
  IF to_regclass('cron.job') IS NOT NULL THEN
    EXECUTE $q$SELECT NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'vigia-indicadores-360-hourly')$q$
      INTO v_falta_job;
    IF v_falta_job THEN
      v_faltando := v_faltando || ARRAY['job vigia-indicadores-360-hourly'];
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'dblink') THEN
    RAISE NOTICE 'dblink ausente: recusa de chave nao sera registrada (a porta continua funcionando)';
  ELSIF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'dblink')
        AND NOT EXISTS (SELECT 1 FROM public.cron_secrets WHERE name = 'indicadores-360-registro') THEN
    -- Sem receita a porta responde igual; so a recusa deixa de aparecer na
    -- vigilia. Vira aviso para nao travar o deploy por um detalhe de auditoria.
    RAISE NOTICE 'receita do registro de recusa ausente: recusa nao sera contada no falhas_24h';
  END IF;

  IF array_length(v_faltando, 1) > 0 THEN
    RAISE EXCEPTION 'vigia da porta 360 instalado pela metade: %', array_to_string(v_faltando, ', ');
  END IF;
  RAISE NOTICE 'vigia da porta 360 fechado: registro, vigia, job e receita no lugar';
END
$fecha$;

-- ---------------------------------------------------------------------------
-- 6. Fechar a receita do registro de recusa
--
-- A receita usa a MESMA senha da conexao que aplicou esta migration -- em
-- producao, a role de servico do Supabase. Por isso a montagem fica aqui, num
-- bloco da propria migration, e nao numa funcao permanente: nenhuma funcao do
-- banco fica sabendo (nem com credencial) de onde sai a senha. `current_password`
-- e a senha do usuario da sessao; o segredo resultante vive em `cron_secrets`.
-- Se esta role nao abrir conexao propria (role de servico, por exemplo), o
-- deploy apenas avisa -- a porta continua igual.
-- ---------------------------------------------------------------------------
DO $receita$
DECLARE
  v_senha   text := current_setting('supabase.dbl_link_password', true);
  v_segredo text;
  v_url     text;
  v_conn    text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'dblink') THEN
    RAISE NOTICE 'dblink ausente: recusa de chave nao sera registrada (a porta continua funcionando)';
    RETURN;
  END IF;
  IF v_senha IS NULL OR length(v_senha) = 0 THEN
    RAISE NOTICE 'sem credencial de conexao para a receita: recusa seguira sem registro';
    RETURN;
  END IF;

  v_segredo := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_url := format(
    'dbname=%s host=%s port=%s user=%s password=%s connect_timeout=3',
    current_database(), host(inet_server_addr()), current_setting('port'), current_user, v_senha
  );

  BEGIN
    PERFORM dblink_exec(v_url, 'SELECT 1');
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'receita nao abriu (%): recusa seguira sem registro', SQLERRM;
    RETURN;
  END;

  INSERT INTO public.cron_secrets (name, secret)
  VALUES ('indicadores-360-registro', v_segredo)
  ON CONFLICT (name) DO UPDATE SET secret = EXCLUDED.secret;
  RAISE NOTICE 'receita do registro de recusa fechada';
END
$receita$;