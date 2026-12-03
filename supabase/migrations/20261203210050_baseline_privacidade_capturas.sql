-- ============================================================================
-- Baseline: `20261203210000_privacidade_capturas_marca_dagua.sql` ja foi
-- aplicada direto no banco de producao (03/12/2026) durante a implementacao,
-- porque o comportamento do agente dependia das colunas para ser testado.
--
-- Sem este registro o `supabase db push` do deploy tentaria reaplicar a
-- migration. Ela e idempotente (IF NOT EXISTS + DROP POLICY IF EXISTS), mas o
-- `schema_migrations` ficaria divergente do que realmente aconteceu no banco.
--
-- Mesmo padrao de `20261203105000_baseline_ocr_limpeza_ja_aplicada.sql`.
-- ============================================================================

INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20261203210000', 'privacidade_capturas_marca_dagua')
ON CONFLICT (version) DO NOTHING;