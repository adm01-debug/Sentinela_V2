-- Volta da 20261230100000_porta_indicadores_360_chave_do_promo_360.sql
-- Revoga a chave do Promo 360. Nao apaga a tabela nem a funcao: elas sao da
-- 20261230010000 e a volta daquela migration cuida delas.
\set ON_ERROR_STOP on

UPDATE public.indicadores_360_chaves
   SET ativo = false
 WHERE chave_hash = '795883a4420853333185db7969633e9a5ce62577a9525158b59a7627f8b13b84';
