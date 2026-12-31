CREATE OR REPLACE FUNCTION public.aplicar_plano_aprovado()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- So na transicao para 'approved'. Reaprovar o que ja estava aprovado nao
  -- reinicia o periodo de cobranca.
  IF NEW.status <> 'approved' OR OLD.status IS NOT DISTINCT FROM 'approved' THEN
    RETURN NEW;
  END IF;

  IF NEW.company_id IS NOT NULL THEN
    UPDATE public.companies
       SET plan = NEW.requested_plan,
           updated_at = now()
     WHERE id = NEW.company_id;
  END IF;

  UPDATE public.subscriptions
     SET plan = NEW.requested_plan,
         status = 'active',
         company_id = COALESCE(NEW.company_id, company_id),
         current_period_start = now(),
         current_period_end = now() + INTERVAL '30 days',
         cancel_at_period_end = false,
         updated_at = now()
   WHERE user_id = NEW.user_id;

  IF NOT FOUND THEN
    INSERT INTO public.subscriptions (user_id, company_id, plan, status)
    VALUES (NEW.user_id, NEW.company_id, NEW.requested_plan, 'active');
  END IF;

  RETURN NEW;
END;
$function$
