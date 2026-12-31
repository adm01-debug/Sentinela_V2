# Onda 7: Testes automáticos, banco e backup (parte 2 de 2)

### E163 — Restaurar uma cópia do banco em projeto temporário e medir tempo e perda

- **Rastreio:** LB-0788, LB-2054, DR-0016, RM-0101, EA-0638
- **Onda / ordem:** Onda 7 · depois de E162 · paralelizável com E159, E160, E165, E166
- **Objetivo de negócio:** Existe prova de que o banco volta, em quanto tempo e com quanta perda.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D15 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `dr_drills` e `backup_probes` têm 0 linhas e os 5 serviços de `dr_objectives` nunca foram ensaiados. A tela `DisasterRecoveryPage.tsx` registra o ensaio e `useDisasterRecovery.ts:104-140` grava; tempo e perda são calculados pelo banco. `scripts/restore.sh` é só um psql, sem conferência.
- **Escopo, fazer:**
  1. Antes de criar o projeto temporário, mostrar ao dono o custo por hora e obter o sim.
  2. Restaurar a última cópia nele e anotar início, fim e o último registro presente.
  3. Comparar a contagem de linhas de employees, `activity_logs`, `audit_logs`, `security_violations` e `user_companies` com a produção.
  4. Registrar em /admin/disaster-recovery o ensaio e a conferência da cópia, com os horários reais.
  5. Escrever o passo a passo real em `DISASTER_RECOVERY.md`, com a data do próximo ensaio, e apagar o projeto temporário.
- **Escopo, NÃO fazer:** Nunca restaurar sobre a produção. Não ligar rotinas nem edges no projeto temporário e não deixá-lo ativo depois.
- **Arquivos/objetos:** `docs/DISASTER_RECOVERY.md`, `docs/ROADMAP_2026.md`, `src/pages/admin/DisasterRecoveryPage.tsx`, `src/hooks/useDisasterRecovery.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D15, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `select count(*) from dr_drills where service='database' and recovered_at is not null` → 1 ou mais
  - [ ] `select count(*) from backup_probes where restored_ok` → 1 ou mais
  - [ ] Tabela de contagens das 5 tabelas, produção x restaurado → diferença explicada pela hora da cópia
  - [ ] Lista de projetos do Supabase → sem o projeto temporário
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Em produção: a tela /admin/disaster-recovery mostra 1 ensaio do banco, com tempo e perda medidos
  - [ ] Inventário atualizado: LB-0788, LB-2054, DR-0016, RM-0101, EA-0638 → resolvido (E163)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Apagar o projeto temporário; a produção não é tocada.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E164 — Registrar por dia o tamanho do banco e dos arquivos e avisar ao chegar a 70% do plano

- **Rastreio:** LB-2454d
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O dono é avisado antes de o vídeo guardado virar custo extra ou travar o sistema.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O expurgo está pausado por ordem do dono (`20261226210000_pausa_rotinas_de_expurgo.sql`). Nada mede o crescimento. `edge_function_logs` já tem cerca de 9,5 mil linhas com o agente parado; vídeo a 800 kbps dá uns 3 GB por pessoa a cada 8 h. `useRecordingStorageCost.ts` estima só o vídeo, na hora em que a tela abre.
- **Escopo, fazer:**
  1. Migration: tabela de medição diária, só para administrador, com total do banco, 10 maiores tabelas e bytes por bucket.
  2. Função e rotina diária que medem, comparam com o teto configurado e abrem 1 aviso por mês ao passar de 70%.
  3. Teste em scripts/sql-tests: teto menor que o uso gera 1 aviso; a segunda rodada não repete.
  4. Mostrar a última medição e o teto em `RecordingStorageCostCard.tsx`.
  5. Documentar em `banco.md` o teto do plano atual e onde mudar o valor.
- **Escopo, NÃO fazer:** Não apagar, mover nem compactar nada e não religar expurgo. Arquivo frio com custo só depois de decisão do dono.
- **Arquivos/objetos:** `supabase/migrations/<data>_medicao_diaria_de_armazenamento.sql` (novo), `scripts/sql-tests/medicao-armazenamento.sql` (novo), `src/hooks/useRecordingStorageCost.ts`, `src/components/recordings/RecordingStorageCostCard.tsx`, `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `bash scripts/sql-tests/run.sh` → `medicao-armazenamento.sql` sem falha
  - [ ] Dia seguinte ao deploy: linhas da medição com a data do dia → 1 conjunto completo
  - [ ] Contagem de linhas de `edge_function_logs` antes e depois da rotina → nunca menor
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o cartão de armazenamento mostra a medição de hoje e o percentual do teto
  - [ ] Inventário atualizado: LB-2454d → resolvido (E164)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Desagendar a rotina e remover função e tabela de medição; nenhum outro dado muda.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E165 — Retirar as prévias que não funcionam e corrigir o que o Deploy diz que faz

- **Rastreio:** LB-0216, LB-1457, LB-2456, GC-0147, CW-0013, GI-0101
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com E159, E160, E163, E168
- **Objetivo de negócio:** Check vermelho volta a significar problema real, e ninguém dispara o Deploy achando que ele só lê.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Supabase Preview cria banco vazio e fica vermelho sem relação com a PR. `preview.yml:35-36` só repete o build e imprime um texto, mas "preview" está nos 17 checks obrigatórios (`AGENTS.md:78-79`). O bloco de `deploy.yml:17-21` diz "nao publica nada", e o arquivo aplica migrations e publica as edges.
- **Escopo, fazer:**
  1. Dono desliga a criação de branches na integração Supabase com GitHub.
  2. Com o sim do dono, tirar "preview" dos checks obrigatórios da main e só depois apagar `preview.yml`.
  3. Corrigir o cabeçalho e o bloco "# docs" do `deploy.yml`: aplica migrations, publica edges e confere a Vercel.
  4. Rodar node `scripts/ci/render-workflow-docs.mjs` e atualizar `github-ci.md` e `AGENTS.md:78-79`.
  5. Conferir a trava de `deploy.yml:44` (só main) e fechar a issue #851 citando a #1048.
- **Escopo, NÃO fazer:** Não apagar `preview.yml` antes de tirar o check da proteção: toda PR ficaria presa. Não religar prévias na Vercel.
- **Arquivos/objetos:** `.github/workflows/preview.yml`, `.github/workflows/deploy.yml`, `docs/ci/README.md`, `docs/agentes/github-ci.md`, `AGENTS.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `node scripts/ci/render-workflow-docs.mjs --check` → exit 0
  - [ ] `rg -c 'nao publica nada' .github/workflows/deploy.yml docs/ci/README.md` → nenhuma linha
  - [ ] PR seguinte com migration → lista de checks sem Supabase Preview e sem preview, e mergeável
  - [ ] `gh issue view 851 --json state` → CLOSED
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: LB-0216, LB-1457, LB-2456, GC-0147, CW-0013, GI-0101 → resolvido (E165)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR, recolocar "preview" na proteção e religar a integração no painel.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E166 — Deixar só o Dependabot atualizando bibliotecas e subir o CI para Node 22

- **Rastreio:** EA-0536, GC-0161, GI-0054, PI-0536, LB-2458
- **Onda / ordem:** Onda 7 · depois de E165 · paralelizável com E158, E163, E168, E169
- **Objetivo de negócio:** Atualização de biblioteca chega em PR única, testada, e não quebra o CI de surpresa.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Três robôs: `dependabot.yml` (o que funciona, só na raiz), `renovate.json` (junta tudo e mescla sozinho) e `update-deps.yml`. O commitlint 21.3 pede Node 22.12 ou maior, mas .nvmrc e 7 workflows usam Node 20 (`lint.yml:34`, `ci.yml:38` e 82). ESLint 10 já está segurado; TypeScript 7 não. As PRs #957 e #958, de actions, esperam o dono.
- **Escopo, fazer:**
  1. Apagar `renovate.json`, `update-deps.yml`, `scripts/update-deps.sh` e `scripts/update-desktop-deps.sh`; registrar em `DEPENDENCY_UPDATES.md`.
  2. No `dependabot.yml`: incluir /desktop-agent e segurar a major do typescript, com motivo e revisão em 03/2027 (vale para o ESLint 10).
  3. Pôr 22 no .nvmrc, usar node-version-file nos workflows e engines.node >=22.12 no `package.json`.
  4. Conferir as PRs #957 e #958 atualizadas com a main e, com os checks verdes e o sim do dono, juntar por squash.
  5. Regerar `docs/ci/README.md`.
- **Escopo, NÃO fazer:** Não subir ESLint para 10 nem TypeScript para 7. Não ligar merge automático de dependência.
- **Arquivos/objetos:** `renovate.json`, `.github/workflows/update-deps.yml`, `.github/dependabot.yml`, `.github/workflows/ci.yml`, `.github/workflows/lint.yml`, `.github/workflows/release.yml`, `.github/workflows/desktop-build.yml`, `.github/workflows/contexto.yml`, `.github/workflows/inventario-estado-semanal.yml`, `.nvmrc`, `package.json`, `scripts/update-deps.sh`, `scripts/update-desktop-deps.sh`, `docs/DEPENDENCY_UPDATES.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `ls renovate.json .github/workflows/update-deps.yml` → arquivos não existem
  - [ ] `rg -n 'node-version: .?20' .github/workflows` → 0 linhas
  - [ ] `rg -c '/desktop-agent' .github/dependabot.yml` → 1
  - [ ] `gh pr view 957 e 958 --json state` → MERGED, ou CLOSED com motivo
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: EA-0536, GC-0161, GI-0054, PI-0536, LB-2458 → resolvido (E166)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; Node 20 e os três arquivos de robô voltam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E167 — Unificar as duas varreduras de segurança e reprovar só vulnerabilidade grave nova

- **Rastreio:** GC-0150, GC-0007, SP-0052
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com E159, E163, E168, E169
- **Objetivo de negócio:** Biblioteca com falha grave nova é barrada antes de entrar, sem gastar CI em dobro.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `security.yml` e `security-scan.yml` têm o mesmo nome e rodam CodeQL a cada push. O passo do Snyk nunca roda, porque a chave não existe. O npm audit termina com "|| true" em `ci.yml:61` e `security.yml:26`, então nunca reprova. A biblioteca xlsx não tem correção publicada (comentário em `update-deps.yml:27-28`).
- **Escopo, fazer:**
  1. Manter `security-scan.yml` (push e diário), apagar `security.yml` e o passo do Snyk e regerar `docs/ci/README.md`.
  2. Criar `npm-audit-ratchet.mjs` no molde do lint-ratchet: baseline com pacote, aviso e motivo; falha só com item alto ou crítico novo.
  3. Gerar a baseline com o npm audit de hoje e teste unitário com um item novo e um já conhecido.
  4. Trocar `ci.yml:61` pelo novo script e corrigir `github-ci.md:7`, 143 e 150-151.
- **Escopo, NÃO fazer:** Não rodar npm audit fix nem atualizar biblioteca aqui. Não pôr item na baseline sem motivo escrito.
- **Arquivos/objetos:** `.github/workflows/security.yml`, `.github/workflows/security-scan.yml`, `.github/workflows/ci.yml`, `scripts/ci/npm-audit-ratchet.mjs` (novo), `scripts/ci/npm-audit-baseline.json` (novo), `docs/ci/README.md`, `docs/agentes/github-ci.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `rg -l '^name: Security Scan' .github/workflows | wc -l` → 1
  - [ ] Node `scripts/ci/npm-audit-ratchet.mjs` na main → exit 0
  - [ ] Tirando 1 item da baseline → exit 1 citando o pacote
  - [ ] `rg -n 'npm audit.*true' .github/workflows/ci.yml` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: GC-0150, GC-0007, SP-0052 → resolvido (E167)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; voltam os dois workflows e o passo sem reprovação.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E168 — Trocar a origem da biblioteca do Supabase nas edges para o CI parar de falhar ao acaso

- **Rastreio:** LB-0205, GC-0093
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com E165, E166, E167, E169
- **Objetivo de negócio:** PR correta não fica mais vermelha por uma biblioteca que muda de conteúdo no servidor.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** 52 arquivos de edge, sem contar testes, importam supabase-js de `esm.sh`, em 4 versões. Esse site entrega arquivos diferentes conforme a máquina e quebra a conferência do deno.lock (`github-ci.md:93-127`). Só 12 funções têm cópia local de teste, e os `import_map.json` delas citam as URLs `esm.sh`. `slack-weekly-digest/index.ts:14-15` já usa npm:.
- **Escopo, fazer:**
  1. Trocar as importações `esm.sh` de supabase-js por npm:@supabase/supabase-js@2 em supabase/functions, inclusive `_shared`.
  2. Trocar as mesmas chaves nos 12 `test_stubs/import_map.json`, para os testes seguirem usando a cópia local.
  3. Regerar deno.lock e conferir que não sobrou nenhum pacote vindo de `esm.sh`.
  4. No `edge-gate-guard.mjs`, reprovar importação nova de `esm.sh`, com caso no teste unitário.
- **Escopo, NÃO fazer:** Não mudar regra de negócio nem a versão principal do supabase-js. Não trocar a biblioteca std do Deno.
- **Arquivos/objetos:** `supabase/functions/*/index.ts`, `supabase/functions/*/test_stubs/import_map.json`, `supabase/functions/_shared/validation.ts`, `deno.lock`, `scripts/ci/edge-gate-guard.mjs`, `scripts/ci/edge-gate-guard.unit.mjs`
- **Checklist de conclusão:**
  - [ ] `rg -l 'esm\.sh' supabase/functions deno.lock` → 0 arquivos
  - [ ] `node scripts/ci/deno-check-ratchet.mjs` → 0 ocorrências novas
  - [ ] Jobs deno-contract-tests e deno-behavior-tests em 5 rodadas seguidas → 0 "Integrity check failed"
  - [ ] `node --test scripts/ci/edge-gate-guard.unit.mjs` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: Depois do deploy, a health-check responde 200 e as rotinas de sincronização da rodada seguinte terminam com sucesso
  - [ ] Inventário atualizado: LB-0205, GC-0093 → resolvido (E168)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; o deploy republica as edges com a origem antiga.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E169 — Avisar quando a proteção da main ou outro ajuste do GitHub for desligado

- **Rastreio:** SA-0089, GI-0050
- **Onda / ordem:** Onda 7 · depois de E165 · paralelizável com E163, E166, E167, E168
- **Objetivo de negócio:** Se a trava da main cair, o dono fica sabendo na mesma semana.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A main já ficou sem proteção até 07/12 sem ninguém notar (`scripts-autonomos.md:95-110`). O vigia do Zapp não foi portado (linhas 86-90) e nada confere os ajustes. O `INVENTARIO.md:50-54` também manda etiquetar e apagar 9 ramos já incorporados; o estado deles no GitHub não foi conferido.
- **Escopo, fazer:**
  1. Criar script que lê pela API: checks obrigatórios, só squash, sem force push, actions fixadas por SHA e secret scanning ligado.
  2. Comparar com uma lista versionada do esperado; a falta de permissão para ler também é falha, não sucesso.
  3. Workflow semanal que abre uma única issue quando divergir.
  4. Listar os ramos do GitHub, conferir com git cherry e, com o sim do dono, etiquetar arquivo/`<data>`/`<nome>` e apagar os incorporados.
  5. Registrar em `scripts-autonomos.md` os demais itens da lista como descartados.
- **Escopo, NÃO fazer:** O vigia só lê: não corrige ajuste sozinho. Não apagar ramo com commit fora da main nem ramo de PR aberta.
- **Arquivos/objetos:** `scripts/ci/github-ajustes-guard.mjs` (novo), `scripts/ci/github-ajustes-guard.unit.mjs` (novo), `scripts/ci/github-ajustes-esperado.json` (novo), `.github/workflows/github-ajustes.yml` (novo), `docs/agentes/scripts-autonomos.md`, `docs/garimpo/INVENTARIO.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Rodada manual do workflow → success, com os 5 ajustes ok no log
  - [ ] Com um valor esperado trocado na lista → 1 issue; segunda rodada → nenhuma issue nova
  - [ ] `node --test scripts/ci/github-ajustes-guard.unit.mjs` → 0 falhas
  - [ ] `git ls-remote --heads` → só main, contexto e ramos de PR aberta ou com motivo registrado
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: SA-0089, GI-0050 → resolvido (E169)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; ramo apagado volta pela etiqueta arquivo/.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E170 — Verificar a onda 7 em produção

- **Rastreio:** IDs das etapas E156 a E169 (43 itens, ver a matriz)
- **Onda / ordem:** Onda 7 · depois de E156 a E169 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Erro é barrado antes do ar, e a volta do banco é provada.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 7. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E156, E159, E161, E162, E163, E164, E168.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 7 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
