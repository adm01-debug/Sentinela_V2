-- Termina a regra de "um filtro padrao por entidade" que ficou pela metade no banco.
--
-- `ensure_single_default_filter` existe em producao desde sempre, mas:
--   1. filtra por `NEW.module`, e `saved_filters` nao tem coluna `module` (as colunas sao
--      id, user_id, entity_type, name, filters, is_default, created_at, updated_at). Anexar
--      o gatilho como estava quebraria todo INSERT com `record "new" has no field "module"`.
--   2. nenhum gatilho a chamava, entao a regra nunca valeu.
--
-- Aqui a funcao passa a filtrar por `entity_type` (a coluna que existe e que o indice
-- `idx_saved_filters_user_entity` cobre) e o gatilho e finalmente anexado.
--
-- Nao ha recursao infinita: o UPDATE interno zera `is_default`, o gatilho dispara de novo
-- para essas linhas e o `IF NEW.is_default` falha, encerrando a cadeia.
--
-- Mantida como SECURITY INVOKER (como era): a policy `Users manage own saved filters`
-- (`auth.uid() = user_id`) ja permite ao dono alterar as proprias linhas, e o UPDATE abaixo
-- so toca linhas do mesmo `user_id`. Acrescentado so o `search_path` fixo.

CREATE OR REPLACE FUNCTION public.ensure_single_default_filter()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.is_default THEN
    UPDATE public.saved_filters
       SET is_default = false,
           updated_at = now()
     WHERE user_id = NEW.user_id
       AND entity_type = NEW.entity_type
       AND id <> NEW.id
       AND is_default;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_saved_filters_unico_padrao ON public.saved_filters;
CREATE TRIGGER trg_saved_filters_unico_padrao
  BEFORE INSERT OR UPDATE OF is_default ON public.saved_filters
  FOR EACH ROW EXECUTE FUNCTION public.ensure_single_default_filter();
