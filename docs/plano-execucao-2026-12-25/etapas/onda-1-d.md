# Onda 1: Verdade na tela, nos guias e no ar (parte 4 de 4)

### E030 — Retirar a tela Detalhe de digitação, que nunca terá registro

- **Rastreio:** PI-0224a, EA-0404, FC-0086
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E027, E028, E031, E032
- **Objetivo de negócio:** O menu deixa de prometer a leitura das teclas digitadas, que o sistema não coleta e não deve coletar.
- **Tipo:** limpeza · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D16 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** /admin/keystrokes lê `keystroke_details` (0 linhas). O agente envia só a contagem (`desktop-agent/src/services/keystroke.ts:84-93`) e nenhuma edge grava a tabela. A tela está no menu (`AppSidebar.tsx:202`), na rota (`AppRoutes.tsx:91` e 577), em `route-names.ts:82` e anunciada em `FUNCIONALIDADES_COMPLETAS.md:86`.
- **Escopo, fazer:**
  1. Apagar página, hook e o teste `keystroke-details.test.tsx`; tirar o item de menu e a entrada de `route-names.ts:82`.
  2. Trocar a rota /admin/keystrokes por redirecionamento para /activities, onde a contagem aparece.
  3. Corrigir `FUNCIONALIDADES_COMPLETAS.md:86` e `AUDITORIA_FUNCIONALIDADES.md:85`: só contagem, nunca o conteúdo digitado.
- **Escopo, NÃO fazer:** Não criar gravador de teclas; não apagar a tabela `keystroke_details` nem tirá-la da exclusão LGPD.
- **Arquivos/objetos:** `src/pages/admin/KeystrokeDetailsPage.tsx`, `src/hooks/useKeystrokeDetailsPage.ts`, `src/test/keystroke-details.test.tsx`, `src/test/route-names.test.ts`, `src/routes/AppRoutes.tsx`, `src/components/AppSidebar.tsx`, `src/constants/route-names.ts`, `docs/FUNCIONALIDADES_COMPLETAS.md`, `docs/AUDITORIA_FUNCIONALIDADES.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D16, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'KeystrokeDetailsPage|useKeystrokeDetailsPage' src` → 0 linhas
  - [ ] `npx vitest run src/test/route-names.test.ts src/test/routes.test.ts` → 0 falhas
  - [ ] `rg -n 'keystroke_details' docs/FUNCIONALIDADES_COMPLETAS.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Abrir /admin/keystrokes leva a /activities e o item sumiu do menu
  - [ ] Inventário atualizado: PI-0224a, EA-0404, FC-0086 → resolvido (E030)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E031 — Retirar o modo oculto do agente, que esconde o indicador citado no termo

- **Rastreio:** LB-2427c, EA-0405c
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E029, E030, E032, E033
- **Objetivo de negócio:** A pessoa gravada vê sempre o indicador que o termo dela promete.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D05 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** enableStealth() destrói o ícone da bandeja e esconde a janela (`desktop-agent/src/main.ts:362-373`), por atalho (`config.ts:50`) ou IPC (`main.ts:656-684`). O termo afirma que o indicador na bandeja informa a gravação (`recordingConsent.ts:33`). O README anuncia o modo (`desktop-agent/README.md:14` e 73).
- **Escopo, fazer:**
  1. Com a retirada aprovada, remover atalho global, handlers toggle, verify e set-stealth-password, funções e chaves stealth do store.
  2. Remover os 4 métodos correspondentes de `preload.ts:6-9` e 75 e o que a janela usar deles.
  3. Ao iniciar, ignorar stealthMode salvo e criar sempre a bandeja.
  4. Se o dono mantiver o modo: em enableStealth() parar o ScreenRecorder e a sessão ao vivo e recusar as duas enquanto ele durar, com teste.
  5. Ajustar `README.md:14` e 73 do agente.
- **Escopo, NÃO fazer:** Não mexer em captura, teclas ou envio; só no modo oculto e no indicador.
- **Arquivos/objetos:** `desktop-agent/src/main.ts`, `desktop-agent/src/preload.ts`, `desktop-agent/src/config.ts`, `desktop-agent/README.md`, `desktop-agent/src/services/modoOculto.test.ts` (novo, só se mantiver)
- **Checklist de conclusão:**
  - [ ] Resposta de D05, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n -i 'stealth' desktop-agent/src desktop-agent/README.md` → 0 linhas (se retirar)
  - [ ] `cd desktop-agent && npm run typecheck` → código 0
  - [ ] Teste: modo oculto ligado e gravação pedida → gravação não inicia (se mantiver)
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no agente instalado, Ctrl+Shift+Alt+S não esconde o ícone da bandeja
  - [ ] Inventário atualizado: LB-2427c, EA-0405c → resolvido (E031)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e publicar o instalador anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E032 — Esconder o seletor de 6 idiomas e fixar a interface em português

- **Rastreio:** LB-1965, PI-0227, EA-0360, IT-0003
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E030, E031, E033, E035
- **Objetivo de negócio:** A tela deixa de oferecer idiomas que não entrega.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D26 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O cabeçalho oferece 6 idiomas (`src/components/Header.tsx:446`), mas cada um tem 178 textos e só 8 das 128 páginas usam tradução (`docs/I18N.md:9-20`). Quem escolhe inglês vê o menu em inglês e o resto em português. O idioma salvo no navegador é lido em `src/i18n/index.ts`. `docs/ROADMAP_2026.md:159` marca "atingido".
- **Escopo, fazer:**
  1. Retirar `<LanguageSwitcher />` e o import de `Header.tsx` (linhas 44 e 446).
  2. Em `src/i18n/index.ts`, iniciar sempre em pt-BR e ignorar o valor salvo em "preferred-language".
  3. Manter `LanguageSwitcher.tsx` e os 6 arquivos de tradução; registrar o componente em `scripts/ci/orphan-baseline.json` se a guarda acusar.
  4. Ajustar `language-switcher.test.tsx` e `Settings.test.tsx`; criar o caso "preferred-language=en-US abre em português".
  5. Em `docs/I18N.md` e `ROADMAP_2026.md:159,163`, escrever: interface só em português, com a cobertura real.
- **Escopo, NÃO fazer:** Não apagar os arquivos de tradução nem traduzir telas.
- **Arquivos/objetos:** `src/components/Header.tsx`, `src/i18n/index.ts`, `src/test/language-switcher.test.tsx`, `src/pages/__tests__/Settings.test.tsx`, `docs/I18N.md`, `docs/ROADMAP_2026.md`, `scripts/ci/orphan-baseline.json`
- **Checklist de conclusão:**
  - [ ] Resposta de D26, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'LanguageSwitcher' src/components/Header.tsx` → 0 linhas
  - [ ] `npx vitest run src/test/language-switcher.test.tsx src/test/i18n.test.ts` → passa, com o caso preferred-language=en-US em português
  - [ ] `rg -n '6 atingido' docs/ROADMAP_2026.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no site, com localStorage preferred-language=en-US, o painel abre em português e o cabeçalho não tem seletor de idioma
  - [ ] Inventário atualizado: LB-1965, PI-0227, EA-0360, IT-0003 → resolvido (E032)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; os arquivos de tradução continuam no repositório.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E033 — Renomear "IA" para "Análise automática" nas telas que usam só regras

- **Rastreio:** EA-0451
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E031, E032, E035, E036
- **Objetivo de negócio:** Quem decide pelos relatórios sabe que são regras e estatística, não um modelo de IA.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D40 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** analyze-activity, generate-insights, smart-recommendations e trend-forecasting calculam por regra e estatística; só ocr-screenshot chama um modelo (`index.ts:222`), e está sem chave. As telas dizem "IA" em `AIAnalysisPage.tsx:87-88`, `AIInsightsPanel.tsx:32`, `useAIAnalysisPage.ts:193`, `useDashboardLayout.ts:37` e `route-names.ts:45-46`.
- **Escopo, fazer:**
  1. Trocar por "Análise automática", "Recomendações automáticas" e "Sinais da análise automática" nos 5 arquivos citados.
  2. Trocar o texto de nav.aiAnalysis em `src/i18n/locales/pt.json:63` e o equivalente nos outros 5 idiomas.
  3. Pôr na descrição de /ai-analysis: "Cálculo por regras e estatística sobre os dados coletados".
  4. Ajustar `ai-analysis-page.test.tsx`, `ai-insights.test.tsx` e `route-names.test.ts` aos nomes novos.
- **Escopo, NÃO fazer:** Não mudar rotas, nomes de arquivo nem cálculo. Não ligar modelo pago. "IA" segue no custo do FinOps, que mede o OCR.
- **Arquivos/objetos:** `src/pages/AIAnalysisPage.tsx`, `src/components/AIInsightsPanel.tsx`, `src/hooks/useAIAnalysisPage.ts`, `src/hooks/useDashboardLayout.ts`, `src/constants/route-names.ts`, `src/i18n/locales/pt.json`, `src/test/ai-analysis-page.test.tsx`, `src/test/ai-insights.test.tsx`, `src/test/route-names.test.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D40, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n -i 'inteligência artificial|Insights d[ea] IA|Análise (com )?IA|análise de IA' src --glob '!**/*.test.*'` → 0 linhas
  - [ ] `npx vitest run src/test/ai-analysis-page.test.tsx src/test/ai-insights.test.tsx src/test/route-names.test.ts` → passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no site, o menu e o título de /ai-analysis mostram "Análise automática"
  - [ ] Inventário atualizado: EA-0451 → resolvido (E033)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; é só texto.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E034 — Mostrar a região real dos dados e retirar a escolha que não tem efeito

- **Rastreio:** LB-1963, EA-0637, RM-0100a, RM-0100b
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E029, E031, E035, E036
- **Objetivo de negócio:** A tela diz onde o dado está de verdade, sem prometer residência no Brasil ou na Europa.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D27 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** /admin/finops deixa escolher região (BR, US, EU), mas todo arquivo vai para o mesmo projeto, em us-east-1: nada chama `resolve_storage_region`. O aviso diz "O roteamento de uploads usa a nova região" (`useFinops.ts:170`). Salvar também falha: o upsert (`useFinops.ts:155-165`) não casa com o índice da migration 20261203223000:56. `company_regions` tem 0 linhas.
- **Escopo, fazer:**
  1. Em `FinopsPage.tsx`, trocar o formulário por texto fixo: "Dados guardados nos Estados Unidos (us-east-1). Troca de região não disponível.".
  2. Retirar saveRegion e removeRegion de `useFinops.ts`; com isso o erro de gravação deixa de existir, sem migration.
  3. Trocar o título e a rota em `route-names.ts:64` para "Custos e local dos dados".
  4. Corrigir `docs/ROADMAP_2026.md:100,157` e `GAP_ANALYSIS_ENTERPRISE.md:60,77`: multirregião não atendida.
  5. Ajustar `multiregion-finops-wiring.test.ts` para provar que a tela não oferece a troca.
- **Escopo, NÃO fazer:** Não criar segundo projeto, não mover dado e não apagar tabela ou função (isso é do pacote de banco, PI-0179).
- **Arquivos/objetos:** `src/pages/admin/FinopsPage.tsx`, `src/hooks/useFinops.ts`, `src/constants/route-names.ts`, `src/test/multiregion-finops-wiring.test.ts`, `docs/ROADMAP_2026.md`, `docs/GAP_ANALYSIS_ENTERPRISE.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D27, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'roteamento de uploads usa|saveRegion' src --glob '!**/*.test.*'` → 0 linhas
  - [ ] `npx vitest run src/test/multiregion-finops-wiring.test.ts` → passa, com o caso "sem seletor de região"
  - [ ] `rg -n '✅ Multi-region' docs/GAP_ANALYSIS_ENTERPRISE.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /admin/finops no site mostra "us-east-1" e não tem botão de salvar região
  - [ ] Inventário atualizado: LB-1963, EA-0637, RM-0100a, RM-0100b → resolvido (E034)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; nenhuma linha do banco é tocada.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E035 — Usar um único endereço oficial de produção no site, no login, no CI e nos documentos

- **Rastreio:** LB-0085, RK-0010
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E031, E032, E033, E034
- **Objetivo de negócio:** Links de convite e de senha, medições e documentos apontam todos para o site que está no ar.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D35 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O login usa sentinela-v2-promo-brindes-2027.vercel.app (`site_url` do Auth). Usam sentinela-v2.vercel.app: `index.html:13`, `deploy.yml:266`, `performance.yml:26`, `admin-invite-user/index.ts:104`, `send-password-reset/mailRules.ts:9`, `RUNBOOK.md:10` e `INCIDENT_RESPONSE.md:10`. Os documentos dão esse endereço como fora do ar (503) desde 14/12.
- **Escopo, fazer:**
  1. Medir os dois endereços com curl -sI e registrar a escolha do dono em `docs/agentes/deploy-infra.md:16`.
  2. Trocar o endereço em `index.html:13`, nos 2 workflows, no padrão das 2 edges e em `mailRules_test.ts`.
  3. Conferir no painel que o segredo `SITE_URL` das edges e o `site_url` do Auth são o endereço escolhido.
  4. Trocar em `RUNBOOK.md:10`, `INCIDENT_RESPONSE.md:10`, `github-ci.md:12` e 149 e `AGENTS.md:39`.
  5. Criar teste que falha se `index.html`, workflows ou edges citarem outro endereço .vercel.app do projeto.
- **Escopo, NÃO fazer:** Não apagar o endereço antigo da lista de retorno do Auth: convites e links já enviados podem usá-lo.
- **Arquivos/objetos:** `index.html`, `.github/workflows/deploy.yml`, `.github/workflows/performance.yml`, `supabase/functions/admin-invite-user/index.ts`, `supabase/functions/send-password-reset/mailRules.ts`, `supabase/functions/send-password-reset/mailRules_test.ts`, `docs/agentes/deploy-infra.md`, `docs/RUNBOOK.md`, `docs/INCIDENT_RESPONSE.md`, `src/test/endereco-oficial.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] Resposta de D35, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `curl -sI <endereço oficial>` → 200
  - [ ] `npx vitest run src/test/endereco-oficial.test.ts` → verde; com outro endereço em `index.html` → vermelho
  - [ ] `deno test supabase/functions/send-password-reset/mailRules_test.ts` → 0 falhas
  - [ ] `POST de recuperação de senha de um usuário de teste` → link do e-mail começa com o endereço oficial
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: o link de recuperação de senha abre no endereço oficial, com resposta 200
  - [ ] Inventário atualizado: LB-0085, RK-0010 → resolvido (E035)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; os dois endereços continuam aceitos pelo Auth.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E036 — Avisar em até 5 minutos quando site ou API cair e tirar do SLA o que ninguém mede

- **Rastreio:** LB-1973, MT-0039, SL-0019
- **Onda / ordem:** Onda 1 · depois de E006, E035 · paralelizável com E031, E032, E033, E034
- **Objetivo de negócio:** O dono sabe da queda antes do usuário, e nenhum documento promete 99,99% sem medição.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D31 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A edge health-check responde 503 quando algo cai, mas nada externo a consulta (`docs/MONITORING.md:37-40`). As quedas de 14 e 24/12 foram vistas por acaso. `docs/SLA.md:17-21`, 42-44, 50-61, 87-92 e 105 promete 99,99%, telefone 24/7, crédito e página status.sentinela.app que não existem.
- **Escopo, fazer:**
  1. Criar 2 vigias gratuitos fora da Vercel e do Supabase, a cada 5 min: endereço oficial e health-check, com aviso no e-mail do dono.
  2. Testar o aviso com um vigia temporário apontado para um endereço que responde 503.
  3. Registrar em `MONITORING.md` qual serviço, o que ele olha, quem recebe e como pausar.
  4. Aplicar a decisão ao `SLA.md`: remover, ou reduzir a metas internas sem crédito, telefone nem página de status.
  5. Tirar os links quebrados para `SLA.md`, se ele sair.
- **Escopo, NÃO fazer:** Não usar `pg_cron` nem GitHub Actions como único vigia: eles caem junto ou atrasam. Não publicar número de disponibilidade.
- **Arquivos/objetos:** `docs/MONITORING.md`, `docs/SLA.md`, `docs/RUNBOOK.md`, `supabase/functions/health-check/index.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D31, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Painel do vigia → 2 monitores UP, com intervalo de 5 min
  - [ ] Vigia temporário em endereço que devolve 503 → e-mail recebido em até 10 min
  - [ ] Test ! -f `docs/SLA.md`, ou rg -c '99\.9|24/7|status\.sentinela' `docs/SLA.md` → nenhuma linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: o histórico do vigia externo mostra o site e a health-check no ar nas últimas 24 h
  - [ ] Inventário atualizado: LB-1973, MT-0039, SL-0019 → resolvido (E036)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Apagar os 2 monitores e reverter a PR de documentos.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E037 — Verificar a onda 1 em produção

- **Rastreio:** IDs das etapas E006 a E036 (108 itens, ver a matriz)
- **Onda / ordem:** Onda 1 · depois de E006 a E036 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O que a tela, o termo e os guias dizem passa a ser verdade, e o site volta a receber publicações.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 1. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E006, E012, E013, E014, E015, E016, E017, E018, E019, E020, E021, E022, E023, E024, E025, E026, E027, E029, E030, E031, E032, E033, E034, E035, E036.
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

## E037 - Verificacao da onda 1 (31/12/2026)

> Leitura apenas. Resultado: **25 de 25 etapas com ? (nao verificaveis em producao hoje)**. Motivo comum: o coordenador barrou PR nova
> (Sentinela com mais de 20 abertas, ordem 10344) e a trava de banco esta ligada; as entregas estao em ramos enviados sem PR. Alem disso
> o site oficial e o antigo respondem 503 `DEPLOYMENT_PAUSED` (Vercel pausada por ordem do dono) - medido com `curl -sI` em 31/12/2026.
> A edge `health-check` (projeto Supabase `jgnmwvzephsozsqmcpzb`) respondeu **200** `{"status":"healthy"}`.

| Etapa | Resultado | Evidencia |
| --- | --- | --- |
| E006 | ? | D35/E035: site oficial e antigo respondem 503 DEPLOYMENT_PAUSED (medido 31/12, Vercel pausada por ordem do dono); nada publicado |
| E012 | ? | codigo so no ramo copilot/fix-e012 (sem PR); nao ha deploy para conferir |
| E013 | ? | codigo so no ramo copilot/fix-e013 (sem PR); nao ha deploy para conferir |
| E014 | ? | codigo so no ramo copilot/fix-e014 (sem PR); nao ha deploy para conferir |
| E015 | ? | codigo so no ramo copilot/fix-e015 (sem PR); nao ha deploy para conferir |
| E016 | ? | codigo so no ramo copilot/fix-e016 (sem PR); nao ha deploy para conferir |
| E017 | ? | codigo so no ramo copilot/fix-e017 (sem PR); nao ha deploy para conferir |
| E018 | ? | codigo so no ramo copilot/fix-e018 (sem PR); nao ha deploy para conferir |
| E019 | ? | codigo so no ramo copilot/fix-e019 (sem PR); nao ha deploy para conferir |
| E020 | ? | PRs #1106/#1107 abertas (entrada automatica de banco desligada pela trava 30973760); nao mergeadas |
| E021 | ? | ramo copilot/fix-e021 sem PR; nao ha deploy para conferir |
| E022 | ? | ramo copilot/fix-e022 sem PR; nao ha deploy para conferir |
| E023 | ? | ramo copilot/fix-e023 sem PR; nao ha deploy para conferir |
| E024 | ? | ramo copilot/fix-e024 sem PR; nao ha deploy para conferir |
| E025 | ? | ramo copilot/fix-e025 sem PR; nao ha deploy para conferir |
| E026 | ? | ramo copilot/fix-e026 sem PR; nao ha deploy para conferir |
| E027 | ? | ramo copilot/fix-e027 sem PR; nao ha deploy para conferir |
| E029 | ? | ramo copilot/fix-e029-regras-honestas-261231-2000 (commit 8d1eca799) sem PR; nao ha deploy para conferir |
| E030 | ? | ramo copilot/fix-e030-sem-detalhe-teclas-261231-2110 (commit 4a52ff1aa) sem PR; nao ha deploy para conferir |
| E031 | ? | ramo copilot/fix-e031-modo-oculto-261231-2150 (commit 22862c258) sem PR; nao ha deploy para conferir |
| E032 | ? | PR #1097/#1098 abertas; nao mergeadas |
| E033 | ? | PR #1097/#1098 abertas; nao mergeadas |
| E034 | ? | ramo copilot/fix-e034-regiao-real-dados-261231-2240 (commit 25ce759f9) sem PR; nao ha deploy para conferir |
| E035 | ? | D35/E035: ramo copilot/fix-e035-endereco-oficial-261232-0010 (commit e5c4e72c7) sem PR e E035 e R3 (aprovacao humana pendente); site oficial 503 |
| E036 | ? | D31/E036: ramo copilot/fix-e036-vigia-e-sla-261232-0040 (commit 67e0cdf87) sem PR e E036 e R3 (vigia externo nao criado); health-check responde 200 healthy (medido 31/12) |
