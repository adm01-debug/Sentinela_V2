-- Contato sem empresa no Singu e gente, nao lixo.
--
-- 14.867 dos 25.105 contatos ativos do Singu (59%) nao tem `company_id`: sao
-- pessoas criadas pelo CRM ou por conversa de WhatsApp. A sincronizacao os
-- descartava por causa do `NOT NULL` em `empresa_origem_id`, e o espelho ficou
-- com 10.238 contatos em vez de ~20.455 (medido em 18/12/2026).
--
-- `empresa_origem_id` nao tem chave estrangeira (a FK real da tabela e
-- `empresa_espelho_id`, que ja aceita nulo), entao so a obrigatoriedade sai.
-- Contato com empresa continua sendo vinculado por `fn_vincular_contatos_espelho`.

ALTER TABLE public.contatos_empresa_espelho
  ALTER COLUMN empresa_origem_id DROP NOT NULL
