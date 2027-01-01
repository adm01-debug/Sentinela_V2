# Onda 2: Acesso e privacidade (parte 3 de 3)

### E057 — Entregar ao titular um pacote com todas as fontes de dados dele

- **Rastreio:** RM-0078b
- **Onda / ordem:** Onda 2 · depois de E056 · paralelizável com E053, E054, E055, E059
- **Objetivo de negócio:** A resposta ao titular traz tudo o que o sistema guarda sobre ele, não só o cadastro.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** /admin/dsar pede só type 'employees' (`src/pages/admin/DsarRequestsPage.tsx:129`). `RECURSOS_PERMITIDOS` (`exportRules.ts:14-21`) lista activities e violations, que não existem como tabela no retrato de 31/12, e deixa de fora `security_violations`, `screen_captures`, `recording_sessions` e ponto. O ZIP com hash já existe em `src/lib/pacotePericial.ts`.
- **Escopo, fazer:**
  1. Trocar os recursos por tabelas reais e incluir violações, capturas, gravações (metadados), teclas, cliques, ponto e aceites.
  2. Reaproveitar a lista de `lgpdPurge.ts` para que cópia e eliminação cubram as mesmas fontes.
  3. Aceitar type 'completo' e devolver um arquivo por fonte, com contagem.
  4. Na tela, montar o ZIP com gerarZip e `manifest.json` com o SHA-256 de cada arquivo.
- **Escopo, NÃO fazer:** Não incluir dado de outra pessoa nem o texto de terceiros em eventos de colaboração; não criar exportação sem pedido.
- **Arquivos/objetos:** `supabase/functions/export-data/exportRules.ts`, `supabase/functions/export-data/index.ts`, `supabase/functions/export-data/exportRules_test.ts`, `src/pages/admin/DsarRequestsPage.tsx`, `src/lib/pacotePericial.ts`, `src/test/dsar-requests.test.tsx`
- **Checklist de conclusão:**
  - [x] Teste: todo recurso permitido existe em `src/integrations/supabase/types.ts` → 0 faltando
  - [x] `deno test` de `exportRules_test.ts` → 0 falhas
  - [x] Teste: SHA-256 de cada arquivo do ZIP = `manifest.json`
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Pacote do funcionário de teste traz arquivos de violações e capturas além do cadastro
  - [x] Inventário atualizado: RM-0078b → parcial, fecha em E058
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit e republicar export-data anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E058 — Avisar o administrador do pedido do titular e do prazo perto do fim

- **Rastreio:** RM-0078b
- **Onda / ordem:** Onda 2 · depois de E056 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O prazo legal de 15 dias não vence por esquecimento.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O pedido entra em `dsar_requests` com `due_at` de 15 dias, mas o único gatilho da tabela é o de `updated_at`: ninguém recebe aviso, só há um contador em /admin/dsar. A edge send-email-notification já envia pela Resend com chave de serviço.
- **Escopo, fazer:**
  1. Criar a edge dsar-avisos: busca pedidos novos sem aviso e os que vencem em até 3 dias, e envia e-mail aos administradores da empresa.
  2. Migration: coluna de controle do aviso enviado e agendamento de hora em hora com `cron_secrets`, no molde dos jobs atuais.
  3. O e-mail traz tipo do pedido e prazo, sem dado pessoal além do nome.
  4. Testes: pedido novo → 1 aviso; mesma hora de novo → 0; faltando 3 dias → 1 lembrete.
- **Escopo, NÃO fazer:** Não enviar e-mail ao titular nem a outra empresa; não mudar o prazo de 15 dias.
- **Arquivos/objetos:** `supabase/functions/dsar-avisos/index.ts` (novo), `supabase/functions/dsar-avisos/avisoRules.ts` (novo), `supabase/functions/dsar-avisos/avisoRules_test.ts` (novo), `supabase/migrations/AAAAMMDDHHMMSS_dsar_avisos.sql` (novo), `supabase/config.toml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [x] `deno test` de `avisoRules_test.ts` → 3 cenários verdes
  - [x] POST dsar-avisos sem o segredo do cron → 401
  - [x] `node scripts/ci/edge-functions-covered.mjs` → código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Em produção: `select active from cron.job where jobname='dsar-avisos-hourly'` → true, e um pedido de teste gera 1 e-mail ao dono
  - [ ] Inventário atualizado: RM-0078b → resolvido (E058)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** cron.unschedule e remoção da edge, com a coluna mantida.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E059 — Fazer o pedido de aceite de política chegar por e-mail e mostrar quem ficou de fora

- **Rastreio:** LB-0670
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com E054, E055, E057, E063
- **Objetivo de negócio:** A empresa tem prova de que cada funcionário conheceu a política de monitoramento.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D05 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** 'Solicitar aceite' chama só send-push-notification (`src/hooks/usePolicyAckPendings.ts:196`), que depende de o funcionário ter login e aceitar push. Há 2 logins para 8 funcionários, 0 inscrições de push e 0 aceites. employees tem coluna email.
- **Escopo, fazer:**
  1. Na edge, para quem não tem push, enviar e-mail com link individual, assinado e com validade, para ler e aceitar.
  2. Criar a página pública do link, que mostra a política e grava em `policy_acknowledgments` com data e versão.
  3. Na tela, antes do clique, listar quem não tem push nem e-mail, para colher em papel.
  4. Trocar o aviso final por contagem: push, e-mail e sem canal.
- **Escopo, NÃO fazer:** Não disparar para os funcionários reais no teste; usar só o funcionário de teste com e-mail do dono.
- **Arquivos/objetos:** `src/hooks/usePolicyAckPendings.ts`, `src/pages/admin/AcknowledgmentReportPage.tsx`, `supabase/functions/send-push-notification/index.ts`, `supabase/functions/send-push-notification/pushRules_test.ts`, `src/pages/AceitePoliticaPage.tsx` (novo), `src/routes/AppRoutes.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D05, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `deno test` de `pushRules_test.ts`: sem push e com e-mail → 1 envio por e-mail
  - [ ] Teste: link vencido ou alterado → 401 e nenhuma linha gravada
  - [ ] `npx vitest run src/test/policy-ack-pendings.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Aceite do funcionário de teste pelo link → 1 linha em `policy_acknowledgments`
  - [x] Inventário atualizado: LB-0670 → resolvido (E059)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit e republicar a edge; links pendentes deixam de valer.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E060 — Registrar na trilha quem abriu captura ou gravação e quem exportou dado

- **Rastreio:** AT-0051
- **Onda / ordem:** Onda 2 · depois de E056 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Dá para saber quem consultou a tela ou o dado de cada pessoa.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D06 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `audit_logs` recebe só alterações, por gatilho; `docs/AUDIT_TRAIL.md:51-54` declara que consulta e exportação não entram. As telas abrem arquivos por URL assinada em `src/hooks/useScreenshots.ts:94`, `useRecordingSessions.ts:147` e `src/components/LiveViewCard.tsx:55`. Só `service_role` grava em `audit_logs`.
- **Escopo, fazer:**
  1. Migration: função `registrar_acesso`(tipo, id, titular) que grava em `audit_logs` a conta da sessão, sem aceitar outra conta por parâmetro.
  2. Chamar ao abrir captura, gravação e sessão ao vivo, uma vez por abertura.
  3. Em export-data, gravar pedido, titular, fontes e formato entregues.
  4. No AuditTrailPanel, filtro 'Consultas e exportações'; teste SQL e teste das 3 telas.
- **Escopo, NÃO fazer:** Não guardar imagem, texto de tela nem URL assinada na trilha; não registrar rolagem de lista.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_registrar_acesso.sql` (novo), `scripts/sql-tests/registrar-acesso.sql` (novo), `src/hooks/useScreenshots.ts`, `src/hooks/useRecordingSessions.ts`, `src/components/LiveViewCard.tsx`, `supabase/functions/export-data/index.ts`, `src/components/audit/AuditTrailPanel.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D06, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `bash scripts/sql-tests/run.sh` → `registrar-acesso.sql` passa e a cadeia continua íntegra
  - [ ] Teste: abrir 1 captura → 1 chamada a `registrar_acesso`
  - [ ] `deno test` de export-data: cópia entregue → 1 linha em `audit_logs`
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Abrir uma captura de teste → 1 linha nova em `audit_logs` com a conta do administrador
  - [ ] Inventário atualizado: AT-0051 → parcial, fecha em E061
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** DROP FUNCTION na migration inversa e reversão das chamadas; linhas já gravadas ficam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E061 — Trazer entradas e falhas de login para a trilha de auditoria

- **Rastreio:** AT-0051
- **Onda / ordem:** Onda 2 · depois de E060 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O dono vê na mesma tela quem entrou e quem tentou entrar.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D06 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `docs/AUDIT_TRAIL.md:5` diz que login e falha ficam só no Supabase Auth. `login_security_events` (cerca de 10 linhas) recebe apenas aparelho novo. A fonte provável é `auth.audit_log_entries`; ⚠ confirmar em produção se ela é preenchida e se registra falha.
- **Escopo, fazer:**
  1. Só leitura: contar `auth.audit_log_entries` por ação e data nos últimos 30 dias.
  2. Se houver entradas: função agendada por dia que copia login, saída e falha para `login_security_events`, sem repetir.
  3. Se não registrar falha: gravar pelo gancho de verificação de senha do Auth, já ligado, ou declarar o limite na tela.
  4. Leitura das linhas para administrador da empresa e aba 'Entradas' na auditoria; PR aberta até o sim do dono.
- **Escopo, NÃO fazer:** Não copiar senha, token nem e-mail de conta inexistente; não alterar o schema auth.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_trilha_login.sql` (novo), `scripts/sql-tests/trilha-login.sql` (novo), `src/components/audit/AuditTrailPanel.tsx`, `docs/AUDIT_TRAIL.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D06, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `bash scripts/sql-tests/run.sh` → `trilha-login.sql` passa; rodar 2 vezes → mesma contagem
  - [ ] Teste: aba Entradas mostra login e falha simulados
  - [ ] PR traz a contagem por ação medida em produção → sim
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: um login do dono hoje aparece na aba Entradas depois da rotina do dia
  - [ ] Inventário atualizado: AT-0051 → resolvido (E061)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** cron.unschedule e DROP da função; linhas copiadas ficam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E062 — Guardar fora do banco o selo diário da trilha de auditoria

- **Rastreio:** RM-0081
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** A empresa consegue provar em disputa que a trilha não foi alterada depois.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D06 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `audit_logs` já é encadeada por hash (`audit_logs_seal`) e recusa alteração (`audit_logs_worm`). O ROADMAP prometeu cópia externa, que não existe: os 4 buckets são do próprio projeto. `audit_chain_status` já confere a cadeia por dentro. `audit_logs` tem 3 linhas.
- **Escopo, fazer:**
  1. Edge nova que lê o último `chain_seq` e `record_hash` e envia por e-mail ao dono e ao encarregado, 1 vez por dia.
  2. Migration: tabela com data, sequência, hash e resultado do envio, mais o agendamento diário.
  3. Na tela de auditoria, campo para colar o selo recebido e conferir contra a sequência.
  4. Teste: selo certo → confere; 1 caractere trocado → não confere.
- **Escopo, NÃO fazer:** Não publicar o selo em repositório público com dado pessoal; vai só data, sequência e hash.
- **Arquivos/objetos:** `supabase/functions/audit-ancora/index.ts` (novo), `supabase/functions/audit-ancora/ancoraRules_test.ts` (novo), `supabase/migrations/AAAAMMDDHHMMSS_audit_ancora.sql` (novo), `src/components/audit/AuditTrailPanel.tsx`, `supabase/config.toml`
- **Checklist de conclusão:**
  - [ ] Resposta de D06, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `deno test` de `ancoraRules_test.ts` → 0 falhas
  - [ ] POST audit-ancora sem o segredo do cron → 401
  - [ ] `node scripts/ci/edge-functions-covered.mjs` → código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: E-mail do dia traz sequência e hash iguais aos de `select chain_seq, record_hash from audit_logs order by chain_seq desc limit 1`
  - [ ] Inventário atualizado: RM-0081 → resolvido (E062)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** cron.unschedule e remoção da edge; a cadeia do banco não muda.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E063 — Publicar o encarregado, os contratos de dados e os planos de incidente e continuidade

- **Rastreio:** CG-0037
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com E057, E059, E064, E065
- **Objetivo de negócio:** Funcionário e auditor sabem a quem recorrer, e a empresa sabe o que fazer num incidente.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D25 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `docs/COMPLIANCE_GUIDE.md:37-41` lista o que não existe: encarregado, plano de incidente testado, plano de continuidade e pentest. `docs/DATA_PRIVACY.md:47` diz que não há contrato de tratamento (DPA) registrado com Supabase, Vercel e Resend. O termo do agente manda procurar o setor responsável (DPO), sem dizer quem é.
- **Escopo, fazer:**
  1. Com o nome definido pelo dono, publicar cargo e canal de contato em `DATA_PRIVACY.md` (e-mail de função, não pessoal).
  2. Listar os DPAs padrão dos provedores com link e a data em que o dono aceitou cada um.
  3. Reescrever `INCIDENT_RESPONSE.md` e `DISASTER_RECOVERY.md` em 1 página cada: quem decide, passos, prazo de aviso à ANPD.
  4. Atualizar a lista de `COMPLIANCE_GUIDE.md` com o que passou a existir.
- **Escopo, NÃO fazer:** Não aceitar contrato em nome do dono, não inventar nome ou data e não afirmar teste que não houve.
- **Arquivos/objetos:** `docs/DATA_PRIVACY.md`, `docs/COMPLIANCE_GUIDE.md`, `docs/INCIDENT_RESPONSE.md`, `docs/DISASTER_RECOVERY.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D25, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n -i 'encarregado' docs/DATA_PRIVACY.md` → 1 linha ou mais, com canal de contato
  - [ ] `DATA_PRIVACY.md` tem data de aceite do DPA de Supabase, Vercel e Resend → 3 datas
  - [ ] `rg -n 'nao esta' docs/DATA_PRIVACY.md` → 0 linhas sobre DPA
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [x] Inventário atualizado: CG-0037 → resolvido (E063)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter o commit de documentos.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E064 — Impedir que salvar uma política apague desfoque, pausa e intervalo da captura

- **Rastreio:** LB-1079b
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com E057, E059, E063, E065
- **Objetivo de negócio:** A configuração de privacidade da captura de tela não se perde ao editar outra tela.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `monitoring_settings` guarda políticas e chaves do sistema juntas. A tela /admin/monitoring-policies lista tudo sem filtro (`useMonitoringPoliciesPage.ts:93-100`) e o Salvar troca `setting_value` inteiro. Editar `screen_capture` ali apaga enabled, `blur_sensitive` e `interval_minutes`, e a captura volta aos padrões. O "desativar" da mesma tela já mescla do jeito certo.
- **Escopo, fazer:**
  1. Criar a lista de chaves do sistema (`screen_capture`, `keystroke_monitoring`, `mfa_required`, `ip_whitelist_enabled`, `session_timeout_hours`) e tirá-las da listagem.
  2. Recusar a criação de política com nome igual ao de uma chave do sistema.
  3. No updateMutation, ler o valor atual e mesclar antes de gravar, como o deleteMutation já faz.
  4. Testar que salvar preserva as chaves que a tela não conhece.
- **Escopo, NÃO fazer:** Não mudar os controles exibidos nem o agente: isso é do item LB-1079a, pacote A.
- **Arquivos/objetos:** `src/hooks/useMonitoringPoliciesPage.ts`, `src/test/monitoring-policies-page.test.tsx`
- **Checklist de conclusão:**
  - [x] `npx vitest run src/test/monitoring-policies-page.test.tsx` → passa com o caso: `setting_value` {`blur_sensitive`:true, enabled:false} continua com as duas chaves depois de salvar
  - [x] No mesmo teste: lista com `screen_capture` no banco → não aparece na tela
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no site, /admin/monitoring-policies não lista `screen_capture`; `select setting_value from monitoring_settings where setting_key='screen_capture'` igual antes e depois de editar outra política
  - [x] Inventário atualizado: LB-1079b → resolvido (E064)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; nenhum dado é alterado pela publicação.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E065 — Retirar do GitHub os 5 segredos sem uso e registrar a rotação de credenciais

- **Rastreio:** LB-1155a, BD-0208, LB-1155c, PR-0106
- **Onda / ordem:** Onda 2 · depois de E006 · paralelizável com E057, E059, E063, E064
- **Objetivo de negócio:** Só ficam ativas as credenciais em uso, com data de troca registrada.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D29 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `banco.md:197-208` pede o registro da rotação de credenciais com o dono, e o registro não foi feito. Nenhum workflow lê `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_KEY` (`github-ci.md:38`, 54-58).
- **Escopo, fazer:**
  1. Rodar `rg -o "secrets\.[A-Z_]+" .github/workflows` e confirmar que os 5 nomes não aparecem.
  2. Pedir ao dono, em particular, o estado da rotação; se faltar, entregar o passo a passo fora do repositório.
  3. Depois da troca, disparar o workflow Deploy e conferir uma rotina agendada antes de desativar a credencial anterior.
  4. Com o sim do dono, apagar os 5 segredos sem uso.
  5. Registrar só tipo e data em `banco.md:197-208` e `github-ci.md:38`.
- **Escopo, NÃO fazer:** Nunca escrever valor de credencial em arquivo, PR ou conversa. Não desativar a chave antiga antes de provar a nova.
- **Arquivos/objetos:** `docs/agentes/banco.md`, `docs/agentes/github-ci.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D29, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `gh api repos/adm01-debug/Sentinela_V2/actions/secrets --jq .secrets[].name` → sem os 5 nomes
  - [ ] Workflow Deploy disparado depois da rotação → jobs migrate e deploy-functions success
  - [ ] `rg -n "data da troca" docs/agentes/banco.md` → 1 linha ou mais, só com tipo e data
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Em produção: as rotinas agendadas seguem com sucesso depois da troca (`cron-runs.md` do retrato seguinte)
  - [ ] Inventário atualizado: LB-1155a, BD-0208, LB-1155c, PR-0106 → resolvido (E065)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Emitir outra credencial e atualizar o segredo; a revogada não volta.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E066 — Verificar a onda 2 em produção

- **Rastreio:** IDs das etapas E038 a E065 (49 itens, ver a matriz)
- **Onda / ordem:** Onda 2 · depois de E038 a E065 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Entra quem deve, cada controle age de fato e o pedido do titular é atendido.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 2. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E038, E039, E040, E041, E042, E043, E044, E045, E046, E047, E048, E049, E050, E051, E052, E053, E054, E055, E056, E057, E058, E059, E060, E061, E062, E064, E065.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 27 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
