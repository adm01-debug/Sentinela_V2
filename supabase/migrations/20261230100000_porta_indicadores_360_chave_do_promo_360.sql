-- Chave de leitura do Promo 360 na porta indicadores-360 (E318).
--
-- A porta (20261230010000_porta_indicadores_360_sentinela.sql) e o transporte
-- HTTP (edge function indicadores-360) ja estao em producao, mas ate aqui
-- `indicadores_360_chaves` estava VAZIA: toda leitura do Promo 360 recebia
-- 401 e o painel 360 nao conseguia ler nada. Esta migration fecha a E318
-- dando ao consumidor a chave que a porta espera.
--
-- Guarda so o hash: o valor em claro esta no Vault do Promo 360 e nunca
-- entra em migration, em log ou no mural. A chave e revogavel pela coluna
-- `ativo` (o rollback desta migration so baixa `ativo`).
--
-- ON CONFLICT DO UPDATE reativa: sem isso, reaplicar a migration depois de
-- uma volta deixava `ativo = false` e a chave nao voltava (medido no ensaio).

INSERT INTO public.indicadores_360_chaves (nome, empresa_id, chave_hash)
VALUES (
  'Promo 360 (painel 360)',
  NULL,
  '795883a4420853333185db7969633e9a5ce62577a9525158b59a7627f8b13b84'
)
ON CONFLICT (chave_hash) DO UPDATE
   SET ativo      = true,
       expira_em  = excluded.expira_em,
       nome       = excluded.nome;
