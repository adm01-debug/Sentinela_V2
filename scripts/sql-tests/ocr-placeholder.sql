-- A limpeza do texto de erro gravado pelo OCR nao pode tocar texto de verdade.
\set ON_ERROR_STOP on
\set QUIET on

create table public.screen_captures (
  id uuid primary key default gen_random_uuid(),
  employee_name text not null,
  capture_url text not null,
  extracted_text text,
  ocr_processed_at timestamptz,
  captured_at timestamptz not null default now()
);

insert into public.screen_captures (employee_name, capture_url, extracted_text, ocr_processed_at) values
  -- Envenenada: texto de erro gravado como se fosse conteudo da tela.
  ('Ana', 'a/1.jpg', '[OCR service not configured - LOVABLE_API_KEY missing]', '2026-11-01T10:00:00Z'),
  ('Ana', 'a/2.jpg', '[OCR service not configured - LOVABLE_API_KEY missing]', '2026-11-02T10:00:00Z'),
  -- Texto extraido de verdade: NAO pode ser tocado.
  ('Bruno', 'b/1.jpg', 'Relatorio trimestral - receita 1.200.000', '2026-11-03T10:00:00Z'),
  -- Resposta legitima do provedor para imagem sem texto: tambem fica.
  ('Bruno', 'b/2.jpg', '[NO TEXT DETECTED]', '2026-11-04T10:00:00Z'),
  -- Nunca processada.
  ('Carla', 'c/1.jpg', null, null),
  -- Texto real que MENCIONA a variavel (relatorio sobre o proprio incidente):
  -- nao e igual a marca, entao continua intacto.
  ('Carla', 'c/2.jpg', 'ticket 42: LOVABLE_API_KEY missing no ambiente de homologacao', '2026-11-05T10:00:00Z');

\i supabase/migrations/20261202110000_limpar_ocr_placeholder.sql
\i supabase/migrations/20261202110000_limpar_ocr_placeholder.sql

do $t$
declare v_n int; v_txt text;
begin
  select count(*) into v_n from public.screen_captures
   where extracted_text like '%LOVABLE_API_KEY missing%' and capture_url in ('a/1.jpg','a/2.jpg');
  assert v_n = 0, format('sobraram %s capturas envenenadas', v_n);
  raise notice 'ok   o texto de erro saiu das 2 capturas envenenadas';

  select count(*) into v_n from public.screen_captures
   where capture_url in ('a/1.jpg','a/2.jpg') and ocr_processed_at is null;
  assert v_n = 2, 'as capturas envenenadas precisam voltar a fila (ocr_processed_at nulo)';
  raise notice 'ok   as 2 voltaram para a fila de OCR, em vez de parecerem processadas';

  select count(*) into v_n from public.screen_captures;
  assert v_n = 6, format('a migration nao pode apagar captura: sobraram %s de 6', v_n);
  raise notice 'ok   nenhuma captura foi apagada';

  select extracted_text into v_txt from public.screen_captures where capture_url = 'b/1.jpg';
  assert v_txt = 'Relatorio trimestral - receita 1.200.000', 'texto real foi alterado';
  select extracted_text into v_txt from public.screen_captures where capture_url = 'b/2.jpg';
  assert v_txt = '[NO TEXT DETECTED]', 'resposta legitima do provedor foi apagada';
  raise notice 'ok   texto extraido de verdade e [NO TEXT DETECTED] ficaram intactos';

  -- O predicado e igualdade com o texto exato, nao LIKE: texto real que
  -- menciona a variavel nao pode ser confundido com a marca.
  select extracted_text into v_txt from public.screen_captures where capture_url = 'c/2.jpg';
  assert v_txt like 'ticket 42:%', 'texto real que menciona a variavel foi apagado';
  raise notice 'ok   texto real que MENCIONA a variavel nao foi confundido com a marca';

  select count(*) into v_n from public.screen_captures
   where capture_url = 'c/1.jpg' and extracted_text is null and ocr_processed_at is null;
  assert v_n = 1, 'captura nunca processada foi alterada';
  raise notice 'ok   captura nunca processada seguiu intacta';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end $t$;
