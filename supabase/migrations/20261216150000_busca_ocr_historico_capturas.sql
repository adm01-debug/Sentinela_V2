-- Busca full-text no historico de capturas de tela.
--
-- O painel `ScreenCapturesCard` promete "Buscar por texto OCR..." sobre o
-- historico, mas so filtrava no cliente sobre as 50 ultimas linhas. Com a
-- busca indo ao banco (ilike em extracted_text/employee_name/window_title/
-- app_name), sem indice a consulta vira full scan em toda a tabela.
--
-- pg_trgm sustenta o `ilike '%termo%'` com prefixo curinga, que um btree nao
-- atende.

create extension if not exists pg_trgm;

create index if not exists idx_screen_captures_extracted_text_trgm
  on public.screen_captures using gin (extracted_text gin_trgm_ops);

create index if not exists idx_screen_captures_employee_name_trgm
  on public.screen_captures using gin (employee_name gin_trgm_ops);

create index if not exists idx_screen_captures_captured_at
  on public.screen_captures (captured_at desc);