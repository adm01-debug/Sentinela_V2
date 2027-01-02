-- E236: sincronizacao diaria de colaboradores, empresas e produtos.
--
-- O que ja existia (medido em producao em 01/01/2027): a edge
-- `sync-fonte-externa` ja le paginado (keyset de 500 em 500, sem o corte de
-- 1.000 linhas do PostgREST) e grava em lote com `upsert`; os tres jobs
-- `sync-singu-every-6h`, `sync-dp-every-6h` e `sync-promo-gifts-every-6h`
-- rodam a cada 6h com sucesso. Faltava:
--   1. a frequencia diaria pedida (era de 6 em 6 horas);
--   2. a ligacao entre o Departamento Pessoal e a tabela de funcionarios do
--      Sentinela (`employees`): a chave `origem_id` que a edge usa para
--      atualizar o funcionario e marcar desligado (status 'inactive').
--
-- Sem segredo literal: cada job le o cofre `public.cron_secrets` em tempo de
-- execucao (padrao da 20261212233000). Horarios em BRT (UTC-3): 05:17 Singu,
-- 05:22 DP e 05:27 Promo Gifts, antes do expediente e escalonados para o Singu
-- nao disputar a cota da origem com as outras duas fontes.

-- ---------------------------------------------------------------------------
-- 1. Chave estavel do colaborador do DP em employees.
--    `origem_id` e o id da linha em `vw_colaboradores_completo` (fonte:
--    departamento_pessoal). Fica em separado, nao em `notes`: o admin continua
--    editando notes, team_id, phone e o vinculo com o agente.
-- ---------------------------------------------------------------------------
ALTER TABLE public.employees
  ADD COLUMN IF NOT EXISTS origem_id UUID;

COMMENT ON COLUMN public.employees.origem_id IS
  'E236: id do colaborador no Departamento Pessoal (vw_colaboradores_completo). NULL para funcionario cadastrado a mao no Sentinela.';

-- Indice unico total: o PostgREST nao aceita indice parcial como alvo de
-- `on_conflict`, e o Postgres permite varios NULL num indice unico (os
-- funcionarios cadastrados a mao continuam sem origem).
CREATE UNIQUE INDEX IF NOT EXISTS employees_origem_id_uk
  ON public.employees (origem_id);

-- ---------------------------------------------------------------------------
-- 1b. Execucao unica por fonte: no maximo uma linha `em_andamento` de cada
--     fonte no ledger (`fonte_sync_runs`). A edge tenta inserir; a segunda
--     chamada simultanea recebe unique_violation (23505) e responde 409 sem
--     gravar. Runs finalizados (sucesso/parcial/falha) nao entram no indice.
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS fonte_sync_runs_uma_em_andamento
  ON public.fonte_sync_runs (fonte)
  WHERE status = 'em_andamento';

-- ---------------------------------------------------------------------------
-- 2. Os tres jobs passam a ser diarios, mantendo nome e corpo.
--    A guarda deixa o arquivo ser aplicado tambem num banco de teste sem o
--    schema cron (o `cron.schedule` e resolvido so na execucao do bloco).
-- ---------------------------------------------------------------------------
DO $cron$
DECLARE
  v_jobs text[] := ARRAY[
    'sync-singu-every-6h|singu|17 8 * * *',
    'sync-dp-every-6h|departamento_pessoal|22 8 * * *',
    'sync-promo-gifts-every-6h|promo_gifts|27 8 * * *'
  ];
  i        int;
  v_parte  text[];
BEGIN
  IF to_regprocedure('cron.schedule(text,text,text)') IS NULL THEN
    RAISE NOTICE 'schema cron ausente: agendamento diario nao aplicado neste banco';
    RETURN;
  END IF;

  FOR i IN 1 .. array_length(v_jobs, 1) LOOP
    v_parte := string_to_array(v_jobs[i], '|');

    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = v_parte[1]) THEN
      PERFORM cron.unschedule(v_parte[1]);
    END IF;

    PERFORM cron.schedule(
      v_parte[1],
      v_parte[3],
      format(
        $cmd$
        select net.http_post(
          url := 'https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/sync-fonte-externa',
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'apikey', (select secret from public.cron_secrets where name = 'public-apikey'),
            'x-cron-secret', (select secret from public.cron_secrets where name = 'sync-fonte-externa')
          ),
          timeout_milliseconds := 180000,
          body := %L::jsonb
        );
        $cmd$,
        '{"fonte":"' || v_parte[2] || '"}'
      )
    );
    RAISE NOTICE 'job % agendado (uma vez ao dia, %): fonte %', v_parte[1], v_parte[3], v_parte[2];
  END LOOP;
END
$cron$;

-- Prova do indice parcial: a segunda linha `em_andamento` da mesma fonte e
-- recusada; run finalizado de qualquer status convive com um em andamento.
DO $execucao_unica$
BEGIN
  IF to_regclass('public.fonte_sync_runs') IS NULL THEN
    RAISE NOTICE 'fonte_sync_runs ausente: prova da execucao unica nao se aplica';
    RETURN;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public' AND indexname = 'fonte_sync_runs_uma_em_andamento'
      AND indexdef LIKE 'CREATE UNIQUE INDEX%WHERE%em_andamento%'
  ) THEN
    RAISE EXCEPTION 'indice unico parcial fonte_sync_runs_uma_em_andamento ausente';
  END IF;
END
$execucao_unica$;

-- Prova: 3 jobs diarios (um disparo por dia), com `fonte` no corpo, lendo o
-- cofre e sem segredo literal.
DO $prova$
DECLARE
  v_jobs      int;
  v_diarios   int;
  v_sem_fonte int;
  v_literal   int;
BEGIN
  IF to_regprocedure('cron.schedule(text,text,text)') IS NULL THEN
    RAISE NOTICE 'schema cron ausente: prova do agendamento nao se aplica';
    RETURN;
  END IF;

  SELECT count(*) INTO v_jobs
  FROM cron.job
  WHERE jobname IN ('sync-singu-every-6h', 'sync-dp-every-6h', 'sync-promo-gifts-every-6h');
  IF v_jobs <> 3 THEN
    RAISE EXCEPTION 'esperava 3 jobs de sync por fonte, achei %', v_jobs;
  END IF;

  SELECT count(*) INTO v_diarios
  FROM cron.job
  WHERE jobname IN ('sync-singu-every-6h', 'sync-dp-every-6h', 'sync-promo-gifts-every-6h')
    AND schedule IN ('17 8 * * *', '22 8 * * *', '27 8 * * *');
  IF v_diarios <> 3 THEN
    RAISE EXCEPTION 'esperava os 3 jobs diarios, achei %', v_diarios;
  END IF;

  SELECT count(*) INTO v_sem_fonte
  FROM cron.job
  WHERE jobname IN ('sync-singu-every-6h', 'sync-dp-every-6h', 'sync-promo-gifts-every-6h')
    AND position('"fonte"' in command) = 0;
  IF v_sem_fonte > 0 THEN
    RAISE EXCEPTION '% job(s) de sync sem fonte no corpo', v_sem_fonte;
  END IF;

  SELECT count(*) INTO v_literal
  FROM cron.job
  WHERE position('x-cron-secret' in command) > 0
    AND position('cron_secrets' in command) = 0;
  IF v_literal > 0 THEN
    RAISE EXCEPTION '% job(s) com x-cron-secret literal', v_literal;
  END IF;
END
$prova$;
