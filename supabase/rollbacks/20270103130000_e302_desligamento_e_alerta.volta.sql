-- E302 desfazer: remove funcoes, gatilhos e tabelas novas. Preserva as linhas de
-- desativacao ja feitas (employees.status, agent_keys.is_active) e o historico.
drop trigger if exists trg_e302_employee_inativo on public.employees;
drop trigger if exists trg_e302_alerta_ao_inserir on public.security_violations;
drop function if exists public.e302_employee_inativo_desativa_chaves();
drop function if exists public.e302_alerta_ao_inserir();
drop function if exists public.eventos_reenfileirar_alerta(uuid);
drop function if exists public.eventos_receber_alerta(uuid);
drop function if exists public.eventos_receber_desligamento(uuid, text, text, timestamptz, jsonb, jsonb);
-- As tabelas novas so sao removidas se estiverem vazias; com linhas, ficam
-- preservadas (historico de desligamentos e pedidos) e o aviso e emitido.
do $$
declare
  v_reg text;
  v_n bigint;
begin
  foreach v_reg in array array['public.e302_eventos_recebidos', 'public.e302_alerta_pedidos'] loop
    if to_regclass(v_reg) is not null then
      execute format('select count(*) from %s', v_reg) into v_n;
      if v_n = 0 then
        execute format('drop table if exists %s', v_reg);
      else
        raise notice 'e302: % preservada com % linha(s); nao foi removida', v_reg, v_n;
      end if;
    end if;
  end loop;
end $$;