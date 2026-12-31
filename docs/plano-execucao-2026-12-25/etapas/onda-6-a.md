# Onda 6: Recursos entregues com elo faltando (parte 1 de 3)

Cada recurso pronto passa a receber dado e a produzir efeito, ou sai do menu. Etapas E130 a E155. Só começa com a onda 5 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E060 --> E130
  E021 --> E131
  E006 --> E133
  E006 --> E134
  E117 --> E136
  E024 --> E137
  E137 --> E138
  E006 --> E140
  E006 --> E142
  E144 --> E145
  E006 --> E147
  E113 --> E147
  E027 --> E149
  E130 --> E155
  E131 --> E155
  E133 --> E155
  E134 --> E155
  E136 --> E155
  E138 --> E155
  E140 --> E155
  E142 --> E155
  E145 --> E155
  E147 --> E155
  E149 --> E155
  livres["Sem dependência entre si: E132, E135, E139, E141, E143, E146, E148, E150, E151, E152, E153, E154"] --> E155
```

### E130 — Incluir no pacote pericial os registros que os hashes comprovam

- **Rastreio:** GA-0042
- **Onda / ordem:** Onda 6 · depois de E060 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O perito recebe o conteúdo e consegue conferir cada linha contra o selo.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D06 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O ZIP de Evidências traz container, metadados e o manifesto 'sequência|hash' (`src/hooks/useEvidenceExports.ts:110-160`; função `evidence_manifest_for`). O conteúdo das linhas de `audit_logs` não vai junto. `evidence_exports` tem 0 linhas.
- **Escopo, fazer:**
  1. Migration: função que devolve, só a administrador da empresa, as linhas de `audit_logs` do recorte, exigindo caso forense aberto.
  2. Adicionar registros.jsonl ao pacote e o SHA-256 dele ao `manifest.json`.
  3. Incluir LEIA-ME com a fórmula do hash (sequência, hash anterior e conteúdo) e um exemplo calculado.
  4. Registrar o download com `registrar_acesso` e testar em `pacotePericial.test.ts`.
- **Escopo, NÃO fazer:** Não incluir imagem nem vídeo e não chamar o pacote de E01 ou imagem de disco.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_pericial_registros.sql` (novo), `scripts/sql-tests/pericial-registros.sql` (novo), `src/lib/pacotePericial.ts`, `src/lib/__tests__/pacotePericial.test.ts`, `src/hooks/useEvidenceExports.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D06, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `npx vitest run src/lib/__tests__/pacotePericial.test.ts` → registros.jsonl presente e com hash conferido
  - [ ] Teste SQL: hash recalculado de 1 linha do recorte = `record_hash`
  - [ ] Teste SQL: sem caso forense aberto → função recusa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Pacote de um caso de teste baixado em Evidências abre com registros.jsonl e o hash da 1ª linha confere
  - [ ] Inventário atualizado: GA-0042 → resolvido (E130)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** DROP FUNCTION e reversão do commit; pacotes já baixados não mudam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E131 — Fazer o coaching calcular com dado real, por botão e uma vez por semana

- **Rastreio:** LB-2061b, LB-2061d, PD-0055, EA-0454b, GA-0071b
- **Onda / ordem:** Onda 6 · depois de E021 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O gestor recebe sinal de sobrecarga ou falta de foco da equipe sem precisar procurar.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D08 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** coaching-nudge não tem quem a chame. Se rodasse, leria a tabela keystrokes, que não existe (`coaching-nudge/index.ts:97-102`; a real é `keystroke_logs`, por nome), ignoraria o erro e fecharia os avisos abertos. Sem `company_id` responde 400. A tela cita 'risco de saída', que a edge não calcula.
- **Escopo, fazer:**
  1. Ler `keystroke_logs` por `company_id` e nome do funcionário; erro de leitura para tudo com 500 e não fecha aviso.
  2. Aceitar x-cron-secret e, na rotina, percorrer as empresas; conferir e ajustar a permissão de quem chama pela tela.
  3. Botão 'Gerar agora' na tela; tirar 'risco de saída' do texto.
  4. Migration: segredo coaching-nudge e job às segundas, 05h12 UTC, no molde da 20261212233000.
- **Escopo, NÃO fazer:** Não enviar nada ao funcionário: o aviso é só para o gestor.
- **Arquivos/objetos:** `supabase/functions/coaching-nudge/index.ts`, `supabase/functions/coaching-nudge/behavior_test.ts` (novo), `src/pages/admin/CoachingNudgesPage.tsx`, `src/hooks/useCoachingNudges.ts`, `supabase/migrations/20270102100000_cron_coaching_semanal.sql` (novo)
- **Checklist de conclusão:**
  - [ ] Resposta de D08, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `rg -n 'from\("keystrokes"\)' supabase/functions` → vazio
  - [ ] Teste deno: 14 dias de 11 h ativas → 1 aviso de pausa
  - [ ] Teste deno: erro na leitura → 500 e nenhum aviso resolvido
  - [ ] `select count(*) from cron.job where active and command like '%coaching-nudge%'` → 1
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Clicar em 'Gerar agora' em /admin/coaching responde 200 e atualiza a lista
  - [ ] Inventário atualizado: LB-2061b, LB-2061d, PD-0055, EA-0454b, GA-0071b → resolvido (E131)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration com cron.unschedule do job e reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E132 — Guardar o risco de saída toda semana e mostrar a evolução ao gestor

- **Rastreio:** PD-0057, GA-0026
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O gestor vê se o risco de perder alguém está subindo, em vez de uma foto solta.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D08 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** behavior-pattern grava `attrition_risk_snapshots` só quando alguém abre a ficha do colaborador (`index.ts:336-375`), e nenhuma tela lê a tabela, que tem 0 linhas. O cálculo já existe em `_shared/attrition.ts`. Falta o lote, a rotina e o gráfico.
- **Escopo, fazer:**
  1. Extrair o cálculo para modo lote por empresa, só com quem tem dado suficiente.
  2. Aceitar o segredo da rotina e gravar no máximo 1 foto por funcionário por semana.
  3. Migration: segredo behavior-pattern e job aos domingos, 06h12 UTC.
  4. Em BehaviorPatternsPanel, gráfico com as fotos salvas e a contagem de incidentes DLP do período.
- **Escopo, NÃO fazer:** Sem pesquisa de satisfação, sem decisão automática e sem mostrar ao próprio funcionário.
- **Arquivos/objetos:** `supabase/functions/behavior-pattern/index.ts`, `supabase/functions/_shared/attrition.ts`, `src/components/BehaviorPatternsPanel.tsx`, `src/hooks/useBehaviorPatterns.ts`, `supabase/migrations/20270102110000_cron_risco_saida.sql` (novo)
- **Checklist de conclusão:**
  - [ ] Resposta de D08, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `rg -n attrition_risk_snapshots src` → ao menos 1 leitura
  - [ ] Teste deno: segunda execução na mesma semana → 0 linhas novas
  - [ ] `select count(*) from cron.job where active and command like '%behavior-pattern%'` → 1
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Depois da primeira rotina, a ficha de um funcionário com coleta mostra 1 ponto no gráfico de risco
  - [ ] Inventário atualizado: PD-0057, GA-0026 → resolvido (E132)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration com cron.unschedule do job; as fotos ficam guardadas.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E133 — Tirar do menu Mineração de Integrações e Sentimento, que não têm fonte

- **Rastreio:** PD-0054, EA-0454, GA-0072, GA-0027
- **Onda / ordem:** Onda 6 · depois de E006 · paralelizável com E135, E136, E138, E140
- **Objetivo de negócio:** O menu não promete medir quem fala com quem e sentimento da equipe sem dado nem parecer.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D08 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** As telas /admin/integration-mining e /admin/sentiment estão no menu (`src/components/AppSidebar.tsx:213` e 215), mas `collaboration_connectors` e `collaboration_events` têm 0 linhas, não há segredo `CONNECTOR_TOKEN_*` e nada traduz Slack, Teams ou Jira para o formato da edge ingest-collaboration-event.
- **Escopo, fazer:**
  1. Criar a flag `collaboration_mining`, desligada por padrão, e condicionar os 2 itens do menu.
  2. Nas 2 rotas, com a flag desligada, mostrar 'Recurso não ativado: não há ferramenta ligada'.
  3. Ajustar app-sidebar-feature-flags, integration-mining-wiring e sentiment-wiring.
  4. Registrar a decisão e a data em `docs/pendencias/_linha-de-base.md`.
- **Escopo, NÃO fazer:** Não apagar edge, tabelas nem cálculo e não cadastrar conector.
- **Arquivos/objetos:** `src/components/AppSidebar.tsx`, `src/lib/feature-flags/index.ts`, `src/pages/admin/IntegrationMiningPage.tsx`, `src/pages/admin/SentimentPage.tsx`, `src/test/app-sidebar-feature-flags.test.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D08, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `npx vitest run src/test/app-sidebar-feature-flags.test.tsx` → caso '`collaboration_mining` desligada esconde os 2 itens' passa
  - [ ] `npx vitest run src/test/sentiment-wiring.test.ts src/test/integration-mining-wiring.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o menu do administrador não mostra os 2 itens e a rota direta mostra 'Recurso não ativado'
  - [ ] Inventário atualizado: PD-0054, EA-0454, GA-0072, GA-0027 → resolvido (E133)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Ligar a flag em /admin/feature-flags ou reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E134 — Pôr o console EDR em espera e exigir o computador certo em toda ação

- **Rastreio:** PD-0058, EA-0454c, GA-0036a, GA-0036b
- **Onda / ordem:** Onda 6 · depois de E006 · paralelizável com E135, E136, E138, E140
- **Objetivo de negócio:** Ninguém confia em console vazio nem aciona isolamento que não diz qual máquina isolar.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D03 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `edr_consoles` tem 0 linhas e edr-sync só roda no clique. A ação manda { comment } sem o alvo no corpo (`edr-sync/index.ts:275-281`). No CrowdStrike a busca devolve só ids e linhasDoCorpo os descarta (:166-183): termina 'com sucesso' e zero detecções. `edr_resumo` não tem uso.
- **Escopo, fazer:**
  1. Criar a flag `edr_console`, desligada por padrão, para o item do menu e a rota /admin/edr.
  2. Na edge, recusar ação sem `host_id` (400), montar o corpo com o alvo por fornecedor e conferir a permissão de quem aciona.
  3. Só aceitar ação em console marcado como homologado em config; fora disso, 409.
  4. Devolver erro quando a resposta vier só com ids, em vez de 'zero detecções'.
- **Escopo, NÃO fazer:** Não criar rotina, não usar `edr_resumo` e não testar em console real sem contrato.
- **Arquivos/objetos:** `supabase/functions/edr-sync/index.ts`, `supabase/functions/edr-sync/edrRules.ts`, `supabase/functions/edr-sync/edrRules_test.ts`, `src/pages/admin/EdrConsolesPage.tsx`, `src/components/AppSidebar.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D03, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `deno test supabase/functions/edr-sync` → 1 caso por fornecedor confere o alvo no corpo
  - [ ] Teste deno: ação sem `host_id` → 400; console não homologado → 409
  - [ ] Teste deno: resposta do CrowdStrike só com ids → erro '`detalhe_ausente`'
  - [ ] `npx vitest run src/test/edr-wiring.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o menu do administrador não mostra EDR e POST de isolar sem `host_id` responde 400
  - [ ] Inventário atualizado: PD-0058, EA-0454c, GA-0036a, GA-0036b → resolvido (E134)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Ligar a flag `edr_console` ou reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E135 — Marcar o compartilhamento STIX/TAXII como experimental e responder 401 sem login

- **Rastreio:** GA-0035
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E133, E134, E136, E138
- **Objetivo de negócio:** Ninguém promete a parceiro uma integração que hoje só abre com sessão do painel.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D03 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** stix-taxii pede o login de um usuário do painel (`index.ts:46`) e, sem ele, o catch final responde 500 em vez de 401. Não existe chave própria para um sistema externo consumir. A tela é /admin/threat-intel (`ThreatIntelPage.tsx`).
- **Escopo, fazer:**
  1. Separar o erro de autenticação e responder 401 no formato TAXII.
  2. Conferir e ajustar o recorte de empresa quando o usuário não tem empresa.
  3. Na tela, pôr o selo 'Experimental' e o texto 'leitura só com login do painel'.
  4. Teste da resposta sem credencial em `taxiiRules_test.ts`.
- **Escopo, NÃO fazer:** Não criar chave de API para parceiro sem haver um consumidor definido.
- **Arquivos/objetos:** `supabase/functions/stix-taxii/index.ts`, `supabase/functions/stix-taxii/taxiiRules.ts`, `supabase/functions/stix-taxii/taxiiRules_test.ts`, `src/pages/admin/ThreatIntelPage.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D03, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `deno test supabase/functions/stix-taxii/taxiiRules_test.ts` → caso 'sem credencial devolve 401' passa
  - [ ] `rg -n Experimental src/pages/admin/ThreatIntelPage.tsx` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: GET em /functions/v1/stix-taxii só com a chave pública → 401
  - [ ] Inventário atualizado: GA-0035 → resolvido (E135)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E136 — Sugerir a técnica MITRE automaticamente em cada violação e incidente novo

- **Rastreio:** RM-0064, EA-0450
- **Onda / ordem:** Onda 6 · depois de E117 · paralelizável com E133, E134, E135, E140
- **Objetivo de negócio:** O relatório de técnicas de ataque deixa de depender de alguém classificar caso a caso.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `incident_mitre_mapping` só recebe linha pela tela (`src/hooks/useMitreMappingPage.ts:485`) e tem 0 linhas. `mitre_techniques` tem 5 técnicas. O cálculo de risco já traduz fator em técnica (`FACTOR_TO_MITRE`, `risk-score-calculator/index.ts:60`), mas DLP e violação não têm regra.
- **Escopo, fazer:**
  1. Criar `_shared/mitreRules.ts`: tipo de violação ou classificador DLP para id de técnica, só entre as 5 cadastradas.
  2. Em process-violation-alert, gravar o vínculo com confidence 0.5 e metadata.origem='automatica'.
  3. Tipo sem regra não grava nada.
  4. Na tela, separar 'Sugerido' de 'Manual' e permitir confirmar.
- **Escopo, NÃO fazer:** Não ampliar o catálogo de 5 técnicas: só com pedido de auditoria de cliente.
- **Arquivos/objetos:** `supabase/functions/_shared/mitreRules.ts` (novo), `supabase/functions/_shared/mitreRules_test.ts` (novo), `supabase/functions/process-violation-alert/index.ts`, `src/hooks/useMitreMappingPage.ts`, `src/pages/admin/MitreMappingPage.tsx`
- **Checklist de conclusão:**
  - [ ] Teste deno: violação de USB → 1 linha de vínculo; tipo desconhecido → 0
  - [ ] Teste deno: toda técnica usada em mitreRules está na lista das 5 cadastradas
  - [ ] `npx vitest run src/test/mitre-mapping.test.tsx` → 0 falhas, com o selo 'Sugerido'
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Violação de teste cria 1 linha em `incident_mitre_mapping` com metadata.origem='automatica'
  - [ ] Inventário atualizado: RM-0064, EA-0450 → resolvido (E136)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; os vínculos sugeridos podem ser filtrados pela origem.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E137 — Fazer o playbook de resposta rodar, respeitar isenção e deixar registro

- **Rastreio:** GA-0034, GA-0034a, GA-0034b
- **Onda / ordem:** Onda 6 · depois de E024 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Violação grave gera um pedido de decisão ao gestor, com registro de quem, quando e por quê.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** aplicarPlaybook passa o cliente a withCompanyScope, feito para receber a consulta (`process-violation-alert/index.ts:117`; `_shared/auth.ts:213`), falha e devolve `below_threshold`. A trilha grava `company_id`, coluna que `settings_audit_log` não tem. A busca da isenção precisa usar o mesmo campo que a tela grava.
- **Escopo, fazer:**
  1. Aplicar o escopo sobre cada consulta e só em tabela que tem `company_id`.
  2. Migration: `company_id` em `settings_audit_log` com leitura por empresa, e coluna tipo em `policy_exemptions` (aceite ou resposta).
  3. Buscar a isenção do tipo resposta por e-mail e por nome; se a consulta falhar, parar e registrar.
  4. Trocar o `below_threshold` do catch por '`erro_no_playbook`'.
  5. Teste do handler com cliente falso que imita as colunas reais.
- **Escopo, NÃO fazer:** Não ligar suspensão automática: `features.auto_suspend` segue desligado.
- **Arquivos/objetos:** `supabase/functions/process-violation-alert/index.ts`, `supabase/functions/process-violation-alert/behavior_test.ts` (novo), `supabase/migrations/20270102120000_trilha_playbook.sql` (novo), `src/hooks/usePolicyExemptionsPage.ts`, `src/pages/admin/PolicyExemptionsPage.tsx`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] Teste deno: severidade high com empresa → playbook.action = `requires_confirmation`
  - [ ] Teste deno: isenção gravada por e-mail → action = exempt
  - [ ] `rg -n 'withCompanyScope\(supabase,' supabase/functions` → vazio
  - [ ] `select count(*) from settings_audit_log where action like 'playbook_%'` após 1 teste → 1
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Violação high de teste aparece na trilha de auditoria com ação `playbook_requires_confirmation`
  - [ ] Inventário atualizado: GA-0034, GA-0034a, GA-0034b → resolvido (E137)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; as colunas novas são opcionais e podem ficar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
