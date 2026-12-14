CREATE OR REPLACE FUNCTION public.process_incident_paths(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 89), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(violation_id uuid, caminho text, etapas integer, completa boolean, com_quebra_ordem boolean, horas_ate_notificar numeric, horas_ate_reconhecer numeric, horas_ate_resolver numeric, horas_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
