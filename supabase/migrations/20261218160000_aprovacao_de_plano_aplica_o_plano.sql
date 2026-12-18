-- =============================================================================
-- APROVAR MUDANCA DE PLANO PASSA A APLICAR O PLANO
-- =============================================================================
-- Bug de negocio: `useReviewPlanChangeRequest` (src/hooks/usePlanChangeRequests.ts)
-- so grava `plan_change_requests.status = 'approved'`. Nada escreve o plano novo
-- em lugar nenhum, entao o cliente pede upgrade, o admin aprova e:
--   * `companies.plan` continua o antigo -> `company_plan()` devolve o antigo e
--     `resolve_rate_limit()` segue aplicando o teto antigo;
--   * `subscriptions.plan` continua o antigo -> `BillingSettingsPage` (via
--     `useSubscription`) mostra o plano antigo.
--
-- Por que no banco e nao no hook: a garantia passa a valer para qualquer cliente
-- que aprove (hook, SQL Editor, outra edge), fica atomica com o UPDATE do status
-- e nao depende de duas idas ao banco pelo front.
--
-- `requested_plan` ja tem CHECK com os quatro planos
-- (`plan_change_requests_requested_plan_check`), entao nao revalidamos aqui.

-- `subscriptions` nao tinha unicidade por usuario, mas `useSubscription` le com
-- `.maybeSingle()` em `user_id` — duas linhas quebrariam a tela de cobranca.
-- A tabela esta vazia hoje, entao criar o indice nao conflita.
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_user_id_key
  ON public.subscriptions (user_id);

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
$function$;

DROP TRIGGER IF EXISTS trg_plan_change_requests_aplica_plano ON public.plan_change_requests;
CREATE TRIGGER trg_plan_change_requests_aplica_plano
  AFTER UPDATE ON public.plan_change_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.aplicar_plano_aprovado();

COMMENT ON FUNCTION public.aplicar_plano_aprovado() IS
  'Aplica requested_plan em companies.plan e subscriptions quando a solicitacao passa a approved.';
