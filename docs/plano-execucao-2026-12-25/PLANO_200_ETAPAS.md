# Plano de 200 etapas: Sentinela V2

## 1. Cabeçalho

- **Sistema:** Sentinela V2, repositório `adm01-debug/Sentinela_V2`, branch base `main`
- **Auditoria usada:** o repositório não tem uma auditoria única "planejado × não executado". A fonte são os documentos que registram pendência, promessa e estado: `docs/pendencias/`, `ESTADO_ATUAL.md`, `docs/auditoria/`, `docs/garimpo/INVENTARIO.md`, os roteiros, os guias de `docs/` e `docs/agentes/`. HEAD de origem: o que cada documento cita
- **HEAD atual:** `fba8b955` (31/12/2026). Todos os itens foram conferidos lendo o código deste HEAD e o retrato do banco de 31/12, 03:18 UTC, gerado pelo próprio repositório
- **Data do plano:** 31/12/2026 (a pasta tem a data do pedido, 25/12/2026, igual à dos outros sistemas)
- **Itens em aberto:** 481 registros. O mesmo problema aparece em vários documentos; todos os IDs foram mantidos
- **Destino deles:** 472 com etapa, 7 só com decisão do dono, 2 excluídos com motivo. Outras 204 linhas planejadas já terminaram ou não serão feitas
- **Etapas:** 200, sendo 59 com aprovação humana obrigatória (R3) · **Ondas:** 8 · **Decisões pendentes:** 43
- **Numeração:** o repositório já usa E001 a E150 (`docs/auditoria-design/PLANO-150.md`) e E3xx (Promo 360). Em branch e PR deste plano, use P200 (exemplo: `claude/fix-P200-E067-preload-do-agente-270102-0900`)

Não verificado ao planejar: o banco ao vivo (o conector recusou a credencial), o site no ar (endereço fechado para a sessão) e o agente instalado (nenhuma máquina Windows disponível). O que depende disso está marcado ⚠ e começa em E002 a E004.

## 2. Resumo para o dono

1. O Sentinela tem painel, banco e funções prontos, mas o programa que coleta dado ainda não funciona instalado. Sem ele, quase todas as telas ficam vazias.
2. A onda 1 põe no ar o que está parado desde 27/12 e tira da tela, do termo e dos guias o que não é verdade.
3. A onda 2 arruma convite, papéis, controles sem efeito e pedidos da LGPD.
4. A onda 3 faz o agente funcionar em um computador piloto. A onda 4 faz as regras de coleta e proteção valerem.
5. A onda 5 liga avisos e rotinas. A onda 6 completa ou esconde os recursos entregues pela metade.
6. As ondas 7 e 8 cuidam de testes, backup, limpeza e documentos.
7. Depende de você: 43 decisões (seção 3), o seu sim em 59 etapas e um computador Windows para o piloto.
8. Sem resposta, cada decisão tem um caminho seguro, e só as etapas dela ficam paradas.

## 3. Decisões pendentes

Opções, custo, risco e caminho seguro de cada uma estão em [decisoes.md](decisoes.md).

<!-- prettier-ignore-start -->

| Nº | Decisão | Etapas bloqueadas |
| --- | --- | --- |
| D01 | Por onde você quer ser avisado quando algo grave acontecer? | E109, E110, E111, E112, E113, E114, E120 |
| D02 | Login com Google, login SSO, código por SMS, passkey e bloqueio por país: ligar de verdade ou tirar da tela? | E043, E044, E045, E050 |
| D03 | A empresa tem ou vai contratar central de eventos de segurança (SIEM), antivírus corporativo com console (EDR) ou mapa pago? | E108, E122, E134, E135 |
| D04 | O Sentinela deve só avisar ou também impedir pendrive, print, aplicativo e site? | E029, E077, E093, E095 |
| D05 | Quem será gravado, com que aviso na tela, e como cada pessoa confirma que sabe? | E031, E059, E069, E090 |
| D06 | Quer registrar quem consulta telas e dados das pessoas e ter prova que resista numa disputa? | E060, E061, E062, E130 |
| D07 | Onde o instalador fica disponível, para quais sistemas, e compramos o certificado que evita o alerta do Windows? | E087, E088, E089 |
| D08 | Quais análises sobre o comportamento da equipe você quer ligar, sabendo que são sensíveis pela LGPD? | E131, E132, E133 |
| D09 | O Sentinela vai acompanhar celular ou localização dos funcionários? | E144, E145, E147 |
| D10 | Em qual computador e com qual pessoa instalamos o agente primeiro? | E080, E105, E199 |
| D11 | O agente pode ler o texto de toda captura e de arquivos copiados para achar CPF, cartão e contrato protegido? | E096, E098, E103 |
| D12 | Autoriza trocar as chaves de acesso geral entre os sistemas por acessos restritos e fechar o que ninguém usa? | E116, E123, E124 |
| D13 | Quais papéis existem e o que cada um pode abrir, inclusive as bases de clientes e colaboradores vindas de outros sistemas? | E039, E040, E042 |
| D14 | O Sentinela é só da Promo Brindes ou será vendido a outras empresas? | E149, E177 |
| D15 | Se o banco se perder hoje, quanto de trabalho você aceita perder, e posso testar se a cópia volta mesmo? | E162, E163 |
| D16 | Confirma que o sistema não vai registrar o que a pessoa digita, onde clica nem quais sites visita? | E030, E104 |
| D17 | O código do aplicativo autenticador passa a ser obrigatório para quem é administrador? | E046, E047 |
| D18 | Quando um funcionário pedir a eliminação dos dados dele, o sistema apaga ou só tira o nome? E inclui imagens e vídeos? | E054, E055 |
| D19 | O Departamento Pessoal passa a ser o lugar oficial do cadastro de funcionários e da hora extra? | E139, E140 |
| D20 | A sua ordem de guardar tudo vale também para o vídeo da tela dos funcionários? | E012 |
| D21 | A imagem da tela do funcionário pode ir para uma empresa de inteligência artificial ler o texto? | E097 |
| D22 | Há 12 tabelas que nada usa, algumas com poucos dados de pessoas, e 7 funções sem uso, 5 delas de limpeza. Guardar ou apagar? | E173 |
| D23 | O Sentinela vai ser instalado no servidor de algum cliente, fora da nuvem que usamos hoje? | E189 |
| D24 | Contratamos um servidor de passagem de vídeo para ver a tela de quem está fora do escritório? | E082 |
| D25 | Quem será o encarregado de dados, e o Sentinela vai ser vendido ou auditado por alguém de fora? | E063 |
| D26 | Alguém vai usar o Sentinela em outro idioma? | E032 |
| D27 | Existe exigência de guardar os dados no Brasil? | E034 |
| D28 | O site está parado na versão de 27/12 porque a Vercel bloqueia as publicações. Quando o motivo aparecer, posso ajustar e publicar tudo? | E006 |
| D29 | Posso retirar do GitHub 5 segredos que nada usa e registrar a data da rotação de credenciais que o guia do banco pede? | E065 |
| D30 | Você quer entregar laudo que terceiros possam conferir no site se é autêntico? | E146 |
| D31 | Quem recebe o aviso quando o site ou o banco cair, e o documento que promete 99,99% continua? | E036 |
| D32 | O Sentinela entra 2027 como teste controlado ou já como sistema oficial, e em quais partes vamos concentrar o trabalho? | E177 |
| D33 | Além do Promo 360, algum outro sistema vai ler dados do Sentinela? | E149 |
| D34 | Onde os erros e a lentidão do painel devem ser registrados? | E156 |
| D35 | Qual é o endereço oficial do Sentinela? | E035 |
| D36 | O domínio sentinela.app é da empresa? Ele aparece como contato de segurança e remetente de e-mail. | E127 |
| D37 | O funcionário pode encerrar o agente pelo ícone da bandeja? | E086 |
| D38 | Quando houver violação grave, o sistema pode cortar o acesso sozinho ou só com o seu clique? | E138 |
| D39 | Quais recursos prontos e nunca usados a empresa vai usar em 2027: entrada única (SSO/SCIM), antivírus corporativo (EDR), envio a SIEM, impressão digital de documentos, dados de colaboração e pedidos do titular? | E149 |
| D40 | As análises por regra devem mudar de nome ou você quer contratar uma IA de verdade? | E033 |
| D41 | Você quer ver a produtividade do dia hora a hora? | E106 |
| D42 | O código do Sentinela está aberto na internet. Quer deixar público ou tornar privado? | nenhuma |
| D43 | Posso escrever as regras do negócio a partir do que você já decidiu, para você só confirmar? | nenhuma |

<!-- prettier-ignore-end -->

## 4. Regras globais de execução

1. Uma etapa por vez por agente. Antes de começar, marque no CSV "em andamento, agente, data/hora"; não pegue etapa já marcada por outro.
2. Liste as PRs abertas. Se alguma toca os mesmos arquivos, **pare e reporte**: não trabalhe em cima dela nem abra outra.
3. Branch nova a partir da `main` atualizada: `<prefixo>/<tipo>-P200-E<NNN>-<slug>-<AAMMDD-HHMM>` (tipo: fix, feat, chore, infra, docs). Nunca commit na `main` nem em branch de outro agente. Antes de cada push, confirme que o último commit da branch é seu.
4. Diff mínimo: só o que a etapa pede. Outro problema vai para "Achados fora de escopo" (seção 9), sem correção.
5. Commits curtos com prefixo aceito pelo commitlint (feat, fix, docs, style, refactor, perf, test, chore, revert, ci, build). A PR traz etapa, IDs, o que mudou e o que foi verificado de verdade.
6. R3 (banco, dado, permissão, segredo, CI, infra, custo, arquitetura): abra a PR e **não mergeie** sem aprovação humana registrada (quem e quando).
7. Nunca afirme que testou o que não rodou. Sem como verificar, escreva `não verificado — motivo`.
8. Ao concluir, marque os checkboxes, anexe a evidência, atualize matriz e status: ✅ concluída, ⛔ bloqueada com motivo, ↩️ revertida.
9. As restrições do dono prevalecem sobre este plano: nada direto na `main`, PR sempre, merge é produção, DDL e migration só com aprovação, segredo nunca em código, commit, PR ou resposta.

Próprias deste repositório:

- Merge na `main` publica o site (Vercel) **e**, pelo `deploy.yml`, aplica as migrations e publica as funções. PR com migration só pode ser mergeada depois do sim do dono.
- Enquanto E006 não fechar, etapa de tela pode ser mergeada, mas fica "aguardando publicação" e só fecha com o item "Em produção" visto.
- A `main` exige 17 checks e branch atualizada; só squash. `npm run build` usa `bun`.
- "Guardar tudo": o descarte automático está pausado por ordem do dono desde dezembro. Nenhuma etapa religa sem a decisão D20 ou D18 aprovada.
- O repositório é público: nada de nome de funcionário, IP, imagem, valor de segredo ou detalhe de falha aberta em PR, issue ou documento. Cite o ID e trate o detalhe com o dono.
- O CI barra o nome do CRM antigo em `docs/`, `src/` e funções; por isso o plano aponta a auditoria dele como `docs/auditoria/*-dependencias.md`.
- Banco `jgnmwvzephsozsqmcpzb`; Vercel `sentinela-v2`, time `promo-brindes-2027`. Leia `AGENTS.md` e, conforme a etapa, `docs/agentes/`.
- "(novo)" é arquivo que a etapa cria; a data no nome de migration é exemplo, use a do dia. ⚠ é fato não provado ao planejar: prove antes de depender dele. 🔄 no CSV: arquivo mudou depois deste plano, reconfirme antes.

## 5. Mapa de ondas

<!-- prettier-ignore-start -->

| Onda | Objetivo | Etapas | Depende de | Paralelismo |
| --- | --- | --- | --- | --- |
| Preparação | Confirmar base, acessos, dados e o que está no ar | E001 a E005 | nada | sequencial |
| 1. Verdade na tela, nos guias e no ar | O que a tela, o termo e os guias dizem passa a ser verdade, e o site volta a receber publicações | E006 a E037 | Preparação | 31 de 32 podem andar em paralelo |
| 2. Acesso e privacidade | Entra quem deve, cada controle age de fato e o pedido do titular é atendido | E038 a E066 | Onda 1 | 20 de 29 podem andar em paralelo |
| 3. Agente instalado numa máquina piloto | O agente abre, conecta, envia dado e se atualiza em um computador de verdade | E067 a E091 | Onda 2 | 21 de 25 podem andar em paralelo |
| 4. Coleta, políticas e proteção de dados que agem | A regra marcada na tela muda o que o agente coleta, avisa ou bloqueia | E092 a E107 | Onda 3 | 14 de 16 podem andar em paralelo |
| 5. Avisos, rotinas e integrações | O aviso certo chega a alguém, e a rotina prometida roda sozinha | E108 a E129 | Onda 4 | 17 de 22 podem andar em paralelo |
| 6. Recursos entregues com elo faltando | Cada recurso pronto passa a receber dado e a produzir efeito, ou sai do menu | E130 a E155 | Onda 5 | 18 de 26 podem andar em paralelo |
| 7. Testes automáticos, banco e backup | Erro é barrado antes do ar, e a volta do banco é provada | E156 a E170 | Onda 6 | 11 de 15 podem andar em paralelo |
| 8. Limpeza e documentos | O repositório fica menor e os documentos dizem o que existe | E171 a E190 | Onda 7 | 18 de 20 podem andar em paralelo |
| Fechamento | Documentos verdadeiros, inventário fechado e prova final | E191 a E200 | Onda 8 | sequencial |

<!-- prettier-ignore-end -->

O campo "paralelizável com" traz até 4 vizinhas que não tocam os mesmos arquivos nem dependem uma da outra. Etapa com migration nunca é paralela.

## 6. As 200 etapas

Cada onda abre com o diagrama de dependências.

- [Preparação, E001 a E005](etapas/0-preparacao.md)
- [Onda 1, E006 a E013](etapas/onda-1-a.md)
- [Onda 1, E014 a E021](etapas/onda-1-b.md)
- [Onda 1, E022 a E029](etapas/onda-1-c.md)
- [Onda 1, E030 a E037](etapas/onda-1-d.md)
- [Onda 2, E038 a E046](etapas/onda-2-a.md)
- [Onda 2, E047 a E056](etapas/onda-2-b.md)
- [Onda 2, E057 a E066](etapas/onda-2-c.md)
- [Onda 3, E067 a E074](etapas/onda-3-a.md)
- [Onda 3, E075 a E082](etapas/onda-3-b.md)
- [Onda 3, E083 a E091](etapas/onda-3-c.md)
- [Onda 4, E092 a E098](etapas/onda-4-a.md)
- [Onda 4, E099 a E107](etapas/onda-4-b.md)
- [Onda 5, E108 a E114](etapas/onda-5-a.md)
- [Onda 5, E115 a E121](etapas/onda-5-b.md)
- [Onda 5, E122 a E129](etapas/onda-5-c.md)
- [Onda 6, E130 a E137](etapas/onda-6-a.md)
- [Onda 6, E138 a E146](etapas/onda-6-b.md)
- [Onda 6, E147 a E155](etapas/onda-6-c.md)
- [Onda 7, E156 a E162](etapas/onda-7-a.md)
- [Onda 7, E163 a E170](etapas/onda-7-b.md)
- [Onda 8, E171 a E180](etapas/onda-8-a.md)
- [Onda 8, E181 a E190](etapas/onda-8-b.md)
- [Fechamento, E191 a E200](etapas/9-fechamento.md)

O rastreador está em [plano_200_etapas.csv](plano_200_etapas.csv).

## 7. Matriz de rastreabilidade

[Parte 1](matriz_rastreabilidade.md) e [parte 2](matriz_rastreabilidade_2.md): os 481 itens, cada um com a etapa, a decisão ou o motivo.

## 8. Excluídos

[excluidos.md](excluidos.md): 2 itens abertos sem etapa e 204 linhas planejadas que já terminaram ou não serão feitas.

## 9. Achados fora de escopo

Executores: anotem aqui data, etapa, arquivo:linha e uma frase. Falha de segurança aberta não entra: vai direto ao dono.

## 10. Autoverificação

- Etapas: 200, numeradas sem salto. Itens em aberto sem destino: 0 de 481. Etapas sem ID de origem: 0.
- Dependências sem ciclo, nenhuma aponta para etapa posterior. Pares paralelos com arquivo em comum: 0.
- R3 com aprovação no checklist e rollback descrito: 59 de 59. Decisões com recomendação e lista de etapas: 43 de 43.
- Arquivos citados que não existem no HEAD e não estão como "(novo)" ou ⚠: 0. Abandonado nenhum volta sem decisão aprovada.
- Documentos de origem lidos por inteiro: 115. A lista de 6.102 arquivos apagados do garimpo foi tratada por script. Nome e tamanho em bytes:

- `raiz`: .env.example 1491, .env.local.example 664, .env.production.example 574, AGENTS.md 14745, AUDITORIA_ENTERPRISE_SENTINELA.md 4951, ESTADO_ATUAL.md 125890, MIGRATION_PLAN_FOR_CLAUDE_WEB.md 8419, Makefile 1031, README.md 918, ROADMAP.md 1895, SECURITY.md 838, VERSION.md 683, VPAT.md 534, audit_report.md 4951
- `.lovable`: plan.md 3795
- `docs`: A11Y_AUDIT.md 3196, ACCESSIBILITY.md 502, ADR.md 4133, AGENTE_MACOS_LINUX.md 3882, API_KEYS.md 1640, AUDITORIA_ENTERPRISE_SENTINELA.md 7102, AUDITORIA_FUNCIONALIDADES.md 16562, AUDIT_TRAIL.md 4475, AUTHENTICATION.md 2855, AUTHORIZATION.md 3847, BACKUP_RESTORE.md 2905, COMPLIANCE_GUIDE.md 3150, DATA_PRIVACY.md 2615, DESKTOP_AGENT.md 2848, DISASTER_RECOVERY.md 6571, DOCKER.md 4922, ENCRYPTION.md 4616, FUNCIONALIDADES_COMPLETAS.md 10346, GAP_ANALYSIS_ENTERPRISE.md 15240, I18N.md 1516, IMPLEMENTATION_COMPLETE_v20.md 3088, INCIDENT_RESPONSE.md 4004, INTEGRATIONS.md 1050, KUBERNETES.md 2175, LOGGING.md 3547, MOBILE_APP.md 999, MONITORING.md 2423, PERMISSIONS.md 1018, PLANO_IMPLEMENTACAO_COMPLETO.md 27179, PLANO_IMPLEMENTACAO_DEFINITIVO_v18.md 21661, PLANO_IMPLEMENTACAO_EXAUSTIVO.md 49047, PLANO_IMPLEMENTACAO_v18.md 16362, PLANO_MELHORIAS_PENDENTES_v20.md 33469, PLANO_MELHORIAS_v14.md 58312, PROMPT_CONTINUACAO_v14.md 5965, QA-CLEANUP-REPORT.md 3706, QA-REPORT.md 4979, QA_AUDIT_REPORT_v20.md 5361, RATE_LIMITING.md 4815, README.md 575, ROADMAP_2026.md 13849, ROADMAP_Q1_2026.md 7416, RUNBOOK.md 3657, SECURITY_AUDIT.md 3170, SECURITY_PRACTICES.md 2977, SELF_HOSTING.md 2068, SLA.md 3489, TESTING.md 5911, TRIAGEM_PASSIVO_ARQUIVO.md 5500, VPAT.md 4373, WEBHOOKS.md 983, api-reference.md 3589, architecture.md 5365, deployment.md 4451, faq.md 1060, prod-readiness.md 19702, troubleshooting.md 6405, user-guide.md 1214
- `docs/adr`: 000-template.md 64, 001-react-framework.md 85, 002-supabase-backend.md 85, 003-tailwind-css.md 81, 004-zustand-state.md 84, 005-react-query-vs-zustand.md 775, 006-i18next.md 72, 007-edge-functions-pattern.md 780, 008-siem-architecture.md 696
- `docs/agent`: live-view.md 4668
- `docs/agentes`: banco.md 18824, deploy-infra.md 18095, desktop-agent.md 9215, github-ci.md 24638, mapa-repo.md 16489, regras-dominio.md 5517, scripts-autonomos.md 20792
- `docs/auditoria`: *-dependencias.md 7240, orfaos-decisoes-2026-12-24.md 3082, orfaos-src.json 44627, orfaos-src.md 57187, prs-bloqueadas-ddl.md 5598
- `docs/ci`: README.md 12906
- `docs/contexto`: 00-INDEX.md 8961
- `docs/garimpo`: INVENTARIO.md 1455371
- `docs/guides`: API_INTEGRATION.md 1627, AUTHENTICATION.md 501, CONFIGURATION.md 2353, CUSTOM_THEMES.md 411, DEPLOYMENT.md 381, INSTALLATION.md 627, MONITORING_SETUP.md 493, QUICK_START.md 467, SINCRONIZACAO_FONTES_EXTERNAS.md 4770, SSO_SETUP.md 438, WEBHOOKS.md 412
- `docs/pendencias`: 2026-11-20-alert-route-violation-detail.md 2392, 2026-12-18-particionamento-inerte.md 73342, 2026-12-21-particionamento-medicao.md 4018, _linha-de-base.md 226429
- `docs/resgate-bd-docker`: 133b9d452b36.sql 880, README.md 973
