-- ============================================================
-- 49) FOCUS TIME DERIVADO DOS DADOS JA COLETADOS
-- ============================================================
-- Roadmap Q2: "focus time". Nao existia nada (conferido por grep).
--
-- Decisao: NAO criar coleta nova. `keystroke_logs` ja grava `recorded_at`,
-- `active_time_seconds`, `idle_time_seconds`, `app_name` e `company_id`; criar
-- um segundo coletor aumentaria o volume de dados pessoais sem necessidade.
-- O que falta e a DERIVACAO: transformar amostras brutas em blocos de foco.
--
-- Bloco de foco = sequencia continua de amostras em que o colaborador ficou
-- ATIVO, com interrupcao menor que `focus_min_break_seconds` entre amostras.
-- Pausa maior quebra o bloco.
--
-- Duas funcoes:
--   1. `focus_blocks_for_day(employee, day)` — blocos de um colaborador num dia.
--   2. `focus_daily_summary(day)` — resumo por colaborador para a empresa do
--      usuario, com tempo de foco, maior bloco e contagem de interrupcoes.
--
-- A janela e por DIA LOCAL informado pelo chamador (`_day`), nao `now()`: fuso
-- do servidor nao deve mudar o relatorio de quem esta em outro estado.

CREATE TABLE IF NOT EXISTS public.focus_settings (
  company_id uuid PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  focus_min_block_seconds integer NOT NULL DEFAULT 900
    CHECK (focus_min_block_seconds BETWEEN 60 AND 14400),
  focus_min_break_seconds integer NOT NULL DEFAULT 300
    CHECK (focus_min_break_seconds BETWEEN 0 AND 3600),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.focus_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "focus_settings_read" ON public.focus_settings;
CREATE POLICY "focus_settings_read"
  ON public.focus_settings FOR SELECT
  TO authenticated
  USING (user_in_company(auth.uid(), company_id));

-- Só admin/gestor da empresa ajusta os limiares.
DROP POLICY IF EXISTS "focus_settings_admin_write" ON public.focus_settings;
CREATE POLICY "focus_settings_admin_write"
  ON public.focus_settings FOR ALL
  TO authenticated
  USING (user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT, INSERT, UPDATE ON public.focus_settings TO authenticated;

-- ------------------------------------------------------------
-- Limiares efetivos (default global quando a empresa nao configurou)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.focus_thresholds(p_company uuid)
RETURNS TABLE (min_block_seconds integer, min_break_seconds integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(f.focus_min_block_seconds, 900),
         COALESCE(f.focus_min_break_seconds, 300)
    FROM (SELECT p_company AS company_id) x
    LEFT JOIN public.focus_settings f ON f.company_id = x.company_id;
$$;

GRANT EXECUTE ON FUNCTION public.focus_thresholds(uuid) TO authenticated;

-- ------------------------------------------------------------
-- Blocos de foco de um colaborador num dia
-- ------------------------------------------------------------
-- `gaps_and_islands`: cada amostra ATIVA inicia ou continua um bloco conforme a
-- distancia ate a amostra ativa anterior. Sem window function aninhada — o
-- resultado e deterministico e o plano fica simples.
CREATE OR REPLACE FUNCTION public.focus_blocks_for_day(
  p_employee text,
  p_day date,
  p_company uuid DEFAULT NULL
)
RETURNS TABLE (
  block_start timestamptz,
  block_end timestamptz,
  duration_seconds integer,
  active_seconds integer,
  apps text[]
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_company uuid;
  v_min_block integer;
  v_min_break integer;
BEGIN
  -- Sem `p_company` explicito, usa a empresa do chamador: um gestor nao pode
  -- puxar o foco de alguem de outra empresa so sabendo o nome.
  v_company := COALESCE(p_company, public.get_user_company_id(auth.uid()));
  IF v_company IS NULL OR NOT public.user_in_company(auth.uid(), v_company) THEN
    RAISE EXCEPTION 'insufficient_privilege: sem acesso a empresa do colaborador'
      USING ERRCODE = '42501';
  END IF;

  SELECT t.min_block_seconds, t.min_break_seconds
    INTO v_min_block, v_min_break
    FROM public.focus_thresholds(v_company) t;

  RETURN QUERY
  WITH amostras AS (
    SELECT k.recorded_at,
           GREATEST(k.active_time_seconds, 0) AS ativo,
           k.app_name
      FROM public.keystroke_logs k
     WHERE k.employee_name = p_employee
       AND k.company_id = v_company
       AND k.recorded_at >= p_day::timestamptz
       AND k.recorded_at <  (p_day + 1)::timestamptz
       AND k.active_time_seconds > 0
  ),
  marcado AS (
    SELECT a.*,
           CASE
             WHEN LAG(a.recorded_at) OVER (ORDER BY a.recorded_at) IS NULL THEN 1
             WHEN a.recorded_at - LAG(a.recorded_at) OVER (ORDER BY a.recorded_at)
                  > make_interval(secs => v_min_break) THEN 1
             ELSE 0
           END AS quebra
      FROM amostras a
  ),
  agrupado AS (
    SELECT m.*, SUM(m.quebra) OVER (ORDER BY m.recorded_at) AS bloco_id
      FROM marcado m
  )
  SELECT MIN(g.recorded_at),
         MAX(g.recorded_at) + make_interval(secs => 60),
         EXTRACT(EPOCH FROM (MAX(g.recorded_at) + make_interval(secs => 60) - MIN(g.recorded_at)))::integer,
         SUM(g.ativo)::integer,
         ARRAY_REMOVE(ARRAY_AGG(DISTINCT g.app_name), NULL)::text[]
    FROM agrupado g
   GROUP BY g.bloco_id
  HAVING EXTRACT(EPOCH FROM (MAX(g.recorded_at) + make_interval(secs => 60) - MIN(g.recorded_at)))
         >= v_min_block
   ORDER BY 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.focus_blocks_for_day(text, date, uuid) TO authenticated;

-- ------------------------------------------------------------
-- Resumo diario por colaborador
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.focus_daily_summary(
  p_day date DEFAULT CURRENT_DATE,
  p_company uuid DEFAULT NULL
)
RETURNS TABLE (
  employee_name text,
  company_id uuid,
  focus_seconds integer,
  active_seconds integer,
  blocks integer,
  longest_block_seconds integer,
  interruptions integer,
  focus_ratio numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_company uuid;
  v_min_block integer;
BEGIN
  v_company := COALESCE(p_company, public.get_user_company_id(auth.uid()));
  IF v_company IS NULL OR NOT public.user_in_company(auth.uid(), v_company) THEN
    RAISE EXCEPTION 'insufficient_privilege: sem acesso a empresa'
      USING ERRCODE = '42501';
  END IF;

  SELECT min_block_seconds INTO v_min_block FROM public.focus_thresholds(v_company);

  RETURN QUERY
  WITH amostras AS (
    SELECT k.employee_name,
           k.company_id,
           k.recorded_at,
           GREATEST(k.active_time_seconds, 0) AS ativo
      FROM public.keystroke_logs k
     WHERE k.company_id = v_company
       AND k.recorded_at >= p_day::timestamptz
       AND k.recorded_at <  (p_day + 1)::timestamptz
  ),
  marcado AS (
    SELECT a.*,
           CASE
             WHEN LAG(a.recorded_at) OVER (PARTITION BY a.employee_name ORDER BY a.recorded_at) IS NULL THEN 1
             WHEN a.recorded_at
                  - LAG(a.recorded_at) OVER (PARTITION BY a.employee_name ORDER BY a.recorded_at)
                  > make_interval(secs => (SELECT min_break_seconds FROM public.focus_thresholds(v_company)))
                  THEN 1
             ELSE 0
           END AS quebra
      FROM amostras a
  ),
  agrupado AS (
    SELECT m.*, SUM(m.quebra) OVER (PARTITION BY m.employee_name ORDER BY m.recorded_at) AS bloco_id
      FROM marcado m
  ),
  blocos AS (
    SELECT g.employee_name,
           g.company_id,
           g.bloco_id,
           MIN(g.recorded_at) AS inicio,
           MAX(g.recorded_at) + make_interval(secs => 60) AS fim,
           SUM(g.ativo)::integer AS ativo_bloco
      FROM agrupado g
     GROUP BY g.employee_name, g.company_id, g.bloco_id
  ),
  por_colaborador AS (
    SELECT b.employee_name,
           b.company_id,
           SUM(b.ativo_bloco)::integer AS ativo_total,
           COUNT(*) FILTER (WHERE EXTRACT(EPOCH FROM (b.fim - b.inicio)) >= v_min_block)::integer AS qt_blocos,
           COALESCE(MAX(EXTRACT(EPOCH FROM (b.fim - b.inicio)))
                    FILTER (WHERE EXTRACT(EPOCH FROM (b.fim - b.inicio)) >= v_min_block), 0)::integer AS maior_bloco,
           COALESCE(SUM(b.ativo_bloco) FILTER (
             WHERE EXTRACT(EPOCH FROM (b.fim - b.inicio)) >= v_min_block
           ), 0)::integer AS ativo_em_foco,
           -- Interrupcao = BLOCO curto (nao chegou a foco) que comecou depois
           -- do primeiro bloco de foco. Contar amostra a amostra inflava o
           -- numero: 6 amostras ociosas seguidas viravam 6 interrupcoes.
           -- Blocos antes do primeiro foco sao rampa de inicio do dia.
           (SELECT COUNT(DISTINCT b2.bloco_id)::integer
              FROM blocos b2
             WHERE b2.employee_name = b.employee_name
               AND b2.company_id = b.company_id
               AND EXTRACT(EPOCH FROM (b2.fim - b2.inicio)) < v_min_block
               AND b2.inicio > (SELECT MIN(b3.inicio) FROM blocos b3
                                 WHERE b3.employee_name = b.employee_name
                                   AND b3.company_id = b.company_id
                                   AND EXTRACT(EPOCH FROM (b3.fim - b3.inicio)) >= v_min_block)) AS interrupcoes
      FROM blocos b
     GROUP BY b.employee_name, b.company_id
  )
  SELECT p.employee_name,
         p.company_id,
         COALESCE(p.ativo_em_foco, 0),
         p.ativo_total,
         p.qt_blocos,
         p.maior_bloco,
         p.interrupcoes,
         CASE WHEN p.ativo_total > 0
              THEN ROUND(COALESCE(p.ativo_em_foco, 0)::numeric / p.ativo_total * 100, 2)
              ELSE 0
         END
    FROM por_colaborador p
   ORDER BY COALESCE(p.ativo_em_foco, 0) DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.focus_daily_summary(date, uuid) TO authenticated;

-- ------------------------------------------------------------
-- Verificacao
-- ------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'focus_blocks_for_day') THEN
    RAISE EXCEPTION 'focus_blocks_for_day ausente';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'focus_daily_summary') THEN
    RAISE EXCEPTION 'focus_daily_summary ausente';
  END IF;
  RAISE NOTICE 'focus time: derivacao pronta';
END $$;