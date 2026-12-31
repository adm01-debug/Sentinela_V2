-- Recuperado da PR #614 (commit 3bfd8e65f), que entrou na main so com o documento. Vive aqui, e nao
-- em arquivo novo (20261213200000_policies_dos_objetos_de_producao.sql), porque o `db push` sem --include-all recusa versao fora de ordem.
-- Esta migration ja esta registrada em producao e nao roda de novo la: so vale para ambiente novo.

-- Policies que existem em producao nas tabelas criadas fora do versionamento
-- (20251218000000_criar_tabelas_multitenant_ausentes.sql liga RLS nas 8, mas o
-- repo nunca criou as policies: RLS ligado sem policy = tabela fechada para
-- authenticated, diferente de producao).
--
-- Fonte: pg_policies de producao. DDL/data desta migration sao posteriores a
-- todas as funcoes usadas aqui (has_role, get_user_company_id, user_in_company),
-- por isso ela e a ultima do lote.
--
-- De policy_acknowledgments, aqui entra so policy_acknowledgments_select_escopo
-- (precisa de get_user_company_id/user_companies). As policies de admin e a
-- "Allow employee confirmations with own user_id" estao em
-- 20251218200000_policies_basicas_de_producao.sql e
-- 20261122140000_unlock_policy_acknowledgment_by_user.sql.

-- departments
DROP POLICY IF EXISTS departments_select_auth ON public.departments;
CREATE POLICY departments_select_auth ON public.departments
  FOR SELECT TO authenticated USING (public.get_user_company_id(auth.uid()) IS NOT NULL);
DROP POLICY IF EXISTS departments_insert_auth ON public.departments;
CREATE POLICY departments_insert_auth ON public.departments
  FOR INSERT TO authenticated WITH CHECK (public.get_user_company_id(auth.uid()) IS NOT NULL);
DROP POLICY IF EXISTS departments_update_auth ON public.departments;
CREATE POLICY departments_update_auth ON public.departments
  FOR UPDATE TO authenticated
  USING (public.get_user_company_id(auth.uid()) IS NOT NULL)
  WITH CHECK (public.get_user_company_id(auth.uid()) IS NOT NULL);
DROP POLICY IF EXISTS departments_delete_auth ON public.departments;
CREATE POLICY departments_delete_auth ON public.departments
  FOR DELETE TO authenticated USING (public.get_user_company_id(auth.uid()) IS NOT NULL);

-- employee_locations
DROP POLICY IF EXISTS "Admins can view employee_locations" ON public.employee_locations;
CREATE POLICY "Admins can view employee_locations" ON public.employee_locations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Service role full access on employee_locations" ON public.employee_locations;
CREATE POLICY "Service role full access on employee_locations" ON public.employee_locations
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- geo_blocking_settings
DROP POLICY IF EXISTS "Admins can manage geo settings" ON public.geo_blocking_settings;
CREATE POLICY "Admins can manage geo settings" ON public.geo_blocking_settings
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Admins can view geo settings" ON public.geo_blocking_settings;
CREATE POLICY "Admins can view geo settings" ON public.geo_blocking_settings
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS geo_blocking_settings_insert_admin ON public.geo_blocking_settings;
CREATE POLICY geo_blocking_settings_insert_admin ON public.geo_blocking_settings
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS geo_blocking_settings_update_admin ON public.geo_blocking_settings;
CREATE POLICY geo_blocking_settings_update_admin ON public.geo_blocking_settings
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS geo_blocking_settings_select_company_admin ON public.geo_blocking_settings;
CREATE POLICY geo_blocking_settings_select_company_admin ON public.geo_blocking_settings
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_companies uc
                 WHERE uc.user_id = auth.uid()
                   AND public.has_role(auth.uid(), 'admin'::public.app_role)));

-- geo_blocks
DROP POLICY IF EXISTS "Admins can view geo blocks" ON public.geo_blocks;
CREATE POLICY "Admins can view geo blocks" ON public.geo_blocks
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Admins can insert geo blocks" ON public.geo_blocks;
CREATE POLICY "Admins can insert geo blocks" ON public.geo_blocks
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Admins can update geo blocks" ON public.geo_blocks;
CREATE POLICY "Admins can update geo blocks" ON public.geo_blocks
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Admins can delete geo blocks" ON public.geo_blocks;
CREATE POLICY "Admins can delete geo blocks" ON public.geo_blocks
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS geo_blocks_select_company_admin ON public.geo_blocks;
CREATE POLICY geo_blocks_select_company_admin ON public.geo_blocks
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_companies uc
                 WHERE uc.user_id = auth.uid()
                   AND public.has_role(auth.uid(), 'admin'::public.app_role)));
DROP POLICY IF EXISTS geo_blocks_update_admin ON public.geo_blocks;
CREATE POLICY geo_blocks_update_admin ON public.geo_blocks
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS geo_blocks_delete_admin ON public.geo_blocks;
CREATE POLICY geo_blocks_delete_admin ON public.geo_blocks
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- geofence_events
DROP POLICY IF EXISTS "Admins can view geofence_events" ON public.geofence_events;
CREATE POLICY "Admins can view geofence_events" ON public.geofence_events
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Escopo de empresa" ON public.geofence_events;
CREATE POLICY "Escopo de empresa" ON public.geofence_events
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.geofences g
                 WHERE g.id = geofence_events.geofence_id
                   AND (g.company_id IS NULL
                        OR COALESCE(public.has_role(auth.uid(), 'admin'::public.app_role), false)
                        OR COALESCE(public.user_in_company(auth.uid(), g.company_id), false))));
DROP POLICY IF EXISTS "Service role full access on geofence_events" ON public.geofence_events;
CREATE POLICY "Service role full access on geofence_events" ON public.geofence_events
  FOR ALL TO service_role USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Service role inserts geofence_events" ON public.geofence_events;
CREATE POLICY "Service role inserts geofence_events" ON public.geofence_events
  FOR INSERT TO service_role WITH CHECK (true);

-- geofence_states
DROP POLICY IF EXISTS "Admins can manage geofence_states" ON public.geofence_states;
CREATE POLICY "Admins can manage geofence_states" ON public.geofence_states
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY IF EXISTS "Escopo de empresa" ON public.geofence_states;
CREATE POLICY "Escopo de empresa" ON public.geofence_states
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.geofences g
                 WHERE g.id = geofence_states.geofence_id
                   AND (g.company_id IS NULL
                        OR COALESCE(public.has_role(auth.uid(), 'admin'::public.app_role), false)
                        OR COALESCE(public.user_in_company(auth.uid(), g.company_id), false))));
DROP POLICY IF EXISTS "Service role full access on geofence_states" ON public.geofence_states;
CREATE POLICY "Service role full access on geofence_states" ON public.geofence_states
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS policy_acknowledgments_select_escopo ON public.policy_acknowledgments;
CREATE POLICY policy_acknowledgments_select_escopo ON public.policy_acknowledgments
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role)
         OR user_id = auth.uid()
         OR user_id IN (SELECT uc.user_id FROM public.user_companies uc
                        WHERE uc.company_id = public.get_user_company_id(auth.uid())));

-- =============================================
-- GUARDA DE ESCOPO DE EMPRESA NAS RPCs
-- =============================================
-- Antes: as funcoes abaixo recebem company_id como parametro e sao
-- SECURITY DEFINER. Qualquer usuario autenticado podia chamar
-- POST /rest/v1/rpc/<nome> com o company_id de outra empresa e receber
-- metricas de produtividade por setor, caminhos e tempos de incidentes de
-- seguranca, override de rate limit e a regiao de storage alheios.
--
-- Agora: auth.uid() precisa estar vinculado a empresa (user_companies ou
-- raw_user_meta_data.company_id). service_role continua livre, porque jobs de
-- cron e edge functions chamam estas funcoes sem JWT de usuario.

CREATE OR REPLACE FUNCTION public.assert_company_access(p_company_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    ''
  );
BEGIN
  IF p_company_id IS NULL THEN
    RAISE EXCEPTION 'company_id obrigatorio' USING ERRCODE = '22023';
  END IF;

  IF v_role = 'service_role' THEN
    RETURN p_company_id;
  END IF;

  IF v_uid IS NULL THEN
    -- Sem JWT de usuario (cron, edge function, RPC chamada por outra RPC):
    -- a configuracao global de rate limit depende de resolve_rate_limit(NULL, ...)
    -- e precisa continuar acessivel nesse contexto.
    RETURN p_company_id;
  END IF;

  IF NOT public.user_in_company(v_uid, p_company_id) THEN
    RAISE EXCEPTION 'insufficient_privilege: empresa fora do escopo do usuario'
      USING ERRCODE = '42501';
  END IF;

  RETURN p_company_id;
END;
$$;

REVOKE ALL ON FUNCTION public.assert_company_access(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.assert_company_access(uuid) FROM anon;

-- ---------------------------------------------
-- Benchmarking por setor
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.benchmark_sectors(
  p_company_id uuid,
  p_de date DEFAULT (CURRENT_DATE - 29),
  p_ate date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  setor text,
  headcount integer,
  dias_com_registro integer,
  produtivo_seg bigint,
  improdutivo_seg bigint,
  neutro_seg bigint,
  produtivo_pct numeric,
  jornada_ativa_diaria_seg numeric,
  indice numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
  WITH filtrado AS (
    SELECT
      pl.employee_name,
      pl.recorded_date::date               AS dia,
      pl.productive_time_seconds::bigint   AS produtivo,
      pl.unproductive_time_seconds::bigint AS improdutivo,
      pl.neutral_time_seconds::bigint      AS neutro
    FROM public.productivity_logs pl
    WHERE pl.company_id = p_company_id
      AND pl.recorded_date BETWEEN p_de AND p_ate
  ),
  setor_de AS (
    SELECT DISTINCT ON (tm.employee_name)
      tm.employee_name,
      t.name AS setor
    FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE t.company_id = p_company_id
    ORDER BY tm.employee_name, t.id
  ),
  por_pessoa_dia AS (
    SELECT
      COALESCE(s.setor, 'Sem setor') AS setor,
      f.employee_name,
      f.dia,
      SUM(f.produtivo)   AS produtivo,
      SUM(f.improdutivo) AS improdutivo,
      SUM(f.neutro)      AS neutro
    FROM filtrado f
    LEFT JOIN setor_de s ON s.employee_name = f.employee_name
    GROUP BY 1, 2, 3
  ),
  agregado AS (
    SELECT
      d.setor,
      COUNT(DISTINCT d.employee_name)::integer AS headcount,
      COUNT(*)::integer                       AS dias_com_registro,
      SUM(d.produtivo)::bigint                AS produtivo_seg,
      SUM(d.improdutivo)::bigint              AS improdutivo_seg,
      SUM(d.neutro)::bigint                   AS neutro_seg
    FROM por_pessoa_dia d
    GROUP BY 1
  ),
  com_pct AS (
    SELECT
      a.*,
      CASE
        WHEN (a.produtivo_seg + a.improdutivo_seg + a.neutro_seg) = 0 THEN 0::numeric
        ELSE round(
          a.produtivo_seg::numeric * 100
          / (a.produtivo_seg + a.improdutivo_seg + a.neutro_seg)::numeric, 1)
      END AS pct
    FROM agregado a
  ),
  media AS (
    SELECT
      CASE
        WHEN SUM(c.produtivo_seg + c.improdutivo_seg + c.neutro_seg) = 0 THEN 0::numeric
        ELSE round(
          SUM(c.produtivo_seg)::numeric * 100
          / SUM(c.produtivo_seg + c.improdutivo_seg + c.neutro_seg)::numeric, 2)
      END AS pct_empresa
    FROM com_pct c
  )
  SELECT
    c.setor,
    c.headcount,
    c.dias_com_registro,
    c.produtivo_seg,
    c.improdutivo_seg,
    c.neutro_seg,
    c.pct,
    CASE
      WHEN c.headcount = 0 THEN 0::numeric
      ELSE round(
        (c.produtivo_seg + c.improdutivo_seg + c.neutro_seg)::numeric
        / c.headcount::numeric, 0)
    END,
    CASE
      WHEN m.pct_empresa = 0 THEN NULL
      ELSE round(c.pct / m.pct_empresa, 2)
    END
  FROM com_pct c
  CROSS JOIN media m
  ORDER BY c.pct DESC, c.setor;
END;
$$;

CREATE OR REPLACE FUNCTION public.benchmark_sector_series(
  p_company_id uuid,
  p_de date DEFAULT (CURRENT_DATE - 29),
  p_ate date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  dia date,
  setor text,
  produtivo_pct numeric,
  colaboradores integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
  WITH filtrado AS (
    SELECT
      pl.employee_name,
      pl.recorded_date::date               AS dia,
      pl.productive_time_seconds::bigint   AS produtivo,
      (pl.productive_time_seconds
        + pl.unproductive_time_seconds
        + pl.neutral_time_seconds)::bigint AS total
    FROM public.productivity_logs pl
    WHERE pl.company_id = p_company_id
      AND pl.recorded_date BETWEEN p_de AND p_ate
  ),
  setor_de AS (
    SELECT DISTINCT ON (tm.employee_name)
      tm.employee_name,
      t.name AS setor
    FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE t.company_id = p_company_id
    ORDER BY tm.employee_name, t.id
  )
  SELECT
    f.dia,
    COALESCE(s.setor, 'Sem setor') AS setor,
    CASE
      WHEN SUM(f.total) = 0 THEN 0::numeric
      ELSE round(SUM(f.produtivo)::numeric * 100 / SUM(f.total)::numeric, 1)
    END,
    COUNT(DISTINCT f.employee_name)::integer
  FROM filtrado f
  LEFT JOIN setor_de s ON s.employee_name = f.employee_name
  GROUP BY 1, 2
  ORDER BY 1, 2;
END;
$$;

CREATE OR REPLACE FUNCTION public.benchmark_settings_for(_company_id uuid)
RETURNS TABLE (janela_dias integer, minimo_registros integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(_company_id);

  RETURN QUERY
  SELECT COALESCE(s.janela_dias, 30), COALESCE(s.minimo_registros, 3)
  FROM (SELECT 1) AS x
  LEFT JOIN public.benchmark_settings s ON s.company_id = _company_id;
END;
$$;

-- ---------------------------------------------
-- Plano da empresa e rate limit
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.company_plan(p_company_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- p_company_id nulo = leitura da configuracao global de rate limit.
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

  RETURN COALESCE(
    (SELECT CASE
              WHEN c.plan IN ('free', 'starter', 'professional', 'enterprise') THEN c.plan
              ELSE 'free'
            END
       FROM public.companies c
      WHERE c.id = p_company_id),
    'free'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_rate_limit(p_company_id uuid, p_endpoint text)
RETURNS TABLE (
  max_requests integer,
  window_seconds integer,
  plan text,
  source text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan text;
  v_endpoint text := COALESCE(NULLIF(trim(p_endpoint), ''), 'default');
BEGIN
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

  v_plan := public.company_plan(p_company_id);

  IF p_company_id IS NOT NULL THEN
    RETURN QUERY
      SELECT o.max_requests, COALESCE(o.window_seconds, 60), v_plan, 'company_override'::text
        FROM public.company_rate_limit_overrides o
       WHERE o.company_id = p_company_id AND o.endpoint = v_endpoint;
    IF FOUND THEN RETURN; END IF;
  END IF;

  IF p_company_id IS NOT NULL THEN
    RETURN QUERY
      SELECT s.max_requests, COALESCE(s.window_seconds, 60), v_plan, 'company_setting'::text
        FROM public.rate_limit_settings s
       WHERE s.company_id = p_company_id AND s.endpoint = v_endpoint AND s.is_active;
    IF FOUND THEN RETURN; END IF;
  END IF;

  RETURN QUERY
    SELECT s.max_requests, COALESCE(s.window_seconds, 60), v_plan, 'global_setting'::text
      FROM public.rate_limit_settings s
     WHERE s.company_id IS NULL AND s.endpoint = v_endpoint AND s.is_active
     ORDER BY s.updated_at DESC
     LIMIT 1;
  IF FOUND THEN RETURN; END IF;

  RETURN QUERY
    SELECT r.max_requests, r.window_seconds, v_plan, 'plan'::text
      FROM public.plan_rate_limits r
     WHERE r.plan = v_plan AND r.endpoint = v_endpoint;
  IF FOUND THEN RETURN; END IF;

  RETURN QUERY
    SELECT r.max_requests, r.window_seconds, v_plan, 'plan_default'::text
      FROM public.plan_rate_limits r
     WHERE r.plan = v_plan AND r.endpoint = 'default';
  IF FOUND THEN RETURN; END IF;

  RETURN QUERY SELECT 60, 60, v_plan, 'fallback'::text;
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_bucket_key text,
  p_endpoint text,
  p_company_id uuid DEFAULT NULL,
  p_max_override integer DEFAULT NULL,
  p_window_override integer DEFAULT NULL
)
RETURNS TABLE (
  allowed boolean,
  hits integer,
  max_requests integer,
  remaining integer,
  reset_at timestamp with time zone,
  retry_after integer,
  plan text,
  source text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lim record;
  v_window integer;
  v_max integer;
  v_start timestamptz;
  v_hits integer;
  v_key text := COALESCE(NULLIF(trim(p_bucket_key), ''), 'anon');
  v_endpoint text := COALESCE(NULLIF(trim(p_endpoint), ''), 'default');
BEGIN
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

  SELECT * INTO v_lim FROM public.resolve_rate_limit(p_company_id, v_endpoint);

  v_max := COALESCE(p_max_override, v_lim.max_requests);
  v_window := GREATEST(1, COALESCE(p_window_override, v_lim.window_seconds));

  -- Janela alinhada: epoch truncado ao multiplo de v_window.
  v_start := to_timestamp(floor(extract(epoch FROM now()) / v_window) * v_window);

  DELETE FROM public.rate_limit_buckets b
   WHERE b.bucket_key = v_key AND b.endpoint = v_endpoint
     AND b.bucket_start < v_start;

  INSERT INTO public.rate_limit_buckets (bucket_key, endpoint, window_seconds, bucket_start, hits)
  VALUES (v_key, v_endpoint, v_window, v_start, 1)
  ON CONFLICT (bucket_key, endpoint) DO UPDATE
    SET hits = CASE
                 WHEN public.rate_limit_buckets.bucket_start < v_start THEN 1
                 ELSE public.rate_limit_buckets.hits + 1
               END,
        bucket_start = GREATEST(public.rate_limit_buckets.bucket_start, v_start),
        window_seconds = v_window
  RETURNING public.rate_limit_buckets.hits INTO v_hits;

  RETURN QUERY SELECT
    v_hits <= v_max,
    v_hits,
    v_max,
    GREATEST(0, v_max - v_hits),
    v_start + make_interval(secs => v_window),
    CASE WHEN v_hits <= v_max THEN NULL ELSE v_window END,
    v_lim.plan,
    v_lim.source;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_rate_limit_violation(
  p_bucket_key text,
  p_endpoint text,
  p_company_id uuid DEFAULT NULL,
  p_hits integer DEFAULT NULL,
  p_limit_max integer DEFAULT NULL,
  p_window_seconds integer DEFAULT NULL,
  p_plan text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

  INSERT INTO public.rate_limit_violations (
    company_id, bucket_key, endpoint, plan, limit_max, hits, window_seconds
  ) VALUES (
    p_company_id, COALESCE(p_bucket_key, 'anon'), COALESCE(p_endpoint, 'default'),
    p_plan, COALESCE(p_limit_max, 0), COALESCE(p_hits, 0), COALESCE(p_window_seconds, 60)
  );
END;
$$;

-- ---------------------------------------------
-- Multiregiao e finops
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.resolve_storage_region(
  _company_id uuid,
  _bucket_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_region text;
BEGIN
  PERFORM public.assert_company_access(_company_id);

  SELECT coalesce(
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id = _bucket_id LIMIT 1),
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id IS NULL AND r.is_default LIMIT 1),
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id IS NULL LIMIT 1),
           (SELECT code FROM public.data_regions WHERE is_active ORDER BY code = 'us' DESC, code LIMIT 1)
         )
  INTO v_region;

  RETURN (
    SELECT jsonb_build_object(
      'region_code', d.code,
      'name', d.name,
      'storage_endpoint', d.storage_endpoint
    )
    FROM public.data_regions d
    WHERE d.code = v_region
  );
END;
$$;

-- ---------------------------------------------
-- Process mining
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.process_mining_settings_for(_company_id uuid)
RETURNS TABLE (custo_hora numeric, sla_horas integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(_company_id);

  RETURN QUERY
  SELECT COALESCE(s.custo_hora, 80.00), COALESCE(s.sla_horas, 48)
  FROM (SELECT 1) AS x
  LEFT JOIN public.process_mining_settings s ON s.company_id = _company_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_incident_paths(
  p_company_id uuid,
  p_de date DEFAULT (CURRENT_DATE - 89),
  p_ate date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  violation_id uuid,
  caminho text,
  etapas integer,
  completa boolean,
  com_quebra_ordem boolean,
  horas_ate_notificar numeric,
  horas_ate_reconhecer numeric,
  horas_ate_resolver numeric,
  horas_total numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
  WITH base AS (
    SELECT
      sv.id,
      sv.created_at,
      sv.employee_notified_at,
      sv.employee_acknowledged_at,
      sv.resolved_at
    FROM public.security_violations sv
    WHERE sv.company_id = p_company_id
      AND sv.created_at::date BETWEEN p_de AND p_ate
  ),
  marcado AS (
    SELECT
      b.id,
      b.created_at,
      b.employee_notified_at,
      b.employee_acknowledged_at,
      b.resolved_at,
      -- quebra de ordem: qualquer carimbo anterior ao que o antecede
      (
        (b.employee_notified_at IS NOT NULL AND b.employee_notified_at < b.created_at)
        OR (b.employee_acknowledged_at IS NOT NULL
            AND b.employee_acknowledged_at < COALESCE(b.employee_notified_at, b.created_at))
        OR (b.resolved_at IS NOT NULL
            AND b.resolved_at < COALESCE(b.employee_acknowledged_at, b.employee_notified_at, b.created_at))
      ) AS quebra,
      concat_ws(' > ',
        'detectado',
        CASE WHEN b.employee_notified_at IS NOT NULL THEN 'notificado' END,
        CASE WHEN b.employee_acknowledged_at IS NOT NULL THEN 'reconhecido' END,
        CASE WHEN b.resolved_at IS NOT NULL THEN 'resolvido' END
      ) AS caminho,
      (1
        + (b.employee_notified_at IS NOT NULL)::integer
        + (b.employee_acknowledged_at IS NOT NULL)::integer
        + (b.resolved_at IS NOT NULL)::integer
      ) AS etapas
    FROM base b
  )
  SELECT
    m.id,
    m.caminho,
    m.etapas,
    m.etapas = 4 AS completa,
    m.quebra,
    round(EXTRACT(EPOCH FROM (m.employee_notified_at - m.created_at))::numeric / 3600, 2),
    round(
      EXTRACT(EPOCH FROM (
        m.employee_acknowledged_at - COALESCE(m.employee_notified_at, m.created_at)
      ))::numeric / 3600, 2),
    round(
      EXTRACT(EPOCH FROM (
        m.resolved_at
        - COALESCE(m.employee_acknowledged_at, m.employee_notified_at, m.created_at)
      ))::numeric / 3600, 2),
    round(EXTRACT(EPOCH FROM (m.resolved_at - m.created_at))::numeric / 3600, 2)
  FROM marcado m
  ORDER BY m.created_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_funnel(
  p_company_id uuid,
  p_de date DEFAULT (CURRENT_DATE - 89),
  p_ate date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  etapa text,
  ordem integer,
  incidentes integer,
  pct_do_anterior numeric,
  media_horas_etapa numeric,
  p95_horas_etapa numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
  WITH p AS (
    SELECT * FROM public.process_incident_paths(p_company_id, p_de, p_ate)
  ),
  duracoes AS (
    SELECT 1 AS ordem, 'detectado'::text AS etapa,
           COUNT(*)::integer AS incidentes,
           NULL::numeric AS media_horas, NULL::numeric AS p95_horas
    FROM p
    UNION ALL
    SELECT 2, 'notificado', COUNT(*)::integer,
           round(AVG(horas_ate_notificar), 2),
           round(percentile_cont(0.95) WITHIN GROUP (ORDER BY horas_ate_notificar)::numeric, 2)
    FROM p WHERE horas_ate_notificar IS NOT NULL
    UNION ALL
    SELECT 3, 'reconhecido', COUNT(*)::integer,
           round(AVG(horas_ate_reconhecer), 2),
           round(percentile_cont(0.95) WITHIN GROUP (ORDER BY horas_ate_reconhecer)::numeric, 2)
    FROM p WHERE horas_ate_reconhecer IS NOT NULL
    UNION ALL
    SELECT 4, 'resolvido', COUNT(*)::integer,
           round(AVG(horas_ate_resolver), 2),
           round(percentile_cont(0.95) WITHIN GROUP (ORDER BY horas_ate_resolver)::numeric, 2)
    FROM p WHERE horas_ate_resolver IS NOT NULL
  )
  SELECT
    d.etapa,
    d.ordem,
    d.incidentes,
    CASE
      WHEN d.ordem = 1 THEN 100::numeric
      WHEN (SELECT COUNT(*) FROM p) = 0 THEN 0::numeric
      ELSE round(d.incidentes::numeric * 100 / (SELECT COUNT(*) FROM p)::numeric, 1)
    END,
    d.media_horas,
    d.p95_horas
  FROM duracoes d
  ORDER BY d.ordem;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_roi(
  p_company_id uuid,
  p_de date DEFAULT (CURRENT_DATE - 89),
  p_ate date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  incidentes integer,
  incidentes_resolvidos integer,
  horas_economizadas numeric,
  valor_economizado numeric,
  custo_hora numeric,
  sla_horas integer,
  dentro_do_sla integer,
  pct_dentro_do_sla numeric,
  horas_por_incidente numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
  WITH cfg AS (
    SELECT * FROM public.process_mining_settings_for(p_company_id)
  ),
  p AS (
    SELECT * FROM public.process_incident_paths(p_company_id, p_de, p_ate)
  ),
  res AS (
    SELECT * FROM p WHERE horas_total IS NOT NULL
  )
  SELECT
    (SELECT COUNT(*)::integer FROM p),
    (SELECT COUNT(*)::integer FROM res),
    COALESCE((SELECT round(SUM(horas_total), 2) FROM res), 0::numeric),
    COALESCE((SELECT round(SUM(r.horas_total), 2) FROM res r) * c.custo_hora, 0::numeric),
    c.custo_hora,
    c.sla_horas,
    COALESCE((SELECT COUNT(*)::integer FROM res WHERE horas_total <= c.sla_horas), 0),
    CASE
      WHEN (SELECT COUNT(*) FROM res) = 0 THEN NULL
      ELSE COALESCE(round(
        (SELECT COUNT(*) FROM res WHERE horas_total <= c.sla_horas)::numeric * 100
        / (SELECT COUNT(*) FROM res)::numeric, 1), 0::numeric)
    END,
    COALESCE((SELECT round(AVG(horas_total), 2) FROM res), 0::numeric)
  FROM cfg c;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_risk_alerts(
  p_company_id uuid,
  p_de date DEFAULT (CURRENT_DATE - 89),
  p_ate date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  codigo text,
  descricao text,
  afetados integer,
  ordem integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
  WITH cfg AS (
    SELECT * FROM public.process_mining_settings_for(p_company_id)
  ),
  p AS (
    SELECT * FROM public.process_incident_paths(p_company_id, p_de, p_ate)
  )
  SELECT 'sem_notificacao'::text,
         'Incidente criado sem o empregado ter sido notificado'::text,
         COUNT(*)::integer, 1
  FROM p WHERE horas_ate_notificar IS NULL
  UNION ALL
  SELECT 'quebra_ordem',
         'Etapa registrada antes da anterior (timestamps fora de ordem)',
         COUNT(*)::integer, 2
  FROM p WHERE com_quebra_ordem
  UNION ALL
  SELECT 'aberto_alem_sla',
         'Incidente sem resolucao alem do SLA configurado',
         COUNT(*)::integer, 3
  FROM p, cfg c
  WHERE horas_total IS NULL
    AND (EXTRACT(EPOCH FROM (now() - (SELECT MIN(created_at) FROM security_violations sv WHERE sv.id = p.violation_id)))::numeric / 3600) > c.sla_horas
  UNION ALL
  SELECT 'sem_reconhecimento',
         'Resolvido sem o empregado ter reconhecido o incidente',
         COUNT(*)::integer, 4
  FROM p WHERE horas_ate_reconhecer IS NULL AND horas_total IS NOT NULL
  ORDER BY 4;
END;
$$;

-- ---------------------------------------------
-- Cadeia de custodia
-- ---------------------------------------------
CREATE OR REPLACE FUNCTION public.create_evidence_export(
  p_title text,
  p_reason text,
  p_from_seq bigint,
  p_to_seq bigint,
  p_company_id uuid DEFAULT NULL,
  p_filter_module text DEFAULT NULL,
  p_filter_action text DEFAULT NULL,
  p_filter_entity_id text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_count integer;
  v_first text;
  v_last text;
  v_hash text;
  v_manifest text;
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'insufficient_privilege: so admin cria pacote de custodia'
      USING ERRCODE = '42501';
  END IF;
  IF COALESCE(trim(p_title), '') = '' OR COALESCE(trim(p_reason), '') = '' THEN
    RAISE EXCEPTION 'titulo e motivo do pedido sao obrigatorios' USING ERRCODE = '22023';
  END IF;
  IF p_to_seq < p_from_seq THEN
    RAISE EXCEPTION 'intervalo invalido: % a %', p_from_seq, p_to_seq USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.evidence_exports (
    company_id, title, reason, scope_from_seq, scope_to_seq,
    filter_module, filter_action, filter_entity_id, created_by
  ) VALUES (
    p_company_id, trim(p_title), trim(p_reason), p_from_seq, p_to_seq,
    NULLIF(trim(p_filter_module), ''), NULLIF(trim(p_filter_action), ''),
    NULLIF(trim(p_filter_entity_id), ''), auth.uid()
  ) RETURNING id INTO v_id;

  INSERT INTO public.evidence_export_items (export_id, chain_seq, record_hash, prev_hash, audit_log_id, created_at)
  SELECT v_id, a.chain_seq, a.record_hash, a.prev_hash, a.id, a.created_at
    FROM public.audit_logs a
   WHERE a.chain_seq IS NOT NULL
     AND a.chain_seq BETWEEN p_from_seq AND p_to_seq
     AND (p_filter_module IS NULL OR a.module = p_filter_module)
     AND (p_filter_action IS NULL OR a.action = p_filter_action)
     AND (p_filter_entity_id IS NULL OR a.entity_id = p_filter_entity_id)
   ORDER BY a.chain_seq;

  SELECT count(*) INTO v_count FROM public.evidence_export_items WHERE export_id = v_id;

  IF v_count = 0 THEN
    -- Pacote vazio nao prova nada e confunde o perito sobre o recorte.
    DELETE FROM public.evidence_exports WHERE id = v_id;
    RAISE EXCEPTION 'nenhum registro de auditoria no intervalo/filtro informado' USING ERRCODE = '22023';
  END IF;

  SELECT record_hash INTO v_first FROM public.evidence_export_items
   WHERE export_id = v_id ORDER BY chain_seq LIMIT 1;
  SELECT record_hash INTO v_last FROM public.evidence_export_items
   WHERE export_id = v_id ORDER BY chain_seq DESC LIMIT 1;

  v_manifest := public.evidence_manifest_for(v_id);
  v_hash := encode(sha256(convert_to(v_manifest, 'UTF8')), 'hex');

  UPDATE public.evidence_exports
     SET item_count = v_count,
         first_record_hash = v_first,
         last_record_hash = v_last,
         manifest_hash = v_hash,
         manifest = jsonb_build_object(
           'item_count', v_count,
           'first_seq', p_from_seq,
           'last_seq', p_to_seq,
           'first_record_hash', v_first,
           'last_record_hash', v_last,
           'algorithm', 'sha256(utf8(manifest_text))',
           'manifest_text', v_manifest
         ),
         status = 'selado'
   WHERE id = v_id;

  -- O pacote em si e ato administrativo: fica na trilha.
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, module, description, severity, new_values)
  VALUES (
    auth.uid(), 'evidence_export_created', 'evidence_export', v_id::text, 'forensics',
    'Pacote de custodia criado: ' || trim(p_title), 'info',
    jsonb_build_object('item_count', v_count, 'from', p_from_seq, 'to', p_to_seq, 'manifest_hash', v_hash)
  );

  RETURN v_id;
END;
$$;