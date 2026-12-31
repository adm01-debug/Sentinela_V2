-- Marca como aplicada a 20261203190000_isolamento_multitenant_catalogos_e_compliance.
--
-- Aquela migration foi aplicada em producao direto via `psql` em 2026-12-03
-- (antes do merge) e nao entrou em `supabase_migrations.schema_migrations`.
-- `supabase db push --include-all` roda por ordem de versao alfabetica e tentaria
-- reexecutar a 20261203190000 depois desta -- o que e inofensivo, porque ela e
-- idempotente (rodou duas vezes sem erro), mas o historico ficaria com um registro
-- faltando. Esta migration so registra o fato para o historico ficar coerente com
-- o banco; nao altera schema nem dado.
INSERT INTO supabase_migrations.schema_migrations (version, name, statements)
VALUES (
  '20261203190000',
  'isolamento_multitenant_catalogos_e_compliance',
  ARRAY['-- aplicada via psql em producao em 2026-12-03'])
ON CONFLICT (version) DO NOTHING;
