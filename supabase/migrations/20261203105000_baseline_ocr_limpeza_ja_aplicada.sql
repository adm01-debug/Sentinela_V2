-- Registra em `supabase_migrations.schema_migrations` a migration
-- 20261202110000_limpar_ocr_placeholder, que ja foi executada direto em
-- producao em 2026-12-03 (via psql, duas vezes, sem erro) no mesmo dia em que
-- entrou pela #460.
--
-- Por que: `supabase db push --include-all` do Deploy enxerga a versao como
-- pendente enquanto ela nao estiver na tabela de controle -- e o `push` para
-- nessa condicao. Como o efeito da migration (limpar texto de erro gravado em
-- `screen_captures`) e exatamente zero nas linhas, reaplicar e inofensivo, mas
-- deixar o push travado bloqueia todos os deploys seguintes.
--
-- Idempotente: ON CONFLICT DO NOTHING.
INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20261202110000', 'limpar_ocr_placeholder')
ON CONFLICT (version) DO NOTHING;
