CREATE OR REPLACE FUNCTION public.focus_thresholds(p_company uuid)
 RETURNS TABLE(min_block_seconds integer, min_break_seconds integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(f.focus_min_block_seconds, 900),
         COALESCE(f.focus_min_break_seconds, 300)
    FROM (SELECT p_company AS company_id) x
    LEFT JOIN public.focus_settings f ON f.company_id = x.company_id;
$function$
