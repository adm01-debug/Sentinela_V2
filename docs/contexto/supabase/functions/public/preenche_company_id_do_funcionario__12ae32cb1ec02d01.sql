CREATE OR REPLACE FUNCTION public.preenche_company_id_do_funcionario()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_empresa uuid;
BEGIN
  IF NEW.company_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.employee_name IS NULL OR NEW.employee_name = '' THEN
    RETURN NEW;
  END IF;

  -- count(DISTINCT company_id) = 1 garante que o nome só exista em uma empresa:
  -- duas empresas com o mesmo nome de funcionário não podem ser desempatadas.
  SELECT min(e.company_id::text)::uuid INTO v_empresa
  FROM public.employees e
  WHERE e.name = NEW.employee_name
    AND e.company_id IS NOT NULL
  HAVING count(DISTINCT e.company_id) = 1;

  NEW.company_id := v_empresa;
  RETURN NEW;
END;
$function$
