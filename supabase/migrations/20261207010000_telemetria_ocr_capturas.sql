-- Telemetria do OCR local (US-F2-01, docs/ROADMAP_Q1_2026.md).
--
-- O agente ja calculava `ocr_ms`, `dlp_unverified` e a latencia do OCR em
-- nuvem, mas `agent-collector` nao tinha campo para receber e
-- `screen_captures` nao tinha coluna para guardar: a metrica era descartada
-- no caminho. Sem ela nao da para responder "o OCR desta frota esta dentro do
-- P95 de 800ms?" nem "quantas capturas sobraram sem verificacao?".
--
-- Nada aqui e sensivel: sao numeros e booleanos de desempenho.

ALTER TABLE public.screen_captures
  ADD COLUMN IF NOT EXISTS dlp_unverified boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS ocr_ms integer,
  ADD COLUMN IF NOT EXISTS ocr_cloud_ms integer,
  ADD COLUMN IF NOT EXISTS ocr_cloud_reason text,
  ADD COLUMN IF NOT EXISTS original_hash text;

COMMENT ON COLUMN public.screen_captures.dlp_unverified IS
  'true quando nem o OCR local nem o de nuvem conseguiram ler a captura.';
COMMENT ON COLUMN public.screen_captures.ocr_ms IS
  'Latencia do OCR local, em ms. NULL quando o OCR nao rodou.';
COMMENT ON COLUMN public.screen_captures.ocr_cloud_ms IS
  'Latencia do OCR em nuvem (US-F3-03), em ms. NULL quando nao foi acionado.';
COMMENT ON COLUMN public.screen_captures.ocr_cloud_reason IS
  'Por que a nuvem foi acionada: sem_motor_local | imagem_grande | confianca_baixa.';
COMMENT ON COLUMN public.screen_captures.original_hash IS
  'SHA-256 da imagem como capturada, antes de redacao e marca d''agua (US-F2-03). Prova qual tela foi capturada; a imagem original nunca sai da maquina do usuario.';

-- Consulta de latencia por empresa e periodo no painel de operacao.
CREATE INDEX IF NOT EXISTS idx_screen_captures_ocr_latencia
  ON public.screen_captures (company_id, captured_at DESC)
  WHERE ocr_ms IS NOT NULL;
