-- Objetos que existem no banco em producao e nao tinham DDL nenhum no repo:
-- as views activities/violations, as tres funcoes de geo/SQL e as particoes
-- mensais futuras das tabelas particionadas. Sem eles, o replay das migrations
-- falha nos pontos que criam indice/policy/grant em cima desses objetos.
-- Tudo idempotente: em producao ja existe e IF NOT EXISTS / CREATE OR REPLACE pula.

CREATE OR REPLACE VIEW public.activities
WITH (security_invoker = true) AS
SELECT id,
   user_id AS employee_id,
   activity_type,
   description,
   entity_type,
   entity_id,
   created_at,
   NULL::numeric AS productivity_score
  FROM public.activity_logs;

-- security_violations do repo nasceu sem as colunas de tratamento/ack que a view
-- violations projeta (existem em producao, criadas fora do versionamento).
ALTER TABLE public.security_violations
  ADD COLUMN IF NOT EXISTS company_id UUID,
  ADD COLUMN IF NOT EXISTS resolution_notes TEXT,
  ADD COLUMN IF NOT EXISTS employee_notified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS employee_acknowledged_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS employee_ack_reason TEXT,
  ADD COLUMN IF NOT EXISTS employee_ack_signature TEXT,
  ADD COLUMN IF NOT EXISTS employee_ack_ip TEXT,
  ADD COLUMN IF NOT EXISTS employee_ack_device TEXT,
  ADD COLUMN IF NOT EXISTS dispute_status TEXT;

CREATE OR REPLACE VIEW public.violations
WITH (security_invoker = true) AS
SELECT id,
   employee_name,
   policy_name,
   violation_type,
   severity,
   description,
   device,
   ip_address,
   read,
   created_at,
   screenshot_url,
   location,
   notified_employee,
   notified_admin,
   status,
   assigned_to,
   resolved_at,
   resolved_by,
   company_id,
   resolution_notes,
   employee_notified_at,
   employee_acknowledged_at,
   employee_ack_reason,
   employee_ack_signature,
   employee_ack_ip,
   employee_ack_device,
   dispute_status
  FROM public.security_violations;

-- activities nasceu com ALL para anon no banco; view nao tem consumidor no app,
-- entao o grant e so o necessario e anon fica de fora.
REVOKE ALL ON public.activities FROM anon;
GRANT SELECT ON public.activities TO authenticated, service_role;
GRANT SELECT ON public.violations TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_country_blocked(p_country_code text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_is_in_list BOOLEAN;
BEGIN
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;

  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE country_code = UPPER(p_country_code)
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_is_in_list;

  IF v_settings.mode = 'blocklist' THEN
    RETURN v_is_in_list;
  ELSE
    RETURN NOT v_is_in_list;
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_geo_blocking_info(p_country_code text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_block RECORD;
  v_is_blocked BOOLEAN;
BEGIN
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;

  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN jsonb_build_object('enabled', false, 'blocked', false);
  END IF;

  SELECT * INTO v_block FROM geo_blocks
  WHERE country_code = UPPER(p_country_code)
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;

  v_is_blocked := is_country_blocked(p_country_code);

  RETURN jsonb_build_object(
    'enabled', true,
    'blocked', v_is_blocked,
    'mode', v_settings.mode,
    'reason', v_block.reason,
    'block_vpn', v_settings.block_vpn,
    'block_tor', v_settings.block_tor,
    'block_proxy', v_settings.block_proxy
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.exec_sql(query text)
RETURNS SETOF json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY EXECUTE format('SELECT row_to_json(t) FROM (%s) t', query);
END;
$function$;

REVOKE ALL ON FUNCTION public.exec_sql(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.exec_sql(text) TO service_role;
REVOKE ALL ON FUNCTION public.is_country_blocked(text) FROM public, anon;
REVOKE ALL ON FUNCTION public.get_geo_blocking_info(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_country_blocked(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_geo_blocking_info(text) TO authenticated, service_role;

-- As particoes mensais sao criadas em runtime pelo cron; o repo so criava as
-- quatro seguintes a data de aplicacao. Migrations que dependem de uma particao
-- especifica quebravam no replay. Aqui a agenda cobre 2026 inteiro.
DO $$
DECLARE
  v_tables text[] := ARRAY[
    'keystroke_logs_partitioned',
    'click_logs_partitioned',
    'productivity_logs_partitioned',
    'mobile_activity_logs_partitioned'
  ];
  v_table text;
  v_month integer;
BEGIN
  FOREACH v_table IN ARRAY v_tables LOOP
    FOR v_month IN 0..17 LOOP
      PERFORM public.create_monthly_partition(
        v_table,
        (DATE '2026-01-01' + (v_month || ' months')::INTERVAL)::DATE
      );
    END LOOP;
  END LOOP;
END $$;