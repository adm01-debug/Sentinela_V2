-- Devolve ao OCR as capturas envenenadas com texto de erro.
--
-- `ocr-screenshot/index.ts:198-202` (antes deste PR) gravava, quando
-- `LOVABLE_API_KEY` estava ausente, o texto LITERAL
-- `[OCR service not configured - LOVABLE_API_KEY missing]` na coluna
-- `screen_captures.extracted_text`, respondia HTTP 200 `success: true` e ainda
-- marcava `ocr_processed_at` com a hora.
--
-- Dois danos:
--  1. a busca por palavra-chave e o DLP passam a casar com o nome de uma
--     variavel de ambiente como se fosse conteudo da tela do funcionario;
--  2. `ocr_processed_at` preenchido faz a captura parecer JA PROCESSADA, entao
--     ela nunca seria reprocessada quando a chave chegasse. O trabalho ficaria
--     perdido em silencio.
--
-- Esta migration limpa os dois campos SO nessas linhas, devolvendo-as a fila de
-- OCR. Nao apaga captura nem texto extraido de verdade: o predicado e o texto
-- exato que a funcao escrevia.

DO $ocr$
DECLARE
  v_marca text := '[OCR service not configured - LOVABLE_API_KEY missing]';
  n bigint;
BEGIN
  UPDATE public.screen_captures
     SET extracted_text  = NULL,
         ocr_processed_at = NULL
   WHERE extracted_text = v_marca;
  GET DIAGNOSTICS n = ROW_COUNT;
  RAISE NOTICE 'capturas devolvidas a fila de OCR: %', n;
END $ocr$;

-- Verificacao — sai no log do job `migrate`.
SELECT count(*) AS capturas,
       count(*) FILTER (WHERE extracted_text IS NOT NULL)   AS com_texto,
       count(*) FILTER (WHERE ocr_processed_at IS NOT NULL) AS marcadas_processadas,
       count(*) FILTER (WHERE extracted_text LIKE '%LOVABLE_API_KEY missing%') AS ainda_envenenadas
FROM public.screen_captures;
