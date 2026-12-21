-- Comportamento de saved_filters depois que a regra de "um filtro padrao por
-- entidade" passa a valer no banco.
--
-- Prova o defeito que a migration corrige: `ensure_single_default_filter` existe
-- em producao mas filtra por `NEW.module`, coluna que `saved_filters` nao tem.
-- Anexar o gatilho como estava derruba todo INSERT com
-- `column "module" does not exist`, e por isso a regra nunca valeu: nada
-- impedia dois filtros padrao da mesma entidade para o mesmo usuario.
\set ON_ERROR_STOP on
\set QUIET on

-- ---------------------------------------------------------------------------
-- Fixture: espelha producao no que a migration toca.
-- ---------------------------------------------------------------------------
create table public.saved_filters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  entity_type text not null,
  name text not null,
  filters jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_saved_filters_user_entity on public.saved_filters using btree (user_id, entity_type);

-- Funcao exatamente como `pg_get_functiondef` a devolve em producao hoje.
create or replace function public.ensure_single_default_filter()
 returns trigger
 language plpgsql
as $function$
BEGIN
    IF NEW.is_default = true THEN
        UPDATE public.saved_filters
        SET is_default = false
        WHERE user_id = NEW.user_id
        AND module = NEW.module
        AND id != NEW.id
        AND is_default = true;
    END IF;
    RETURN NEW;
END;
$function$;

-- ---------------------------------------------------------------------------
-- ANTES: com a funcao atual, anexar o gatilho quebra o INSERT.
-- ---------------------------------------------------------------------------
create trigger trg_antes
  before insert or update of is_default on public.saved_filters
  for each row execute function public.ensure_single_default_filter();

do $t$
declare
  v_erro text;
  v_n integer;
begin
  begin
    insert into public.saved_filters (user_id, entity_type, name, is_default)
      values ('11111111-1111-1111-1111-111111111111', 'employees', 'A', true);
    assert false, 'o INSERT deveria ter falhado com a funcao que referencia NEW.module';
  exception when others then
    v_erro := sqlerrm;
  end;
  assert v_erro like '%module%',
    format('erro esperado sobre a coluna module, veio: %s', v_erro);
  raise notice 'ok   ANTES: anexar o gatilho atual derruba o INSERT (%)', v_erro;

  select count(*) into v_n from public.saved_filters;
  assert v_n = 0, format('a tabela deveria estar vazia, tem %s linha(s)', v_n);
  raise notice 'ok   ANTES: nenhum filtro pode ser salvo';
end
$t$;

drop trigger trg_antes on public.saved_filters;

-- Sem gatilho nenhum (o estado real de producao: a funcao existe, orfa) nada
-- impede dois padroes da mesma entidade.
do $t$
declare v_n integer;
begin
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('11111111-1111-1111-1111-111111111111', 'employees', 'A', true),
           ('11111111-1111-1111-1111-111111111111', 'employees', 'B', true);
  select count(*) into v_n from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_n = 2, format('sem gatilho deveriam coexistir 2 padroes, vieram %s', v_n);
  raise notice 'ok   ANTES: dois filtros padrao da mesma entidade coexistem';
end
$t$;

truncate public.saved_filters;

-- ---------------------------------------------------------------------------
-- DEPOIS: a migration que esta em teste.
-- ---------------------------------------------------------------------------
\ir ../../supabase/migrations/20261218170000_unico_filtro_padrao_por_entidade.sql

do $t$
declare
  v_n     integer;
  v_nome  text;
begin
  -- 1. O primeiro padrao entra normalmente.
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('11111111-1111-1111-1111-111111111111', 'employees', 'A', true);

  -- 2. Um segundo padrao da MESMA entidade derruba o anterior.
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('11111111-1111-1111-1111-111111111111', 'employees', 'B', true);
  select count(*) into v_n from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_n = 1, format('deveria sobrar 1 padrao em employees, sobraram %s', v_n);
  select name into v_nome from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_nome = 'B', format('o padrao deveria ser o ultimo salvo (B), e %s', v_nome);
  raise notice 'ok   DEPOIS: o segundo padrao da mesma entidade derruba o primeiro';

  -- 3. Outra entidade do mesmo usuario tem o proprio padrao.
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('11111111-1111-1111-1111-111111111111', 'violations', 'C', true);
  select count(*) into v_n from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111' and is_default;
  assert v_n = 2, format('employees e violations deveriam ter 1 padrao cada, total %s', v_n);
  raise notice 'ok   DEPOIS: cada entidade mantem o proprio padrao';

  -- 4. Outro usuario na mesma entidade nao e afetado.
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('22222222-2222-2222-2222-222222222222', 'employees', 'D', true);
  select count(*) into v_n from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_n = 1, format('o padrao do usuario 1 sumiu ao salvar o do usuario 2 (%s)', v_n);
  raise notice 'ok   DEPOIS: o padrao de um usuario nao mexe no de outro';

  -- 5. Filtro nao-padrao nao derruba ninguem.
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('11111111-1111-1111-1111-111111111111', 'employees', 'E', false);
  select name into v_nome from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_nome = 'B', format('salvar filtro comum trocou o padrao para %s', v_nome);
  raise notice 'ok   DEPOIS: salvar filtro sem padrao nao troca o padrao';

  -- 6. Promover por UPDATE tambem derruba o anterior (e o caminho do botao
  --    "tornar padrao" em useSavedFilters.ts).
  update public.saved_filters set is_default = true
   where user_id = '11111111-1111-1111-1111-111111111111' and name = 'E';
  select count(*) into v_n from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_n = 1, format('promover por UPDATE deixou %s padroes', v_n);
  select name into v_nome from public.saved_filters
   where user_id = '11111111-1111-1111-1111-111111111111'
     and entity_type = 'employees' and is_default;
  assert v_nome = 'E', format('o padrao deveria ser E, e %s', v_nome);
  raise notice 'ok   DEPOIS: promover por UPDATE derruba o padrao anterior';

  -- 7. Dado legado com dois padroes se normaliza na primeira escrita, sem
  --    precisar de UPDATE destrutivo na migration.
  alter table public.saved_filters disable trigger trg_saved_filters_unico_padrao;
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('33333333-3333-3333-3333-333333333333', 'employees', 'L1', true),
           ('33333333-3333-3333-3333-333333333333', 'employees', 'L2', true);
  alter table public.saved_filters enable trigger trg_saved_filters_unico_padrao;
  select count(*) into v_n from public.saved_filters
   where user_id = '33333333-3333-3333-3333-333333333333' and is_default;
  assert v_n = 2, format('a fixture legada deveria ter 2 padroes, tem %s', v_n);
  insert into public.saved_filters (user_id, entity_type, name, is_default)
    values ('33333333-3333-3333-3333-333333333333', 'employees', 'L3', true);
  select count(*) into v_n from public.saved_filters
   where user_id = '33333333-3333-3333-3333-333333333333' and is_default;
  assert v_n = 1, format('a primeira escrita deveria normalizar para 1, deu %s', v_n);
  raise notice 'ok   DEPOIS: duplicata legada se normaliza na primeira escrita';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;
