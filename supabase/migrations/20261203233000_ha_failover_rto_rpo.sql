-- ============================================================
-- 47) HA E FAILOVER: REGISTRO E VERIFICACAO DE RTO/RPO
-- ============================================================
-- Situacao: `docs/DISASTER_RECOVERY.md` promete RTO de 1h, RPO de 15min e
-- drill trimestral de failover. Nada disso era medido: os checklists sao
-- caixas de texto num markdown, o ultimo drill ninguem sabe quando foi, e a
-- frase "failover completa dentro do RTO" nunca teve numero por tras.
--
-- Este bloco transforma o runbook em dado:
--   1. dr_objectives: meta de RTO/RPO por tipo de servico.
--   2. dr_drills: cada drill/incidente com inicio, fim, perda de dado medida
--      e se passou. `verify_dr_drill` calcula RTO/RPO a partir dos timestamps
--      em vez de o operador digitar o resultado.
--   3. dr_drill_status(): estado atual por objetivo — ultimo drill, dias
--      desde ele, se esta vencido e se passou.
--   4. dr_record_backup_probe / dr_backup_health: mede o RPO real a partir do
--      ultimo backup verificado vs. agora.
-- Tudo idempotente.

-- ------------------------------------------------------------
-- 1) Objetivos
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.dr_objectives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service text NOT NULL,
  description text,
  rto_minutes integer NOT NULL CHECK (rto_minutes > 0),
  rpo_minutes integer NOT NULL CHECK (rpo_minutes >= 0),
  drill_frequency_days integer NOT NULL DEFAULT 90 CHECK (drill_frequency_days > 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (service)
);

ALTER TABLE public.dr_objectives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dr_objectives_read" ON public.dr_objectives;
CREATE POLICY "dr_objectives_read"
  ON public.dr_objectives FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "dr_objectives_admin_write" ON public.dr_objectives;
CREATE POLICY "dr_objectives_admin_write"
  ON public.dr_objectives FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dr_objectives TO authenticated;

-- Os mesmos numeros que o DISASTER_RECOVERY.md promete, agora versionados.
INSERT INTO public.dr_objectives (service, description, rto_minutes, rpo_minutes, drill_frequency_days) VALUES
  ('database',        'Postgres primario e failover para replica', 60,  15, 90),
  ('edge-functions',  'Edge functions (collector, OCR, alerta)',   30,   5, 90),
  ('storage',         'Buckets de gravacao e evidencias',          60,  15, 90),
  ('auth',            'Login e sessao de usuarios',                15,   0, 90),
  ('desktop-agent',   'Coleta do agente com buffer offline',      120,  60, 180)
ON CONFLICT (service) DO NOTHING;

-- ------------------------------------------------------------
-- 2) Drills e incidentes
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.dr_drills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service text NOT NULL REFERENCES public.dr_objectives(service) ON DELETE RESTRICT,
  kind text NOT NULL DEFAULT 'drill' CHECK (kind IN ('drill', 'incident', 'restore')),
  started_at timestamptz NOT NULL,
  recovered_at timestamptz,
  last_write_before_failure timestamptz,
  last_write_restored timestamptz,
  restore_began_at timestamptz,
  restore_finished_at timestamptz,
  -- Resultado calculado, nunca digitado a mao.
  rto_minutes numeric,
  rpo_minutes numeric,
  within_rto boolean,
  within_rpo boolean,
  passed boolean,
  notes text,
  runbook_url text,
  conducted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dr_drills_service_time_idx
  ON public.dr_drills (service, started_at DESC);

ALTER TABLE public.dr_drills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dr_drills_read" ON public.dr_drills;
CREATE POLICY "dr_drills_read"
  ON public.dr_drills FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "dr_drills_admin_write" ON public.dr_drills;
CREATE POLICY "dr_drills_admin_write"
  ON public.dr_drills FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dr_drills TO authenticated;

-- ------------------------------------------------------------
-- 3) Calculo de RTO/RPO
-- ------------------------------------------------------------
-- RTO = da falha ate o servico voltar (recovered_at - started_at).
-- RPO = do ultimo dado gravado antes da falha ate o ultimo dado recuperado.
-- Nenhum dos dois aceita valor negativo: se `recovered_at` vier antes de
-- `started_at`, e erro de digitacao e o insert falha, em vez de esconder o
-- problema com um numero plausivel.
CREATE OR REPLACE FUNCTION public.dr_fill_metrics()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_obj record;
BEGIN
  IF NEW.recovered_at IS NOT NULL AND NEW.recovered_at < NEW.started_at THEN
    RAISE EXCEPTION 'recovered_at (%) anterior a started_at (%)', NEW.recovered_at, NEW.started_at;
  END IF;
  IF NEW.last_write_restored IS NOT NULL AND NEW.last_write_before_failure IS NOT NULL
     AND NEW.last_write_restored < NEW.last_write_before_failure THEN
    RAISE EXCEPTION 'last_write_restored anterior a last_write_before_failure';
  END IF;

  SELECT * INTO v_obj FROM public.dr_objectives WHERE service = NEW.service;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'servico % nao tem objetivo de RTO/RPO em dr_objectives', NEW.service;
  END IF;

  IF NEW.recovered_at IS NOT NULL THEN
    NEW.rto_minutes := round(extract(epoch FROM (NEW.recovered_at - NEW.started_at)) / 60.0, 2);
    NEW.within_rto := NEW.rto_minutes <= v_obj.rto_minutes;
  END IF;

  IF NEW.last_write_restored IS NOT NULL AND NEW.last_write_before_failure IS NOT NULL THEN
    NEW.rpo_minutes := round(extract(epoch FROM (NEW.last_write_restored - NEW.last_write_before_failure)) / 60.0, 2);
    NEW.within_rpo := NEW.rpo_minutes <= v_obj.rpo_minutes;
  END IF;

  -- Só é aprovado quando os dois foram medidos e os dois cabem na meta.
  NEW.passed := COALESCE(NEW.within_rto, false) AND COALESCE(NEW.within_rpo, false);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_dr_fill_metrics ON public.dr_drills;
CREATE TRIGGER trg_dr_fill_metrics
  BEFORE INSERT OR UPDATE ON public.dr_drills
  FOR EACH ROW EXECUTE FUNCTION public.dr_fill_metrics();

-- ------------------------------------------------------------
-- 4) Estado por objetivo
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.dr_drill_status()
RETURNS TABLE (
  service text,
  rto_minutes integer,
  rpo_minutes integer,
  drill_frequency_days integer,
  last_drill_at timestamptz,
  last_drill_kind text,
  last_drill_passed boolean,
  last_rto_minutes numeric,
  last_rpo_minutes numeric,
  days_since_drill integer,
  is_overdue boolean,
  conformance text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH ultimo AS (
    SELECT DISTINCT ON (d.service) d.*
      FROM public.dr_drills d
     ORDER BY d.service, d.started_at DESC
  )
  SELECT
    o.service, o.rto_minutes, o.rpo_minutes, o.drill_frequency_days,
    u.started_at,
    u.kind,
    COALESCE(u.passed, false),
    u.rto_minutes,
    u.rpo_minutes,
    CASE WHEN u.started_at IS NULL THEN NULL
         ELSE floor(extract(epoch FROM (now() - u.started_at)) / 86400)::integer END,
    CASE WHEN u.started_at IS NULL THEN true
         ELSE now() > u.started_at + make_interval(days => o.drill_frequency_days) END,
    CASE
      WHEN u.started_at IS NULL THEN 'sem_drill'
      WHEN now() > u.started_at + make_interval(days => o.drill_frequency_days) THEN 'vencido'
      WHEN COALESCE(u.passed, false) THEN 'conforme'
      ELSE 'fora_da_meta'
    END
  FROM public.dr_objectives o
  LEFT JOIN ultimo u ON u.service = o.service
  WHERE o.is_active
  ORDER BY
    CASE
      WHEN u.started_at IS NULL THEN 0
      WHEN now() > u.started_at + make_interval(days => o.drill_frequency_days) THEN 1
      WHEN COALESCE(u.passed, false) THEN 3
      ELSE 2
    END,
    o.service;
$$;

GRANT EXECUTE ON FUNCTION public.dr_drill_status() TO authenticated;

-- ------------------------------------------------------------
-- 5) RPO real medido do backup
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.backup_probes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  backup_taken_at timestamptz NOT NULL,
  probe_ran_at timestamptz NOT NULL DEFAULT now(),
  restored_ok boolean NOT NULL DEFAULT true,
  rows_checked bigint,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS backup_probes_source_time_idx
  ON public.backup_probes (source, backup_taken_at DESC);

ALTER TABLE public.backup_probes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "backup_probes_admin_read" ON public.backup_probes;
CREATE POLICY "backup_probes_admin_read"
  ON public.backup_probes FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "backup_probes_admin_insert" ON public.backup_probes;
CREATE POLICY "backup_probes_admin_insert"
  ON public.backup_probes FOR INSERT
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT, INSERT ON public.backup_probes TO authenticated;

CREATE OR REPLACE FUNCTION public.record_backup_probe(
  p_source text,
  p_backup_taken_at timestamptz,
  p_restored_ok boolean DEFAULT true,
  p_rows_checked bigint DEFAULT NULL,
  p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.backup_probes (source, backup_taken_at, restored_ok, rows_checked, details)
  VALUES (p_source, p_backup_taken_at, p_restored_ok, p_rows_checked, COALESCE(p_details, '{}'::jsonb))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.record_backup_probe(text, timestamptz, boolean, bigint, jsonb) TO authenticated, service_role;

-- Saude do backup por fonte: idade do ultimo backup restaurado com sucesso,
-- comparada a meta de RPO do servico `database`. Sem backup recente = a
-- perda potencial de dado ja e maior que a prometida.
CREATE OR REPLACE FUNCTION public.backup_health()
RETURNS TABLE (
  source text,
  last_backup_at timestamptz,
  last_probe_at timestamptz,
  last_restored_ok boolean,
  age_minutes numeric,
  rpo_minutes integer,
  within_rpo boolean,
  status text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH ultimo AS (
    SELECT DISTINCT ON (p.source) p.*
      FROM public.backup_probes p
     ORDER BY p.source, p.backup_taken_at DESC
  ),
  meta AS (
    SELECT o.rpo_minutes FROM public.dr_objectives o WHERE o.service = 'database' AND o.is_active
  )
  SELECT
    u.source,
    u.backup_taken_at,
    u.probe_ran_at,
    u.restored_ok,
    round(extract(epoch FROM (now() - u.backup_taken_at)) / 60.0, 2),
    m.rpo_minutes,
    COALESCE(round(extract(epoch FROM (now() - u.backup_taken_at)) / 60.0, 2) <= m.rpo_minutes, false),
    CASE
      WHEN NOT u.restored_ok THEN 'restore_falhou'
      WHEN round(extract(epoch FROM (now() - u.backup_taken_at)) / 60.0, 2) <= m.rpo_minutes THEN 'ok'
      ELSE 'rpo_estourado'
    END
  FROM ultimo u
  CROSS JOIN meta m
  ORDER BY u.source;
$$;

GRANT EXECUTE ON FUNCTION public.backup_health() TO authenticated;

-- ------------------------------------------------------------
-- 6) Verificacao
-- ------------------------------------------------------------
DO $$
DECLARE v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM public.dr_objectives;
  IF v_n < 5 THEN
    RAISE EXCEPTION 'seed de dr_objectives incompleto (% linhas)', v_n;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_dr_fill_metrics') THEN
    RAISE EXCEPTION 'trigger de calculo de RTO/RPO ausente';
  END IF;
  RAISE NOTICE 'HA/failover: % objetivos, trigger ok', v_n;
END $$;