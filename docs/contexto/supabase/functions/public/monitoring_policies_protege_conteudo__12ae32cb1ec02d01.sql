CREATE OR REPLACE FUNCTION public.monitoring_policies_protege_conteudo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if (new.version is distinct from old.version
      or new.collected_items is distinct from old.collected_items
      or new.company_id is distinct from old.company_id)
     and (old.published or exists (
       select 1 from public.monitoring_policy_consents c where c.policy_id = old.id)) then
    raise exception 'politica publicada ou aceita nao pode mudar conteudo; publique uma versao nova'
      using errcode = '23514';
  end if;
  return new;
end;
$function$
