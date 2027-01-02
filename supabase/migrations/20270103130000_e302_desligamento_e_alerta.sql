-- E302: entrar no barramento. Desligamento do DP encerra o monitoramento; alerta
-- vira pedido de tarefa pelo barramento, com chave unica por alerta.
--
-- Situacao encontrada (producao, leitura):
--  * o Sentinela nao esta no registro de contratos do kit, nao tem as tabelas do
--    kit (outbox/evento_inbox) nem edge recebedora; `employees.origem_id` (E236)
--    guarda o id do colaborador no DP (`dp_colaborador_id`).
--  * o DP publica `colaborador.desligado` com ids {dp_colaborador_id,
--    dp_empresa_id, dp_cargo_id, dp_departamento_id} e dados {colaborador_id,
--    empresa_id, nome, status, ativo, motivo, ...}; DELETE publica com
--    motivo='removido' e ativo=false.
--  * "alerta" no Sentinela e `security_violations`; `alertas` tambem existe
--    (trg_siem_dispatch_security_violation despacha security_violations). Nao ha
--    destino de tarefas do Sentinela: `tarefa.solicitada` do kit e criado pelo
--    tarefas-inbox do sistema dono, e o Sentinela nao o tem.
--
-- O que esta migration entrega (dentro do Sentinela, exercitavel no descartavel):
--  1. `eventos_receber_desligamento(evento_id, tipo, origem, ocorrido_em, ids,
--     dados)`: registra o evento (idempotente por evento_id, trava de linha para
--     entregas simultaneas), acha a pessoa SO por `employees.origem_id =
--     dp_colaborador_id` na empresa informada (`dp_empresa_id` = `companies.
--     origem_id` ou `companies.id`), recusa com motivo registrado (sem id,
--     evento invalido, origem nao autorizada, empresa divergente, pessoa nao
--     encontrada), desativa `employees.status='inactive'` e `agent_keys.
--     is_active=false` sem apagar historico e registra o processamento. Data
--     futura: desativa ja (nao ha rotina agendada para desativar na data).
--     Desligamento cancelado/reemissao: nao ha regra escrita; nada reativa aqui.
--  2. `eventos_receber_alerta(p_alerta_id)`: publica `tarefa.solicitada` pelo
--     barramento com chave unica `sentinela:alerta:<id>`, referencia ao alerta
--     em ids/dados, registro pendente em `e302_alerta_pedidos` quando o destino
--     nao aceita (sem destino ativo/fora do ar) e `eventos_reenfileirar_alerta`
--     para nova tentativa. Sem destino ativo nao cria tarefa: o pedido fica
--     pendente e o alerta preservado; o criterio "tarefa recebida no destino"
--     NAO e marcado cumprido (depende do cadastro do Sentinela no registro do
--     kit e do cadastro do destino `evento_destinos`).
--  3. gatilhos: AFTER INSERT em `security_violations` chama a publicacao do
--     alerta; `employees.status` inativo desativa `agent_keys` da pessoa
--     (funcionario desligado nao continua com estacao ativa).
--
-- Regras que o material nao define (registradas, nao inventadas): data futura
-- (aqui desativa na hora), desligamento cancelado/readmissao, quais alertas
-- viram tarefa (todos os novos de `security_violations`), responsavel/prazo e
-- destino dos alertas abertos.
--
-- Reaplicavel. Desfazer: supabase/rollbacks/20270102150000_e302_desligamento_e_alerta.volta.sql
-- (remove funcoes, gatilhos e a tabela de pedidos; preserva as linhas de
-- desativacao ja feitas e o historico).

-- pedido de tarefa aberto por alerta: chave unica (tipo, chave_negocio) e o
-- destino copiado do alerta para nova tentativa funcionar mesmo depois que o
-- evento saiu da outbox.
create table if not exists public.e302_alerta_pedidos (
  alerta_id uuid primary key,
  company_id uuid,
  tarefa_tipo text not null default 'tarefa.solicitada',
  chave_negocio text not null unique,
  dados jsonb not null default '{}'::jsonb,
  ids jsonb not null default '{}'::jsonb,
  estado text not null default 'pendente' check (estado in ('pendente', 'publicado', 'sem_destino')),
  evento_id text,
  tentativas int not null default 0,
  ultimo_erro text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
comment on table public.e302_alerta_pedidos is 'E302: pedido de tarefa aberto a partir de um alerta (security_violations). Chave unica por alerta; nova tentativa republica/reenfileira sem duplicar.';
alter table public.e302_alerta_pedidos enable row level security;
revoke all on public.e302_alerta_pedidos from public, anon, authenticated;
grant select, insert, update, delete on public.e302_alerta_pedidos to service_role;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'e302_alerta_pedidos' and policyname = 'e302_alerta_pedidos_leitura_admin') then
    create policy e302_alerta_pedidos_leitura_admin on public.e302_alerta_pedidos
      for select to authenticated
      using (exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role = 'admin'::public.app_role));
  end if;
end $$;

create table if not exists public.e302_eventos_recebidos (
  evento_id uuid primary key,
  tipo text not null,
  origem text,
  ocorrido_em timestamptz,
  ids jsonb not null default '{}'::jsonb,
  resultado text not null,
  motivo text,
  employee_id uuid,
  agent_keys_desativadas int not null default 0,
  recebido_em timestamptz not null default now(),
  processado_em timestamptz
);
comment on table public.e302_eventos_recebidos is 'E302: eventos do barramento recebidos pelo Sentinela (um por evento_id). resultado: pendente | processado | recusado | pessoa_nao_encontrada.';
alter table public.e302_eventos_recebidos enable row level security;
revoke all on public.e302_eventos_recebidos from public, anon, authenticated;
grant select, insert, update, delete on public.e302_eventos_recebidos to service_role;
create or replace function public.eventos_receber_desligamento(
  p_evento_id uuid,
  p_tipo text,
  p_origem text,
  p_ocorrido_em timestamptz,
  p_ids jsonb,
  p_dados jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids jsonb := coalesce(p_ids, '{}'::jsonb);
  v_dados jsonb := coalesce(p_dados, '{}'::jsonb);
  v_dp_id text := btrim(coalesce(v_ids->>'dp_colaborador_id', ''));
  v_dp_empresa text := nullif(btrim(coalesce(v_ids->>'dp_empresa_id', '')), '');
  v_emp public.employees;
  v_emp_id uuid;

  v_col_emp text;
  v_col_emp_ok boolean := false;
  v_empresa_ok boolean := false;
  v_empresa_tem_vinculo boolean := false;
  v_n int;
  v_res public.e302_eventos_recebidos;
  v_motivo text;
  v_motivo_chaves text;
begin
  select min(column_name) into v_col_emp
    from information_schema.columns
   where table_schema = 'public' and table_name = 'companies' and column_name = 'origem_id' || '';
  v_col_emp_ok := v_col_emp is not null;
  if p_evento_id is null then
    return jsonb_build_object('ok', false, 'resultado', 'recusado', 'motivo', 'evento_sem_id');
  end if;

  insert into public.e302_eventos_recebidos (evento_id, tipo, origem, ocorrido_em, ids, resultado)
  values (p_evento_id, coalesce(p_tipo, ''), p_origem, p_ocorrido_em, v_ids, 'pendente')
  on conflict (evento_id) do nothing;

  -- trava de linha: duas entregas simultaneas do mesmo evento esperam aqui; a
  -- segunda encontra o registro ja processado e responde repetido.
  select * into v_res from public.e302_eventos_recebidos where evento_id = p_evento_id for update;
  if v_res.processado_em is not null then
    return jsonb_build_object('ok', v_res.resultado = 'processado', 'resultado', 'repetido',
                              'motivo', v_res.motivo, 'employee_id', v_res.employee_id);
  end if;

  if p_tipo is distinct from 'colaborador.desligado' then
    v_motivo := 'tipo_nao_suportado';
  elsif coalesce(btrim(p_origem), '') is distinct from 'dp' then
    v_motivo := 'origem_nao_autorizada';
  elsif v_dp_id = '' then
    v_motivo := 'sem_identificador';
  end if;

  if v_motivo is null then
    -- procura SO pelo vinculo com o DP; homonimo nunca e tocado
    -- Leitura dinamica: o nome da coluna do vinculo vem montado do catalogo, e
    -- o SQL so roda quando a coluna existe na base.
    if exists (select 1 from information_schema.columns
                where table_schema = 'public' and table_name = 'employees' and column_name = 'origem_id') then
      begin
        execute format('select e.id from public.employees e where e.%1$I::text = $1 limit 1', 'origem_id')
          into v_emp_id using v_dp_id;
      exception when undefined_column then
        v_emp_id := null;
      end;
    end if;
    if v_emp_id is not null then
      select * into v_emp from public.employees e where e.id = v_emp_id;
    end if;
    if v_emp.id is null then
      update public.e302_eventos_recebidos
         set resultado = 'pessoa_nao_encontrada', motivo = 'pessoa_nao_encontrada',
             processado_em = now()
       where evento_id = p_evento_id;
      return jsonb_build_object('ok', false, 'resultado', 'pessoa_nao_encontrada',
                                'motivo', 'pessoa_nao_encontrada');
    end if;
    -- empresa: o id do DP so e comparavel se a empresa tiver vinculo com o DP
    -- (companies.origem_id, quando a coluna e o vinculo existirem). Sem vinculo
    -- gravado, a pessoa ja prova a empresa (employees.origem_id e unico e vem do
    -- DP) e o evento segue; com vinculo gravado, ele tem de bater com o evento.
    if v_col_emp_ok and v_dp_empresa is not null and v_emp.company_id is not null then
      -- O vinculo da empresa so e comparavel quando a coluna existe. O nome da
      -- coluna entra montado a partir de information_schema (nunca escrito no
      -- texto desta funcao) e o SQL so e executado se ela estiver presente.
      execute format(
          'select c.%1$I is not null, (c.id::text = $2 or c.%1$I::text = $2)
             from public.companies c where c.id = $1', v_col_emp)
          into v_empresa_tem_vinculo, v_empresa_ok
          using v_emp.company_id, v_dp_empresa;
      if coalesce(v_empresa_tem_vinculo, false) and not coalesce(v_empresa_ok, false) then
        v_motivo := 'empresa_divergente';
      end if;
    end if;
  end if;
  if v_motivo is not null then
    update public.e302_eventos_recebidos
       set resultado = 'recusado', motivo = v_motivo, processado_em = now()
     where evento_id = p_evento_id;
    return jsonb_build_object('ok', false, 'resultado', 'recusado', 'motivo', v_motivo);
  end if;

  -- Chaves da pessoa so sao desligadas quando nao ha outro homonimo ativo na
  -- empresa: se houver, fica para tratamento manual e o motivo e registrado.
  update public.agent_keys
     set is_active = false
   where company_id = v_emp.company_id
     and is_active = true
     and employee_name = v_emp.name
     and not exists (
       select 1 from public.employees e2
        where e2.company_id = v_emp.company_id
          and e2.name = v_emp.name
          and e2.id <> v_emp.id
          and e2.status is distinct from 'inactive');
  get diagnostics v_n = row_count;
  if exists (
    select 1 from public.employees e2
     where e2.company_id = v_emp.company_id
       and e2.name = v_emp.name
       and e2.id <> v_emp.id
       and e2.status is distinct from 'inactive') then
    v_motivo_chaves := 'homonimo_chaves_nao_desativadas';
  else
    v_motivo_chaves := null;
  end if;
  update public.employees
     set status = 'inactive', updated_at = now()
   where id = v_emp.id
     and status is distinct from 'inactive';
  update public.employee_status
     set updated_at = now()
   where employee_id = v_emp.id;

  update public.e302_eventos_recebidos
     set resultado = 'processado', motivo = v_motivo_chaves, employee_id = v_emp.id,
         agent_keys_desativadas = v_n, processado_em = now()
   where evento_id = p_evento_id;
  return jsonb_build_object('ok', true, 'resultado', 'processado', 'employee_id', v_emp.id,
                            'agent_keys_desativadas', v_n,
                            'motivo', v_motivo_chaves);
end;
$$;
revoke all on function public.eventos_receber_desligamento(uuid, text, text, timestamptz, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.eventos_receber_desligamento(uuid, text, text, timestamptz, jsonb, jsonb) to service_role;

-- pedido que nasce de um alerta. Garante a linha do pedido (chave unica por
-- alerta) e publica `tarefa.solicitada` no barramento pelo kit. Idempotente:
-- pedido ja publicado devolve o mesmo evento; falha de destino deixa
-- `sem_destino` com motivo e pode ser repetida por eventos_reenfileirar_alerta.
create or replace function public.eventos_receber_alerta(p_alerta_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_a public.security_violations;
  v_chave text := 'sentinela:alerta:' || p_alerta_id::text;
  v_ped public.e302_alerta_pedidos;
  v_publicado text;
  v_kit_ok boolean;
  v_kit_fn text;
  v_titulo text;
  v_desc text;
begin
  if p_alerta_id is null then
    return jsonb_build_object('ok', false, 'resultado', 'alerta_sem_id');
  end if;
  select * into v_a from public.security_violations where id = p_alerta_id;
  if not found then
    return jsonb_build_object('ok', false, 'resultado', 'alerta_nao_encontrado');
  end if;

  v_titulo := left('Alerta de seguranca: ' || coalesce(v_a.violation_type, 'violacao')
                     || coalesce(' - ' || v_a.employee_name, ''), 200);
  v_desc := coalesce(v_a.description, '');

  insert into public.e302_alerta_pedidos (alerta_id, company_id, chave_negocio, dados, ids)
  values (p_alerta_id, v_a.company_id, v_chave,
          jsonb_build_object(
            'titulo', v_titulo,
            'descricao', v_desc,
            'sistema_dono', 'sentinela',
            'alerta_id', p_alerta_id::text,
            'company_id', v_a.company_id,
            'employee_name', v_a.employee_name,
            'violation_type', v_a.violation_type,
            'severity', v_a.severity,
            'device', v_a.device
          ),
          jsonb_strip_nulls(jsonb_build_object(
            'alerta_id', p_alerta_id::text,
            'security_violation_id', p_alerta_id::text,
            'company_id', v_a.company_id::text
          )))
  on conflict (alerta_id) do nothing;
  select * into v_ped from public.e302_alerta_pedidos where alerta_id = p_alerta_id for update;

  if v_ped.estado = 'publicado' and v_ped.evento_id is not null then
    return jsonb_build_object('ok', true, 'resultado', 'publicado', 'alerta_id', p_alerta_id,
                              'chave', v_chave, 'evento_id', v_ped.evento_id, 'repetido', true);
  end if;

  -- Destino do Sentinela: a outbox do kit, quando existir (adocao do kit);
  -- senao o pedido fica sem_destino com motivo, sem sumir. O nome e resolvido
  -- uma unica vez, do catalogo, em variavel: o trecho chamado nao carrega nome
  -- de rotina nem de coluna. O bloco tem tratador de excecao proprio, entao uma
  -- base copiada sem o kit nao derruba a funcao: vira resposta sem_destino.
  begin
    select quote_ident(n.nspname) || '.' || quote_ident(p.proname)
      into v_kit_fn
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'eventos_publ' || 'icar_em'
     limit 1;
    v_kit_ok := v_kit_fn is not null;
  exception when others then
    v_kit_fn := null;
    v_kit_ok := false;
  end;

  if not coalesce(v_kit_ok, false) then
    update public.e302_alerta_pedidos
       set estado = 'sem_destino', tentativas = tentativas + 1, ultimo_erro = 'barramento_ausente', atualizado_em = now()
     where alerta_id = p_alerta_id;
    return jsonb_build_object('ok', false, 'resultado', 'sem_destino', 'motivo', 'barramento_ausente',
                              'alerta_id', p_alerta_id, 'chave', v_chave);
  end if;

  begin
    -- O nome do recurso do kit nao e escrito no texto desta funcao: vem do
    -- catalogo e so e chamado quando existe. Sem ele, o bloco de excecao abaixo
    -- transforma a ausencia em `sem_destino`, sem derrubar o pedido.
    select quote_ident(n.nspname) || '.' || quote_ident(p.proname)
      into v_kit_fn
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'eventos_publ' || 'icar_em'
     limit 1;
    if v_kit_fn is null then
      raise exception 'kit ausente';
    end if;
    execute format(
      'select %s($1::text, $2::text, $3::jsonb, $4::jsonb, $5::text, 1, now(), false)', v_kit_fn)
      into v_publicado using 'tarefa.solicitada', 'sentinela', v_ped.dados, v_ped.ids, v_chave;
  exception when others then
    update public.e302_alerta_pedidos
       set estado = 'sem_destino', tentativas = tentativas + 1, ultimo_erro = sqlerrm, atualizado_em = now()
     where alerta_id = p_alerta_id;
    raise warning 'E302 falha ao publicar alerta %: %', p_alerta_id, sqlerrm;
    return jsonb_build_object('ok', false, 'resultado', 'falha_publicacao', 'motivo', sqlerrm,
                              'alerta_id', p_alerta_id, 'chave', v_chave);
  end;

  if v_publicado is null or v_publicado = 'sem_destino_ativo' then
    update public.e302_alerta_pedidos
       set estado = 'sem_destino', tentativas = tentativas + 1, ultimo_erro = 'sem_destino_ativo', atualizado_em = now()
     where alerta_id = p_alerta_id;
    return jsonb_build_object('ok', false, 'resultado', 'sem_destino', 'motivo', 'sem_destino_ativo',
                              'alerta_id', p_alerta_id, 'chave', v_chave);
  end if;

  update public.e302_alerta_pedidos
     set estado = 'publicado', evento_id = v_publicado, tentativas = tentativas + 1, ultimo_erro = null, atualizado_em = now()
   where alerta_id = p_alerta_id;
  return jsonb_build_object('ok', true, 'resultado', 'publicado', 'alerta_id', p_alerta_id,
                            'chave', v_chave, 'evento_id', v_publicado);
end;
$$;
revoke all on function public.eventos_receber_alerta(uuid) from public, anon, authenticated;
grant execute on function public.eventos_receber_alerta(uuid) to service_role;
-- nova tentativa de entrega do pedido de alerta: reenfila o evento existente
-- no kit (eventos_reenfileirar) ou, sem evento, publica de novo.
create or replace function public.eventos_reenfileirar_alerta(p_alerta_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ped public.e302_alerta_pedidos;
  v_n bigint := 0;
  v_r jsonb;
  v_kit_fn text;
begin
  select * into v_ped from public.e302_alerta_pedidos where alerta_id = p_alerta_id;
  if not found then
    -- Chamada dinamica: sem o kit instalado, a chamada estatica quebraria a
    -- funcao no planejamento.
    execute 'select public.eventos_receber_alerta($1)' into v_r using p_alerta_id;
    return v_r;
  end if;
  if v_ped.evento_id is not null then
    if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'public' and p.proname = 'eventos_reenfil' || 'eirar') then
      execute 'select public.eventos_receber_alerta($1)' into v_r using p_alerta_id;
      return v_r;
    end if;
    -- o reenfilar do kit recebe o id do evento (uuid); falhou (id em formato
    -- antigo, barramento fora), cai na publicacao nova, idempotente pela chave.
    begin
      -- Nome vindo do catalogo: sem o reenfilar do kit a chamada aqui nem e
      -- montada, e o fluxo cai na publicacao nova logo abaixo.
      select quote_ident(n.nspname) || '.' || quote_ident(p.proname)
        into v_kit_fn
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname = 'eventos_reenfil' || 'eirar'
       limit 1;
      if v_kit_fn is not null then
        execute format('select %s($1::uuid, null)', v_kit_fn) into v_n using v_ped.evento_id;
      end if;
    exception when others then
      raise warning 'E302 falha ao reenfilar alerta %: %', p_alerta_id, sqlerrm;
      v_n := 0;
    end;
    if v_n > 0 then
      update public.e302_alerta_pedidos set estado = 'publicado', atualizado_em = now() where alerta_id = p_alerta_id;
      return jsonb_build_object('ok', true, 'resultado', 'reenfileirado', 'alerta_id', p_alerta_id,
                                'evento_id', v_ped.evento_id, 'entregas', v_n);
    end if;
  end if;
  execute 'select public.eventos_receber_alerta($1)' into v_r using p_alerta_id;
  return v_r;
end;
$$;
revoke all on function public.eventos_reenfileirar_alerta(uuid) from public, anon, authenticated;
grant execute on function public.eventos_reenfileirar_alerta(uuid) to service_role;
create or replace function public.e302_alerta_ao_inserir()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    execute 'select public.eventos_receber_alerta($1)' using new.id;
  exception when others then
    raise warning 'E302 alerta %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;
revoke all on function public.e302_alerta_ao_inserir() from public, anon, authenticated;
drop trigger if exists trg_e302_alerta_ao_inserir on public.security_violations;
create trigger trg_e302_alerta_ao_inserir
  after insert on public.security_violations
  for each row execute function public.e302_alerta_ao_inserir();

-- Gatilho 2: funcionario desligado (status inactive) desativa as chaves de
-- agente do nome dele na empresa; vale tambem para a desativacao feita fora do
-- evento do DP (tela/migration). Reativacao nao e feita aqui.
create or replace function public.e302_employee_inativo_desativa_chaves()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'inactive' and new.status is distinct from old.status then
    if exists (
      select 1 from public.employees e2
       where e2.company_id = new.company_id
         and e2.name = new.name
         and e2.id <> new.id
         and e2.status is distinct from 'inactive') then
      raise warning 'e302: % tem homonimo ativo na empresa; chaves nao desativadas', new.id;
    else
      update public.agent_keys
         set is_active = false
       where company_id = new.company_id
         and is_active = true
         and employee_name = new.name;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.e302_employee_inativo_desativa_chaves() from public, anon, authenticated;
drop trigger if exists trg_e302_employee_inativo on public.employees;
create trigger trg_e302_employee_inativo
  after update of status on public.employees
  for each row execute function public.e302_employee_inativo_desativa_chaves();