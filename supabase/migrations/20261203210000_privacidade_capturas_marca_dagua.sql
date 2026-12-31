-- ============================================================================
-- Privacidade nas capturas de tela: modo privacy-first, marca d'agua de
-- procedencia e trilha de redacao DLP.
--
-- Estado encontrado (banco de producao, 03/12):
--
-- 1. `screen_captures` grava a imagem crua. Nao existe coluna que diga se a
--    imagem sofreu redacao nem que registre o que foi removido — o admin olha
--    a captura e nao sabe se ela foi mascarada ou se a politica falhou.
--
-- 2. `monitoring_settings.setting_value` ja tem `blur_sensitive: true` na
--    chave `screen_capture`, e `src/types/screenshot.ts:92` declara
--    `blurSensitive`. Nenhum consumidor: o agente nunca recebeu essa politica
--    e nao existe UI para liga-la/desliga-la por politica.
--
-- 3. `dlp_redaction_log` existe mas so aceita INSERT de `service_role` e nada
--    no repo escreve nela a partir de captura de tela.
--
-- Esta migration adiciona o que falta no banco. O comportamento (blur, marca
-- d'agua, deteccao de PII na tela) roda no agente e nas edges; aqui ficam so
-- colunas, indices, grants e policy de leitura para o admin.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Colunas de privacidade/procedencia em `screen_captures`.
-- ---------------------------------------------------------------------------

ALTER TABLE public.screen_captures
  ADD COLUMN IF NOT EXISTS privacy_mode text NOT NULL DEFAULT 'off',
  ADD COLUMN IF NOT EXISTS redacted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS redaction_classifiers text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS redaction_regions integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS watermark_id uuid,
  ADD COLUMN IF NOT EXISTS content_hash text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.screen_captures'::regclass
      AND conname = 'screen_captures_privacy_mode_check'
  ) THEN
    ALTER TABLE public.screen_captures
      ADD CONSTRAINT screen_captures_privacy_mode_check
      CHECK (privacy_mode IN ('off', 'blur'));
  END IF;
END $$;

COMMENT ON COLUMN public.screen_captures.privacy_mode IS
  'Politica de privacidade aplicada na captura: off = imagem crua, blur = regioes sensiveis mascaradas no agente antes do upload.';
COMMENT ON COLUMN public.screen_captures.redacted IS
  'true quando a imagem enviada ja saiu com redacao aplicada pelo agente.';
COMMENT ON COLUMN public.screen_captures.redaction_classifiers IS
  'Codigos dos classificadores DLP que geraram redacao nesta captura (ex.: pii_cpf, secret_aws_key).';
COMMENT ON COLUMN public.screen_captures.redaction_regions IS
  'Quantidade de retangulos mascarados na imagem.';
COMMENT ON COLUMN public.screen_captures.watermark_id IS
  'Identificador unico embutido na marca d''agua da imagem (rastreio de vazamento).';
COMMENT ON COLUMN public.screen_captures.content_hash IS
  'SHA-256 do conteudo apos redacao, para deduplicacao e prova de integridade.';

-- O admin precisa filtrar "capturas que vieram com PII" sem varrer a tabela.
CREATE INDEX IF NOT EXISTS idx_screen_captures_redacted
  ON public.screen_captures (company_id, captured_at DESC)
  WHERE redacted;

-- ---------------------------------------------------------------------------
-- 2. Politica de privacidade por empresa.
--
-- `monitoring_settings` nao tem `company_id` (e configuracao global do
-- tenant unico). A coluna entra como nullable e o agente resolve pela
-- `agent_keys.company_id`; NULL = vale para todas as empresas.
-- ---------------------------------------------------------------------------

ALTER TABLE public.monitoring_settings
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_monitoring_settings_company
  ON public.monitoring_settings (company_id, setting_key);

-- ---------------------------------------------------------------------------
-- 3. Leitura da trilha de redacao pelo admin da empresa.
--
-- A policy de SELECT existente exige so o papel `admin`, que e GLOBAL em
-- `user_roles`: o admin de uma empresa leria a trilha de todas. Aqui a leitura
-- passa a exigir que o admin seja da mesma empresa, como em `screen_captures`.
-- ---------------------------------------------------------------------------

GRANT SELECT ON public.dlp_redaction_log TO authenticated;

DROP POLICY IF EXISTS "Admins view company redaction log" ON public.dlp_redaction_log;
CREATE POLICY "Admins view company redaction log"
  ON public.dlp_redaction_log
  FOR SELECT
  TO authenticated
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    AND (company_id IS NULL OR user_in_company(auth.uid(), company_id))
  );

-- ---------------------------------------------------------------------------
-- 4. Verificacao.
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  faltando text;
BEGIN
  SELECT string_agg(c, ', ') INTO faltando
  FROM unnest(ARRAY[
    'privacy_mode', 'redacted', 'redaction_classifiers',
    'redaction_regions', 'watermark_id', 'content_hash'
  ]) AS c
  WHERE NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'screen_captures'
      AND column_name = c
  );

  IF faltando IS NOT NULL THEN
    RAISE EXCEPTION 'colunas ausentes em screen_captures: %', faltando;
  END IF;
END $$;