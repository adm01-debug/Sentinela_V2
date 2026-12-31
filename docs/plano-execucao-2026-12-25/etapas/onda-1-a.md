# Onda 1: Verdade na tela, nos guias e no ar (parte 1 de 4)

O que a tela, o termo e os guias dizem passa a ser verdade, e o site volta a receber publicações. Etapas E006 a E037. Só começa com a preparação fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E008 --> E009
  E006 --> E014
  E006 --> E015
  E006 --> E017
  E006 --> E018
  E006 --> E019
  E006 --> E020
  E006 --> E021
  E006 --> E022
  E006 --> E023
  E006 --> E025
  E006 --> E027
  E006 --> E029
  E006 --> E032
  E006 --> E033
  E006 --> E034
  E006 --> E035
  E006 --> E036
  E035 --> E036
  E009 --> E037
  E014 --> E037
  E015 --> E037
  E017 --> E037
  E018 --> E037
  E019 --> E037
  E020 --> E037
  E021 --> E037
  E022 --> E037
  E023 --> E037
  E025 --> E037
  E027 --> E037
  E029 --> E037
  E032 --> E037
  E033 --> E037
  E034 --> E037
  E036 --> E037
  livres["Sem dependência entre si: E007, E010, E011, E012, E013, E016, E024, E026, E028, E030, E031"] --> E037
```

### E006 — Descobrir por que a Vercel bloqueia as publicações desde 27/12 e pôr a main no ar

- **Rastreio:** LB-0085, LB-1828, EA-0531, DI-0038, GI-0101
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E007, E008, E010, E012
- **Objetivo de negócio:** Fazer chegar ao usuário o que já está pronto: 86 commits da main não aparecem no site.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D28 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Projeto sentinela-v2 (time promo-brindes-2027). Último no ar: ffdd2b6f (#955), de 27/12; todos os seguintes estão BLOCKED. Banco e edges seguem avançando pelo `deploy.yml`. A causa não aparece fora da Vercel: `deploy-infra.md:29-47` fala em autor não reconhecido ou pausa, mas o autor dos commits é o mesmo antes e depois do bloqueio.
- **Escopo, fazer:**
  1. Ler na Vercel (conector ou painel) o motivo do primeiro deploy bloqueado depois de ffdd2b6f e copiar o texto exato do erro.
  2. Comparar com ffdd2b6f: autor do commit, assentos do time, plano, limite de gasto e de publicações, pausa do projeto.
  3. Se for ajuste sem custo no projeto, aplicar com o sim do dono. Se for conta, plano ou pagamento, parar e levar a ele o motivo e o preço.
  4. Publicar o HEAD da main e conferir no site o commit e uma tela alterada depois de 27/12.
  5. Trocar em `deploy-infra.md:29-47` e `AGENTS.md:38-41` a explicação antiga pela causa real, com data, e fechar a issue #879 com a prova.
- **Escopo, NÃO fazer:** Não fazer commit vazio, não trocar o autor no escuro, não contratar plano nem criar outro projeto sem o sim do dono.
- **Arquivos/objetos:** `docs/agentes/deploy-infra.md`, `AGENTS.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D28, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Vercel, deploy de produção mais recente → READY com o SHA do último commit da main que muda o site
  - [ ] `curl -sI https://sentinela-v2-promo-brindes-2027.vercel.app` → 200
  - [ ] Workflow Deploy do HEAD da main, job verify-production-deploy → success
  - [ ] `gh issue view 879 --json state` → CLOSED
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Em produção: o site abre com o código do HEAD da main, e não mais o de 27/12
  - [ ] Inventário atualizado: LB-1828, EA-0531, DI-0038 → resolvido (E006)
  - [ ] Inventário atualizado: LB-0085 → parcial, fecha em E035; GI-0101 → parcial, fecha em E165
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Promover de novo na Vercel o deploy ffdd2b6f e desfazer o ajuste aplicado.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E007 — Voltar a publicar o mapa do código que os agentes leem, parado desde 08/12

- **Rastreio:** AG-0161
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E006, E008, E009, E010
- **Objetivo de negócio:** Todo agente trabalha com o mapa atual de telas, hooks e rotas, e não com o de 23 dias atrás.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O job publicar do `contexto.yml` gera docs/contexto/codigo e, na linha 251, extrai a branch contexto por cima (git archive | tar -x). O retrato novo vira o velho, a comparação diz "nada mudou" e nada é publicado. `manifest.json` na branch: 08/12, commit 2205b0d. O índice acusa 541 h de atraso, mas só como aviso, e o workflow fica verde.
- **Escopo, fazer:**
  1. Em `contexto.yml`, passo do índice do job publicar: extrair a branch em pasta temporária e copiar só supabase/ e regras/.
  2. Depois do índice, falhar o job se o commit de `codigo/manifest.json` for diferente do HEAD da main.
  3. Disparar o workflow com force=true uma vez.
  4. Conferir `codigo/manifest.json` e `00-INDEX.md` na branch contexto.
- **Escopo, NÃO fazer:** Não editar a branch contexto à mão nem mexer nos jobs do retrato do banco e das regras.
- **Arquivos/objetos:** `.github/workflows/contexto.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `git show origin/contexto:docs/contexto/codigo/manifest.json | jq -r .commit` → SHA da main do disparo
  - [ ] `git show origin/contexto:docs/contexto/00-INDEX.md | rg 'código'` → linha com ok, sem desatualizado
  - [ ] Push seguinte na main que mude src/ → commit novo de codigo/ na branch contexto
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: AG-0161 → resolvido (E007)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR do workflow; a branch contexto continua legível.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E008 — Trocar os três retratos vencidos do sistema por um estado atual curto e datado

- **Rastreio:** EA-0008, LB-0003, LB-1157, LB-1565, PR-0003, LB-1194
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E006, E007, E010, E011
- **Objetivo de negócio:** Todo agente começa pela situação de hoje, e não por um retrato de agosto que já gerou retrabalho.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `AGENTS.md:152,184` manda ler `ESTADO_ATUAL.md` (126 KB, retrato de 16/08). `docs/pendencias/_linha-de-base.md` (226 KB; :24, :55, :974, :1093, :1155-1160, :1193, :1565, :1684, :2459) e `docs/prod-readiness.md:3-9` (183 migrations, 0 runners) também se dizem atuais. Hoje são 202 migrations, 64 edges e a gravação só começa após aceite.
- **Escopo, fazer:**
  1. Mover os 3 com `git mv` para docs/historico/ (nomes com data), aviso de histórico e data no topo, sem mudar o corpo; formatar com prettier 3.10.3.
  2. Criar `ESTADO_ATUAL.md` novo no mesmo caminho, até 15 KB: o que funciona, o que falta e o comando que mede cada número.
  3. Criar `_linha-de-base.md` nova, até 200 linhas, só com pendências abertas; citar `recordingConsent.ts` e que a gravação usa `recording_sessions`, não `session_recordings`.
  4. Trocar `docs/prod-readiness.md` por um ponteiro de até 10 linhas; ajustar os links em `docs/ADR.md:9-12` e `docs/SLA.md`.
- **Escopo, NÃO fazer:** Não reescrever o texto histórico nem editar migrations que citam `ESTADO_ATUAL.md` em comentário.
- **Arquivos/objetos:** `ESTADO_ATUAL.md`, `docs/pendencias/_linha-de-base.md`, `docs/prod-readiness.md`, `docs/ADR.md`, `docs/SLA.md`, `docs/historico/README.md` (novo)
- **Checklist de conclusão:**
  - [ ] `wc -c < ESTADO_ATUAL.md` → menor que 15000
  - [ ] `wc -l < docs/pendencias/_linha-de-base.md` → menor que 200
  - [ ] `rg -n '122/122|183 migrations|0 runners' ESTADO_ATUAL.md docs/pendencias/_linha-de-base.md docs/prod-readiness.md` → 0 linhas
  - [ ] `grep -L 'Documento histórico' docs/historico/*.md` → só `README.md` ou vazio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: EA-0008, LB-0003, PR-0003 → resolvido (E008)
  - [ ] Inventário atualizado: LB-1157 → parcial, fecha em E179; LB-1565 → parcial, fecha em E009; LB-1194 → parcial, fecha em E177
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E009 — Corrigir `AGENTS.md`, mapa do repositório e guias de CI, domínio e automação

- **Rastreio:** AG-0107, AG-0127, AG-0143, LB-1884, RD-0004, SA-0132, LB-1565
- **Onda / ordem:** Onda 1 · depois de E008 · paralelizável com E007, E012, E013, E014
- **Objetivo de negócio:** Agente novo para de seguir número, comando e endereço de banco que não existem mais.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `AGENTS.md:107-109,130` cita dois projetos Supabase que saíram do código; :127 nega a proteção da main que :77 confirma; :112,143-155,185 e `mapa-repo.md:12,21-37,43-59,63-93` trazem contagens velhas (504 hooks, 59 edges; hoje 180 e 64). Também `github-ci.md:11,33`, `regras-dominio.md:10-17,41-44,71,76`, `scripts-autonomos.md:76,107,142-170`.
- **Escopo, fazer:**
  1. `AGENTS.md`: corrigir :107-109, :112, :127, :130, :143-155, :162-164 e :185; `npm run lint` e `npm ci` funcionam hoje.
  2. `mapa-repo.md`: refazer :12, :21-37, :43-59 e :63-93 (7 specs, porta 8081, 0 erro de tipo); onde houver contagem, escrever o comando que conta.
  3. `github-ci.md:11,33` e `.hermes.md:8`: repositório público, main protegida com 17 checks; `scripts-autonomos.md:76,107,142,147,153-155,170`: marcar como superado, com data.
  4. `regras-dominio.md:10-17,41-44,71,76`: tirar `src/constants/roles.ts` e as linhas antigas do guard (hoje `src/guards/index.tsx:64`).
  5. `SKILL.md:31-33`: 180 hooks e lint válido, idêntico nas duas cópias. Rodar o guarda com `CLAUDE_MD_BASE`=origin/main.
- **Escopo, NÃO fazer:** Não reduzir arquivo vigiado a menos de 50% do tamanho nem mexer em `AGENTS.md:38-41` (etapa E006).
- **Arquivos/objetos:** `AGENTS.md`, `docs/agentes/mapa-repo.md`, `docs/agentes/github-ci.md`, `docs/agentes/regras-dominio.md`, `docs/agentes/scripts-autonomos.md`, `.hermes.md`, `.agents/skills/sentinela-v2/SKILL.md`, `.claude/skills/sentinela-v2/SKILL.md`
- **Checklist de conclusão:**
  - [ ] `grep -cE 'ybvdtjpy|rmiznlz|sem branch protection' AGENTS.md` → 0
  - [ ] `grep -nE '504 arquivos|479 arquivos|85 edge|102 .\.sql|constants/roles|356 erros herdados' AGENTS.md docs/agentes/*.md` → 0 linhas
  - [ ] `diff .agents/skills/sentinela-v2/SKILL.md .claude/skills/sentinela-v2/SKILL.md` → vazio
  - [ ] `CLAUDE_MD_BASE=origin/main node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: AG-0107, AG-0127, AG-0143, RD-0004, SA-0132, LB-1565 → resolvido (E009)
  - [ ] Inventário atualizado: LB-1884 → parcial, fecha em E182
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E010 — Corrigir `banco.md` e apagar os SQLs antigos que os guias mandam não executar

- **Rastreio:** BD-0045, LB-0228, LB-1589, RD-0025, SP-0054, MG-0001, MR-0056, DE-0017
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E007, E008, E011, E012
- **Objetivo de negócio:** Nenhum agente roda por engano SQL antigo que desfaz permissões já ajustadas no banco.
- **Tipo:** limpeza · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `banco.md:45-59,65,162-178` fala em `config.toml` errado, 102 migrations, 85 funções, migrate-helper e `--include-all` (hoje 202, 64, e nenhum dos dois existe). sql/ (4 arquivos) e `MIGRATION_PLAN_FOR_CLAUDE_WEB.md` são roteiros vencidos; `regras-dominio.md:25-27`, `banco.md:156` e `SECURITY_PRACTICES.md:54` mandam não executar o primeiro.
- **Escopo, fazer:**
  1. Conferir que nada importa sql/ nem o plano (`rg` em src, scripts, .github) e apagar os 5 arquivos.
  2. `banco.md`: reescrever :45-59, :61-73, :87-94, :160-178 com o estado de hoje (`deploy.yml:86` sem `--include-all`; as 2 funções dadas como ausentes existem).
  3. Tirar as citações em `banco.md:11,73,141,156`, `regras-dominio.md:25-27`, `mapa-repo.md:18,54` e `SECURITY_PRACTICES.md:54`.
  4. Rodar `node scripts/ci/format-ratchet.mjs --update-baseline` e o guarda de integridade.
- **Escopo, NÃO fazer:** Não rodar SQL no banco e não apagar o histórico de credenciais de `banco.md:197-212`.
- **Arquivos/objetos:** `sql/create_missing_rpcs.sql`, `sql/probe_attendance_columns.sql`, `sql/probe_attendance_constraints.sql`, `sql/probe_attendance_enums.sql`, `MIGRATION_PLAN_FOR_CLAUDE_WEB.md`, `docs/agentes/banco.md`, `docs/agentes/regras-dominio.md`, `docs/agentes/mapa-repo.md`, `docs/SECURITY_PRACTICES.md`, `scripts/ci/prettier-baseline.json`
- **Checklist de conclusão:**
  - [ ] `test ! -d sql && test ! -f MIGRATION_PLAN_FOR_CLAUDE_WEB.md; echo $?` → 0
  - [ ] `rg -n 'create_missing_rpcs|MIGRATION_PLAN' docs/agentes AGENTS.md docs/SECURITY_PRACTICES.md` → 0 linhas
  - [ ] `rg -n '85 fun|102 arquivos|102 migrations|include-all --yes' docs/agentes/banco.md` → 0 linhas
  - [ ] `CLAUDE_MD_BASE=origin/main node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: BD-0045, LB-0228, LB-1589, RD-0025, SP-0054, MG-0001 → resolvido (E010)
  - [ ] Inventário atualizado: MR-0056 → parcial, fecha em E188; DE-0017 → parcial, fecha em E011
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert traz os arquivos de volta; nada foi executado no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E011 — Corrigir os guias de publicação e infraestrutura e enxugar os modelos de `.env`

- **Rastreio:** DI-0107, LB-1152, EN-0013, DE-0017, KU-0011, LB-2098
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E008, E010, E012, E013
- **Objetivo de negócio:** Quem publica ou configura o ambiente segue instrução que funciona e não preenche chave que nada lê.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `deploy-infra.md:5-8,81-95,107-121,143-150` diz Docker quebrado, Helm vazio e `.env` sem Supabase; tudo isso já foi refeito (Dockerfile, helm/templates, `.env`.production.example:4-5). `deployment.md:17,35,47` e `troubleshooting.md:15` ensinam `--include-all`, retirado na #1048. `.env.example:7,14,24-38,45-46` traz chaves que nada lê.
- **Escopo, fazer:**
  1. `deploy-infra.md`: refazer :5-8, :81-95, :107-121 e :143-150; Dockerfile serve a SPA na porta 80 e o chart tem 6 modelos conferidos em `ci.yml:402-413`.
  2. `deployment.md:17,35,47` e `troubleshooting.md:13-16`: comando sem `--include-all`, com o motivo (issue 851), e 64 funções.
  3. `KUBERNETES.md:11-26`, `SELF_HOSTING.md:41,46-49` e `helm/README.md:24-27`: estado real e `VITE_SUPABASE_PUBLISHABLE_KEY`.
  4. `.env.example`: tirar `JWT_SECRET`, `SESSION_SECRET`, `SMTP_*`, `S3_*`, `AWS_*`, `REDIS_URL`, PORT, `APP_URL` e `VITE_API_URL`; pôr as 5 `VITE_*` lidas nos 3 modelos.
  5. Corrigir em `AGENTS.md:125` a frase de que os três modelos discordam.
- **Escopo, NÃO fazer:** Não tocar Dockerfile, compose, workflow (R3) nem `deploy-infra.md:38-47` (etapa E006).
- **Arquivos/objetos:** `docs/agentes/deploy-infra.md`, `docs/deployment.md`, `docs/troubleshooting.md`, `docs/KUBERNETES.md`, `docs/SELF_HOSTING.md`, `helm/README.md`, `.env.example`, `.env.local.example`, `.env.production.example`, `AGENTS.md`
- **Checklist de conclusão:**
  - [ ] `diff <(rg -o '^VITE_\w+' .env.example | sort -u) <(rg -oIN 'import.meta.env.(VITE_\w+)' -r '$1' src | sort -u)` → vazio
  - [ ] `rg -n 'include-all' docs/deployment.md docs/troubleshooting.md` → 0 linhas ou só como proibido
  - [ ] `rg -n '## Docker.*quebrado|nenhum template de recurso|VITE_SUPABASE_ANON_KEY' docs/agentes/deploy-infra.md docs/KUBERNETES.md docs/SELF_HOSTING.md helm/README.md` → 0 linhas
  - [ ] `CLAUDE_MD_BASE=origin/main node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: DI-0107, LB-1152, DE-0017, KU-0011 → resolvido (E011)
  - [ ] Inventário atualizado: EN-0013 → parcial, fecha em E189; LB-2098 → parcial, fecha em E189
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E012 — Fazer o termo e os avisos de gravação dizerem o prazo de guarda que vale hoje

- **Rastreio:** LB-0039, LB-1089a, LB-2454a, PI-0343, EA-0405b, RM-0079b, DK-0022, SC-0055
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E010, E011, E013, E014
- **Objetivo de negócio:** O funcionário assina um termo que corresponde ao que a empresa faz com o vídeo da tela dele.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D20 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O termo (`desktop-agent/src/services/recordingConsent.ts:31`), o aviso (`src/main.ts:257` e 261) e a janela (`src/renderer/index.html:255`) dizem que a gravação some em 7 dias. A rotina expire-recordings saiu da agenda em 21/12 (migration 20261221120000), pela ordem de guardar tudo. Há 0 gravações no banco, então nenhum aceite antigo é afetado.
- **Escopo, fazer:**
  1. Com a opção (B) aprovada, trocar a frase do prazo por: guardada pelo prazo definido pela empresa, hoje sem descarte automático.
  2. Subir `RECORDING_CONSENT_VERSION`: o aceite antigo deixa de valer e a caixa volta a aparecer.
  3. Alinhar aviso e log de `main.ts:257-261`, a caixa de aceite de `index.html:255` e o comentário de `config.ts:12`.
  4. Teste em `recordingConsent.test.ts` que lê os 3 arquivos e falha se algum citar prazo diferente do termo; corrigir `desktop-agent.md:22`.
  5. Se o dono escolher (A), fechar sem mudar o prazo: agendar o descarte só de vídeo é outra PR, R3, antes da primeira gravação.
- **Escopo, NÃO fazer:** Não religar expire-recordings nem outra rotina que apaga dado, e não instalar o agente antes desta PR.
- **Arquivos/objetos:** `desktop-agent/src/services/recordingConsent.ts`, `desktop-agent/src/services/recordingConsent.test.ts`, `desktop-agent/src/main.ts`, `desktop-agent/src/renderer/index.html`, `desktop-agent/src/config.ts`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D20, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n '7 dias' desktop-agent/src` → 0 linhas
  - [ ] `cd desktop-agent && npx vitest run --config vitest.config.ts src/services/recordingConsent.test.ts` → 0 falhas
  - [ ] `rg -n '2026-12-continuous-recording' desktop-agent/src` → 0 linhas (versão trocada)
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Agente instalado na máquina piloto mostra o termo novo e pede novo aceite antes de gravar
  - [ ] Inventário atualizado: LB-0039, LB-1089a, LB-2454a, PI-0343, EA-0405b, RM-0079b, DK-0022, SC-0055 → resolvido (E012)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e gerar o instalador anterior; nenhum dado do banco muda.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E013 — Mostrar presença real na tela Monitoramento e gravá-la quando o agente envia dado

- **Rastreio:** EA-0407, EA-0407b
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E011, E012, E014, E015
- **Objetivo de negócio:** A tela central do produto deixa de dizer que todo mundo está offline com produtividade zero.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `useMonitoringPage.ts:52-61` fixa status offline e `productivity_score` 0, e usa `employees.updated_at` como última atividade. `employee_status` só é escrita pelo ponto (`TimeClockPage.tsx:179` e 217); agent-collector atualiza só `agent_keys.last_seen_at`. O contador de online exige atividade nos últimos 5 min (`useActiveEmployees.ts:18`).
- **Escopo, fazer:**
  1. Em agent-collector, com `employee_id` resolvido, fazer upsert em `employee_status` (onConflict `employee_id`): online e `last_activity_at` a cada evento, offline no logout.
  2. No evento idle, que o agente manda na volta da pausa, somar `idle_minutes` e manter online.
  3. Em `useMonitoringPage.ts`, ler `employee_status` com a mesma janela de 5 min de `useActiveEmployees.ts` e usar `last_activity_at`.
  4. Calcular a produtividade do dia por `productivity_logs`; sem linha no dia, exibir 'sem dado' em vez de 0.
- **Escopo, NÃO fazer:** Não criar tabela nem coluna; não mudar a janela de 5 minutos nem a tela de ponto.
- **Arquivos/objetos:** `src/hooks/useMonitoringPage.ts`, `src/pages/MonitoringPage.tsx`, `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `src/pages/__tests__/Monitoring.test.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n '= "offline";|productivity_score: 0,' src/hooks/useMonitoringPage.ts` → 0 linhas
  - [ ] `npx vitest run src/pages/__tests__/Monitoring.test.tsx` → caso novo: visto há 1 min = 1 online; sem coleta = 'sem dado'
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → caso novo: atividade grava online, logout grava offline
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /monitoring, funcionário sem coleta aparece com 'sem dado' e quem teve atividade nos últimos 5 minutos aparece online
  - [ ] Inventário atualizado: EA-0407, EA-0407b → resolvido (E013)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; as linhas de `employee_status` voltam a ser escritas só pelo ponto.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
