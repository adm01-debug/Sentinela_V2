-- Volta da 20270101020000_assinatura_de_laudo_so_pelo_servidor.sql
-- Devolve a policy e o GRANT INSERT que existiam em 20260723131158 para
-- `public.report_signatures`. Nada mais foi tocado pela migration: UPDATE,
-- DELETE e TRUNCATE ja estavam revogados de authenticated/anon antes dela.
\set ON_ERROR_STOP on

grant insert on public.report_signatures to authenticated;

create policy "Users insert their own signatures"
  on public.report_signatures for insert to authenticated
  with check (generated_by = auth.uid());

comment on table public.report_signatures is null;
