CREATE OR REPLACE FUNCTION public.focus_blocks_for_day(p_employee text, p_day date, p_company uuid DEFAULT NULL::uuid)
 RETURNS TABLE(block_start timestamp with time zone, block_end timestamp with time zone, duration_seconds integer, active_seconds integer, apps text[])
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
