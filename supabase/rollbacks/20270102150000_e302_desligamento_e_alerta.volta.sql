-- E302 desfazer: remove funcoes, gatilhos e tabelas novas. Preserva as linhas de
-- desativacao ja feitas (employees.status, agent_keys.is_active) e o historico.
drop trigger if exists trg_e302_employee_inativo on public.employees;
drop trigger if exists trg_e302_alerta_ao_inserir on public.security_violations;
drop function if exists public.e302_employee_inativo_desativa_chaves();
drop function if exists public.e302_alerta_ao_inserir();
drop function if exists public.eventos_reenfileirar_alerta(uuid);
drop function if exists public.eventos_receber_alerta(uuid);
drop function if exists public.eventos_receber_desligamento(uuid, text, text, timestamptz, jsonb, jsonb);
drop table if exists public.e302_eventos_recebidos;
drop table if exists public.e302_alerta_pedidos;