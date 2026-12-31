# Onda 6: Recursos entregues com elo faltando (parte 2 de 3)

### E138 — Dar ao gestor um botão de suspender e reverter acesso que valha de verdade

- **Rastreio:** GA-0034c
- **Onda / ordem:** Onda 6 · depois de E137 · paralelizável com E134, E135, E140, E142
- **Objetivo de negócio:** Num incidente grave o gestor corta o acesso em um clique e devolve com outro.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D38 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A resposta automática altera employees.status (`process-violation-alert/index.ts:216`); falta ligar esse estado ao login e à chave da estação (`validate-agent-key/index.ts:98-128`). `features.auto_suspend` não aparece em tela nenhuma. Falta um efeito real e a ação de reverter.
- **Escopo, fazer:**
  1. Criar uma edge só para administrador que suspende e reverte: bloqueia o login no Auth, desativa a chave da estação e muda o status.
  2. Exigir motivo e gravar na trilha quem fez.
  3. Na violação com pedido de confirmação, mostrar 'Suspender acesso' e 'Reverter'.
  4. Impedir que alguém suspenda a si mesmo ou o último administrador.
  5. Trocar a suspensão automática do playbook pelo pedido de confirmação.
- **Escopo, NÃO fazer:** Nunca suspender sem clique de uma pessoa.
- **Arquivos/objetos:** `supabase/functions/employee-access/index.ts` (novo), `supabase/config.toml`, `src/config/edge-functions.ts`, `src/pages/ViolationDetailPage.tsx`, `supabase/functions/process-violation-alert/index.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D38, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Teste deno: chamador sem papel de administrador → 403
  - [ ] Teste deno: suspender e reverter → login e chave da estação voltam ao estado inicial
  - [ ] Teste deno: suspender o último administrador → 409
  - [ ] `rg -n 'status: "suspended"' supabase/functions/process-violation-alert` → vazio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Usuário de teste suspenso não entra no painel; após Reverter, entra de novo
  - [ ] Inventário atualizado: GA-0034c → resolvido (E138)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter pela própria tela os suspensos e depois reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E139 — Conciliar o cadastro de funcionários com o Departamento Pessoal

- **Rastreio:** EA-0395
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Funcionário é cadastrado uma vez só, no Departamento Pessoal, e a chave da estação acha a pessoa certa.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D19 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A sincronização traz cerca de 20 colaboradores a cada 6 h para `colaboradores_espelho`, vistos só na tela de fontes (`src/hooks/useFontesEspelho.ts:149`). employees tem 8 linhas digitadas à mão, sem ligação com o espelho. O CPF do espelho vem mascarado, então a chave é o `origem_id`.
- **Escopo, fazer:**
  1. Migration: `employees.origem_id` (uuid, opcional, único) com índice e rollback.
  2. Na tela de fontes, bloco Conciliação: sugerir par por e-mail e nome, com criar, vincular ou ignorar.
  3. Na sincronização, atualizar cargo e departamento dos vinculados.
  4. Desligamento no DP muda o status para inactive, sem apagar.
  5. Teste: rodar duas vezes não duplica.
- **Escopo, NÃO fazer:** Não criar funcionário sem confirmação na tela e não copiar CPF, salário ou documento.
- **Arquivos/objetos:** `supabase/migrations/20270102130000_employees_origem_dp.sql` (novo), `src/pages/FontesSincronizacaoPage.tsx`, `src/hooks/useFontesEspelho.ts`, `supabase/functions/sync-fonte-externa/index.ts`, `supabase/functions/sync-fonte-externa/syncRules_test.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D19, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select origem_id, count(*) from employees where origem_id is not null group by 1 having count(*)>1` → 0 linhas
  - [ ] `select count(*) from employees where origem_id is not null` → igual ao número de confirmados na tela
  - [ ] Teste deno: desligado no espelho → status inactive e linha preservada
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Vincular 1 colaborador em Fontes de Sincronização faz o cadastro dele mostrar cargo e setor do DP após a rotina
  - [ ] Inventário atualizado: EA-0395 → resolvido (E139)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; a coluna `origem_id` é opcional e pode ficar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E140 — Retirar a aba de hora extra, que não tem como receber pedido

- **Rastreio:** EA-0440
- **Onda / ordem:** Onda 6 · depois de E006 · paralelizável com E136, E138, E142, E144
- **Objetivo de negócio:** Hora extra fica num lugar só, o Departamento Pessoal, e some uma aba sempre vazia.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D19 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A aba Hora extra de /work-schedules lista e aprova pedidos (`src/hooks/useOvertimeRequests.ts:40` e 76), mas nada no sistema cria um pedido: a função que criava saiu na #305. A aba está em `src/pages/WorkSchedulesPage.tsx:184` e 343.
- **Escopo, fazer:**
  1. Remover a aba, as ações de aprovar e recusar e o hook, se ficar sem uso.
  2. Remover o contador de hora extra das notificações.
  3. Manter a opção 'permite hora extra' da escala.
  4. Atualizar `src/test/work-schedules-operations.test.tsx`.
- **Escopo, NÃO fazer:** Não apagar `overtime_requests`; o quadro de bloqueio de estação sai pelo PI-0215b.
- **Arquivos/objetos:** `src/pages/WorkSchedulesPage.tsx`, `src/hooks/useWorkSchedulesPage.ts`, `src/hooks/useOvertimeRequests.ts`, `src/test/work-schedules-operations.test.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D19, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'from\("overtime_requests"\)' src` → vazio
  - [ ] `npx vitest run src/test/work-schedules-operations.test.tsx` → 0 falhas
  - [ ] `node scripts/ci/orphan-guard.mjs` → sai com código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /work-schedules não mostra a aba Hora extra
  - [ ] Inventário atualizado: EA-0440 → resolvido (E140)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E141 — Fazer mudança de equipe e nome de departamento chegar aos relatórios

- **Rastreio:** EA-0392, LB-0877
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Mover alguém de equipe ou renomear um setor não deixa mais o relatório errado ou zerado.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A tela de equipes grava `employees.team_id`, mas `benchmark_sectors` e `benchmark_sector_series` leem `team_members`, sem gravador (cerca de 30 linhas antigas). Em paralelo, employees.department é texto solto: renomear em /departments (`useDepartments.ts:58-62`) desliga os funcionários do setor.
- **Escopo, fazer:**
  1. Migration: as 2 funções passam a ler o setor por `employees.team_id`, com o mesmo acesso por empresa.
  2. Migration: gatilho que, ao mudar departments.name, atualiza employees.department igual ao nome antigo.
  3. Bloquear a exclusão de departamento com funcionário, com mensagem clara na tela.
  4. Teste SQL dos 3 casos e ajuste de `benchmarking-wiring.test.ts`.
- **Escopo, NÃO fazer:** Não apagar `team_members` nem trocar o texto de departamento por id.
- **Arquivos/objetos:** `supabase/migrations/20270102140000_setor_acompanha_cadastro.sql` (novo), `scripts/sql-tests/setor-acompanha-cadastro.sql` (novo), `src/test/benchmarking-wiring.test.ts`, `src/hooks/useDepartments.ts`, `src/pages/DepartmentsPage.tsx`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select pg_get_functiondef('public.benchmark_sectors'::regproc) like '%team_members%'` → false
  - [ ] Teste SQL: renomear departamento → mesmos funcionários com o nome novo
  - [ ] Teste SQL: excluir departamento com funcionário → erro
  - [ ] `npx vitest run src/test/benchmarking-wiring.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Mover um funcionário de teste de equipe muda o setor dele em /admin/benchmarking
  - [ ] Inventário atualizado: EA-0392, LB-0877 → resolvido (E141)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration que restaura as 2 funções e remove o gatilho.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E142 — Mostrar chefia e departamento pai no organograma

- **Rastreio:** EA-0394
- **Onda / ordem:** Onda 6 · depois de E006 · paralelizável com E138, E140, E144, E145
- **Objetivo de negócio:** O organograma mostra quem responde a quem, e não uma lista de setores soltos.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** departments já tem `manager_id` e `parent_id` no banco, mas o formulário só pede o nome (`src/pages/DepartmentsPage.tsx:144`) e o organograma lê só id e name (`src/pages/OrgChartPage.tsx:160-163`). ⚠ confirmar para qual tabela `manager_id` aponta.
- **Escopo, fazer:**
  1. No formulário de departamento, acrescentar gestor e departamento pai, os dois opcionais.
  2. Impedir escolher como pai o próprio departamento ou um filho dele.
  3. No organograma, ler `parent_id` e `manager_id` e montar a árvore; sem pai, ligar à empresa.
  4. Teste da montagem com 3 níveis e com ciclo.
- **Escopo, NÃO fazer:** Não criar coluna nova nem preencher chefia por adivinhação.
- **Arquivos/objetos:** `src/pages/DepartmentsPage.tsx`, `src/hooks/useDepartments.ts`, `src/pages/OrgChartPage.tsx`, `src/test/org-chart-hierarquia.test.tsx` (novo)
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/org-chart-hierarquia.test.tsx` → 3 níveis aninhados e ciclo recusado
  - [ ] `rg -n 'parent_id' src/pages/OrgChartPage.tsx` → ao menos 1 linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Departamento de teste com pai aparece aninhado, com o nome do gestor, em /organization/chart
  - [ ] Inventário atualizado: EA-0394 → resolvido (E142)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; os vínculos salvos ficam no banco sem uso.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E143 — Preencher o catálogo de medalhas e permitir cadastrar novas

- **Rastreio:** LB-2001, EA-0396
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O gestor consegue conceder medalha, em vez de abrir uma lista vazia.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A aba Conquistas e o diálogo de conceder leem badges (`src/hooks/useGamificationPage.ts:105`), que tem 0 linhas e nenhuma tela que grave. A tabela achievements tem cerca de 10 conquistas prontas e ficou sem leitor. As colunas de badges são name, description, icon, category, `points_required` e `is_active`.
- **Escopo, fazer:**
  1. Migration idempotente: copiar as linhas de achievements para badges (points vira `points_required`), sem repetir nome.
  2. Cadastro simples de medalha para administrador: criar, editar e desativar.
  3. Sem medalha ativa, o diálogo diz 'Nenhuma medalha cadastrada' com botão para criar.
  4. Teste da tela com e sem medalhas.
- **Escopo, NÃO fazer:** Não apagar achievements e não conceder medalha automaticamente.
- **Arquivos/objetos:** `supabase/migrations/20270102150000_catalogo_medalhas.sql` (novo), `src/hooks/useGamificationPage.ts`, `src/pages/GamificationPage.tsx`, `src/test/gamification-award-badge.test.tsx`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select count(*) from badges where is_active` → igual ao total de achievements ativas
  - [ ] Aplicar a migration 2 vezes no banco de teste → mesma contagem
  - [ ] `npx vitest run src/test/gamification-award-badge.test.tsx` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Conceder uma medalha de teste em /gamification cria 1 linha em `employee_badges`
  - [ ] Inventário atualizado: LB-2001, EA-0396 → resolvido (E143)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration que desativa as medalhas copiadas; o que foi concedido fica.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E144 — Permitir escolher quais funcionários cada cerca geográfica vale

- **Rastreio:** PI-0226, EA-0427b
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E140, E142, E146, E147
- **Objetivo de negócio:** A cerca de uma filial deixa de gerar ocorrência para quem trabalha em outra.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D09 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `employee_geofences` (cerca de 20 linhas antigas) só alimenta um contador na tela (`src/hooks/useGeofencingPage.ts:87-93`). Não há como atribuir, e check-geofence avalia todas as cercas ativas da empresa para todos (`supabase/functions/check-geofence/index.ts:137-147`).
- **Escopo, fazer:**
  1. No editor da cerca, seleção de funcionários que grava e apaga vínculos em `employee_geofences`.
  2. Em check-geofence, avaliar a cerca só para quem tem vínculo; cerca sem vínculo vale para todos.
  3. Mostrar na lista 'Todos' ou os nomes vinculados.
  4. Conferir na consulta se as cerca de 20 linhas atuais apontam para funcionários existentes.
- **Escopo, NÃO fazer:** Não apagar vínculos antigos automaticamente; o gestor ajusta pela tela.
- **Arquivos/objetos:** `src/hooks/useGeofencingPage.ts`, `src/pages/GeofencingPage.tsx`, `supabase/functions/check-geofence/index.ts`, `supabase/functions/check-geofence/contract_test.ts`, `src/test/geofences.test.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D09, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Teste deno: funcionário fora do vínculo → 0 ocorrências
  - [ ] Teste deno: cerca sem vínculo → vale para todos
  - [ ] `rg -n 'employee_geofences' src/hooks/useGeofencingPage.ts` → leitura, insert e delete
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Vincular 1 funcionário a uma cerca em /geofencing muda a lista de 'Todos' para o nome dele
  - [ ] Inventário atualizado: PI-0226, EA-0427b → resolvido (E144)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; os vínculos salvos ficam sem efeito.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E145 — Usar a localização ao bater ponto como única fonte da cerca geográfica

- **Rastreio:** EA-0427
- **Onda / ordem:** Onda 6 · depois de E144 · paralelizável com E142, E146, E147, E148
- **Objetivo de negócio:** A cerca passa a funcionar só no momento do ponto, sem rastrear ninguém durante o dia.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D09 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** check-geofence só é chamada pelo formulário de teste (`src/components/geofence/GeofencePositionCheck.tsx`, via `src/services/geofenceService.ts:152`). O agente não envia posição e não há aplicativo. O ponto é batido em `src/pages/TimeClockPage.tsx`, que grava `time_entries`.
- **Escopo, fazer:**
  1. Ao bater ponto, pedir a localização com aviso curto do motivo e chamar check-geofence com `device_id` 'ponto-web'.
  2. Se a pessoa negar ou o navegador falhar, registrar o ponto normalmente e anotar 'sem localização'.
  3. Conferir na edge que o funcionário só envia a própria posição.
  4. Texto na tela de cercas: 'a posição é lida só no registro de ponto'.
- **Escopo, NÃO fazer:** Não ler posição fora do ponto nem impedir o ponto por falta de localização.
- **Arquivos/objetos:** `src/pages/TimeClockPage.tsx`, `src/services/geofenceService.ts`, `supabase/functions/check-geofence/index.ts`, `supabase/functions/check-geofence/contract_test.ts`, `src/pages/GeofencingPage.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D09, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Teste da tela: localização negada → o ponto é gravado e check-geofence não é chamada
  - [ ] Teste deno: posição enviada em nome de outro funcionário → 403
  - [ ] `rg -n 'watchPosition' src` → vazio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Ponto de teste com localização cria ou atualiza 1 linha em `geofence_states` com `device_id` 'ponto-web'
  - [ ] Inventário atualizado: EA-0427 → resolvido (E145)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; o ponto volta a não pedir localização.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E146 — Emitir laudo com código verificável a partir do caso forense

- **Rastreio:** LB-2002, PI-0215a, EA-0464
- **Onda / ordem:** Onda 6 · depois de E129 · paralelizável com E144, E145, E147, E148
- **Objetivo de negócio:** Quem recebe o laudo confere no site se ele é autêntico, o que dá peso ao documento.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D30 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** /verify-report e a edge leem `report_signatures` (`verify-report/index.ts:86`), com 0 linhas: quem assinava era `violationsPdf.ts`, apagado na #1039, que tirou exportações das telas. O caso forense existe em `ForensicCasesTab.tsx`, sem laudo. jspdf e qrcode seguem no `package.json`.
- **Escopo, fazer:**
  1. Criar edge para administrador que monta o conteúdo do caso no servidor, calcula o SHA-256 e grava `report_signatures` com id SNL-.
  2. Botão 'Emitir laudo' só dentro do caso, com PDF, código, QR e registro na atividade do caso.
  3. Usar o formato que `_shared/reportVerification.ts` já aceita.
  4. Corrigir os comentários que citam `src/utils/violationsPdf.ts`.
- **Escopo, NÃO fazer:** Não recriar exportação em outras telas nem mostrar dado do caso na página pública.
- **Arquivos/objetos:** `supabase/functions/issue-forensic-report/index.ts` (novo), `supabase/config.toml`, `src/config/edge-functions.ts`, `src/components/admin/ForensicCasesTab.tsx`, `src/routes/AppRoutes.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D30, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Teste deno: emitir → 1 linha em `report_signatures`; chamador sem papel → 403
  - [ ] POST em verify-report com id e assinatura emitidos → found=true e `signature_matches`=true
  - [ ] POST com 1 caractere trocado → `signature_matches`=false
  - [ ] `rg -n violationsPdf src supabase/functions` → vazio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o QR de um laudo de teste abre /verify-report e mostra 'autêntico'
  - [ ] Inventário atualizado: LB-2002, PI-0215a, EA-0464 → resolvido (E146)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; laudos já emitidos seguem verificáveis.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
