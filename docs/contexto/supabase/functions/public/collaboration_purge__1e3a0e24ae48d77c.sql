CREATE OR REPLACE FUNCTION public.collaboration_purge(p_company_id uuid DEFAULT NULL::uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_total integer := 0;
  v_apagadas integer;
  r record;
  v_dias integer;
BEGIN
  FOR r IN
    SELECT c.id AS company_id
    FROM public.companies c
    WHERE p_company_id IS NULL OR c.id = p_company_id
  LOOP
    -- funcao RETURNS TABLE nao expoe campo via (registro).campo: le escalar.
    SELECT s.retention_days INTO v_dias
    FROM public.collaboration_settings_for(r.company_id) AS s;

    DELETE FROM public.collaboration_events e
    WHERE e.company_id = r.company_id
      AND e.occurred_at < now() - make_interval(days => COALESCE(v_dias, 180));
    GET DIAGNOSTICS v_apagadas = ROW_COUNT;
    v_total := v_total + v_apagadas;
  END LOOP;

  RETURN v_total;
END
$function$
