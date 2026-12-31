# Onda 6: Recursos entregues com elo faltando (parte 3 de 3)

### E147 — Aposentar a tela, a função e o push de celular que esperam um aplicativo inexistente

- **Rastreio:** LB-2248, EA-0403, MO-0003, EA-0550b, LB-2515a, LB-1566
- **Onda / ordem:** Onda 6 · depois de E006, E113 · paralelizável com E145, E146, E148, E149
- **Objetivo de negócio:** Some do sistema a promessa de monitorar celular e o código que nunca teve uso.
- **Tipo:** limpeza · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D09 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `docs/MOBILE_APP.md:3` diz que o aplicativo não existe. Restam a tela /admin/mobile-monitoring (promete aparelhos com o app, `MobileMonitoringPage.tsx:125` e 298), a edge mobile-collector, sem chamador, a flag `mobile_app` e o ramo FCM de send-push-notification (:340), que usa API antiga.
- **Escopo, fazer:**
  1. Remover rota, item de menu, tela, useMobileMonitoringPage, useMobileDevices e a flag `mobile_app`.
  2. Remover a edge mobile-collector, o bloco do `config.toml` e o item do catálogo.
  3. Tirar o ramo FCM de send-push-notification e `FCM_SERVER_KEY` do catálogo de chaves.
  4. Atualizar `docs/MOBILE_APP.md` e `docs/ROADMAP_2026.md` com a decisão e a data.
- **Escopo, NÃO fazer:** Manter as tabelas `mobile_*` (regra de guardar tudo) e não mexer no push do navegador.
- **Arquivos/objetos:** `src/pages/admin/MobileMonitoringPage.tsx`, `src/hooks/useMobileMonitoringPage.ts`, `supabase/functions/mobile-collector/index.ts`, `supabase/functions/send-push-notification/index.ts`, `docs/MOBILE_APP.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D09, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -l 'mobile-collector|mobile_app' src supabase` → vazio, fora de migrations
  - [ ] `rg -n 'FCM_SERVER_KEY|fcm/send' supabase/functions` → vazio
  - [ ] `npx vitest run src/test/app-sidebar-feature-flags.test.tsx` → 0 falhas
  - [ ] `deno test supabase/functions/send-push-notification` → passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /admin/mobile-monitoring mostra página não encontrada e POST em mobile-collector → 404
  - [ ] Inventário atualizado: LB-2248, EA-0403, MO-0003, EA-0550b, LB-2515a, LB-1566 → resolvido (E147)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; o deploy publica a função de novo.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E148 — Corrigir o cartão Tarefas rápidas: sem duplicar tarefa e sem botão que não grava

- **Rastreio:** LB-1251a, LB-1251b
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E146, E147, E149, E150
- **Objetivo de negócio:** A tarefa criada no painel não some nem se repete, e a tela só mostra como feito o que gravou.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** QuickTasksWidget guarda cópia própria da lista com id inventado (linhas 12-17). DashboardQuickTasks compara com o banco (`DashboardOperationalWidgets.tsx:46-72`): no clique seguinte recria a tarefa nova e apaga a gravada. A regra do banco só deixa administrador gravar em tasks, mas o cartão mostra campo, caixa e lixeira a todos, e a falha vai só para o log.
- **Escopo, fazer:**
  1. Tornar o widget controlado: recebe tasks e os callbacks criar, concluir e remover; sem useState da lista.
  2. Remover o diff de handleChange e chamar create, setCompleted e remove de useDashboardTasks direto.
  3. Quando user.isAdmin for falso (useAuth), mostrar a lista só para leitura.
  4. Se a gravação falhar, voltar a lista ao estado do banco e avisar por toast.
- **Escopo, NÃO fazer:** Não abrir permissão de escrita para gestor ou colaborador: por ora é leitura. Não mudar a tabela tasks.
- **Arquivos/objetos:** `src/components/dashboard/QuickTasksWidget.tsx`, `src/components/dashboard/DashboardOperationalWidgets.tsx`, `src/hooks/useDashboardWidgets.ts`, `src/test/dashboard-operational-widgets.test.ts`
- **Checklist de conclusão:**
  - [ ] Teste: criar uma tarefa e concluir outra → 1 insert, 1 update, 0 delete
  - [ ] Teste com isAdmin falso → nenhum campo de nova tarefa nem lixeira
  - [ ] Teste com erro do banco ao concluir → toast e caixa desmarcada
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no painel, `select count(*) from tasks` sobe exatamente 1 depois de criar uma tarefa e concluir outra
  - [ ] Inventário atualizado: LB-1251a, LB-1251b → resolvido (E148)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; não há mudança de banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E149 — Tirar do menu planos, custos, SSO, EDR e a API que não existe

- **Rastreio:** LB-0679, EA-0558, LB-0787, EA-0640, RM-0103, LB-1969, LB-2096, EA-0556
- **Onda / ordem:** Onda 6 · depois de E027 · paralelizável com E147, E148, E150, E151
- **Objetivo de negócio:** O menu mostra só o que a empresa usa; o resto volta por uma chave quando for preciso.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D14, D39, D33 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O sistema atende 1 empresa. Mesmo assim o menu traz Plano e faturamento, Solicitações de plano, FinOps, SSO e EDR, todos sem dado (subscriptions, `finops_monthly_snapshots`, `edr_consoles` e `scim_tokens` = 0), e /docs/api, que descreve uma API não publicada (`openapi.yaml:5-10`). Itens em `AppSidebar.tsx:215-250`. Item com `feature` some quando a flag está desligada.
- **Escopo, fazer:**
  1. Pôr `feature` nos itens de planos (2), FinOps, SSO e EDR, com flags desligadas por padrão e descritas no catálogo de flags; as rotas continuam.
  2. Retirar /docs/api do menu e de `HelpPage.tsx:107-110`; reduzir `ApiDocsPage.tsx` a "Integração disponível hoje".
  3. Apagar `public/openapi.yaml`, que só é citado em `ApiDocsPage.tsx`, e o link para ele.
  4. Renomear "Chaves de API" para "Chaves do agente" no menu, na Ajuda e em `ApiKeysPage.tsx:158`.
  5. Registrar em docs/pendencias a resposta do dono para cada recurso: usar, adiar ou retirar.
- **Escopo, NÃO fazer:** Não apagar tela, tabela ou rota. Não agendar fechamento de custo. O SIEM (menu e rotina) é do item RM-0057, pacote C.
- **Arquivos/objetos:** `src/components/AppSidebar.tsx`, `src/lib/feature-flags/index.ts`, `src/pages/HelpPage.tsx`, `src/pages/ApiDocsPage.tsx`, `src/pages/ApiKeysPage.tsx`, `src/constants/route-names.ts`, `public/openapi.yaml`, `src/test/app-sidebar-feature-flags.test.tsx`, `docs/pendencias/recursos-2027.md` (novo)
- **Checklist de conclusão:**
  - [ ] Resposta de D14, D39, D33, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `npx vitest run src/test/app-sidebar-feature-flags.test.tsx` → passa: sem flags, o menu não tem os 5 itens; com a flag de custos ligada, FinOps aparece
  - [ ] `rg -n '/docs/api' src/components/AppSidebar.tsx src/pages/HelpPage.tsx` → 0 linhas
  - [ ] `rg -n '/api/v1/' src/pages/ApiDocsPage.tsx` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no site, o menu do administrador não mostra faturamento, FinOps, SSO, EDR nem API, e mostra "Chaves do agente"
  - [ ] Inventário atualizado: LB-0679, EA-0558, LB-0787, EA-0640, RM-0103, LB-1969, LB-2096, EA-0556 → resolvido (E149)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Ligar as flags em /admin/feature-flags devolve os itens; ou reverter o commit.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E150 — Marcar o checklist inicial pelo que já existe no banco, não pelo navegador

- **Rastreio:** PI-0228
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E148, E149, E151, E152
- **Objetivo de negócio:** O administrador vê o mesmo progresso em qualquer computador, sem marcar à mão.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O cartão "Comece em 4 passos" guarda o progresso em localStorage "sentinela.onboarding" (`src/components/onboarding/OnboardingChecklist.tsx:51`) e cada passo é marcado com um clique. Em outro computador tudo volta a zero, mesmo com 8 funcionários cadastrados. É usado em `DashboardPage.tsx:261`.
- **Escopo, fazer:**
  1. Criar useOnboardingProgress com 4 contagens: funcionário, chave de agente que já se conectou, jornada e regra de alerta (⚠ confirmar as tabelas nos hooks de cada tela).
  2. Derivar os passos dessas contagens e retirar o botão de marcar à mão.
  3. Guardar no navegador só o "dispensar".
  4. Enquanto carrega ou se a leitura falhar, não mostrar o cartão.
- **Escopo, NÃO fazer:** Não criar tabela nem migration. Não mudar o desenho do cartão.
- **Arquivos/objetos:** `src/components/onboarding/OnboardingChecklist.tsx`, `src/hooks/useOnboardingProgress.ts` (novo), `src/test/onboarding-checklist.test.tsx` (novo)
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/onboarding-checklist.test.tsx` → passa: banco com 1 funcionário e localStorage vazio → passo 1 feito
  - [ ] No mesmo teste: 4 contagens maiores que zero → cartão não aparece
  - [ ] `rg -n 'completed: \[\]' src/components/onboarding/OnboardingChecklist.tsx` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em janela anônima do navegador, o painel abre com "Convidar funcionários" já marcado
  - [ ] Inventário atualizado: PI-0228 → resolvido (E150)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; não há mudança de banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E151 — Tirar o celular desativado da lista e remover hooks de usuário sem tela

- **Rastreio:** OS-0305
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E149, E150, E152, E153
- **Objetivo de negócio:** Celular de quem saiu deixa a lista do dia a dia sem apagar o histórico.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** useDeleteMobileDevice, useUpdateUser e useUser não são chamados por tela nenhuma. Excluir o celular apagaria junto as atividades dele (ON DELETE CASCADE, migration 20251218164131:73), contra a regra de guardar tudo. /admin/mobile-monitoring já desativa o aparelho (`useMobileMonitoringPage.ts:97-108`), mas ele continua na lista.
- **Escopo, fazer:**
  1. Mostrar por padrão só os aparelhos ativos e criar o filtro "Mostrar desativados", com a quantidade.
  2. Aplicar o filtro também na contagem do topo da tela; confirmar que o aparelho reativado volta à lista.
  3. Apagar useDeleteMobileDevice (`useMobileDevices.ts:144`) e useUser e useUpdateUser (`useUsers.ts:101,172`).
  4. Atualizar `docs/auditoria/orfaos-src.md:305-306` com o destino.
- **Escopo, NÃO fazer:** Não excluir celular nem atividade do banco. Não criar edição de nome de outro usuário: exigiria regra nova no banco.
- **Arquivos/objetos:** `src/hooks/useMobileMonitoringPage.ts`, `src/pages/admin/MobileMonitoringPage.tsx`, `src/hooks/useMobileDevices.ts`, `src/hooks/useUsers.ts`, `src/test/mobile-monitoring-filtro.test.tsx` (novo), `docs/auditoria/orfaos-src.md`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/mobile-monitoring-filtro.test.tsx` → passa: aparelho com `is_active` falso só aparece com o filtro ligado
  - [ ] `rg -n 'useDeleteMobileDevice|useUpdateUser\b|useUser\b' src` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /admin/mobile-monitoring, desativar um aparelho o tira da lista e "Mostrar desativados" o traz de volta; `select count(*) from mobile_devices` não muda
  - [ ] Inventário atualizado: OS-0305 → resolvido (E151)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; nenhum dado é apagado.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E152 — Corrigir a gravação do cache para o app abrir sem rede

- **Rastreio:** PW-0431
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E150, E151, E153, E154
- **Objetivo de negócio:** Quem instalou o painel no celular consegue abri-lo quando a rede cai.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O service worker copia a resposta depois de já tê-la devolvido ao navegador (`public/sw-enhanced.js:60-68`): `response.clone()` roda dentro de caches.open().then e pode falhar porque o corpo já foi lido. O erro não aparece em lugar nenhum. A regra de nunca guardar /rest/ e /functions/ está certa e deve continuar.
- **Escopo, fazer:**
  1. Clonar a resposta antes de abrir o cache e só gravar quando response.ok.
  2. Envolver a gravação em event.waitUntil, para o navegador não encerrar antes.
  3. Subir `DYNAMIC_CACHE` para sentinela-dynamic-v3, para descartar o cache antigo.
  4. Criar em `pwa-instalavel.test.ts` um teste que executa o trecho de fetch com resposta de corpo único.
- **Escopo, NÃO fazer:** Não guardar resposta de /rest/ nem de /functions/. Não usar skipWaiting.
- **Arquivos/objetos:** `public/sw-enhanced.js`, `src/test/pwa-instalavel.test.ts`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/pwa-instalavel.test.ts` → passa: a cópia gravada tem corpo e a resposta 404 não é gravada
  - [ ] `rg -n 'sentinela-dynamic-v3' public/sw-enhanced.js` → 1 linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no site, segunda visita com a rede desligada no navegador → os scripts vêm do cache e a tela do sistema aparece
  - [ ] Inventário atualizado: PW-0431 → resolvido (E152)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit e subir a versão do cache para v4.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E153 — Mostrar ao administrador os feedbacks enviados pelo cabeçalho

- **Rastreio:** EA-0517
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E150, E151, E152, E154
- **Objetivo de negócio:** Quem envia nota ou sugestão pelo sistema passa a ser lido por alguém.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O cabeçalho grava nota, categoria e mensagem em `product_feedback` (`src/hooks/useFeedback.ts`, usado em `src/components/Header.tsx`). Nenhuma tela, edge ou rotina lê a tabela; ela tem 0 linhas no retrato de 31/12. A permissão do administrador da empresa para ler já existe (`20261206250000_product_feedback.sql:58-64`).
- **Escopo, fazer:**
  1. Criar useFeedbackList em `useFeedback.ts` com data, nota, categoria e mensagem, do mais novo ao mais antigo.
  2. Mostrar a lista em uma aba da página de administração já existente, com estados de carregando, vazio e erro.
  3. Teste de tela com 2 feedbacks e com lista vazia.
- **Escopo, NÃO fazer:** Não criar tabela, edge nem envio de e-mail. Não mudar permissão do banco.
- **Arquivos/objetos:** `src/hooks/useFeedback.ts`, `src/components/Header.tsx`, `supabase/migrations/20261206250000_product_feedback.sql`, `src/pages/admin` (⚠ confirmar a página que recebe a aba), `src/test/feedback-lista.test.tsx` (novo)
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/feedback-lista.test.tsx` → verde
  - [ ] `rg -l 'product_feedback' src/hooks | xargs rg -c 'select'` → 1 ou mais
  - [ ] Enviar 1 feedback pelo cabeçalho e abrir a lista como administrador → a mensagem aparece
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o administrador vê no site o feedback enviado por outro usuário
  - [ ] Inventário atualizado: EA-0517 → parcial, fecha em E173
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; o envio continua gravando como hoje.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E154 — Conferir se 4 funções do banco sumiram e se a Mineração de processos funciona

- **Rastreio:** LB-1996
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E150, E151, E152, E153
- **Objetivo de negócio:** Saber se a tela de processos está quebrada ou se o erro é só do retrato do banco.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O retrato de 29/12 21:00 deixou de listar `process_funnel`, `process_incident_paths`, `preenche_company_id_do_funcionario` e `set_sensitive_keywords_updated_at`. A tela chama as duas primeiras (`src/hooks/useProcessMining.ts:87` e 103) e gatilhos ativos ainda citam as outras duas (`triggers.md:14` e 65), sinal de que podem existir. `errors.md` está vazio.
- **Escopo, fazer:**
  1. Consultar `pg_proc` em produção, só leitura, pelos 4 nomes, com dono e permissões.
  2. Se as 4 existem: achar em `get_functions` (`snapshot.py:572`) por que ficam de fora e abrir a correção do coletor em PR própria.
  3. Se faltar alguma: identificar quem removeu e abrir PR R3, sem merge, que a recria pela última definição das migrations.
  4. Abrir /admin/process-mining como administrador e anotar a resposta das 2 chamadas.
  5. Registrar o resultado em `docs/agentes/banco.md`.
- **Escopo, NÃO fazer:** Não executar CREATE nem DROP em produção nesta etapa.
- **Arquivos/objetos:** `src/hooks/useProcessMining.ts`, `scripts/supabase_snapshot/snapshot.py`, `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql`, `supabase/migrations/20261125200000_trigger_company_id_automatico.sql`, `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] `select count(*) from pg_proc where proname in (os 4 nomes)` → número registrado; 4 = existem
  - [ ] Chamada `rpc/process_funnel` feita pela tela → 200, ou erro 42883/404 registrado
  - [ ] `docs/agentes/banco.md` → parágrafo com data, resultado e link da PR de correção, se houve
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Em produção: a tela de Mineração de processos carrega sem erro nas duas consultas, ou há PR aberta com a correção
  - [ ] Inventário atualizado: LB-1996 → resolvido (E154)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Nada muda em produção; reverter só o texto do documento.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E155 — Verificar a onda 6 em produção

- **Rastreio:** IDs das etapas E130 a E154 (57 itens, ver a matriz)
- **Onda / ordem:** Onda 6 · depois de E130 a E154 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Cada recurso pronto passa a receber dado e a produzir efeito, ou sai do menu.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 6. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E130, E131, E132, E133, E134, E135, E136, E137, E138, E139, E140, E141, E142, E143, E144, E145, E146, E147, E148, E149, E150, E151, E152, E153, E154.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 25 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
