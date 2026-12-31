-- Escopa por empresa as 4 tabelas de coleta: keystroke_logs, click_logs,
-- productivity_logs e screen_captures.
--
-- Estado encontrado:
--
-- 1. As 9 policies vivas destas tabelas sao `has_role(auth.uid(), 'admin')`
--    PURO — `20251217225419...:56-77`, `20251217231936...:74-75`,
--    `20251218115533...:2-5`. E `public.user_roles` nao tem empresa
--    (`20251217201405...:14-20`): o papel e GLOBAL. Logo o admin de qualquer
--    empresa le as teclas digitadas, os cliques, a produtividade e as capturas
--    de tela de TODAS as empresas. Nao e hipotese — e o predicado.
--
-- 2. Nenhuma das policies tem clausula `TO`, entao valem para todos os papeis,
--    inclusive `anon`, se houver GRANT. Nao ha `GRANT`/`REVOKE` explicito nestas
--    4 tabelas em migration nenhuma: valem os defaults do Supabase.
--
-- 3. A coluna `company_id` EXISTE no banco vivo nas 4 (`types.ts:641`, `:2994`,
--    `:4631`, `:5938`, gerado do banco em 02b138dbc) mas NAO existe em migration
--    nenhuma: foi criada fora do versionamento. `agent-collector/index.ts` ja a
--    preenche (`:199`, `:216`, `:231`, `:245`), e 7 edges ja filtram por ela.
--    Esta migration tambem serve de baseline dessa coluna: hoje ela e drift puro.
--
-- 4. `company_id` e nullable e nasce NULL quando `agent_keys.company_id` e NULL
--    (coluna nullable desde `20251220140238...:40`). Linha com empresa
--    indeterminada continua legivel por qualquer admin — e o comportamento de
--    hoje, e esconde-la faria dado desaparecer das telas. O backfill e o trigger
--    abaixo reduzem esse conjunto, e a verificacao no fim conta o que sobrou.
--
-- O que esta migration NAO faz, de proposito:
--  * nao cria policy de comando que a tabela nao tinha. `keystroke_logs`,
--    `click_logs` e `productivity_logs` tinham SELECT e INSERT; so
--    `screen_captures` tinha tambem UPDATE e DELETE. Dar UPDATE/DELETE as outras
--    tres seria capacidade nova, nao correcao;
--  * nao resolve `risk-score-calculator/index.ts:80-85,100-105` nem o UPDATE de
--    `ocr-screenshot/index.ts:267-273`: rodam com service_role e ignoram RLS por
--    definicao. Precisam de `withCompanyScope` no codigo — outro PR;
--  * nao toca nas tabelas `*_partitioned` nem nas views `all_*`: estao vazias,
--    sem agendador e sem consumidor nenhum no repo.

-- ---------------------------------------------------------------------------
-- 1. Baseline da coluna + FK.
--    FK como NOT VALID: as linhas que ja existem nao sao revalidadas. Uma unica
--    apontando para empresa inexistente derrubaria o `db push` inteiro, e com
--    ele a fila de DDL (foi o que aconteceu em 02/12 com um CREATE INDEX sobre
--    view). Linha nova ja e verificada.
-- ---------------------------------------------------------------------------
DO $base$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['keystroke_logs', 'click_logs', 'productivity_logs', 'screen_captures']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS company_id uuid', t);

    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conrelid = format('public.%I', t)::regclass
        AND conname = format('%s_company_id_fkey', t)
    ) THEN
      EXECUTE format(
        'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (company_id) '
        || 'REFERENCES public.companies(id) ON DELETE CASCADE NOT VALID',
        t, format('%s_company_id_fkey', t));
    END IF;
  END LOOP;
END $base$;

-- ---------------------------------------------------------------------------
-- 2. Indice de `employees.name`.
--    O trigger e o backfill casam `employee_name` contra `employees.name`, que
--    nao tem indice nem UNIQUE (`20251218135239...:4`; os unicos indices sao
--    team_id, status e company_id). Sem este indice cada INSERT do agente
--    varreria `employees`.
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_employees_name ON public.employees (name);

-- ---------------------------------------------------------------------------
-- 3. Backfill: linha antiga cuja empresa da para determinar sem ambiguidade.
--    Mesma regra do trigger de 20261125200000:26-30 —
--    `count(DISTINCT company_id) = 1` garante que o nome exista em uma so
--    empresa. Nome homonimo entre empresas fica NULL: o sistema nunca escolhe
--    no escuro a quem pertence o dado de monitoramento de uma pessoa.
-- ---------------------------------------------------------------------------
DO $backfill$
DECLARE
  t text;
  n bigint;
BEGIN
  FOREACH t IN ARRAY ARRAY['keystroke_logs', 'click_logs', 'productivity_logs', 'screen_captures']
  LOOP
    EXECUTE format($sql$
      UPDATE public.%I alvo
         SET company_id = inequivoco.company_id
        FROM (
          SELECT e.name, min(e.company_id::text)::uuid AS company_id
            FROM public.employees e
           WHERE e.company_id IS NOT NULL
           GROUP BY e.name
          HAVING count(DISTINCT e.company_id) = 1
        ) AS inequivoco
       WHERE alvo.company_id IS NULL
         AND alvo.employee_name = inequivoco.name
    $sql$, t);
    GET DIAGNOSTICS n = ROW_COUNT;
    RAISE NOTICE 'backfill %: % linha(s) ganharam empresa', t, n;
  END LOOP;
END $backfill$;

-- ---------------------------------------------------------------------------
-- 4. Trigger nas 4, reusando a funcao que ja existe
--    (`preenche_company_id_do_funcionario`, 20261125200000:7-35, hoje ligada a
--    security_violations, geofence_violations e mobile_devices). Assim a escrita
--    futura nasce com empresa mesmo se algum chamador esquecer o campo, sem
--    mudar o `agent-collector`.
-- ---------------------------------------------------------------------------
DO $trg$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['keystroke_logs', 'click_logs', 'productivity_logs', 'screen_captures']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS preenche_company_id ON public.%I', t);
    EXECUTE format(
      'CREATE TRIGGER preenche_company_id BEFORE INSERT ON public.%I '
      || 'FOR EACH ROW EXECUTE FUNCTION public.preenche_company_id_do_funcionario()', t);
  END LOOP;
END $trg$;

-- ---------------------------------------------------------------------------
-- 5. Indices de leitura: toda consulta passa a ter `company_id` no filtro, e
--    estas sao as tabelas de maior volume projetado (docs/ADR.md:55 fala de
--    >10M linhas/mes para keystroke e click). `screen_captures` e
--    `keystroke_logs` nao tinham indice nenhum alem da PK, apesar de 4 leitores
--    filtrarem exatamente por tempo.
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_keystroke_logs_empresa_data
  ON public.keystroke_logs (company_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_click_logs_empresa_data
  ON public.click_logs (company_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_productivity_logs_empresa_data
  ON public.productivity_logs (company_id, recorded_date DESC);
CREATE INDEX IF NOT EXISTS idx_screen_captures_empresa_data
  ON public.screen_captures (company_id, captured_at DESC);

-- ---------------------------------------------------------------------------
-- 6. RLS por empresa.
--    Idioma: `has_role('admin') AND user_in_company(...)`, de `dlp_policies`
--    (`20260421004523...:62-71`) — admin preso a propria empresa.
--    `user_in_company` e nao `get_user_company_id` porque esta ultima tem
--    `LIMIT 1` e perderia o usuario que pertence a mais de uma empresa.
--
--    `company_id IS NULL` continua visivel: e o comportamento de hoje para a
--    linha de empresa indeterminada, e esconde-la faria dado desaparecer da
--    tela. O passo 3 reduziu esse conjunto e a verificacao no fim o conta.
--
--    A varredura remove TODA policy de cada tabela antes de recriar: 24 das 388
--    policies vivas nao estao em migration nenhuma (`ESTADO_ATUAL.md:512`), e um
--    `DROP POLICY IF EXISTS` por nome nao alcancaria uma que o repo nao conhece
--    — ela seguiria valendo e manteria o furo aberto. Cada remocao sai no log do
--    deploy com o predicado completo, para nao se perder.
--
--    `click_logs` esta na publicacao realtime
--    (`20251217234112...:3`): a mudanca de policy muda tambem o que o canal
--    realtime entrega, e e exatamente o que se quer (hoje entrega de todas as
--    empresas).
-- ---------------------------------------------------------------------------
DO $pol$
DECLARE
  t text;
  r RECORD;
  v_escopo text := 'public.has_role(auth.uid(), ''admin''::public.app_role)'
                || ' AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id))';
BEGIN
  FOREACH t IN ARRAY ARRAY['keystroke_logs', 'click_logs', 'productivity_logs', 'screen_captures']
  LOOP
    FOR r IN
      SELECT p.polname,
             pg_get_expr(p.polqual, p.polrelid)      AS usando,
             pg_get_expr(p.polwithcheck, p.polrelid) AS checando
      FROM pg_policy p
      WHERE p.polrelid = format('public.%I', t)::regclass
    LOOP
      RAISE NOTICE 'policy removida em %: % | USING % | WITH CHECK %',
        t, r.polname, COALESCE(r.usando, '-'), COALESCE(r.checando, '-');
      EXECUTE format('DROP POLICY %I ON public.%I', r.polname, t);
    END LOOP;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);

    -- SELECT e INSERT: as 4 tinham os dois.
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (%s)',
      format('%s_select_empresa', t), t, v_escopo);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (%s)',
      format('%s_insert_empresa', t), t, v_escopo);
  END LOOP;

  -- UPDATE e DELETE so em screen_captures, a unica que os tinha
  -- (`20251217225419...:76-77` e `20251218115533...:2-5`). Criar nas outras tres
  -- seria capacidade nova, nao correcao.
  EXECUTE format(
    'CREATE POLICY screen_captures_update_empresa ON public.screen_captures '
    || 'FOR UPDATE TO authenticated USING (%s) WITH CHECK (%s)', v_escopo, v_escopo);
  EXECUTE format(
    'CREATE POLICY screen_captures_delete_empresa ON public.screen_captures '
    || 'FOR DELETE TO authenticated USING (%s)', v_escopo);
END $pol$;

-- ---------------------------------------------------------------------------
-- Verificacao — sai no log do job `migrate`, que e a unica janela para o estado
-- real de producao (o MCP responde UNAUTHORIZED, a Management API responde 403 e
-- `supabase_migrations.schema_migrations` nao existe).
-- ---------------------------------------------------------------------------
SELECT 'keystroke_logs' AS tabela, count(*) AS linhas,
       count(*) FILTER (WHERE company_id IS NULL) AS sem_empresa FROM public.keystroke_logs
UNION ALL SELECT 'click_logs', count(*), count(*) FILTER (WHERE company_id IS NULL) FROM public.click_logs
UNION ALL SELECT 'productivity_logs', count(*), count(*) FILTER (WHERE company_id IS NULL) FROM public.productivity_logs
UNION ALL SELECT 'screen_captures', count(*), count(*) FILTER (WHERE company_id IS NULL) FROM public.screen_captures;

-- Quantos admins NAO tem empresa vinculada: estes seguem lendo as linhas de
-- empresa indeterminada. Numero alto aqui significa que o vinculo em
-- `user_companies` precisa ser preenchido para o escopo morder de fato.
SELECT count(*) AS admins,
       count(*) FILTER (WHERE public.get_user_company_id(ur.user_id) IS NULL) AS admins_sem_empresa
FROM public.user_roles ur
WHERE ur.role = 'admin'::public.app_role;

SELECT c.relname AS tabela, p.polname AS policy, p.polcmd AS comando
FROM pg_policy p
JOIN pg_class c ON c.oid = p.polrelid
WHERE c.relname IN ('keystroke_logs', 'click_logs', 'productivity_logs', 'screen_captures')
ORDER BY c.relname, p.polname;
