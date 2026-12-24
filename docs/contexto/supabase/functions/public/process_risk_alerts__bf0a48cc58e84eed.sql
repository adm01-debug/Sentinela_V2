CREATE OR REPLACE FUNCTION public.process_risk_alerts(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 89), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(codigo text, descricao text, afetados integer, ordem integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
