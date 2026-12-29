-- Volta da 20261230010000_porta_indicadores_360_sentinela.sql
-- Desfaz apenas o que a migration acrescentou. Tabela, funcao e chaves saem.
-- Se a tabela de chaves tiver chave cadastrada, para com erro: chave e
-- credencial viva, nao some sem alguem decidir.

DO $guarda$
DECLARE
  v_n int;
BEGIN
  IF to_regclass('public.indicadores_360_chaves') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.indicadores_360_chaves' INTO v_n;
    IF v_n > 0 THEN
      RAISE EXCEPTION 'volta recusada: indicadores_360_chaves tem % chave(s) cadastrada(s); revogue antes de desfazer', v_n
        USING ERRCODE = '23514';
    END IF;
  END IF;
END
$guarda$;

DROP FUNCTION IF EXISTS public.indicadores_360_sentinela(text);
DROP TABLE IF EXISTS public.indicadores_360_chaves;