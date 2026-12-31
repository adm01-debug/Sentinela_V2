CREATE OR REPLACE FUNCTION public.auto_log_activity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM log_activity(
      TG_TABLE_NAME,
      NEW.id,
      'create',
      'Registro criado',
      NULL,
      jsonb_build_object('trigger', true)
    );
  ELSIF TG_OP = 'UPDATE' THEN
    -- Verificar se houve mudanças reais
    IF NEW IS DISTINCT FROM OLD THEN
      PERFORM log_activity(
        TG_TABLE_NAME,
        NEW.id,
        'update',
        'Registro atualizado',
        jsonb_build_object(
          'before', row_to_json(OLD)::jsonb,
          'after', row_to_json(NEW)::jsonb
        ),
        jsonb_build_object('trigger', true)
      );
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM log_activity(
      TG_TABLE_NAME,
      OLD.id,
      'delete',
      'Registro excluído',
      row_to_json(OLD)::jsonb,
      jsonb_build_object('trigger', true)
    );
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$function$
