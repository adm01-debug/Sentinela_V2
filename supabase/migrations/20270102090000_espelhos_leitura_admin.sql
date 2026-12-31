-- E039: as cinco bases espelho ficam legiveis so pelo administrador.
--
-- Defeito: 20261207020000_sincronizacao_fontes_externas.sql:211-229 criou as
-- policies *_select_auth com USING (true) para todo autenticado. Qualquer
-- usuario comum le clientes, contatos, colaboradores (da Promo Brindes) e
-- produtos vindos de outros sistemas. D13 continua sem resposta do dono; o
-- caminho seguro de E039 restringe a leitura ao papel 'admin'. A escrita
-- continua exclusiva do service_role (sync-fonte-externa / fn_vincular_*).
--
-- Rollback: repetir os cinco CREATE POLICY do trecho 211-229 da 20261207020000
-- (USING (true) para authenticated).

DROP POLICY IF EXISTS "empresas_espelho_select_auth" ON public.empresas_espelho;
CREATE POLICY "empresas_espelho_select_auth" ON public.empresas_espelho
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "contatos_espelho_select_auth" ON public.contatos_empresa_espelho;
CREATE POLICY "contatos_espelho_select_auth" ON public.contatos_empresa_espelho
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "colaboradores_espelho_select_auth" ON public.colaboradores_espelho;
CREATE POLICY "colaboradores_espelho_select_auth" ON public.colaboradores_espelho
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "produtos_espelho_select_auth" ON public.produtos_espelho;
CREATE POLICY "produtos_espelho_select_auth" ON public.produtos_espelho
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "produto_tecnicas_espelho_select_auth" ON public.produto_tecnicas_espelho;
CREATE POLICY "produto_tecnicas_espelho_select_auth" ON public.produto_tecnicas_espelho
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
