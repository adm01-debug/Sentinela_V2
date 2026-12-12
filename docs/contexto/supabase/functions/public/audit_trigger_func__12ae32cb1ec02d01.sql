CREATE OR REPLACE FUNCTION public.audit_trigger_func()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_action TEXT;
  v_old_values JSONB;
  v_new_values JSONB;
  v_row JSONB;
  v_entity_name TEXT;
  v_user_id UUID;
  v_user_email TEXT;
  v_user_role TEXT;
  v_changes JSONB;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    v_new_values := to_jsonb(NEW);
    v_row := v_new_values;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    v_old_values := to_jsonb(OLD);
    v_new_values := to_jsonb(NEW);
    v_row := v_new_values;
  ELSE
    v_action := 'delete';
    v_old_values := to_jsonb(OLD);
    v_row := v_old_values;
  END IF;

  -- Nome legivel sem assumir coluna "name": usa o primeiro campo
  -- identificavel disponivel na linha.
  v_entity_name := COALESCE(
    v_row->>'name',
    v_row->>'full_name',
    v_row->>'employee_name',
    v_row->>'title',
    v_row->>'email',
    v_row->>'role',
    v_row->>'id',
    ''
  );

  -- Escrita direta na trilha oficial (audit_logs). Nao usa
  -- public.create_audit_log: essa RPC esta na lista de "declaradas no repo,
  -- ausentes do banco" (ESTADO_ATUAL.md:245-247) e um PERFORM em funcao
  -- inexistente levanta erro em tempo de execucao, abortando a DML do usuario
  -- que dispara a trigger. A trigger e SECURITY DEFINER e grava ela mesma.
  v_user_id := auth.uid();

  SELECT u.email INTO v_user_email
  FROM auth.users u
  WHERE u.id = v_user_id;

  SELECT r.role::TEXT INTO v_user_role
  FROM public.user_roles r
  WHERE r.user_id = v_user_id
  LIMIT 1;

  IF v_old_values IS NOT NULL AND v_new_values IS NOT NULL THEN
    SELECT jsonb_object_agg(kv.key, kv.value) INTO v_changes
    FROM jsonb_each(v_new_values) AS kv
    WHERE v_old_values->kv.key IS DISTINCT FROM kv.value;
  END IF;

  INSERT INTO public.audit_logs (
    user_id, user_email, user_role,
    action, entity_type, entity_id, entity_name,
    old_values, new_values, changes,
    module, description, severity
  ) VALUES (
    v_user_id, v_user_email, v_user_role,
    v_action, TG_TABLE_NAME, v_row->>'id', v_entity_name,
    v_old_values, v_new_values, v_changes,
    TG_TABLE_SCHEMA, TG_OP || ' on ' || TG_TABLE_NAME, 'info'
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$function$
