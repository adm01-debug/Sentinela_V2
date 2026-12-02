-- Comportamento da fila do `siem-forwarder` em PostgreSQL real.
--
-- Prova dois defeitos que nenhum teste de TypeScript pega, porque dependem de
-- como o banco responde a duas execucoes concorrentes e a um conector pausado:
--
--  1. fila travada: a janela pegava os 200 eventos mais antigos sem olhar o
--     conector, e o "pulo" do laco nao gravava coluna nenhuma. Um conector
--     desligado com 200 eventos devolvia as MESMAS 200 linhas para sempre e o
--     encaminhamento de TODOS os conectores parava;
--  2. entrega em duplicidade: sem reserva, duas execucoes pegavam o mesmo lote
--     e o mesmo alerta chegava 2-3 vezes ao SIEM do cliente.
--
-- As consultas aqui reproduzem em SQL exatamente o que a edge faz pelo
-- PostgREST (filtro de conector entregavel, reserva por `next_retry_at`).
\set ON_ERROR_STOP on
\set QUIET on

create table public.siem_connectors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  connector_type text not null default 'generic_webhook',
  endpoint text not null,
  is_active boolean not null default true,
  paused_until timestamptz,
  consecutive_failures integer not null default 0,
  timeout_ms integer not null default 5000
);

create table public.siem_event_outbox (
  id uuid primary key default gen_random_uuid(),
  connector_id uuid not null references public.siem_connectors(id) on delete cascade,
  event_type text not null default 'security_violation',
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending',
  attempts integer not null default 0,
  next_retry_at timestamptz not null default now(),
  enqueued_at timestamptz not null default now(),
  sent_at timestamptz
);

-- Conector A entregavel; B desligado; C em pausa (circuito aberto).
insert into public.siem_connectors (id, name, endpoint, is_active, paused_until) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'A ativo',   'https://a.exemplo/hec', true,  null),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'B inativo', 'https://b.exemplo/hec', false, null),
  ('cccccccc-0000-0000-0000-000000000003', 'C pausado', 'https://c.exemplo/hec', true,  now() + interval '15 minutes');

-- B e o mais antigo: no codigo anterior ele ocupava a janela inteira.
insert into public.siem_event_outbox (connector_id, enqueued_at)
select 'bbbbbbbb-0000-0000-0000-000000000002', now() - interval '3 hours' + (g || ' seconds')::interval
from generate_series(1, 200) g;
insert into public.siem_event_outbox (connector_id, enqueued_at)
select 'cccccccc-0000-0000-0000-000000000003', now() - interval '2 hours' + (g || ' seconds')::interval
from generate_series(1, 10) g;
insert into public.siem_event_outbox (connector_id, enqueued_at)
select 'aaaaaaaa-0000-0000-0000-000000000001', now() - interval '1 hour' + (g || ' seconds')::interval
from generate_series(1, 5) g;

-- Conectores entregaveis, como a edge consulta: is_active e fora de pausa.
create or replace view public.entregaveis as
  select id from public.siem_connectors
   where is_active and (paused_until is null or paused_until <= now());

do $t$
declare
  v_n int;
begin
  -- ANTES: janela sem filtro de conector, teto 200. As 200 linhas mais antigas
  -- eram todas do conector desligado, entao nada mais era entregue.
  select count(*) into v_n from (
    select o.id, o.connector_id from public.siem_event_outbox o
     where o.status in ('pending','failed') and o.next_retry_at <= now()
     order by o.enqueued_at limit 200
  ) q
  where q.connector_id = 'bbbbbbbb-0000-0000-0000-000000000002';
  assert v_n = 200,
    format('defeito ANTES nao reproduzido: %s de 200 linhas eram do conector desligado', v_n);
  raise notice 'ok   defeito confirmado ANTES: a janela de 200 era 100%% do conector desligado';

  -- DEPOIS: so conector entregavel entra na janela.
  select count(*) into v_n from public.siem_event_outbox o
   where o.status in ('pending','failed')
     and o.next_retry_at <= now()
     and o.connector_id in (select id from public.entregaveis);
  assert v_n = 5, format('deveria ver so os 5 eventos do conector ativo, viu %s', v_n);
  raise notice 'ok   conector desligado e conector em pausa saem da janela';

  -- A pausa e temporaria: vencida, os eventos de C voltam sozinhos.
  update public.siem_connectors
     set paused_until = now() - interval '1 minute'
   where id = 'cccccccc-0000-0000-0000-000000000003';
  select count(*) into v_n from public.siem_event_outbox o
   where o.status in ('pending','failed')
     and o.next_retry_at <= now()
     and o.connector_id in (select id from public.entregaveis);
  assert v_n = 15, format('pausa vencida deveria liberar 10 + 5 = 15, viu %s', v_n);
  raise notice 'ok   pausa vencida devolve os eventos a fila sem intervencao';
  update public.siem_connectors
     set paused_until = now() + interval '15 minutes'
   where id = 'cccccccc-0000-0000-0000-000000000003';

  -- RESERVA, como a edge faz: empurra next_retry_at antes do POST.
  with alvo as (
    select o.id from public.siem_event_outbox o
     where o.status in ('pending','failed')
       and o.next_retry_at <= now()
       and o.connector_id in (select id from public.entregaveis)
     order by o.enqueued_at limit 200
  )
  update public.siem_event_outbox o
     set next_retry_at = now() + interval '10 minutes'
   where o.id in (select id from alvo)
     and o.status in ('pending','failed')
     and o.next_retry_at <= now();
  get diagnostics v_n = row_count;
  assert v_n = 5, format('a reserva deveria devolver 5 linhas, devolveu %s', v_n);
  raise notice 'ok   a reserva devolve exatamente as linhas que ela pegou';
end
$t$;

do $t$
declare v_n int; v_reservadas int;
begin
  -- Estado depois da reserva da execucao 1.
  select count(*) into v_reservadas from public.siem_event_outbox
   where connector_id = 'aaaaaaaa-0000-0000-0000-000000000001'
     and next_retry_at > now();
  assert v_reservadas = 5, format('a reserva deveria cobrir as 5 linhas, cobriu %s', v_reservadas);
  raise notice 'ok   execucao 1 reservou as 5 linhas empurrando next_retry_at';

  -- Execucao 2, concorrente: a mesma consulta nao acha mais nada.
  select count(*) into v_n from public.siem_event_outbox o
   where o.status in ('pending','failed')
     and o.next_retry_at <= now()
     and o.connector_id in (select id from public.entregaveis);
  assert v_n = 0, format('execucao concorrente ainda veria %s linhas: entrega duplicada', v_n);
  raise notice 'ok   execucao concorrente nao pega o mesmo lote: sem entrega duplicada';

  -- Entrega bem-sucedida tira a linha da fila de vez.
  update public.siem_event_outbox
     set status = 'sent', sent_at = now(), attempts = attempts + 1
   where connector_id = 'aaaaaaaa-0000-0000-0000-000000000001';
  select count(*) into v_n from public.siem_event_outbox o
   where o.status in ('pending','failed')
     and o.connector_id in (select id from public.entregaveis);
  assert v_n = 0, 'linha entregue nao deveria voltar a fila';
  raise notice 'ok   linha entregue sai da fila (status sent)';

  -- Arrendamento vencido sem entrega: a linha volta, como deve.
  update public.siem_event_outbox
     set status = 'pending', sent_at = null, next_retry_at = now() - interval '1 second'
   where connector_id = 'aaaaaaaa-0000-0000-0000-000000000001';
  select count(*) into v_n from public.siem_event_outbox o
   where o.status in ('pending','failed')
     and o.next_retry_at <= now()
     and o.connector_id in (select id from public.entregaveis);
  assert v_n = 5, format('arrendamento vencido deveria devolver 5 linhas, devolveu %s', v_n);
  raise notice 'ok   arrendamento vencido devolve a linha: execucao morta nao perde evento';

  -- Nenhum conector entregavel: a funcao nao tem o que fazer, e a fila fica
  -- intacta (nenhuma tentativa queimada).
  update public.siem_connectors set is_active = false;
  select count(*) into v_n from public.entregaveis;
  assert v_n = 0, 'nenhum conector deveria estar entregavel';
  -- Os 210 eventos dos conectores desligado/pausado nunca foram tocados: nem
  -- tentativa queimada, nem status mexido. Antes eles ocupavam a janela toda.
  select count(*) into v_n from public.siem_event_outbox
   where connector_id in ('bbbbbbbb-0000-0000-0000-000000000002',
                          'cccccccc-0000-0000-0000-000000000003')
     and (attempts > 0 or status <> 'pending');
  assert v_n = 0, format('%s eventos de conector nao entregavel foram tocados', v_n);
  raise notice 'ok   sem conector entregavel nada e tentado e nenhuma tentativa e queimada';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;
