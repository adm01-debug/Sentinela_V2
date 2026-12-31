# Matriz de rastreabilidade (parte 1 de 2)

São 481 itens em aberto, conferidos em 31/12/2026 na `main` `fba8b955`. O número do ID é a linha do documento de origem, na data em que foi lido. O mesmo problema aparece em vários documentos: todos os IDs ficam, apontando para a mesma etapa. Continua em [matriz_rastreabilidade_2.md](matriz_rastreabilidade_2.md).

Tipo: 🟨 parcial, ❌ não iniciado, 🟦 órfão, ⬛ abandonado, ⚠️ não verificável, 📄 documento falso, ❔ decisão, 🔑 depende de credencial ou serviço externo.

<!-- prettier-ignore-start -->

| ID | Item | Tipo | Etapas ou destino |
| --- | --- | --- | --- |
| AA-0011 | Metade das funções não valida entrada com Zod nem usa a base… | 🟨 | E126, E171 |
| AD-0085 | Auditoria de docs/ marca SSO, teclas e conclusão como entregues | 📄 | E175 |
| AE-0005 | Duas auditorias idênticas na raiz declaram o sistema 10/10 | 📄 | E175 |
| AE-0018 | Desempenho no uso real não é medido | ❌ | E156 |
| AF-0135 | Relatório agendado nunca sai sozinho: a tela promete envio… | 🟨 | E019, E111 · D01 |
| AF-0197 | Regras de acesso à internet são cadastradas e ninguém as aplica | RESOLVIDO (E029) | E029 · D04 |
| AF-0252 | Dois documentos declaram tudo pronto com provas que não existem | 📄 | E175 |
| AG-0107 | `AGENTS.md` aponta dois projetos Supabase errados que não existem… | 📄 | E009 |
| AG-0127 | `AGENTS.md` e `github-ci.md` se contradizem sobre proteção da main… | 📄 | E009 |
| AG-0143 | Contagens e comandos do `AGENTS.md` e do mapa do repositório… | 📄 | E009 |
| AG-0155 | 9 alvos do Makefile chamam comandos que não existem | ⬛ | E188 |
| AG-0161 | Retrato do código para agentes está congelado desde 08/12 e o… | 🟨 | E007 |
| AJ-0008 | Duas numerações de decisões de arquitetura que se contradizem | 📄 | E182 |
| AM-0016 | RESOLVIDO (E028) | E028 | E028 |
| AQ-0015 | Visão de arquitetura está com números velhos | 📄 | E182 |
| AR-0011 | Registro diz que criar regra de alerta tem página; a rota só… | 📄 | E184 |
| AT-0003 | `AUDIT_TRAIL` diz que não há SIEM e COMPLIANCE diz que a… | 📄 | E179 |
| AT-0051 | Login, falha de login, exportação e consulta de dado pessoal… | ❔ | E060, E061 · D06 |
| AU-0012 | Guias de autenticação e práticas de segurança citam arquivos e… | 📄 | E180 |
| AU-0013 | Botão Entrar com Google aparece no login com o provedor… | PARCIAL (E043) | E043 |
| AU-0031 | Segundo fator por SMS está na tela e desligado no provedor | RESOLVIDO (E045) | E045 |
| AU-0044 | Encerrar dispositivo deve encerrar a sessão | RESOLVIDO (E051) | E051 |
| AY-0031 | Teste automático de acessibilidade não cobre nenhuma tela com… | 🟨 | E157 |
| AY-0033 | Leitor de tela, teclado de ponta a ponta, zoom e agente nunca… | ⚠️ | E157 |
| AZ-0020 | Guia de autorização descreve papéis e código de outro sistema | 📄 | E180 |
| BD-0045 | `banco.md` descreve um banco e um conjunto de funções que não… | 📄 | E010 |
| BD-0056 | Tipos do banco no código estão defasados e ninguém os regenera | 🟨 | E159, E160 |
| BD-0108 | 10 tabelas vivas sem migration de criação, com motivos… | 🟨 | E161 |
| BD-0182 | Login com Google passa pela Lovable e está desligado no Supabase | PARCIAL (E043) | E043 |
| BD-0184 | Leitura de texto das capturas depende da Lovable | ❔ | E097 · D21 |
| BD-0208 | Rotação de credenciais: registro incompleto | 🔑 | E065 · D29 |
| BD-0232 | `activity_logs`: segunda trilha de auditoria que nunca foi ligada | 🟦 | E185 · D22 |
| BR-0035 | Guia de backup conta com restauração a qualquer ponto, que não… | 📄 | E162 · D15 |
| BR-0046 | Guias de recuperação citam função errada e cenários de… | 📄 | E181 |
| BX-0005 | Auditoria do CRM antigo cita 59 edges e 12 jobs; hoje são 64 e 11 | 📄 | E184 |
| BX-0070 | Leitura do Departamento Pessoal por acesso restrito | 🔑 | E123 · D12 |
| BX-0074 | Leitura das três fontes externas por acesso restrito | ❔ | E124 · D12 |
| CG-0025 | Guia de conformidade com números velhos e controles que não… | 📄 | E179 |
| CG-0037 | Faltam encarregado (DPO), planos de incidente e continuidade… | 🔑 | E063 · D25 |
| CW-0013 | Documentação dos workflows diz que o Deploy "não publica nada"… | 📄 | E165 |
| CX-0003 | 547 arquivos do retrato gerado foram parar na main e estão… | 🟨 | E184 |
| CX-0027 | Regras de negócio escritas por humano nunca foram preenchidas | ❌ | D43 (registro em E005 e E196) |
| DA-0013 | RESOLVIDO (E028) | E028 | E028 |
| DE-0017 | Guia de deploy manda usar `--include-all`, retirado por aplicar… | 📄 | E010, E011 |
| DI-0038 | Site parado na versão de 27/12 e documentação explica com… | 🔑 | E006 · D28 |
| DI-0060 | Catálogo de chaves do servidor tem nome errado e está incompleto | 📄 | E108 |
| DI-0065 | Chaves externas que faltam: e-mail, Slack, push, mapa… | 🔑 | E109, E110, E112 · D01 |
| DI-0107 | `deploy-infra.md` diz que o Docker está quebrado e o Helm é… | 📄 | E011 |
| DI-0123 | Kubernetes, Terraform, Prometheus e Grafana versionados sem uso… | ⬛ | E189 · D23 |
| DI-0143 | Chart Helm passa no CI, mas o pod não sobe | 🟨 | E189 |
| DI-0159 | Sentry preparado, mas sem prova de que está ligado nem tradução… | 🔑 | E128 |
| DI-0160 | Codecov e publicação automática de versão configurados e nunca… | ⬛ | E188 |
| DK-0014 | Botões de baixar o agente apontam para um endereço onde nada é… | 🟨 | E015, E087, E088 · D07 |
| DK-0022 | O funcionário assina que a gravação some em 7 dias, mas nada… | ❔ | E012 · D20 |
| DK-0030 | Gravação interrompida fica "gravando" para sempre | 🟨 | E078 |
| DK-0036 | Agente nunca provado em máquina real: gravação, captura e ao… | ⚠️ | E080, E081, E082 · D10 |
| DK-0047 | RESOLVIDO (E028) | E028 | E028 |
| DK-0050 | Instalador .rpm falha no CI e o passo fica verde | 🟨 | E015, E089 · D07 |
| DP-0024 | Eliminação de dados do titular sempre falha: consulta coluna… | RESOLVIDO (E053) | E053 |
| DP-0024b | Lista de expurgo LGPD está desatualizada e pula tabelas em… | 🟨 | E054, E055 · D18 |
| DP-0026 | `DATA_PRIVACY` nega consentimento que existe e promete expurgo… | 📄 | E179 |
| DR-0016 | Nenhum backup foi restaurado e nenhum simulado de desastre foi… | ❌ | E163 · D15 |
| EA-0008 | `AGENTS.md` manda todo agente começar por um retrato de agosto | 📄 | E008 |
| EA-0360 | Idiomas: 6 oferecidos, mas 34 de 373 telas e componentes… | ❔ | E032 · D26 |
| EA-0381 | Painel de limites de requisição quase não tem efeito | 🟨 | E125 |
| EA-0382 | Geobloqueio pode ser ligado, mas nada o aplica | RESOLVIDO (E050) | E050 · D02 |
| EA-0382b | Alcance do bloqueio de IP no painel web | RESOLVIDO | E049 - painel informa o alcance (8cfcc26) |
| EA-0382c | Pontuação de segurança mede controles sem efeito e ignora o 2FA… | 🟨 | E018 |
| EA-0383 | Configurações do aplicativo não têm efeito: manutenção, 2FA… | RESOLVIDO (E048) | E048 |
| EA-0383b | Segundo fator opcional também para administrador | RESOLVIDO (E046) | E046 |
| EA-0384 | Passkey pode ser cadastrada, mas não serve para entrar | RESOLVIDO (E045) | E045 |
| EA-0385 | Aviso de novo dispositivo nunca dispara | RESOLVIDO (E051) | E051 |
| EA-0392 | Equipe montada na tela não entra no comparativo por setor | 🟨 | E141 |
| EA-0394 | Organograma não mostra hierarquia: ninguém informa gestor nem… | 🟨 | E142 |
| EA-0395 | Funcionários do Departamento Pessoal ficam no espelho e não… | 🟨 | E139 · D19 |
| EA-0396 | Conquistas sempre vazias: não há tela para criar medalha | 🟨 | E143 |
| EA-0402 | Agente de desktop deve ser barrado no gateway: chamadas saem… | 🟨 | E072 |
| EA-0402b | Coleta do agente nunca foi provada numa estação real | ⚠️ | E080 · D10 |
| EA-0402c | Lista de dispositivos nunca recebe estação do agente | 🟨 | E073 |
| EA-0402d | Chave do agente ligada ao funcionário pelo nome | 🟨 | E085 |
| EA-0402e | Políticas de monitoramento salvas na tela são ignoradas pelo… | 🟨 | E014, E094 |
| EA-0403 | Monitoramento móvel inteiro sem aplicativo que o alimente | 🟦 | E147 · D09 |
| EA-0404 | Detalhe de teclas digitadas promete dado que o agente não coleta | RESOLVIDO (E030) | E030 · D16 |
| EA-0404b | Contagem de teclas e janela ativa podem faltar no instalador | ⚠️ | E071, E081 |
| EA-0405 | Gravação interrompida fica "gravando" para sempre | 🟨 | E078 |
| EA-0405b | Termo assinado promete descarte em 7 dias, mas nada é descartado | 📄 | E012 · D20 |
| EA-0405c | Modo oculto do agente retira o aviso de gravação que o termo… | RESOLVIDO (E031) | E031 · D05 |
| EA-0406 | Sessão ao vivo nunca foi provada e falta servidor TURN | 🔑 | E082 · D24 |
| EA-0407 | Tela Monitoramento mostra todos offline e produtividade 0 por… | 🟨 | E013 |
| EA-0407b | Agente não atualiza a presença: só bater ponto deixa alguém… | 🟨 | E013 |
| EA-0408 | Regras de acesso à internet não bloqueiam nada | RESOLVIDO (E029) | E029 · D04 |
| EA-0408b | Navegação nunca é coletada: agente não envia evento de URL | 🟨 | E104 · D16 |
| EA-0415 | Regras de aplicativo (permitir/bloquear) não chegam ao agente | PARCIAL (E029: aviso na tela; bloqueio fecha em E093) | E029, E093 · D04 |
| EA-0416 | Violação de USB, print e captura não avisa ninguém | 🟨 | E117 |
| EA-0416b | Violação não gera aviso no Slack nem no WhatsApp | 🟨 | E120 · D01 |
| EA-0419 | Regras de violação cadastradas não criam violação | 🟨 | E118, E119 |
| EA-0422 | Relato de vazamento pela área de transferência se perde sem rede | 🟨 | E083 |
| EA-0423 | OCR em nuvem do agente é sempre recusado e o da tela não tem… | 🟨 | E097 · D21 |
| EA-0425 | Upload pelo navegador, anexo de e-mail e pasta de rede não são… | 🟨 | E016, E101 |
| EA-0425b | Política criada na tela não alcança transferência de arquivo | 🟨 | E100 |
| EA-0426 | Bloqueio de USB e de print sempre ligado, sem política e com… | 🟨 | E077, E095 · D04 |
| EA-0427 | Cerca virtual não recebe posição de ninguém | 🟨 | E145 · D09 |
| EA-0427b | Cerca vale para todos: a atribuição por funcionário é ignorada | 🟨 | E144 · D09 |
| EA-0440 | Hora extra pode ser aprovada, mas ninguém consegue pedir | 🟨 | E140 · D19 |
| EA-0441 | Produtividade sairá 0%: agente não classifica e a edge não usa… | 🟨 | E092 |
| EA-0448 | Pontuação de risco (UEBA) só calcula quando alguém aperta o… | 🟨 | E121 |
| EA-0448b | Modo de observação do UEBA não é salvo nem usado | 🟨 | E020 |
| EA-0450 | Catálogo MITRE tem 5 técnicas e não há como ampliar | 🟨 | E136 · D03 |
| EA-0451 | Telas dizem "IA", mas as análises são regras e estatística | 📄 | E033 · D40 |
| EA-0454 | Sentimento e mineração de integrações sem nenhuma fonte ligada | 🔑 | E133 · D08 |
| EA-0454b | Coaching nunca gera orientação: sem gatilho e lendo tabela… | 🟨 | E131 · D08 |
| EA-0454c | Console EDR só sincroniza no clique e não tem console cadastrado | 🔑 | E134 · D03 |
| EA-0455 | Telemetria de consultas sem gravador | 🟦 | E026 |
| EA-0463 | Relatório agendado nunca é enviado: falta o job | 🟨 | E111 |
| EA-0464 | Verificação pública de relatório sem relatório assinado para… | 🟦 | E146 · D30 |
| EA-0482 | Edge send-slack-notification sem nenhum chamador | 🟦 | E115 |
| EA-0517 | Sete tabelas sem gravador nem leitor no código | 🟦 | E153, E173 · D22 |
| EA-0522 | Telas afirmam retenção ativa e conformidade com o descarte… | 📄 | E017, E018 · D20 |
| EA-0531 | Site de produção parado na versão de 27/12: publicações… | 🔑 | E006 · D28 |
| EA-0534 | Agente não tem canal de instalação nem de atualização | 🟨 | E015, E087, E088 · D07 |
| EA-0536 | Dois robôs de dependência configurados ao mesmo tempo | 🟦 | E166 |
| EA-0538 | Docker, Kubernetes, Helm e Terraform sem uso em produção | ❔ | E189 · D23 |
| EA-0539 | Prometheus e Grafana sem métrica para ler | 🟦 | E189 · D23 |
| EA-0547 | WhatsApp sem provedor configurado | 🔑 | E109 · D01 |
| EA-0548 | Mapa funciona sem Mapbox; o segredo e a edge ficaram opcionais | 🔑 | E108 · D03 |
| EA-0549 | E-mail do sistema não sai: falta Resend e SMTP | 🔑 | E110 · D01 |
| EA-0550 | Aviso no navegador sem chaves VAPID | 🔑 | E112 · D01 |
| EA-0550b | Push de celular (FCM) sem aplicativo e com chave de API antiga | 🟦 | E147 · D09 |
| EA-0553 | Erros gravados no banco não têm tela e o Sentry pode estar sem… | 🟨 | E156 · D34 |
| EA-0556 | Documentação de API no produto sem chave de API para clientes | ❔ | E149 · D33 |
| EA-0558 | Planos e cobrança num sistema de uso interno | ❔ | E149 · D14 |
| EA-0579 | Meta de cobertura configurada sem nenhuma medição | 🟨 | E188 |
| EA-0628 | Conformidade conta geobloqueio ligado como controle cumprido | 🟨 | E018 |
| EA-0632 | Pseudonimização dada como entregue, mas não existe no código | 📄 | E177 · D14 |
| EA-0635 | Login SSO montado, porém SAML está desligado no Supabase | RESOLVIDO (E044) | E044 |
| EA-0637 | Região de dados escolhida na tela não muda onde o dado fica | RESOLVIDO (E034) | E034 · D27 |
| EA-0638 | Prova de backup depende de registro manual | 🟨 | E162, E163 · D15 |
| EA-0640 | Custo mensal só é fotografado no clique | 🟨 | E149 · D14 |
| EA-0806 | `VERSION.md` declara 100% de cobertura e versão que não existe | 📄 | E178 |
| EA-0877 | Definir se o Sentinela está em piloto ou em produção | ❔ | D32 (registro em E005 e E196) |
| EA-0878 | Repriorizar o roteiro de 2026, que terminou | ❔ | E177 · D32 |
| EA-0967 | Dívida de lint e formato segue no baseline | 🟨 | E174 |
| EC-0074 | Tela de login promete criptografia de ponta a ponta, que não… | 📄 | E025 |
| EC-0082 | Guias de criptografia e cache afirmam riscos e ausências que… | 📄 | E181 |
| EN-0013 | Modelos de `.env` trazem 15 variáveis que nada lê e o documento… | 📄 | E011, E189 |
| FC-0086 | Detalhe de teclas digitadas tem tela e tabela, mas nenhum… | RESOLVIDO (E030) | E030 · D16 |
| FC-0093 | Registro de cliques e de sites prometido não tem quem capture | ⬛ | E104 · D16 |
| FC-0108 | Contagem de teclas depende do iohook, módulo antigo que o build… | ⚠️ | E074, E080, E081 |
| FC-0156 | Classificação produtivo/improdutivo nunca acontece: todo tempo… | 🟨 | E092 |
| FC-0177 | Recursos de IA parados: falta a chave que o documento diz não… | 🔑 | E177 |
| FQ-0026 | FAQ promete iPhone e Android e outros comportamentos que não… | 📄 | E176 |
| FQ-0036 | Funcionário encerra o agente pelo item Sair da bandeja; o FAQ… | ❔ | E086 · D37 |
| GA-0016 | DLP de arquivo olha só o nome e o caminho, nunca o conteúdo | 🟨 | E103 · D11 |
| GA-0017a | Transferência aparece como bloqueada, mas o arquivo já foi… | 🟨 | E016 |
| GA-0017b | Bloqueio de USB sem política por sistema | 🟨 | E077, E095 · D04 |
| GA-0019 | Alerta de palavra sensível no OCR é recusado ou nem chega a ser… | 🟨 | E098 |
| GA-0026 | Risco de saída não acumula histórico e falta o sinal de… | 🟨 | E132 · D08 |
| GA-0027 | Sentimento depende de sinais que nenhuma integração envia | 🟨 | E133 · D08 |
| GA-0032 | QRadar, Chronicle, Elastic e LEEF anunciados, mas não há… | 📄 | E177 |
| GA-0033 | Evento que ocorre com o conector SIEM em pausa é descartado… | 🟨 | E122 |
| GA-0034 | Playbook SOAR nunca roda para chamada de usuário: quebra na… | 🟨 | E137 |
| GA-0034a | Playbook SOAR não deixa rastro: a trilha é gravada numa coluna… | 🟨 | E137 |
| GA-0034b | Playbook SOAR: alinhar a busca da isenção ao cadastro | 🟨 | E137 |
| GA-0034c | Suspensão automática: ligar o botão ao seu efeito | 🟨 | E138 · D38 |
| GA-0035 | TAXII publica, mas nenhum consumidor externo consegue autenticar | 🟨 | E135 · D03 |
| GA-0036a | EDR: importação só por clique, e a do CrowdStrike sempre vem… | 🟨 | E134 · D03 |
| GA-0036b | Isolar host pelo EDR não informa qual host: o pedido leva só um… | 🟨 | E134 · D03 |
| GA-0040 | Linha do tempo forense: a fonte Ações nunca traz nada | 🟨 | E023 |
| GA-0042 | Pacote pericial leva só hashes: o perito não recebe os registros | 🟨 | E130 · D06 |
| GA-0045 | Busca no texto das capturas só acha o que foi processado à mão… | 🟨 | E098 · D11 |
| GA-0050 | Pacote enterprise sem código: decidir de uma vez o que não será… | ❔ | E177 · D14 |
| GA-0058 | Coleta automática de evidência de conformidade não existe | 🟨 | D25 (registro em E005 e E196) |
| GA-0063 | Pseudonimização opt-in anunciada como entregue não existe | ❌ | D25 (registro em E005 e E196) |
| GA-0071a | Tela de Coaching não carrega: busca a empresa numa coluna que… | 🟨 | E021 |
| GA-0071b | Nada gera nudge de coaching: sem gatilho e lendo tabela que não… | 🟨 | E131 · D08 |
| GA-0072 | Mineração de colaboração não tem conector: nada traduz Slack… | 🔑 | E133 · D08 |
| GA-0097 | Playbook não isola a estação nem avisa por canal externo | ❌ | D03 (registro em E005 e E196) |
| GA-0106 | `GAP_ANALYSIS` desatualizado nos dois sentidos: nega o que existe… | 📄 | E177 |
| GA-0115 | Adoção zero nos recursos entregues: congelar frente nova até… | ❔ | E177 · D32 |
| GC-0007 | Auditoria de dependência no CI nunca reprova | ❔ | E167 |
| GC-0085 | Dívida congelada de lint, formatação e arquivos órfãos | 🟨 | E174 |
| GC-0093 | Testes das funções falham ao acaso por baixar bibliotecas da… | 🟨 | E168 |
| GC-0147 | Workflow "Preview" não publica prévia nenhuma e a prévia da… | 🟨 | E165 |
| GC-0150 | Dois workflows com o mesmo nome "Security Scan" fazem a mesma… | 🟨 | E167 |
| GC-0161 | Três robôs de atualização de dependência configurados ao mesmo… | 🟨 | E166 |
| GC-0172 | `CODEOWNERS_v15` é resquício que o GitHub ignora | 🟦 | E188 |
| GD-0014 | Guias de implantação, início rápido, temas e configuração… | 📄 | E176 |
| GF-0083 | Guia de sincronização cita o job único que foi substituído por… | 📄 | E183 |
| GH-0004 | Guia de login promete Microsoft, GitHub, link mágico e sessão… | 📄 | E180 |
| GI-0035 | Garimpo diz que o risco de saída não está na main; está no… | 📄 | E184 |
| GI-0038 | Garimpo diz que falta o `.sql` do resgate de bancos Docker; ele… | 📄 | E184 |
| GI-0050 | Ramos antigos já incorporados esperando etiqueta e exclusão | ⚠️ | E169 |
| GI-0054 | PRs #957 e #958 (atualização de ações do CI) seguem abertas | ❔ | E166 |
| GI-0099 | Plano de design: a E150 entrou na main, mas segue desmarcada | 📄 | E184 |
| GI-0100 | Oito planos e roteiros de 2025 que se contradizem na raiz de… | ⬛ | E175, E177 |
| GI-0101 | Issues abertas sem triagem do dono | ❔ | E006, E165 |
| GI-0111 | Lista do garimpo chama de 'ausentes hoje' 100 arquivos que… | 📄 | E184 |
| GM-0003 | RESOLVIDO (E028) | E028 | E028 |
| GS-0007 | Botão "Entrar com SSO" aparece, mas o SAML está desligado no… | RESOLVIDO (E044) | E044 |
| GW-0005 | Guia de webhooks lista 4 eventos; o sistema só envia 1 | 📄 | E183, E186 |

<!-- prettier-ignore-end -->

## Siglas

<!-- prettier-ignore-start -->

| Sigla | Documento |
| --- | --- |
| AA | `docs/adr/` |
| AD | `docs/AUDITORIA_ENTERPRISE_SENTINELA.md` |
| AE | `AUDITORIA_ENTERPRISE_SENTINELA.md` (idêntico a `audit_report.md`) |
| AF | `docs/AUDITORIA_FUNCIONALIDADES.md` |
| AG | `AGENTS.md` |
| AJ | `docs/ADR.md` |
| AK | `docs/API_KEYS.md` |
| AM | `docs/AGENTE_MACOS_LINUX.md` |
| AQ | `docs/architecture.md` |
| AR | `docs/pendencias/2026-11-20-alert-route-violation-detail.md` |
| AT | `docs/AUDIT_TRAIL.md` |
| AU | `docs/AUTHENTICATION.md` |
| AY | `docs/A11Y_AUDIT.md` |
| AZ | `docs/AUTHORIZATION.md` |
| BD | `docs/agentes/banco.md` |
| BR | `docs/BACKUP_RESTORE.md` |
| BX | `docs/auditoria/*-dependencias.md` |
| CG | `docs/COMPLIANCE_GUIDE.md` |
| CW | `docs/ci/README.md` |
| CX | `docs/contexto/00-INDEX.md` |
| DA | `docs/DESKTOP_AGENT.md` |
| DE | `docs/deployment.md` |
| DI | `docs/agentes/deploy-infra.md` |
| DK | `docs/agentes/desktop-agent.md` |
| DO | `docs/DOCKER.md` |
| DP | `docs/DATA_PRIVACY.md` |
| DR | `docs/DISASTER_RECOVERY.md` |
| EA | `ESTADO_ATUAL.md` |
| EC | `docs/ENCRYPTION.md` |
| EN | `.env.example` |
| FC | `docs/FUNCIONALIDADES_COMPLETAS.md` |
| FQ | `docs/faq.md` |
| GA | `docs/GAP_ANALYSIS_ENTERPRISE.md` |
| GA7 | `docs/guides/API_INTEGRATION.md` |
| GC | `docs/agentes/github-ci.md` |
| GD | `docs/guides/DEPLOYMENT.md` |
| GF | `docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md` |
| GH | `docs/guides/AUTHENTICATION.md` |
| GI | `docs/garimpo/INVENTARIO.md` |
| GM | `docs/guides/MONITORING_SETUP.md` |
| GN | `docs/guides/INSTALLATION.md` |
| GS | `docs/guides/SSO_SETUP.md` |
| GW | `docs/guides/WEBHOOKS.md` |
| IN | `docs/INTEGRATIONS.md` |
| IR | `docs/INCIDENT_RESPONSE.md` |
| IT | `docs/I18N.md` |
| KU | `docs/KUBERNETES.md` |
| LB | `docs/pendencias/_linha-de-base.md` |
| LO | `docs/LOGGING.md` |
| LP | `.lovable/plan.md` |
| LV | `docs/agent/live-view.md` |
| MG | `MIGRATION_PLAN_FOR_CLAUDE_WEB.md` |
| MO | `docs/MOBILE_APP.md` |
| MR | `docs/agentes/mapa-repo.md` |
| MT | `docs/MONITORING.md` |
| OD | `docs/auditoria/orfaos-decisoes-2026-12-24.md` |
| OS | `docs/auditoria/orfaos-src.md` |
| PC | `docs/PLANO_IMPLEMENTACAO_COMPLETO.md` |
| PD | `docs/auditoria/prs-bloqueadas-ddl.md` |
| PE | `docs/PERMISSIONS.md` |
| PF | `docs/PLANO_IMPLEMENTACAO_DEFINITIVO_v18.md` |
| PI | `docs/pendencias/2026-12-18-particionamento-inerte.md` |
| PM | `docs/pendencias/2026-12-21-particionamento-medicao.md` |
| PP | `docs/PROMPT_CONTINUACAO_v14.md` |
| PQ | `docs/PLANO_MELHORIAS_v14.md` |
| PR | `docs/prod-readiness.md` |
| PV | `docs/PLANO_IMPLEMENTACAO_v18.md` |
| PW | `docs/PLANO_MELHORIAS_PENDENTES_v20.md` |
| PX | `docs/PLANO_IMPLEMENTACAO_EXAUSTIVO.md` |
| QA | `docs/QA-REPORT.md` |
| R1 | `docs/ROADMAP_Q1_2026.md` |
| RB | `docs/resgate-bd-docker/README.md` |
| RD | `docs/agentes/regras-dominio.md` |
| RE | `docs/api-reference.md` |
| RK | `docs/RUNBOOK.md` |
| RL | `docs/RATE_LIMITING.md` |
| RM | `docs/ROADMAP_2026.md` |
| RR | `ROADMAP.md` |
| SA | `docs/agentes/scripts-autonomos.md` |
| SC | `docs/SECURITY_AUDIT.md` |
| SE | `SECURITY.md` |
| SL | `docs/SLA.md` |
| SP | `docs/SECURITY_PRACTICES.md` |
| TE | `docs/TESTING.md` |
| TP | `docs/TRIAGEM_PASSIVO_ARQUIVO.md` |
| TS | `docs/troubleshooting.md` |
| UG | `docs/user-guide.md` |
| VE | `VERSION.md` |
| VR | `VPAT.md` |
| WH | `docs/WEBHOOKS.md` |

<!-- prettier-ignore-end -->
