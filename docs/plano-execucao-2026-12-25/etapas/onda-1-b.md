# Onda 1: Verdade na tela, nos guias e no ar (parte 2 de 4)

### E014 — Deixar em Políticas de Monitoramento só os controles que o agente respeita

- **Rastreio:** LB-0410, LB-1079a, EA-0402e
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E012, E013, E015, E016
- **Objetivo de negócio:** Quem salva uma política passa a ver só opções que mudam a coleta de verdade.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `useMonitoringPoliciesPage.ts:138-190` grava 10 controles (intervalo, horário, aplicativos, sites, local, ocioso, equipes) sob o nome digitado. O agente só recebe as chaves `screen_capture` e `keystroke_monitoring` (`validate-agent-key/index.ts:141`, `agentKeyRules.ts:103-130`). A tela diz 'lida pelo agente instalado' (`MonitoringPoliciesPage.tsx:107`).
- **Escopo, fazer:**
  1. Tirar do formulário e da lista os controles sem leitor: intervalo, aplicativos, sites, local, ocioso, horário e alcance por equipe.
  2. Trocar 'Nova política' por atalho para /admin/screen-capture-privacy (captura) e manter o liga/desliga de teclado em `keystroke_monitoring.enabled`.
  3. Corrigir a frase da linha 107 e a página pública /monitoring-policies para listar só o que é coletado.
  4. Criar teste de contrato: todo campo visível existe em configuracaoDoAgente ou politicaDeCaptura.
- **Escopo, NÃO fazer:** Não apagar linhas de `monitoring_settings`; a perda de dados ao salvar `screen_capture` é o item LB-1079b.
- **Arquivos/objetos:** `src/hooks/useMonitoringPoliciesPage.ts`, `src/pages/admin/MonitoringPoliciesPage.tsx`, `src/pages/MonitoringPoliciesPage.tsx`, `src/test/monitoring-policies-page.test.tsx`, `supabase/functions/validate-agent-key/agentKeyRules.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n 'location_tracking|applies_to|url_tracking' src/pages/admin/MonitoringPoliciesPage.tsx` → 0 linhas
  - [ ] `rg -n 'lida pelo agente' src/pages/admin/MonitoringPoliciesPage.tsx` → 0 linhas
  - [ ] `npx vitest run src/test/monitoring-policies-page.test.tsx` → 0 falhas, com o teste de contrato novo
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /admin/monitoring-policies não há controle de local, sites, horário ou equipe
  - [ ] Inventário atualizado: LB-0410 → parcial, fecha em E094; LB-1079a → parcial, fecha em E094; EA-0402e → parcial, fecha em E094
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E015 — Trocar os botões de baixar o agente por 'instalador ainda não publicado'

- **Rastreio:** LB-2313, TS-0165, DK-0014, EA-0534, DK-0050
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E013, E014, E016, E017
- **Objetivo de negócio:** O administrador para de clicar em um download que não existe e sabe como obter o instalador hoje.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `AgentOnboardingPage.tsx:254-266` oferece .exe, .dmg e .deb em releases.sentinela.app, onde nenhum fluxo publica; o CI só guarda o instalador por 30 dias. O cartão Linux diz '.deb e .rpm disponíveis', mas o .rpm não é gerado. A linha 122 sugere `/AGENT_KEY`=, que o instalador não lê (DA-0013).
- **Escopo, fazer:**
  1. Pôr os três endereços em uma constante única, com valor vazio enquanto não houver publicação.
  2. Sem endereço: desativar o botão e mostrar 'Instalador ainda não publicado; peça ao administrador do sistema'.
  3. Tirar '.rpm' do cartão Linux e 'universal' do cartão macOS.
  4. Na linha 122, trocar o comando com `/AGENT_KEY`= pela instrução de colar a chave na janela do agente.
- **Escopo, NÃO fazer:** Não inventar endereço novo; a publicação é a etapa E087.
- **Arquivos/objetos:** `src/pages/AgentOnboardingPage.tsx`, `src/lib/agentDownloads.ts` (novo), `src/test/agent-onboarding-downloads.test.tsx` (novo)
- **Checklist de conclusão:**
  - [ ] `rg -n 'releases.sentinela.app|AGENT_KEY=' src` → 0 linhas
  - [ ] `npx vitest run src/test/agent-onboarding-downloads.test.tsx` → sem endereço o botão fica desativado; com endereço vira link
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no passo 2 da ativação do agente, os três cartões dizem 'Instalador ainda não publicado'
  - [ ] Inventário atualizado: LB-2313 → parcial, fecha em E088; TS-0165 → parcial, fecha em E087; DK-0014 → parcial, fecha em E088; EA-0534 → parcial, fecha em E088; DK-0050 → parcial, fecha em E089
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E016 — Mostrar transferência como sinalizada, não bloqueada, e só os canais que o agente vê

- **Rastreio:** GA-0017a, EA-0425, LP-0013
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E014, E015, E017, E018
- **Objetivo de negócio:** A empresa deixa de contar como contido um arquivo que já foi copiado.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** vereditoFinal (`dlpTransferRules.ts:134`) devolve blocked quando a política manda bloquear, mas o agente só observa o arquivo já gravado e envia allowed. O filtro e o gráfico listam 7 canais; o agente emite 4: usb, `browser_download`, `cloud_sync` e print (`fileTransferWatcher.ts:192-200`).
- **Escopo, fazer:**
  1. Em vereditoFinal, gravar flagged quando o agente informou allowed, mesmo com política de bloqueio; manter blocked só quando o agente informou blocked.
  2. Em `useFileTransfers.ts`, separar os canais com detector e usar só eles no filtro e no gráfico.
  3. Na tela, escrever que envio pelo navegador, anexo de e-mail e pasta de rede ainda não são detectados.
  4. Corrigir `GAP_ANALYSIS_ENTERPRISE.md:17`, que afirma bloqueio de transferência.
- **Escopo, NÃO fazer:** Não tirar os canais do schema da edge nem do rótulo da tabela; não implementar bloqueio.
- **Arquivos/objetos:** `supabase/functions/ingest-file-transfer/dlpTransferRules.ts`, `supabase/functions/ingest-file-transfer/dlpTransferRules_test.ts`, `src/hooks/useFileTransfers.ts`, `src/pages/admin/FileTransfersPage.tsx`, `src/components/file-transfers/FileTransferCharts.tsx`, `docs/GAP_ANALYSIS_ENTERPRISE.md`, `src/test/file-transfers-channels.test.tsx` (novo)
- **Checklist de conclusão:**
  - [ ] `deno test --allow-env --node-modules-dir=none supabase/functions/ingest-file-transfer/dlpTransferRules_test.ts` → allowed com política block = flagged
  - [ ] `npx vitest run src/test/file-transfers-channels.test.tsx` (novo) → o filtro lista 4 canais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /admin/file-transfers o filtro de canal lista só USB, download, nuvem e impressão
  - [ ] Inventário atualizado: GA-0017a → resolvido (E016)
  - [ ] Inventário atualizado: EA-0425 → parcial, fecha em E101; LP-0013 → parcial, fecha em E101
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; `file_transfers` tem 0 linhas, não há dado a corrigir.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E017 — Mostrar na tela de Retenção que o descarte automático está pausado

- **Rastreio:** LB-0843, LB-1089b, LB-2454b, PI-0343b, RM-0079a, EA-0522
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E015, E016, E018, E019
- **Objetivo de negócio:** O administrador lê o prazo como registro e sabe que hoje nada é apagado sozinho.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** /admin/retention conta 'Tipos com expurgo automático' (`src/pages/admin/RetentionPoliciesPage.tsx:139`) e nomeia expire-recordings como quem aplica (`src/hooks/useRetentionPoliciesPage.ts:59` e 89). O comentário das linhas 12-15 do hook cita rotina diária às 03:40. O cron tem 11 jobs e nenhum descarta dado do titular.
- **Escopo, fazer:**
  1. Criar no hook a constante `EXPURGO_PAUSADO` e, com ela ligada, devolver appliedBy nulo para todos os tipos.
  2. Trocar contador e título da tela por: prazo registrado, descarte automático pausado por decisão da empresa.
  3. Corrigir o comentário das linhas 12-15 do hook e a frase de `docs/agentes/desktop-agent.md:30`.
  4. Atualizar `src/test/retention-policies.test.tsx` com o texto novo e contagem zero.
- **Escopo, NÃO fazer:** Não reagendar rotina de descarte, não apagar as políticas salvas e não tocar no banco.
- **Arquivos/objetos:** `src/hooks/useRetentionPoliciesPage.ts`, `src/pages/admin/RetentionPoliciesPage.tsx`, `src/test/retention-policies.test.tsx`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/retention-policies.test.tsx` → 0 falhas
  - [ ] `rg -n '03:40' src docs/agentes/desktop-agent.md` → 0 linhas
  - [ ] Teste: com `EXPURGO_PAUSADO`, tipos com descarte automático → 0 de 6
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /admin/retention mostra o aviso de descarte pausado e nenhum tipo como automático
  - [ ] Inventário atualizado: LB-0843, LB-1089b, PI-0343b, RM-0079a → resolvido (E017)
  - [ ] Inventário atualizado: LB-2454b → parcial, fecha em E018; EA-0522 → parcial, fecha em E018
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; só texto e contagem da tela mudam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E018 — Fazer conformidade e nota de segurança contarem só controle que age

- **Rastreio:** RM-0153, PI-0195b, EA-0628, EA-0522, LB-2454b, EA-0382c, PQ-0383
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E016, E017, E019, E020
- **Objetivo de negócio:** O relatório de conformidade e a nota deixam de atestar controle que não funciona.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `useCompliance.ts:181-197` e `useComplianceFrameworks.ts:141-166` dão retenção por cumprida só por haver política; geobloqueio por enabled=true (:296 e :226); risco por haver fator (:309); DLP por haver classificador; eliminação porque a edge responde. `useSecurityScore.ts:28-31` soma geobloqueio e IP bloqueado e mede 2FA pela tabela de passkey.
- **Escopo, fazer:**
  1. Retenção: 'parcial' enquanto o descarte estiver pausado; geobloqueio: 'parcial, configurado sem aplicação'.
  2. Risco: exigir `user_risk_scores` dos últimos 7 dias; DLP: exigir agente com contato recente; eliminação: chamar delete-user-data com `dry_run`.
  3. Nota: ler o 2FA da própria conta por supabase.auth.mfa.listFactors() e tirar geobloqueio e IP bloqueado dos pesos.
  4. Atualizar os testes de conformidade e da nota com o cenário do banco de hoje.
- **Escopo, NÃO fazer:** Não criar controle novo nem mudar o catálogo de normas; só o critério de cada checador.
- **Arquivos/objetos:** `src/hooks/useCompliance.ts`, `src/hooks/useComplianceFrameworks.ts`, `src/hooks/useSecurityScore.ts`, `src/components/security/SecurityPostureCard.tsx`, `src/components/dashboard/SecurityPostureCard.tsx`, `src/test/compliance-frameworks.test.ts`, `src/test/security-score.test.ts`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/compliance-frameworks.test.ts src/test/security-score.test.ts` → 0 falhas
  - [ ] Teste: `geo_blocking_settings.enabled`=true → estado diferente de met e compliant
  - [ ] `rg -n 'webauthn_credentials|geo_blocking' src/hooks/useSecurityScore.ts` → 0 linhas
  - [ ] Teste: banco como em 31/12 → retenção, risco, DLP e eliminação fora de 'met'
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: na tela de conformidade, Retenção e Geobloqueio não aparecem como conforme
  - [ ] Inventário atualizado: RM-0153, PI-0195b, EA-0628, EA-0522, LB-2454b, EA-0382c → resolvido (E018)
  - [ ] Inventário atualizado: PQ-0383 → parcial, fecha em E045
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; nada é gravado no banco por estes checadores.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E019 — Dizer na tela que o relatório agendado ainda é manual e devolver os 2 itens ao menu

- **Rastreio:** LB-0183, LB-2061a, AF-0135, PQ-0161, LB-2515a
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E017, E018, E020, E021
- **Objetivo de negócio:** Quem agenda um relatório sabe que hoje ele só sai pelo botão e acha a tela no menu.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A tela promete relatório automático por e-mail (`src/pages/ScheduledReportsPage.tsx:99` e 177), mas nenhuma rotina chama a edge e não há e-mail configurado. Oferece PDF, Excel e CSV (363-365), que a edge não lê. O item do menu e o de Métricas dependem da flag `advanced_reports`, que nasce desligada (`src/lib/feature-flags/index.ts:17`).
- **Escopo, fazer:**
  1. Pôr no topo da tela um aviso fixo: 'O envio automático ainda não está ligado. Use Executar agora.'.
  2. Trocar os textos das linhas 99, 177 e 451, que prometem envio automático, pelo comportamento de hoje.
  3. Retirar o seletor de formato e gravar sempre o valor padrão 'pdf', que o banco já usa.
  4. Mudar o padrão de `advanced_reports` para true em `src/lib/feature-flags/index.ts`.
  5. Atualizar `src/test/app-sidebar-feature-flags.test.tsx` com o novo padrão.
- **Escopo, NÃO fazer:** Não criar a rotina nem ligar e-mail aqui: é a etapa E111, que também retira o aviso.
- **Arquivos/objetos:** `src/pages/ScheduledReportsPage.tsx`, `src/hooks/useScheduledReportsPage.ts`, `src/lib/feature-flags/index.ts`, `src/test/app-sidebar-feature-flags.test.tsx`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/app-sidebar-feature-flags.test.tsx` → 0 falhas
  - [ ] `rg -n 'value="(excel|csv)"' src/pages/ScheduledReportsPage.tsx` → vazio
  - [ ] `rg -n 'envio automático ainda não está ligado' src/pages/ScheduledReportsPage.tsx` → 1 linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /reports/scheduled aparece o aviso de envio manual e o item está no menu Análises para o administrador
  - [ ] Inventário atualizado: LB-0183 → parcial, fecha em E111; LB-2061a → parcial, fecha em E111; AF-0135 → parcial, fecha em E111; PQ-0161 → parcial, fecha em E111; LB-2515a → parcial, fecha em E147
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; nada muda no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E020 — Salvar o Modo de Calibração do UEBA e fazer o cálculo de risco respeitar

- **Rastreio:** EA-0448b, RM-0118
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E018, E019, E021, E022
- **Objetivo de negócio:** O gestor liga a calibração e nenhum alerta de risco sai enquanto o sistema aprende o normal.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O interruptor é só estado da tela (`src/pages/admin/ueba/UEBASettingsPage.tsx:27` e 98): some ao recarregar e não vai ao cálculo. A edge usa shadowMode=false quando o corpo não traz (`risk-score-calculator/index.ts:341`) e compara a primeira pontuação com zero (:263), então a estreia pode alertar.
- **Escopo, fazer:**
  1. Gravar a escolha em `app_config.features.ueba_shadow` da empresa, preservando as outras chaves de features.
  2. Ler a opção ao abrir a tela; sem registro, mostrar ligado.
  3. Na edge, ler `ueba_shadow` da empresa de cada funcionário; sem registro, valer true.
  4. Em `riskRules.ts`, não alertar quando não existir pontuação anterior.
  5. Testes: calibração ligada, desligada e primeira pontuação.
- **Escopo, NÃO fazer:** Não agendar o cálculo aqui (etapa E121) nem mudar os pesos dos fatores.
- **Arquivos/objetos:** `src/pages/admin/ueba/UEBASettingsPage.tsx`, `supabase/functions/risk-score-calculator/index.ts`, `supabase/functions/risk-score-calculator/riskRules.ts`, `supabase/functions/risk-score-calculator/riskRules_test.ts`
- **Checklist de conclusão:**
  - [ ] `deno test supabase/functions/risk-score-calculator/riskRules_test.ts` → casos 'calibração ligada' e 'sem pontuação anterior' devolvem alerta=false
  - [ ] `rg -n 'ueba_shadow' src supabase/functions` → tela e edge
  - [ ] Teste da tela: ligar, salvar e montar de novo → interruptor continua ligado
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Após recalcular em /admin/ueba com calibração ligada, as linhas novas de `user_risk_scores` têm `shadow_mode`=true e `alert_triggered`=false
  - [ ] Inventário atualizado: EA-0448b, RM-0118 → resolvido (E020)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; a chave gravada em features fica sem leitor.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E021 — Fazer a tela de Coaching abrir e separar 'ainda não calculado' de 'sem sinais'

- **Rastreio:** GA-0071a, LB-2061b
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E019, E020, E022, E023
- **Objetivo de negócio:** A tela de coaching deixa de dar erro e de sugerir que a equipe está bem sem ter calculado nada.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `src/hooks/useCoachingNudges.ts:36-46` lê `profiles.company_id`, coluna que não existe no banco, e a tela mostra erro para todos. `src/hooks/useIntegrationMining.ts:236` já resolve a empresa por `user_companies`. Com lista vazia a tela diz 'Nada para empurrar agora', mesmo sem nenhum cálculo ter rodado.
- **Escopo, fazer:**
  1. Mover useEmpresaDoUsuario para `src/hooks/useEmpresaDoUsuario.ts`, na versão que lê `user_companies`.
  2. Usar esse hook em Coaching, Mineração e Sentimento e apagar a cópia de `useCoachingNudges.ts`.
  3. Sem nenhuma linha em `coaching_nudges`, mostrar 'Ainda não calculado'; com todas resolvidas, 'Sem sinais abertos'.
  4. Teste que falha se a consulta voltar a pedir `profiles.company_id`.
- **Escopo, NÃO fazer:** Não criar gatilho nem mexer na edge: isso é da etapa E131.
- **Arquivos/objetos:** `src/hooks/useCoachingNudges.ts`, `src/hooks/useIntegrationMining.ts`, `src/hooks/useEmpresaDoUsuario.ts` (novo), `src/pages/admin/CoachingNudgesPage.tsx`, `src/test/coaching-nudges-wiring.test.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n 'from\("profiles"\)' src/hooks/useCoachingNudges.ts` → vazio
  - [ ] `rg -n 'function useEmpresaDoUsuario' src` → 1 linha
  - [ ] `npx vitest run src/test/coaching-nudges-wiring.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /admin/coaching aberto como administrador mostra 'Ainda não calculado', sem cartão de erro
  - [ ] Inventário atualizado: GA-0071a → resolvido (E021)
  - [ ] Inventário atualizado: LB-2061b → parcial, fecha em E131
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
