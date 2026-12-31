CREATE OR REPLACE FUNCTION public.preenche_company_id_do_criador()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_empresa uuid;
BEGIN
  IF NEW.company_id IS NOT NULL OR NEW.created_by IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT min(uc.company_id::text)::uuid INTO v_empresa
  FROM public.user_companies uc
  WHERE uc.user_id = NEW.created_by
  GROUP BY uc.user_id
  HAVING count(*) = 1;

  NEW.company_id := v_empresa;
  RETURN NEW;
END;
$function$
