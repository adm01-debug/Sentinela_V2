-- E302: desligamento do DP encerra o monitoramento; alerta vira pedido de tarefa.
-- Roda contra a migration verdadeira (aplicada duas vezes = reaplicar), com as
-- tabelas reais resumidas ao que a migration toca e dublÊ do kit do barramento
-- (eventos_publicar_em / eventos_reenfileirar), depois desfaz com a volta
-- verdadeira e reaplica de novo.
\set ON_ERROR_STOP on
\set QUIET on

create table public.companies (id uuid primary key, origem_id uuid);
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid,
  name text not null,
  status text not null default 'active',
  origem_id uuid,
  updated_at timestamptz default now()
);
create table public.agent_keys (
  id uuid primary key default gen_random_uuid(),
  company_id uuid,
  employee_name text,
  is_active boolean default true,
  agent_key text
);
create table public.employee_status (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid,
  updated_at timestamptz default now()
);
create table public.security_violations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid,
  employee_name text,
  violation_type text,
  severity text,
  description text,
  device text,
  created_at timestamptz default now()
);
create type public.app_role as enum ('admin', 'user');
create table public.user_roles (user_id uuid, role public.app_role);
create schema auth;
create function auth.uid() returns uuid language sql as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

-- dublÊ do kit: registra publicacoes e obedece ao cenario vigente

create table public.kit_calls (id serial, fn text, tipo text, chave text, dados jsonb, ids jsonb, evento_id text);
create table public.kit_cenario (modo text);
insert into public.kit_cenario values ('ok');
create or replace function public.eventos_publicar_em(
  p_tipo text, p_origem text, p_dados jsonb, p_ids jsonb, p_chave_unica text,
  p_versao int, p_ocorrido_em timestamptz, p_historico boolean)
returns text language plpgsql as $$
declare v_modo text; v_id text;
begin
  select modo into v_modo from public.kit_cenario limit 1;
  if v_modo = 'erro' then raise exception 'barramento fora'; end if;
  if v_modo = 'sem_destino' then
    insert into public.kit_calls (fn, tipo, chave) values ('falha', p_tipo, p_chave_unica);
    return 'sem_destino_ativo';
  end if;
  select evento_id into v_id from public.kit_calls where fn = 'publicado' and chave = p_chave_unica limit 1;
  if v_id is null then
    v_id := gen_random_uuid()::text;
    insert into public.kit_calls (fn, tipo, chave, dados, ids, evento_id)
    values ('publicado', p_tipo, p_chave_unica, p_dados, p_ids, v_id);
  end if;
  return v_id;
end $$;




create or replace function public.eventos_reenfileirar(p_evento_id uuid, p_motivo text)
returns bigint language plpgsql as $$
begin
  if not exists (select 1 from public.kit_calls where fn = 'publicado' and evento_id = p_evento_id::text) then
    return 0;
  end if;
  insert into public.kit_calls (fn, tipo, evento_id) values ('reenfileirado', null, p_evento_id::text);
  return 1;
end $$;

-- 1a aplicacao + 2a (reaplicacao) da migration verdadeira
\i supabase/migrations/20270103130000_e302_desligamento_e_alerta.sql
\i supabase/migrations/20270103130000_e302_desligamento_e_alerta.sql
do $$
declare
  v_emp uuid := 'aaaaaaaa-0000-4000-8000-000000000001';
  v_outra uuid := 'aaaaaaaa-0000-4000-8000-000000000002';
  v_dp uuid := 'bbbbbbbb-0000-4000-8000-000000000001';
  v_dp_emp uuid := 'cccccccc-0000-4000-8000-000000000001';
  v_ev uuid := 'dddddddd-0000-4000-8000-000000000001';
  v_res jsonb;
  v_mae uuid;
  v_ana uuid;
  v_bia uuid;
begin
  insert into public.companies values (v_emp, null), (v_outra, null);
  insert into public.employees (company_id, name, status, origem_id) values
    (v_emp, 'Ana Silva', 'active', v_dp),
    (v_outra, 'Ana Silva', 'active', null),          -- homonimo sem vinculo
    (v_emp, 'Bia Souza', 'active', 'bbbbbbbb-0000-4000-8000-000000000002');
  select id into v_ana from public.employees where origem_id = v_dp;
  select id into v_mae from public.employees where name = 'Ana Silva' and company_id = v_outra;
  select id into v_bia from public.employees where origem_id = 'bbbbbbbb-0000-4000-8000-000000000002';
  insert into public.agent_keys (company_id, employee_name, is_active, agent_key) values
    (v_emp, 'Ana Silva', true, 'k1'),
    (v_outra, 'Ana Silva', true, 'k2'),
    (v_emp, 'Bia Souza', true, 'k3'),
    (v_emp, 'Ana Silva', false, 'k4');   -- chave antiga ja inativa
  insert into public.employee_status (employee_id) values (v_ana), (v_bia);

  -- Estrutura: tabelas com RLS, gatilhos e funcoes so para service_role
  assert (select relrowsecurity from pg_class where oid = 'public.e302_alerta_pedidos'::regclass),
    'e302_alerta_pedidos sem RLS';
  assert (select relrowsecurity from pg_class where oid = 'public.e302_eventos_recebidos'::regclass),
    'e302_eventos_recebidos sem RLS';
  assert not has_function_privilege('authenticated', 'public.eventos_receber_desligamento(uuid,text,text,timestamptz,jsonb,jsonb)', 'execute'),
    'authenticated executa eventos_receber_desligamento';
  assert not has_function_privilege('anon', 'public.eventos_receber_alerta(uuid)', 'execute'),
    'anon executa eventos_receber_alerta';
  assert has_function_privilege('service_role', 'public.eventos_receber_desligamento(uuid,text,text,timestamptz,jsonb,jsonb)', 'execute'),
    'service_role nao executa eventos_receber_desligamento';
  assert not has_table_privilege('authenticated', 'public.e302_alerta_pedidos', 'insert'),
    'authenticated grava em e302_alerta_pedidos';
  assert exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'e302_alerta_pedidos' and policyname = 'e302_alerta_pedidos_leitura_admin'),
    'policy de leitura admin ausente';
  assert (select count(*) from pg_trigger where tgname in ('trg_e302_alerta_ao_inserir', 'trg_e302_employee_inativo')) = 2,
    'gatilhos E302 ausentes';

  -- 1. NORMAL: evento valido do DP desativa a pessoa e as chaves dela na empresa
  --    (empresa ainda sem vinculo ao DP: dp_empresa_id nao bloqueia; o vinculo e gravado no passo 6)
  v_res := public.eventos_receber_desligamento(v_ev, 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', v_dp::text, 'dp_empresa_id', v_dp_emp::text), '{}'::jsonb);
  assert (v_res->>'resultado') = 'processado' and (v_res->>'employee_id')::uuid = v_ana, v_res::text;
  assert (v_res->>'agent_keys_desativadas')::int = 1, v_res::text;
  assert (select status from public.employees where id = v_ana) = 'inactive', 'Ana nao foi desativada';
  assert (select is_active from public.agent_keys where agent_key = 'k1') = false, 'chave k1 ativa: funcionario desligado deixa de coletar';
  assert (select is_active from public.agent_keys where agent_key = 'k3') = true, 'chave de outra pessoa mexida';
  assert (select status from public.employees where id = v_mae) = 'active', 'homonimo desativado';
  assert (select is_active from public.agent_keys where agent_key = 'k2') = true, 'chave do homonimo mexida';
  assert (select exists (select 1 from public.e302_eventos_recebidos where evento_id = v_ev and resultado = 'processado'
                           and employee_id = v_ana and agent_keys_desativadas = 1 and processado_em is not null)),
    'evento nao registrado como processado';
  -- historico intacto: as linhas existem, nada apagado
  assert (select count(*) from public.employees) = 3 and (select count(*) from public.agent_keys) = 4
     and (select count(*) from public.employee_status) = 2, 'historico apagado';

  -- 7. REPETIDO: mesmo evento de novo nao muda nada e nao e erro
  v_res := public.eventos_receber_desligamento(v_ev, 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', v_dp::text, 'dp_empresa_id', v_dp_emp::text), '{}'::jsonb);
  assert (v_res->>'resultado') = 'repetido', v_res::text;
  assert (select count(*) from public.e302_eventos_recebidos where evento_id = v_ev) = 1, 'repetido duplicou';
  assert (select count(*) from public.e302_eventos_recebidos) = 1, 'repetido duplicou registro';

  -- 4. VAZIO: evento sem identificador -> recusado com motivo, ninguem desativado
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000004', 'colaborador.desligado', 'dp', now(),
    '{}'::jsonb, '{}'::jsonb);
  assert (v_res->>'resultado') = 'recusado' and (v_res->>'motivo') = 'sem_identificador', v_res::text;
  assert (select status from public.employees where id = v_bia) = 'active', 'Bia desativada por evento vazio';
  assert (select motivo from public.e302_eventos_recebidos where evento_id = 'dddddddd-0000-4000-8000-000000000004') = 'sem_identificador';

  -- erro de conteudo: tipo errado, origem errada, evento sem id
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000005', 'colaborador.admitido', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-000000000002'), '{}'::jsonb);
  assert (v_res->>'motivo') = 'tipo_nao_suportado', v_res::text;
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000006', 'colaborador.desligado', 'outro', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-000000000002'), '{}'::jsonb);
  assert (v_res->>'motivo') = 'origem_nao_autorizada', v_res::text;
  v_res := public.eventos_receber_desligamento(null, 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-000000000002'), '{}'::jsonb);
  assert (v_res->>'motivo') = 'evento_sem_id', v_res::text;
  assert (select status from public.employees where id = v_bia) = 'active', 'Bia desativada por evento recusado';

  -- 5. NAO ENCONTRADO: pessoa inexistente -> nenhuma alteracao, ocorrencia registrada
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000007', 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-0000000000ff'), '{}'::jsonb);
  assert (v_res->>'resultado') = 'pessoa_nao_encontrada', v_res::text;
  assert exists (select 1 from public.e302_eventos_recebidos where evento_id = 'dddddddd-0000-4000-8000-000000000007'
                   and resultado = 'pessoa_nao_encontrada' and processado_em is not null), 'nao achado sem registro';
  assert (select count(*) from public.employees where status = 'active' and company_id = v_emp) = 1, 'alguem mudou';

  -- 6. SEM PERMISSAO: empresa divergente (quando a empresa tem vinculo com o DP)
  --    com a empresa vinculada ao DP, evento com dp_empresa_id ERRADO -> recusado
  update public.companies set origem_id = v_dp_emp where id = v_emp;
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000008', 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-000000000002', 'dp_empresa_id', 'cccccccc-0000-4000-8000-0000000000ff'), '{}'::jsonb);
  assert (v_res->>'motivo') = 'empresa_divergente', v_res::text;
  assert (select status from public.employees where id = v_bia) = 'active', 'Bia desativada com empresa divergente';
  -- empresa certa (companies.origem_id = dp_empresa_id) processa
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000009', 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-000000000002', 'dp_empresa_id', v_dp_emp::text), '{}'::jsonb);
  assert (v_res->>'resultado') = 'processado', v_res::text;
  assert (select status from public.employees where id = v_bia) = 'inactive', 'Bia nao desativada';
  assert (select is_active from public.agent_keys where agent_key = 'k3') = false, 'chave da pessoa desligada fica ativa';
  assert (select status from public.employees where id = v_ana) = 'inactive', 'Ana reativada';

  -- 8. LIMITE: data futura desativa na hora (regra registrada na migration)
  insert into public.employees (company_id, name, status, origem_id)
  values (v_emp, 'Carla Dias', 'active', 'bbbbbbbb-0000-4000-8000-000000000003');
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000010', 'colaborador.desligado', 'dp', now(),
    jsonb_build_object('dp_colaborador_id', 'bbbbbbbb-0000-4000-8000-000000000003'), '{}'::jsonb);
  assert (v_res->>'resultado') = 'processado', v_res::text;
  assert (select status from public.employees where name = 'Carla Dias') = 'inactive', 'Carla nao desativada';

  -- 2. ALERTA: alerta novo vira pedido publicado com chave unica e a referencia
  --    ao alerta; quem dispara e o gatilho (insert em security_violations)
  insert into public.security_violations (company_id, employee_name, violation_type, severity, description, device)
  values (v_emp, 'Ana Silva', 'dados_sensiveis', 'alta', 'descricao ficticia', 'PC-01')
  returning id into v_ana;
  assert exists (select 1 from public.kit_calls where fn = 'publicado' and tipo = 'tarefa.solicitada'
                   and ids->>'security_violation_id' = v_ana::text
                   and dados->>'alerta_id' = v_ana::text
                   and dados->>'sistema_dono' = 'sentinela'
                   and chave = 'sentinela:alerta:' || v_ana::text), 'alerta nao publicado no barramento';
  assert (select chave_negocio from public.e302_alerta_pedidos where alerta_id = v_ana) = 'sentinela:alerta:' || v_ana::text;
  assert (select estado from public.e302_alerta_pedidos where alerta_id = v_ana) = 'publicado';
  v_res := public.eventos_receber_alerta(v_ana);
  assert (v_res->>'resultado') = 'publicado' and v_res->>'repetido' = 'true', v_res::text;
  assert (select count(*) from public.kit_calls where fn = 'publicado' and ids->>'alerta_id' = v_ana::text) = 1,
    'mesmo alerta publicado duas vezes';

  -- 3. ERRO: destino fora do ar -> alerta preservado, envio pendente com motivo;
  --    nova tentativa com destino de volta cria uma so tarefa
  update public.kit_cenario set modo = 'sem_destino';
  insert into public.security_violations (company_id, employee_name, violation_type, severity)
  values (v_emp, 'Ana Silva', 'vazamento', 'media')
  returning id into v_ana;
  assert (select count(*) from public.security_violations where id = v_ana) = 1, 'alerta apagado no erro';
  assert exists (select 1 from public.e302_alerta_pedidos where alerta_id = v_ana and estado = 'sem_destino'
                   and evento_id is null and tentativas = 1 and ultimo_erro = 'sem_destino_ativo'), 'pedido sem_destino errado';
  update public.kit_cenario set modo = 'erro';
  v_res := public.eventos_receber_alerta(v_ana);
  assert (v_res->>'resultado') = 'falha_publicacao', v_res::text;
  assert (select count(*) from public.security_violations where id = v_ana) = 1
     and (select tentativas from public.e302_alerta_pedidos where alerta_id = v_ana) = 2
     and (select ultimo_erro from public.e302_alerta_pedidos where alerta_id = v_ana) = 'barramento fora', 'falha nao pontuou';
  update public.kit_cenario set modo = 'ok';
  v_res := public.eventos_reenfileirar_alerta(v_ana);
  assert (v_res->>'resultado') = 'publicado' and v_res->>'evento_id' ~ '^[0-9a-f-]{36}$', v_res::text;
  assert (select count(*) from public.kit_calls where fn = 'publicado' and ids->>'alerta_id' = v_ana::text) = 1,
    'reatentativa duplicou tarefa';
  -- reentregar o mesmo alerta de novo nao cria segunda tarefa
  v_res := public.eventos_receber_alerta(v_ana);
  assert (v_res->>'resultado') = 'publicado' and v_res->>'repetido' = 'true', v_res::text;
  assert (select count(*) from public.kit_calls where fn = 'publicado' and ids->>'alerta_id' = v_ana::text) = 1,
    'alerta repetido duplicou tarefa';
  -- alerta ja publicado: reenfilar usa eventos_reenfileirar do kit
  v_res := public.eventos_reenfileirar_alerta(v_ana);
  assert (v_res->>'resultado') = 'reenfileirado', v_res::text;
  assert exists (select 1 from public.kit_calls where fn = 'reenfileirado' and evento_id = v_res->>'evento_id'), 'kit nao foi chamado';
  -- alerta inexistente
  v_res := public.eventos_receber_alerta('eeeeeeee-0000-4000-8000-0000000000ff');
  assert (v_res->>'resultado') = 'alerta_nao_encontrado', v_res::text;
  -- alerta sem id
  v_res := public.eventos_receber_alerta(null);
  assert (v_res->>'resultado') = 'alerta_sem_id', v_res::text;

  insert into public.agent_keys (company_id, employee_name, is_active, agent_key) values (v_emp, 'Duda Lima', true, 'k5');
  insert into public.employees (company_id, name, status, origem_id)
  values (v_emp, 'Duda Lima', 'active', 'bbbbbbbb-0000-4000-8000-000000000004');
end $$;

-- 9. DOIS AO MESMO TEMPO: a sessao A entrega o evento e segura a transacao
--    por 2 s; a sessao B entrega o MESMO evento 0,3 s depois. A trava de linha
--    (for update) serializa: A processa, B espera e recebe repetido, as duas
--    respondem sem erro. Fica um so registro, um so processo, e as chaves da
--    pessoa desativadas uma unica vez (o gatilho de status desliga a chave de
--    nome do funcionario; o evento do DP nao apaga chave por nome).
\set A_CMD 'begin; select public.eventos_receber_desligamento(''dddddddd-0000-4000-8000-000000000099'', ''colaborador.desligado'', ''dp'', now(), ''{"dp_colaborador_id":"bbbbbbbb-0000-4000-8000-000000000004"}''::jsonb, ''{}''::jsonb); select pg_sleep(2); commit;'
\set B_CMD 'select public.eventos_receber_desligamento(''dddddddd-0000-4000-8000-000000000099'', ''colaborador.desligado'', ''dp'', now(), ''{"dp_colaborador_id":"bbbbbbbb-0000-4000-8000-000000000004"}''::jsonb, ''{}''::jsonb);'
\setenv A_CMD :A_CMD
\setenv B_CMD :B_CMD
-- O `\!` roda num shell que NAO herda PGHOST/PGPORT do psql pai: sem explicitar
-- host e porta, as duas sessoes iam para o servidor padrao do usuario e o teste
-- reprovava com "function does not exist" mesmo com tudo certo.
\setenv PSQL_LOCAL_HOST :HOST
\setenv PSQL_LOCAL_PORT :PORT
\setenv PSQL_LOCAL_DB :DBNAME
\! env PSQL_LOCAL_HOST="$PSQL_LOCAL_HOST" PSQL_LOCAL_PORT="$PSQL_LOCAL_PORT" PSQL_LOCAL_DB="$PSQL_LOCAL_DB" PGBIN="$PGBIN" A_CMD="$A_CMD" B_CMD="$B_CMD" bash scripts/sql-tests/e302_concorrente.sh
-- -q silencia o eco do comando (verbosidade) no psql; scripts/sql-tests/run.sh
-- roda psql com -q. Aqui a leitura usa o JSON devolvido por cada sessao.
-- O retorno de cada sessao vai para arquivo e e lido por SQL puro
-- (substring do objeto JSON), sem expansao de variavel do psql dentro do JSON.
do $$
declare
  v_a text := pg_read_file('/tmp/e302_a.txt');
  v_b text := pg_read_file('/tmp/e302_b.txt');
  v_ra jsonb; v_rb jsonb;
  v_ok_a boolean; v_ok_b boolean;
begin
  v_ra := (substring(v_a from '\{.*\}'))::jsonb;
  v_rb := (substring(v_b from '\{.*\}'))::jsonb;
  v_ok_a := (v_ra->>'resultado') = 'processado';
  v_ok_b := (v_rb->>'resultado') = 'processado';
  assert v_ok_a or v_ok_b, 'nenhuma das duas processou: ' || v_a || ' | ' || v_b;
  assert v_ok_a <> v_ok_b, 'as duas processaram (duplicou): ' || v_a || ' | ' || v_b;
  assert (v_ra->>'resultado') = 'repetido' or (v_rb->>'resultado') = 'repetido', 'nenhuma recebeu repetido: ' || v_a || ' | ' || v_b;
  assert (select status from public.employees where name = 'Duda Lima') = 'inactive', 'Duda nao desativada';
  assert (select is_active from public.agent_keys where agent_key = 'k5') = false, 'k5 ativa';
  assert (select count(*) from public.e302_eventos_recebidos where evento_id = 'dddddddd-0000-4000-8000-000000000099') = 1,
    'evento concorrente duplicou registro';
  assert (select resultado from public.e302_eventos_recebidos where evento_id = 'dddddddd-0000-4000-8000-000000000099') = 'processado',
    'evento concorrente nao ficou processado';
end $$;
-- 10. DESFAZER: a volta remove funcoes, gatilhos e tabelas novas e PRESERVA o
--     que ja foi desativado e o historico (nada e apagado).
\i supabase/rollbacks/20270103130000_e302_desligamento_e_alerta.volta.sql

do $$
declare v_pub bigint;
begin
  -- as tabelas novas tem linhas: a volta as preserva (historico nao se perde)
  assert to_regclass('public.e302_alerta_pedidos') is not null, 'tabela de pedidos foi apagada com dados';
  assert to_regclass('public.e302_eventos_recebidos') is not null, 'tabela de eventos foi apagada com dados';
  assert (select count(*) from public.e302_eventos_recebidos) >= 1, 'historico de eventos sumiu';
  assert (select count(*) from public.e302_alerta_pedidos) >= 1, 'pedidos de alerta sumiram';
  assert to_regprocedure('public.eventos_receber_desligamento(uuid,text,text,timestamptz,jsonb,jsonb)') is null, 'funcao ficou';
  assert to_regprocedure('public.eventos_receber_alerta(uuid)') is null, 'funcao de alerta ficou';
  assert to_regprocedure('public.eventos_reenfileirar_alerta(uuid)') is null, 'funcao de reenfilar ficou';
  assert (select count(*) from pg_trigger where tgname in ('trg_e302_alerta_ao_inserir', 'trg_e302_employee_inativo')) = 0,
    'gatilho ficou';
  -- preservado: desativados continuam desativados, historico e alertas intactos
  assert (select status from public.employees where name = 'Duda Lima') = 'inactive', 'volta reativou Duda';
  assert (select status from public.employees where origem_id = 'bbbbbbbb-0000-4000-8000-000000000001') = 'inactive', 'volta reativou Ana';
  assert (select count(*) from public.employees) = 5, 'volta apagou employees';
  assert (select count(*) from public.security_violations) = 2, 'volta apagou alertas';
  -- com o gatilho removido, alerta novo nao tenta mais publicar
  v_pub := (select count(*) from public.kit_calls where fn = 'publicado');
  insert into public.security_violations (company_id, employee_name, violation_type, severity)
  values ('aaaaaaaa-0000-4000-8000-000000000001', 'Ana Silva', 'x', 'baixa');
  assert (select count(*) from public.kit_calls where fn = 'publicado') = v_pub, 'volta deixou gatilho ativo';
  delete from public.security_violations where violation_type = 'x';
end $$;

-- 11. REAPLICAR: de novo sobre o schema limpo, com os dados ja existentes
\i supabase/migrations/20270103130000_e302_desligamento_e_alerta.sql

do $$
declare v_res jsonb; v_nid uuid;
begin
  assert to_regclass('public.e302_alerta_pedidos') is not null and to_regclass('public.e302_eventos_recebidos') is not null,
    'reaplicacao nao manteve as tabelas';
  -- com o historico preservado, reaplicar nao reclama de tabela existente
  assert (select count(*) from public.e302_eventos_recebidos where evento_id = 'dddddddd-0000-4000-8000-000000000099') = 1,
    'reaplicacao perdeu o registro do evento concorrente';
  assert (select count(*) from pg_trigger where tgname in ('trg_e302_alerta_ao_inserir', 'trg_e302_employee_inativo')) = 2,
    'reaplicacao nao recriou os gatilhos';
  -- o gatilho de alerta volta a funcionar
  insert into public.security_violations (company_id, employee_name, violation_type, severity)
  values ('aaaaaaaa-0000-4000-8000-000000000001', 'Ana Silva', 'novo', 'alta') returning id into v_nid;
  assert (select estado from public.e302_alerta_pedidos where alerta_id = v_nid) = 'publicado', 'gatilho nao publicou apos reaplicar';
  v_res := public.eventos_receber_alerta(v_nid);
  assert (v_res->>'resultado') = 'publicado' and v_res->>'repetido' = 'true', v_res::text;
  -- e o desligamento repetido sobre a pessoa ja desativada e processado sem erro
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-000000000099', 'colaborador.desligado', 'dp', now(),
    '{"dp_colaborador_id":"bbbbbbbb-0000-4000-8000-000000000004"}'::jsonb, '{}'::jsonb);
  -- o historico preservado pela volta faz a reentrega responder repetido
  assert (v_res->>'resultado') = 'repetido', v_res::text;
end $$;

-- 12. SEM VINCULO DE EMPRESA E SEM O KIT: `companies.origem_id` nao existe e o
--     barramento nao foi adotado. As tres funcoes tem de responder, nao estourar:
--     o desligamento segue recusando por empresa a conferir e o alerta fica
--     sem_destino com motivo.
drop function if exists public.eventos_publicar_em(text, text, jsonb, jsonb, text, int, timestamptz, boolean);
drop function if exists public.eventos_reenfileirar(uuid, text);
alter table public.companies drop column origem_id;

do $$
declare v_res jsonb; v_nid uuid;
begin
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-0000000000a1', 'colaborador.desligado', 'dp', now(),
    '{"dp_colaborador_id":"bbbbbbbb-0000-4000-8000-000000000001","dp_empresa_id":"cccccccc-0000-4000-8000-000000000001"}'::jsonb,
    '{}'::jsonb);
  assert (v_res->>'ok') = 'true', v_res::text;
  assert (select status from public.employees where origem_id = 'bbbbbbbb-0000-4000-8000-000000000001') = 'inactive',
    'sem companies.origem_id o desligamento nao desativou';

  insert into public.security_violations (company_id, employee_name, violation_type, severity)
  values ('aaaaaaaa-0000-4000-8000-000000000001', 'Ana Silva', 'sem kit', 'alta') returning id into v_nid;
  assert (select estado from public.e302_alerta_pedidos where alerta_id = v_nid) = 'sem_destino',
    'sem kit o alerta tinha de ficar sem_destino';
  v_res := public.eventos_receber_alerta(v_nid);
  assert (v_res->>'resultado') = 'sem_destino' and (v_res->>'motivo') = 'barramento_ausente', v_res::text;
  v_res := public.eventos_reenfileirar_alerta(v_nid);
  assert (v_res->>'resultado') = 'sem_destino', v_res::text;
end $$;
-- 13. SEM employees.origem_id: base anterior ao vinculo com o DP. O
--     desligamento nao acha a pessoa (nao ha como casar), responde
--     `pessoa_nao_encontrada` e NAO estoura no planejamento.
alter table public.employees drop column origem_id;

do $$
declare v_res jsonb;
begin
  v_res := public.eventos_receber_desligamento('dddddddd-0000-4000-8000-0000000000a2', 'colaborador.desligado', 'dp', now(),
    '{"dp_colaborador_id":"bbbbbbbb-0000-4000-8000-000000000001"}'::jsonb, '{}'::jsonb);
  assert (v_res->>'ok') = 'false' and (v_res->>'resultado') = 'pessoa_nao_encontrada', v_res::text;
  -- e o alerta continua respondendo sem erro
  v_res := public.eventos_receber_alerta((select id from public.security_violations limit 1));
  assert (v_res->>'resultado') is not null, v_res::text;
end $$;
