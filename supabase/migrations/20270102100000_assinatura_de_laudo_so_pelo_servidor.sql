-- Assinatura de laudo so nasce no servidor.
--
-- Estado encontrado: a policy "Users insert their own signatures" mais o GRANT
-- INSERT para `authenticated` (20260723131158) deixam qualquer usuario logado
-- gravar uma linha em `report_signatures` com id e hash escolhidos por ele. O
-- portal publico /verify-report responde "autentico" para essa linha: da para
-- fabricar um laudo. Era necessario quando o PDF era assinado no navegador;
-- quem assina agora e a edge `issue-forensic-report`, com service_role.
--
-- UPDATE, DELETE e TRUNCATE entram no revoke para a assinatura ser imutavel
-- para o app, mesmo que algum grant padrao do projeto os tenha dado.
-- Leitura e linhas existentes nao mudam.

drop policy if exists "Users insert their own signatures" on public.report_signatures;

revoke insert, update, delete, truncate on public.report_signatures from authenticated, anon;

comment on table public.report_signatures is
  'Assinaturas de laudo conferidas em /verify-report. Escrita so por service_role (edge issue-forensic-report).';
