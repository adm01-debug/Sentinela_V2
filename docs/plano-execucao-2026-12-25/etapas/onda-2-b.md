# Onda 2: Acesso e privacidade (parte 2 de 3)

### E047 — Levar a exigência do segundo fator às gravações administrativas do banco

- **Rastreio:** LB-0815
- **Onda / ordem:** Onda 2 · depois de E040, E046 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** A proteção escolhida pelo dono vale também para gravação de papéis e configurações.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D17 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A etapa anterior liga a chave na tela. As regras do banco são a barreira final do sistema (`docs/agentes/regras-dominio.md:14`). Alvo: gravação em `user_roles`, `role_permissions`, roles, `app_config` e `monitoring_settings`. O nível da sessão vem de auth.jwt()->>'aal'.
- **Escopo, fazer:**
  1. Migration: função que devolve verdadeiro se `mfa_required` estiver desligado ou se a sessão tiver aal2.
  2. Políticas RESTRICTIVE de INSERT, UPDATE e DELETE nas 5 tabelas usando a função; `service_role` fica de fora.
  3. Teste em scripts/sql-tests: chave ligada com aal1 → recusa; aal2 → grava; chave desligada → grava.
  4. Abrir a PR com o rollback no corpo; mergear só com o sim do dono e com o fator dele cadastrado.
- **Escopo, NÃO fazer:** Não aplicar a leitura nem a tabelas do agente; não mergear sem prova de que o dono entra com aal2.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_segundo_fator_gravacao_admin.sql` (novo), `scripts/sql-tests/segundo-fator-admin.sql` (novo), `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D17, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `bash scripts/sql-tests/run.sh` → `segundo-fator-admin.sql` passa
  - [ ] `select count(*) from pg_policies where permissive='RESTRICTIVE' and tablename in ('user_roles','role_permissions','roles','app_config','monitoring_settings')` → 15
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Em produção: Administrador com fator altera um papel de teste e a gravação conclui
  - [ ] Inventário atualizado: LB-0815 → parcial, fecha em E049
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** DROP POLICY das 15 políticas e da função, em migration pronta na PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E048 — Ligar manutenção e tempo de sessão e retirar os campos sem efeito

- **Rastreio:** LB-0184, EA-0383, SC-0052, LB-0815
- **Onda / ordem:** Onda 2 · depois de E046 · paralelizável com E043, E044, E051, E052
- **Objetivo de negócio:** Toda opção salva em Configurações muda o sistema de verdade.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** /admin/app-config grava `app_config` e só features é usado fora da tela. O cartão diz 'usuários bloqueados' (`src/pages/admin/AppConfigPage.tsx:105`) sem fechar o sistema. O tempo de sessão é fixo em 15 min (`src/hooks/useSecurity.ts:36`), enquanto o painel de Segurança mostra 24h (`UnifiedSecurityPanel.tsx:414`). `app_config` tem 0 linhas.
- **Escopo, fazer:**
  1. Guarda de manutenção no MainLayout: com `maintenance_mode`, usuário comum vê a mensagem salva e admin segue.
  2. useSecurity usa `session_timeout` de `app_config`, com piso de 5 e padrão de 15 min; o painel de Segurança mostra esse valor.
  3. Retirar da tela IPs permitidos, limite de upload, idiomas e cores; manter as colunas no banco.
  4. Teste de fiação: cada campo visível tem leitor fora da tela; corrigir `docs/SECURITY_AUDIT.md:52`.
- **Escopo, NÃO fazer:** Não criar migration nem apagar colunas; não mexer em features, usado por process-violation-alert.
- **Arquivos/objetos:** `src/pages/admin/AppConfigPage.tsx`, `src/hooks/useAppConfigPage.ts`, `src/hooks/useAppConfig.ts`, `src/hooks/useSecurity.ts`, `src/layouts/MainLayout.tsx`, `src/components/security/UnifiedSecurityPanel.tsx`, `src/test/app-config.test.tsx`, `docs/SECURITY_AUDIT.md`
- **Checklist de conclusão:**
  - [x] Teste: `maintenance_mode`=true e papel user → tela de manutenção; papel admin → app
  - [x] Teste: `session_timeout`=1800 → inatividade em 30 min
  - [x] `rg -n 'allowed-ips|max-upload|primary-color|default-language' src/pages/admin/AppConfigPage.tsx` → 0 linhas
  - [x] `npx vitest run src/test/app-config.test.tsx` → 0 falhas
  - [x] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [x] Vercel: deploy de produção READY no commit do merge → id registrado
  - [x] Em produção: Com manutenção ligada por 1 minuto, conta comum vê a mensagem e a do dono navega
  - [x] Inventário atualizado: LB-0184, EA-0383, SC-0052 → resolvido (E048)
  - [x] Inventário atualizado: LB-0815 → parcial, fecha em E049
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Desligar `maintenance_mode` e reverter o commit.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E049 — Aplicar o bloqueio de IP às entradas externas e dizer na tela até onde ele vai

- **Rastreio:** PI-0203, PI-0203b, EA-0382b, LB-0815
- **Onda / ordem:** Onda 2 · depois de E048 · paralelizável com E044, E051, E052, E053
- **Objetivo de negócio:** Quem bloqueia um IP sabe o que foi barrado, e a tela não oferece atalho inexistente.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `_shared/ipGuard.ts` é usado em agent-collector e mobile-collector. O painel (`src/components/BlockedIPsPanel.tsx`) não informa o alcance. A whitelist mostra 'Bypass Autenticação' (`IPWhitelistManager.tsx:184-193` e 435) e o painel tem o interruptor 'Whitelist de IP' (`UnifiedSecurityPanel.tsx:405`), ambos sem leitor. `blocked_ips` tem 0 linhas.
- **Escopo, fazer:**
  1. Chamar ipBloqueado nas edges sem sessão de usuário que recebem escrita: upload-recording-chunk, ingest-file-transfer e ingest-collaboration-event.
  2. No painel, escrever: vale para o envio de dados dos agentes e integrações, não para o login no site.
  3. Remover a chave e o selo de `bypass_auth`, gravar sempre false em `useIPWhitelist.ts` e retirar o interruptor 'Whitelist de IP'.
  4. Teste deno por edge e teste do texto do painel.
- **Escopo, NÃO fazer:** Não bloquear login por IP, não remover colunas e manter a falha aberta do ipGuard quando a RPC falhar.
- **Arquivos/objetos:** `supabase/functions/_shared/ipGuard.ts`, `supabase/functions/upload-recording-chunk/index.ts`, `supabase/functions/ingest-file-transfer/index.ts`, `supabase/functions/ingest-collaboration-event/index.ts`, `src/components/BlockedIPsPanel.tsx`, `src/components/security/IPWhitelistManager.tsx`, `src/hooks/useIPWhitelist.ts`, `src/components/security/UnifiedSecurityPanel.tsx`
- **Checklist de conclusão:**
  - [x] `rg -l 'ipBloqueado' supabase/functions/*/index.ts` → 5 arquivos `index.ts`
  - [x] Teste deno: IP bloqueado → 403; erro da RPC → segue
  - [x] `rg -n 'wl-bypass-auth|ip_whitelist_enabled' src/components` → 0 linhas fora de teste
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Com um IP de teste bloqueado, POST em upload-recording-chunk a partir dele → 403
  - [x] Inventário atualizado: PI-0203, PI-0203b, EA-0382b, LB-0815 → resolvido (E049)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter e republicar as 3 edges; apagar o IP de teste.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E050 — Retirar o painel de geobloqueio e as chaves de VPN, proxy e Tor

- **Rastreio:** PI-0195a, PI-0195c, EA-0382
- **Onda / ordem:** Onda 2 · depois de E018 · paralelizável com E051, E052, E053, E054
- **Objetivo de negócio:** O painel de segurança deixa de mostrar um bloqueio por país que não é aplicado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D02 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** GeoBlockingManager grava `geo_blocking_settings`, mas `is_country_blocked` não tem chamador em edge nenhuma. As chaves de VPN, proxy e Tor (`GeoBlockingManager.tsx:182-184`) não têm detecção, e o texto 'Modo Whitelist Ativo' é fixo (:173). O sistema é de uso interno e o login não passa por essa função.
- **Escopo, fazer:**
  1. Com a retirada aprovada, remover a aba e o componente de `UnifiedSecurityPanel.tsx:335` e `useGeoBlocking.ts`.
  2. Remover o item Geobloqueio de `useCompliance.ts` e o checador `geo_blocking_enabled`, ou marcá-lo como não aplicável.
  3. Ajustar `painel-seguranca.test.tsx` e registrar a decisão em `docs/SECURITY_AUDIT.md`.
  4. Se o dono quiser ligar: medir em edge de teste qual cabeçalho traz o país antes de escrever o bloqueio.
- **Escopo, NÃO fazer:** Não apagar tabelas nem funções do banco aqui; a remoção de função sem uso é a etapa de PI-0179.
- **Arquivos/objetos:** `src/components/security/GeoBlockingManager.tsx`, `src/hooks/useGeoBlocking.ts`, `src/components/security/UnifiedSecurityPanel.tsx`, `src/hooks/useCompliance.ts`, `src/hooks/useComplianceFrameworks.ts`, `src/components/security/__tests__/painel-seguranca.test.tsx`, `docs/SECURITY_AUDIT.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D02, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'GeoBlockingManager|useGeoBlocking|block-vpn|block-tor' src` → 0 linhas
  - [ ] `npx vitest run src/components/security/__tests__/painel-seguranca.test.tsx` → 0 falhas
  - [ ] `npm run type-check` → código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o painel de segurança abre sem a aba de geobloqueio
  - [ ] Inventário atualizado: PI-0195a, PI-0195c, EA-0382 → resolvido (E050)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; as configurações salvas continuam no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E051 — Avisar login em aparelho novo e encerrar de fato as outras sessões

- **Rastreio:** EA-0385, AU-0044
- **Onda / ordem:** Onda 2 · depois de E006 · paralelizável com E048, E049, E050, E053
- **Objetivo de negócio:** O usuário é avisado de acesso novo e consegue derrubar um aparelho perdido.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** checkAndRegisterDevice (`src/hooks/useDeviceDetection.ts:73`) grava o aparelho e chama notify-new-device, mas nada no login o usa; `user_known_devices` tem 0 linhas. Em `useSessionManager.ts:133-172`, encerrar só apaga a linha de `user_sessions`, e o painel avisa essa limitação (`SessionDevicesPanel.tsx:54-60`).
- **Escopo, fazer:**
  1. Chamar checkAndRegisterDevice uma vez após login confirmado, em `useAuthPage.ts`, sem segurar a entrada se falhar.
  2. Trocar a consulta a api.ipify.org pelo IP que a edge notify-new-device recebe.
  3. Em 'Encerrar os outros', chamar supabase.auth.signOut({ scope: 'others' }) antes de apagar as linhas.
  4. Trocar o botão individual por 'Remover da lista' e corrigir `docs/AUTHENTICATION.md:44`.
  5. Testes: aparelho novo gera 1 registro, o mesmo aparelho não repete, e o signOut é chamado com scope others.
- **Escopo, NÃO fazer:** Não encerrar a sessão atual nem bloquear login por aparelho desconhecido; é só aviso.
- **Arquivos/objetos:** `src/hooks/useDeviceDetection.ts`, `src/hooks/useAuthPage.ts`, `supabase/functions/notify-new-device/index.ts`, `src/hooks/useSessionManager.ts`, `src/components/security/SessionDevicesPanel.tsx`, `src/test/session-devices.test.tsx`, `docs/AUTHENTICATION.md`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/session-devices.test.tsx` → 0 falhas, com o caso scope 'others'
  - [ ] `rg -n 'api.ipify.org' src` → 0 linhas
  - [ ] Teste: segundo login no mesmo navegador → nenhuma linha nova em `user_known_devices`
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Login em navegador novo → 1 linha em `user_known_devices` e 1 em `login_security_events`
  - [ ] Inventário atualizado: EA-0385, AU-0044 → resolvido (E051)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit e republicar notify-new-device anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E052 — Deixar um único fluxo de recuperação de senha

- **Rastreio:** LB-2035
- **Onda / ordem:** Onda 2 · depois de E006 · paralelizável com E049, E050, E053, E054
- **Objetivo de negócio:** Uma correção na recuperação de senha passa a valer para todos os caminhos.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Há dois fluxos ativos: /forgot-password com /reset-password (`src/routes/AppRoutes.tsx:194`) e /auth?mode=forgot com mode=reset (`src/hooks/useAuthPage.ts:257-262`, `src/pages/Auth.tsx:397`), cada um com tela e validação próprias.
- **Escopo, fazer:**
  1. Manter /forgot-password e /reset-password; trocar setMode('forgot') de `Auth.tsx` por link para a rota.
  2. Redirecionar /auth?mode=forgot e /auth?mode=reset para as rotas novas, preservando o fragmento do link do e-mail.
  3. Remover forgotMutation e resetMutation de `useAuthPage.ts` e os ramos de tela correspondentes.
  4. Cobrir os redirecionamentos em `e2e/forgot-password.spec.ts`.
- **Escopo, NÃO fazer:** Não mudar o e-mail enviado nem a regra de senha; não pôr GuestGuard em /reset-password.
- **Arquivos/objetos:** `src/pages/Auth.tsx`, `src/hooks/useAuthPage.ts`, `src/routes/AppRoutes.tsx`, `e2e/forgot-password.spec.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n 'forgotMutation|resetMutation' src/hooks/useAuthPage.ts` → 0 linhas
  - [ ] E2e: abrir /auth?mode=forgot → URL final /forgot-password
  - [ ] E2e: /auth?mode=reset#`access_token`=x → /reset-password com o fragmento
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /auth, Esqueceu a senha abre /forgot-password e o link do e-mail abre /reset-password
  - [ ] Inventário atualizado: LB-2035 → resolvido (E052)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; links já enviados seguem válidos nos dois formatos.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E053 — Corrigir a consulta que impede a eliminação de dados do titular

- **Rastreio:** DP-0024
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com E049, E050, E051, E052
- **Objetivo de negócio:** A empresa volta a conseguir atender o pedido de eliminação da LGPD pelo sistema.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `supabase/functions/delete-user-data/index.ts:93` pede `employees.full_name`, coluna que não existe na tabela (15 colunas em `employees.md`). Pela leitura do código, a resposta é 500, inclusive na prévia. O teste não percebe porque `behavior_test.ts:41` usa um funcionário falso com `full_name`.
- **Escopo, fazer:**
  1. Trocar o select para id, name, `company_id` e tirar `full_name` do tipo e da linha 115.
  2. Ajustar o banco falso do teste para as colunas reais e fazê-lo recusar coluna desconhecida.
  3. Criar em produção um funcionário de teste, rodar a prévia (`dry_run`) e registrar a contagem por tabela.
- **Escopo, NÃO fazer:** Não executar exclusão real em produção; só `dry_run`, e só no funcionário de teste.
- **Arquivos/objetos:** `supabase/functions/delete-user-data/index.ts`, `supabase/functions/delete-user-data/behavior_test.ts`, `supabase/functions/delete-user-data/test_stubs/db.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n 'full_name' supabase/functions/delete-user-data` → 0 linhas
  - [ ] `deno test` de `behavior_test.ts` → 0 falhas
  - [ ] Teste: coluna inexistente no select → banco falso devolve erro
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: POST delete-user-data com `dry_run` e o funcionário de teste → 200 com counts preenchido
  - [ ] Inventário atualizado: DP-0024 → resolvido (E053)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter e republicar a edge anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E054 — Completar a lista de tabelas da eliminação do titular

- **Rastreio:** PD-0069, DP-0024b
- **Onda / ordem:** Onda 2 · depois de E053 · paralelizável com E050, E051, E052, E057
- **Objetivo de negócio:** O titular que pede eliminação recebe uma resposta completa do que saiu e do que ficou.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D18 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `supabase/functions/_shared/lgpdPurge.ts:39` e 60 citam `_arquivo_*`, mas as tabelas se chamam `arquivo_*` e são puladas. Faltam `coaching_nudges`, `collaboration_events` (nome no array participants), `forensic_cases` e `attrition_risk_snapshots`. Hoje as três primeiras têm 0 linhas; ⚠ confirmar a quarta.
- **Escopo, fazer:**
  1. Corrigir os 2 nomes e incluir `coaching_nudges` e `attrition_risk_snapshots` na lista por `employee_id` (⚠ conferir a coluna).
  2. `collaboration_events`: tirar o nome do titular do array participants, sem apagar o evento dos outros.
  3. `forensic_cases` em `RETIDAS_POR_LEI`, com motivo, conforme a decisão do dono.
  4. Teste que lê `types.ts`, mais as 3 tabelas forenses ausentes dele, e falha se tabela com `employee_*` não estiver em lista nenhuma.
- **Escopo, NÃO fazer:** Não rodar eliminação real, não religar rotina de descarte e não tirar ponto e auditoria das retidas.
- **Arquivos/objetos:** `supabase/functions/_shared/lgpdPurge.ts`, `supabase/functions/_shared/lgpdPurge_test.ts`, `supabase/functions/delete-user-data/index.ts`, `supabase/functions/delete-user-data/behavior_test.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D18, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `deno test` de `lgpdPurge_test.ts` → 0 falhas, com o teste de cobertura novo
  - [ ] `rg -n '"_arquivo_' supabase/functions/_shared/lgpdPurge.ts` → 0 linhas
  - [ ] Teste: evento com 2 participantes → sobra só o outro nome
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: `dry_run` do funcionário de teste → nenhuma tabela marcada como skipped e `forensic_cases` em retained
  - [ ] Inventário atualizado: PD-0069 → resolvido (E054)
  - [ ] Inventário atualizado: DP-0024b → parcial, fecha em E055
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter e republicar delete-user-data; sem exclusão real, nada a restaurar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E055 — Incluir imagens e vídeos na eliminação de dados do titular

- **Rastreio:** LB-1021, DP-0024b
- **Onda / ordem:** Onda 2 · depois de E054 · paralelizável com E051, E052, E057, E059
- **Objetivo de negócio:** A resposta de eliminação cobre também as telas e gravações da pessoa.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D18 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** delete-user-data trata só linhas de tabela. As capturas ficam em violation-screenshots (caminho em `screen_captures.capture_url`) e os vídeos em session-recordings (`recording_chunks.storage_path`, que cai em cascata com a sessão). Os caminhos precisam ser lidos antes do delete. `expire-recordings/index.ts:87-95` já remove em lotes de 100.
- **Escopo, fazer:**
  1. Antes do delete, listar `capture_url` das capturas e `storage_path` dos trechos do titular.
  2. No `dry_run`, devolver a contagem de arquivos por bucket.
  3. Na eliminação, remover em lotes de 100 e só apagar as linhas se todos os arquivos saírem; senão, responder falha com o que restou.
  4. Gravar na trilha de auditoria a contagem de arquivos e cobrir com caso de 3 objetos em `behavior_test.ts`.
- **Escopo, NÃO fazer:** Não rodar em produção sem pedido real aprovado; não tocar em arquivo de outro titular nem no bucket backups.
- **Arquivos/objetos:** `supabase/functions/delete-user-data/index.ts`, `supabase/functions/delete-user-data/behavior_test.ts`, `supabase/functions/delete-user-data/test_stubs/db.ts`, `supabase/functions/_shared/lgpdPurge.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D18, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `deno test` de `behavior_test.ts`: 3 objetos do titular → `storage_removidos` = 3 e linhas apagadas
  - [ ] Teste: 1 remoção falha → resposta success=false e linhas mantidas
  - [ ] Teste: `dry_run` → nenhum objeto removido
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: `dry_run` do funcionário de teste com 1 captura → contagem de arquivos igual a 1
  - [ ] Inventário atualizado: LB-1021, DP-0024b → resolvido (E055)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter e republicar a edge; arquivo removido só volta de backup, por isso o sim do dono antes.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E056 — Permitir que o administrador entregue ao titular a cópia dos dados

- **Rastreio:** RM-0078
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O pedido de acesso ou portabilidade pode ser atendido dentro dos 15 dias.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `export-data/index.ts:92` lê o papel em `app_metadata.roles`, que nada preenche: o papel vive em `user_roles`, e a resposta é 403. O pedido criado em `src/hooks/useDsarRequests.ts:117` não leva `company_id` nem `employee_id`, e `exportRules.ts:123` exige empresa igual à do administrador (409). `dsar_requests` tem 0 linhas.
- **Escopo, fazer:**
  1. Na edge, ler `user_roles` como delete-user-data faz e considerar admin só com empresa vinculada.
  2. Migration: gatilho BEFORE INSERT em `dsar_requests` preenche `company_id` pelo vínculo de quem pede e `employee_id` pelo e-mail.
  3. Teste do handler com administrador da empresa, de outra empresa e usuário comum.
  4. Teste SQL do gatilho em `scripts/sql-tests/dsar-requests.sql`; PR aberta até o sim do dono.
- **Escopo, NÃO fazer:** Não afrouxar as travas atuais: só admin da empresa, só com pedido aberto, só dados do titular.
- **Arquivos/objetos:** `supabase/functions/export-data/index.ts`, `supabase/functions/export-data/exportRules_test.ts`, `supabase/functions/export-data/behavior_test.ts` (novo), `supabase/migrations/AAAAMMDDHHMMSS_dsar_preenche_empresa.sql` (novo), `scripts/sql-tests/dsar-requests.sql`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `rg -n 'app_metadata' supabase/functions/export-data` → 0 linhas
  - [ ] `deno test` da edge: admin da empresa → 200; de outra empresa → 409; usuário comum → 403
  - [ ] `bash scripts/sql-tests/run.sh` → `dsar-requests.sql` passa com `company_id` preenchido
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Em produção: Pedido de teste atendido pelo administrador em /admin/dsar → arquivo com 1 linha, a do titular
  - [ ] Inventário atualizado: RM-0078 → resolvido (E056)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** DROP TRIGGER e função na migration inversa; republicar a edge anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
