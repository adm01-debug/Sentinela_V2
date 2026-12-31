-- Gravacao continua de tela com retencao curta (7 dias).
--
-- Contexto: a UI de reproducao (/admin/session-recordings), o player, a edge
-- `upload-recording-chunk` e o cron `expire-recordings` ja existiam prontos,
-- mas o agente de desktop nunca iniciava gravacao — a tela ficava vazia para
-- sempre. A politica global de retencao estava em 30 dias, valor de coleta
-- pontual. Com a gravacao passando a ser continua, 30 dias de tela de
-- colaborador e custo e exposicao desnecessarios: 7 dias cobrem auditoria de
-- incidente recente e limitam o volume guardado.
--
-- Empresas com politica propria (`company_id` preenchido) nao sao tocadas.

UPDATE public.data_retention_policies
   SET retention_days = 7,
       updated_at = now()
 WHERE company_id IS NULL
   AND data_type = 'recordings'
   AND is_active = true
   AND retention_days <> 7;

-- Garante a politica global caso alguma instalacao nao tenha o seed.
INSERT INTO public.data_retention_policies (company_id, data_type, retention_days, is_active)
SELECT NULL, 'recordings', 7, true
WHERE NOT EXISTS (
  SELECT 1 FROM public.data_retention_policies
  WHERE data_type = 'recordings' AND company_id IS NULL
);

COMMENT ON TABLE public.data_retention_policies IS
  'Retencao por tipo de dado. recordings = 7 dias: gravacao continua de tela do agente de desktop.';