-- A tabela `session_recordings` nasceu em 20251218014834 com 6 linhas de exemplo ja
-- gravadas em produção ("Carlos Mendes", "DESKTOP-ABC001", `screenshot_url` em
-- `https://placeholder.local/...`). Nenhuma migration insere nessas linhas: elas foram
-- criadas à mão e ficaram orfas quando a gravacao de sessao mudou para
-- `recording_sessions` + `recording_chunks` (20261212210000).
--
-- O efeito no banco era triplo:
--   1. `anon` tinha SELECT na tabela (grant abaixo), entao qualquer pessoa sem login
--      lia nome de funcionario, maquina e aplicativo aberto;
--   2. as linhas nao tem empresa, entao policy de admin nao consegue escopar nada;
--   3. dado de demonstracao em tabela de auditoria passa a ser indistinguivel de dado real.
--
-- Nada referencia essas linhas: nenhuma FK aponta para `session_recordings`, nenhuma
-- view/function do schema a cita, nenhum codigo de `src/` le a tabela (so o types.ts
-- gerado, `LiveViewCard.tsx` documenta o defeito e `useDeleteSubjectData.ts` inclui a
-- tabela na limpeza de titular). A tabela em si continua existindo, vazia, pronta para
-- receber dado se algum dia voltar a ser usada.

DELETE FROM public.session_recordings
WHERE screenshot_url LIKE 'https://placeholder.local/%';

-- O grant de `anon` nao existia na DDL original: entrou pelo `ALTER DEFAULT PRIVILEGES`
-- do projeto. Revogado explicitamente para a tabela ficar igual ao resto do schema.
REVOKE SELECT ON public.session_recordings FROM anon;