# Matriz de rastreabilidade (parte 2 de 2)

Continuação de [matriz_rastreabilidade.md](matriz_rastreabilidade.md), onde estão a legenda e as siglas.

<!-- prettier-ignore-start -->

| ID | Item | Tipo | Etapas ou destino |
| --- | --- | --- | --- |
| IN-0015 | INTEGRATIONS nega Teams e Jira e não cita SIEM, EDR nem… | 📄 | E183 |
| IT-0003 | Seletor oferece 6 idiomas, mas só 8 de 128 páginas são… | ❔ | E032 · D26 |
| KU-0011 | Guia de Kubernetes diz que o chart Helm não tem template; ele… | 📄 | E011 |
| KU-0013 | Infraestrutura de referência sem uso: terraform inválido, k8s… | 🟦 | E189 · D23 |
| LB-0003 | Linha de base mistura estado atual e histórico e afirma números… | 📄 | E008 |
| LB-0039 | Gravação promete descarte em 7 dias, mas o expurgo saiu da… | ❔ | E012 · D20 |
| LB-0085 | Site no ar parado no commit de 27/12 e verificações apontam… | PARCIAL (E035) | E006, E035 · D28, D35 |
| LB-0104 | Botão 'Continuar com Google' pode não funcionar: provedor… | RESOLVIDO | E043 - botao Google e dependencia Lovable removidos (d972046) |
| LB-0143 | Violação marcada como 'gestor avisado' mesmo quando o webhook… | 🟨 | E024 |
| LB-0149a | WhatsApp sem credencial: nenhum envio real provado | 🔑 | E109 · D01 |
| LB-0149b | Histórico de WhatsApp mostra cerca de 480 mensagens que o… | ⚠️ | E022 |
| LB-0151a | Sem `RESEND_API_KEY` nenhum e-mail de alerta, relatório ou… | 🔑 | E110 · D01 |
| LB-0151b | Slack: decidir se o canal continua, com 2 rotinas rodando sem… | ❔ | E114, E115 · D01 |
| LB-0151c | OCR em nuvem depende de `LOVABLE_API_KEY`, que não existe | 🔑 | E097 · D21 |
| LB-0151d | Push móvel usa API antiga do Firebase: a chave pedida não… | 🟨 | E113 · D01 |
| LB-0151e | Visualização ao vivo sem TURN não conecta atrás de NAT restrito | 🔑 | E082 · D24 |
| LB-0165 | Token do Mapbox opcional e mapa de credenciais com nome que não… | 🔑 | E108 · D03 |
| LB-0183 | Relatório agendado nunca é enviado sozinho: não existe agendador | 🟨 | E019, E111 · D01 |
| LB-0184 | Configurações globais: modo de manutenção diz 'usuários… | RESOLVIDO (E048) | E048 |
| LB-0186 | Push no navegador pronto, sem as chaves VAPID nos dois lados | 🔑 | E112 · D01 |
| LB-0205 | Testes das edges dependem do `esm.sh`, que muda o conteúdo sem… | ⬛ | E168 |
| LB-0216 | Check 'Supabase Preview' fica vermelho e não valida nada | ❔ | E165 |
| LB-0228 | Pasta sql/ com 4 scripts avulsos sem uso | 🟦 | E010 |
| LB-0285 | mcp-query publicada sem consumidor conhecido | ❔ | E116 · D12 |
| LB-0291 | `SECURITY_AUDIT` afirma que o 2FA é ligado por `mfa_required`, e… | 📄 | E179 |
| LB-0375 | Catálogo de aplicativos e regras de internet não chegam ao… | PARCIAL (E029: aviso na tela; bloqueio fecha em E093) | E029, E092, E093 · D04 |
| LB-0378 | Regras de violação cadastradas não geram violação nenhuma | 🟨 | E118, E119 |
| LB-0410 | Tela Políticas de Monitoramento grava chaves que o agente não… | 🟨 | E014, E094 |
| LB-0417 | 34 arquivos sem consumidor ainda congelados na lista de órfãos | 🟦 | E185 |
| LB-0451 | 10 tabelas vivas sem CREATE TABLE em migration | 🟨 | E161 |
| LB-0464 | `types.ts` desatualizado: 3 tabelas de casos forenses fora e 76… | 🟨 | E159 |
| LB-0486 | Nenhuma guarda barra consulta do front a tabela inexistente | ❌ | E160 |
| LB-0670 | 'Solicitar aceite' de política não chega a ninguém | RESOLVIDO (E059) | E059 · D05 |
| LB-0679 | Pedido de mudança de plano é gravado e ninguém é avisado | 🟨 | E149 · D14 |
| LB-0720 | Pontuação de risco só é calculada quando alguém clica em… | 🟨 | E121 |
| LB-0743 | Tempo produtivo será sempre zero: o agente não classifica os… | 🟨 | E092 |
| LB-0752 | 'Dia' no Dashboard mostra 7 dias: não há dado por hora | ❔ | E106 · D41 |
| LB-0763 | Cadastro de SIEM não diz que o token é um segredo do servidor | 🟨 | E122 · D03 |
| LB-0783 | Repositório público: manter ou tornar privado | ❔ | D42 (registro em E005 e E196) |
| LB-0786 | Módulos entregues sem nenhum dado porque nenhum agente envia… | ⚠️ | E080, E105 · D10 |
| LB-0787 | Fechamento mensal de custo e região de dados dependem de clique… | 🟨 | E149 · D14 |
| LB-0788 | Nenhuma restauração de backup foi testada | ❌ | E163 · D15 |
| LB-0807 | Entrar com SSO e SCIM prontos, sem provedor cadastrado nem… | RESOLVIDO (E044) | E044 |
| LB-0811 | Instalador do agente não é publicado nem assinado; atualização… | 🟨 | E077, E087, E088 · D07 |
| LB-0815 | Interruptores '2FA obrigatório' e 'lista de IP' ainda sem efeito | RESOLVIDO (E049, ramo copilot/fix-e049-bloqueio-ip-261231-2315; PR/deploy pendentes) | E049 fez o bloqueio nas edges e retirou o bypass de autenticacao (8cfcc26); E046 ligou o interruptor de 2FA ao MFAGuard (app_config.mfa_required, 4d8aaeec); lista de IP depende da E047 |
| LB-0843 | Tela e documentos ainda citam expurgo automático diário que não… | 📄 | E017 |
| LB-0877 | Renomear departamento desliga os funcionários dele em silêncio | 🟨 | E141 |
| LB-0948 | LiveViewCard repete a resolução de URL da captura em vez de… | 🟨 | E172 |
| LB-1018a | Login SSO pronto no código, mas SAML está desligado e nunca foi… | RESOLVIDO (E044) | E044 |
| LB-1018b | Quem entrar por SSO fica sem empresa e sem o papel configurado | RESOLVIDO (E044) | E044 |
| LB-1021 | Exclusão LGPD apaga as linhas e deixa imagens e vídeos no… | 🟨 | E055 · D18 |
| LB-1079a | Políticas de Monitoramento salvam 10 controles que o agente não… | 🟨 | E014, E094 |
| LB-1079b | Editar `screen_capture` em Políticas de Monitoramento apaga? | RESOLVIDO (E064, ramo copilot/fix-e064-politica-monitoramento-261231-2345; PR/deploy pendentes) | E064 | E064: SYSTEM_SETTING_KEYS filtra a listagem e recusa criação; updateMutation lê setting_value e mescla antes de gravar (preserva blur_sensitive/enabled/interval_minutes); 6 testes vitest verdes |
| LB-1089a | Termo de gravação promete apagar em 7 dias, mas nada apaga… | ❔ | E012 · D20 |
| LB-1089b | Tela de Retenção diz que o sistema expurga gravações e… | 📄 | E017 |
| LB-1089c | Sessão de gravação interrompida fica 'gravando' para sempre | 🟨 | E078 |
| LB-1089d | Aceitar o termo reinicia todos os serviços sem parar os antigos | 🟨 | E075 |
| LB-1148 | send-slack-notification não tem nenhum chamador, contra o que o… | 🟦 | E115 |
| LB-1152 | Guia de infra diz que os exemplos de `.env` estão errados; já… | 📄 | E011 |
| LB-1155a | Rotação de credenciais sem registro de data | ❔ | E065 · D29 |
| LB-1155b | Faltam as credenciais de e-mail, Slack, push e TURN: nenhum… | 🔑 | E110, E112 · D01 |
| LB-1155c | Três segredos da Vercel seguem cadastrados no GitHub sem nenhum… | ❔ | E065 · D29 |
| LB-1157 | Documentos ainda dizem que o consentimento da gravação é fixo… | 📄 | E008, E179 |
| LB-1194 | `session_recordings` não tem leitor nem escritor, e três… | 🟦 | E008, E177 · D22 |
| LB-1213 | DLP por OCR só roda com o desfoque ligado; com ele desligado a… | 🟨 | E096 · D11 |
| LB-1214 | OCR em nuvem mandaria a tela sem desfoque a terceiro em… | ❔ | E097 · D21 |
| LB-1251a | Tarefas rápidas do painel recria e apaga tarefas ao mexer em… | 🟨 | E148 |
| LB-1251b | Quem não é admin vê botões de tarefa que falham em silêncio | 🟨 | E148 |
| LB-1262 | Instalador .rpm declarado entregue nunca é gerado | 🟨 | E089 · D07 |
| LB-1277 | Camada de serviço webhookService continua sem consumidor | 🟦 | excluído, ver excluidos.md |
| LB-1339a | Agente instalado não acha o preload: tela de chave, aceite… | 🟨 | E067 |
| LB-1339b | Ícone da bandeja não existe e o agente tenta criá-lo antes de… | 🟨 | E070 |
| LB-1341 | Live View nunca foi provado em máquina real | ⚠️ | E082 · D10, D24 |
| LB-1423 | Mapa funciona com OpenStreetMap; Mapbox só depende de credencial | 🔑 | E108 · D03 |
| LB-1457 | Verificação 'Supabase Preview' fica vermelha apontando para… | ❔ | E165 |
| LB-1564 | Medição de Web Vitals existe, mas calcula errado e não guarda… | 🟨 | E156 |
| LB-1565 | Tabela 'medida' do plano nega recursos que existem: link de… | 📄 | E008, E009 |
| LB-1566 | Push para celular usa o endpoint antigo do FCM, já desligado… | 🟨 | E113, E147 · D01, D09 |
| LB-1569 | Google Analytics ligado no código seria bloqueado pela política… | 🟦 | E156 · D34 |
| LB-1589 | Script SQL antigo que os guias mandam não executar | 🟦 | E010 |
| LB-1701 | Documentos citam serviços que não existem (violationService… | 📄 | E175, E180 |
| LB-1720 | `VPAT.md` da raiz ainda declara conformidade total de… | 📄 | E178 |
| LB-1734 | Acessibilidade sem prova manual: leitor de tela, teclado, zoom… | ⚠️ | E157 |
| LB-1735 | Telas internas fora do teste automático de acessibilidade | 🟨 | E157 |
| LB-1828 | Site publicado parou no commit de 27/12; tudo depois está… | 🔑 | E006 · D28 |
| LB-1884 | Contagens e fatos técnicos vencidos nos documentos que o agente… | 📄 | E009, E182 |
| LB-1955 | OCR em nuvem responde 503: falta a chave do provedor de IA | 🔑 | E097 · D21 |
| LB-1963 | Escolher região de dados (BR, US, EU) não muda onde nada é… | RESOLVIDO (E034) | E034 · D27 |
| LB-1965 | Seis idiomas cobrem só menu e poucas partes; o resto fica em… | 📄 | E032 · D26 |
| LB-1969 | Recursos corporativos prontos sem nenhuma empresa configurada | ❔ | E149 · D39 |
| LB-1973 | SLA promete 99,99% e nada mede a disponibilidade | PARCIAL (E036) | E036 · D31 |
| LB-1996 | Retrato do banco não mostra 4 funções; Mineração de processos… | ⚠️ | E154 |
| LB-2001 | Gamificação sem catálogo de medalhas: não há o que conceder | 🟨 | E143 |
| LB-2002 | Laudo com QR deixou de existir; portal de verificação ficou sem… | 🟦 | E146 · D30 |
| LB-2003 | Limite de uso por plano vale para uma única função | 🟨 | E125 |
| LB-2035 | Dois fluxos de recuperação de senha para manter | RESOLVIDO (E052) | E052 |
| LB-2054 | Nenhuma restauração de backup foi testada | ❌ | E163 · D15 |
| LB-2061a | Relatório agendado não tem agendador | 🟨 | E019, E111 |
| LB-2061b | Coaching nunca gera nudge: nada chama a edge coaching-nudge | 🟨 | E021, E131 · D08 |
| LB-2061c | Edge send-slack-notification no ar sem nenhum chamador | 🟦 | E115 |
| LB-2061d | Coaching lê uma tabela que não existe e ignora o erro | 🟨 | E131 · D08 |
| LB-2078 | Ensaio de carga e teste de invasão externo nunca foram feitos | ❌ | D25 (registro em E005 e E196) |
| LB-2096 | API pública v1 segue só no papel e ocupa menu e ajuda | ❔ | E149 · D33 |
| LB-2098 | `KUBERNETES.md` nega o chart que já existe; Terraform segue… | 📄 | E011, E189 · D23 |
| LB-2118 | Acessibilidade medida só nas 6 telas públicas | 🟨 | E157 |
| LB-2186 | Permissão de leitura das bases espelho a conferir | PARCIAL (E039) | E039 · D13 |
| LB-2236 | Instaladores sem assinatura nem repositório: Apple, Windows e… | 🔑 | E087, E088, E089 · D07 |
| LB-2240 | Tempo do OCR local (P95 abaixo de 800 ms) nunca foi medido | ⚠️ | E096 · D11 |
| LB-2248 | Coleta móvel existe no servidor, mas não há aplicativo que envie | ❔ | E147 · D09 |
| LB-2313 | Botões de download do agente apontam para endereço sem… | 🟨 | E015, E087, E088 · D07 |
| LB-2323a | Agente desktop carrega o preload de um caminho que o build não… | 🟨 | E067 |
| LB-2323b | Ícone da bandeja do agente não existe: a inicialização para… | 🟨 | E070 |
| LB-2323c | Tela do termo de gravação quebra a janela de configuração do… | 🟨 | E068 |
| LB-2341 | Agente nunca foi provado em máquina real | ⚠️ | E071, E080, E105 · D10 |
| LB-2379 | 34 arquivos órfãos congelados, com veredito de resíduo e sem… | 🟦 | E185 |
| LB-2427a | Aceitar o termo religa todos os serviços do agente em… | 🟨 | E075 |
| LB-2427b | Servidor grava tela sem aceite e não guarda qual termo foi… | 🟨 | E069 · D05 |
| LB-2427c | Modo oculto remove o indicador que o termo de gravação promete | RESOLVIDO (E031) | E031 · D05 |
| LB-2453 | Leitura do Departamento Pessoal por acesso restrito (RB-006) | 🔑 | E123 · D12 |
| LB-2454a | Termo promete apagar gravação em 7 dias, mas nada apaga | 📄 | E012 · D20 |
| LB-2454b | Telas e documentos anunciam expurgo automático que não roda mais | 📄 | E017, E018 |
| LB-2454c | Gravação interrompida fica 'Gravando' para sempre | 🟨 | E078 |
| LB-2454d | Sem expurgo, ninguém acompanha o crescimento de vídeo, capturas… | ❔ | E164 |
| LB-2456 | Verificação Supabase Preview falha em PR e não valida nada | 🔑 | E165 |
| LB-2458 | CI ainda roda em Node 20 e o TypeScript 7 espera decisão | ❔ | E166 |
| LB-2459 | Gravação contínua e demais coletas seguem sem política aprovada… | ❔ | E090 · D05 |
| LB-2488 | `types.ts` não foi regerado: 80 citações a tabelas apagadas e 6… | 🟨 | E159, E160 |
| LB-2515a | Relatórios agendados, Métricas e Monitor móvel sumiram do menu | 🟨 | E019, E147 · D09 |
| LB-2515b | Painel de flags avisa que nenhuma tela as lê; hoje quatro… | 📄 | E027 |
| LB-2515c | Flags ignoram empresa e condições, e não recarregam após o login | 🟨 | E027 |
| LB-2553 | Mapa das cercas sem a credencial do Mapbox | 🔑 | E108 · D03 |
| LO-0020 | Guia de logs descreve pino, Express e ELK, que não fazem parte… | 📄 | E181 |
| LP-0005 | Plano do Lovable diz que não há rastreamento de arquivos, mas… | 📄 | E177 |
| LP-0013 | Envio por navegador, anexo de e-mail e pasta de rede não são… | 🟨 | E016, E101 |
| LV-0060 | RESOLVIDO (E028) | E028 | E028 |
| LV-0073 | Visão ao vivo nunca foi provada com instalador e não atravessa… | ⚠️ | E082 · D24 |
| MG-0001 | Plano de migração antigo na raiz, já superado | ⬛ | E010 |
| MO-0003 | Aplicativo móvel não existe, mas há tela, edge e tabelas… | ❔ | E147 · D09 |
| MR-0021 | docs/ com 161 arquivos fora do retrato, nomes duplicados e… | 📄 | E175, E176 |
| MR-0056 | Pastas decorativas: examples (só README), benchmarks, `_smoke` e… | 🟦 | E010, E188 |
| MR-0063 | bun.lock e bun.lockb parados desde novembro e agosto enquanto… | 📄 | E176, E187 |
| MR-0091 | Três configurações de lint-staged, só uma vale | 🟦 | E188 |
| MR-0095 | Scripts soltos de Prisma, app mobile, Redis e Kubernetes que… | ⬛ | E188 |
| MR-0107 | npm run analyze usa ferramenta que não está instalada | ⬛ | E174 |
| MR-0125 | tsconfig: dois arquivos órfãos, 9 atalhos que quebram e… | 🟨 | E174 |
| MR-0130 | Bibliotecas de teste entre as de produção, xlsx vulnerável e… | 🟨 | E187 |
| MT-0039 | Ninguém é avisado quando o site ou a API sai do ar | PARCIAL (E036) | E036 · D31 |
| OS-0001 | Retrato dos órfãos (105) não bate mais com o código | 📄 | E184 |
| OS-0098 | Nove arquivos-índice que ninguém importa | 🟦 | E185 |
| OS-0101 | Dez componentes visuais sem tela | 🟦 | E185 |
| OS-0135 | Doze módulos substituídos por outro que está em uso | 🟦 | E185 |
| OS-0137 | Dez hooks de andaime que só teste usa | 🟦 | E185 |
| OS-0167 | Simulador de MFA é apoio de teste e mora no código do produto | 🟦 | E185 |
| OS-0184 | 51 arquivos de tipos sem nenhum consumidor (eram 15 na… | 🟦 | E186 |
| OS-0204 | Cerca de 100 exportações em arquivos vivos que ninguém chama | 🟦 | E186 |
| OS-0305 | Não há como excluir celular cadastrado nem editar usuário pela… | ❌ | E151 |
| PC-0204 | Medição de desempenho do site calcula FID errado e descarta o… | 🟨 | E156 |
| PD-0001 | Parecer das PRs bloqueadas trata como abertas PRs que já… | 📄 | E184 |
| PD-0054 | Mineração de integrações e sentimento sem nenhum conector que… | 🔑 | E133 · D08 |
| PD-0055 | Coaching: a rotina que gera os avisos nunca é chamada | 🟨 | E131 · D08 |
| PD-0057 | Risco de saída só é gravado quando alguém abre a ficha do… | 🟨 | E132 · D08 |
| PD-0058 | Console EDR sem busca automática: só sincroniza por clique | 🟨 | E134 · D03 |
| PD-0069 | Pedido de exclusão do titular não alcança tabelas criadas em… | 🟨 | E054 · D18 |
| PE-0011 | Guia de permissões ensina componente e papéis que não existem | 📄 | E180 |
| PF-0381 | Scripts e Makefile chamam ferramentas que o projeto não usa | 🟦 | E188 |
| PF-0442 | Agente: ícone da bandeja não existe no repositório nem no pacote | 🟨 | E070 |
| PF-0445 | Agente: janelas carregam o preload de um caminho que o build… | 🟨 | E067 |
| PI-0007 | Dois documentos tratam o particionamento como pendente; ele foi… | 📄 | E184 |
| PI-0179 | Funções do banco sem nenhum chamador: 10 em 96 | 🟦 | E173 · D22 |
| PI-0180 | Edges publicadas sem chamador: send-slack-notification e… | 🟦 | E115, E116 · D12 |
| PI-0183 | Cinco tabelas sem uso no produto, duas delas ainda com dado de… | 🟦 | E173 · D22 |
| PI-0195a | Geobloqueio tem tela e função no banco, mas nenhuma edge… | RESOLVIDO (E050) | E050 · D02 |
| PI-0195b | Conformidade e nota de segurança contam o geobloqueio inerte… | 📄 | E018 |
| PI-0195c | Chaves de VPN, proxy e Tor sem detecção por trás | RESOLVIDO (E050) | E050 · D02 |
| PI-0203 | Chave 'Bypass Autenticação' da whitelist de IP não tem efeito… | RESOLVIDO (E049, ramo copilot/fix-e049-bloqueio-ip-261231-2315; PR/deploy pendentes) | E049 fez o bloqueio nas edges e retirou o bypass de autenticacao (8cfcc26); efeito de 2FA/IP ainda depende das E046-E048 |
| PI-0203b | Alcance do bloqueio de IP nas demais funções | RESOLVIDO (E049, ramo copilot/fix-e049-bloqueio-ip-261231-2315; PR/deploy pendentes) | E049 fez o bloqueio nas edges e retirou o bypass de autenticacao (8cfcc26); efeito de 2FA/IP ainda depende das E046-E048 |
| PI-0215a | Verificação pública de relatório nunca confirma nada: ninguém… | 🟨 | E146 · D30 |
| PI-0215b | Telas que leem tabelas sem escritor: telemetria de consultas e… | 🟨 | E026 |
| PI-0220 | Tabela `rate_limit_alerts` ficou morta: sem leitor, sem escritor… | 🟦 | E173 |
| PI-0222 | `whatsapp_notification_settings`: 8 linhas antigas, nenhum… | 🟦 | E120 |
| PI-0223 | Histórico de WhatsApp mistura ~480 registros antigos de origem… | ⚠️ | E022 |
| PI-0223b | Envio de WhatsApp sem nenhuma configuração ativa no banco | 🔑 | E109 · D01 |
| PI-0224a | Tela /admin/keystrokes lê `keystroke_details`, tabela que nenhum… | RESOLVIDO (E030) | E030 · D16 |
| PI-0224b | Contagem de teclas depende do iohook 0.9.3 com Electron 28; sem… | ⚠️ | E074, E080, E081 |
| PI-0225a | Matriz de permissões protege só 2 rotas; 57 usam o guard de… | 🟨 | E042 · D13 |
| PI-0225b | Guard de rota em equipe, departamentos e contratos a conferir | ⚠️ | E042 · D13 |
| PI-0226 | Cerca geográfica não tem como receber funcionário; a contagem… | 🟨 | E144 · D09 |
| PI-0227 | Seletor oferece 6 idiomas, mas só 18 de 356 telas e componentes… | 🟨 | E032 · D26 |
| PI-0228 | Progresso do checklist inicial fica só no navegador | ❌ | E150 |
| PI-0229 | Impressão digital de documento (DLP) não aceita PDF nem DOCX | ❌ | E102 |
| PI-0241 | useCurrentUserPermissions e `get_user_permissions` reais, mas sem… | RESOLVIDO (E041) | E041 |
| PI-0283 | Validação de CPF/CNPJ e mais 4 utilitários só são usados por… | 🟦 | E186 |
| PI-0342 | `cleanup_rate_limit_logs` apaga registros com mais de 1 hora e o… | ❔ | E173 |
| PI-0343 | Termo promete apagar a gravação em 7 dias, mas a rotina que… | 📄 | E012 · D20 |
| PI-0343b | Tela de retenção e documentos dizem que um job expira os dados… | 📄 | E017 |
| PI-0344 | Desafios de chave de acesso vencidos não têm limpeza agendada | ❔ | E173 |
| PI-0345 | `auto_log_activity`: trigger de auditoria geral pronta e nunca… | ❔ | E173 |
| PI-0348 | Tabelas `_arquivo_*`: 7 registros de pontos duplicados e uma… | ❔ | E173 · D22 |
| PI-0482 | Alerta de dispositivo adivinha a origem pelo texto, embora a… | 🟨 | E117 |
| PI-0505 | Lista de exceções do guarda de esquema descreve RLS desligado… | 📄 | E161 |
| PI-0536 | ESLint 10 e TypeScript 7 recusados de propósito e sem data para… | ❔ | E166 |
| PI-0637 | Gravação contínua de tela ligada por padrão no agente: política… | ❔ | E090 |
| PQ-0161 | Relatório agendado ignora o formato escolhido e não tem quem o… | 🟨 | E019, E111 · D01 |
| PQ-0383 | RESOLVIDO (E045) | RESOLVIDO (E045) | E045 |
| PQ-0742 | Arquivos de automação sem consumidor: codecov, renovate… | 🟦 | E188 |
| PR-0003 | prod-readiness se diz documento vivo e descreve a situação de… | 📄 | E008 |
| PR-0106 | Três segredos da Vercel cadastrados sem uso | 🟦 | E065 · D29 |
| PR-0133 | Biblioteca xlsx vulnerável segue instalada para um código sem… | 🟨 | E187 |
| PW-0275 | Pastas examples e benchmarks são só fachada | 🟦 | E188 |
| PW-0303 | Dependências instaladas sem uso, entre elas xlsx | 🟦 | E187 |
| PW-0373 | Agente quebra em silêncio: sem captura de erro fatal nem aviso… | ❌ | E074 |
| PW-0375 | Agente não registra bloqueio de tela nem o tempo em suspensão | 🟨 | E084 |
| PW-0377 | Agente perde eventos quando fica cerca de 2 minutos sem rede ou… | 🟨 | E083 |
| PW-0387 | Agente: módulos que coletam, bloqueiam e atualizam não têm teste | 🟨 | E076 |
| PW-0431 | Service worker clona a resposta tarde demais e o cache de… | 🟨 | E152 |
| PX-0403 | Não há teste de ponta a ponta dos fluxos de trabalho | 🟨 | E158 |
| QA-0003 | Quatro relatórios de QA de janeiro ocupam docs/ como se fossem… | 📄 | E175 |
| R1-0014 | OCR local pode vir sem palavras: `tesseract.js` 6 não devolve… | ⚠️ | E079 |
| R1-0066 | OCR em nuvem nunca atende o agente: a edge só aceita usuário ou… | 🟨 | E097 · D21 |
| R1-0086 | USB, PrintScreen e DLP de tela não avisam ninguém: gravam… | 🟨 | E117 |
| R1-0088 | Alerta crítico não sai por push, WhatsApp nem Slack; e-mail… | 🟨 | E110, E115, E120 · D01 |
| R1-0097 | Agente macOS sem notarização da Apple | 🔑 | E089 · D07 |
| R1-0108 | Agente nunca foi provado em máquina real, em nenhum sistema | ⚠️ | E080, E089, E096 · D10 |
| R1-0120 | Atualização automática aponta para servidor onde nada é… | 🔑 | E077, E087, E088 · D07 |
| R1-0161a | Agente é barrado no gateway: três edges exigem JWT que ele não… | 🟨 | E072 |
| R1-0161b | As janelas do agente apontam para um `preload.js` que o build não… | 🟨 | E067 |
| R1-0161c | Ícone da bandeja do agente não existe e pode derrubar a… | 🟨 | E070 |
| R1-0161d | Aceitar o termo de gravação inicia todos os serviços do agente… | 🟨 | E075 |
| RB-0015 | Função SQL resgatada do Docker já foi substituída e pode ser… | 🟦 | E184 |
| RD-0004 | Demais trechos vencidos de `regras-dominio.md` | 📄 | E009 |
| RD-0015 | Papel "Admin" e papel "admin" são diferentes: administrador… | PARCIAL (E038) fecha em E040 | E038, E039, E040 - D13; PR aberta sem merge (aguarda sim do dono) e codigo pronto: E038 convite grava papel reconhecido; E039 bases espelho so admin; E040 grafia unica admin (migration/teste em ramo, sem aplicar) |
| RD-0015b | Convidar usuário comum falha sempre e apaga o login recém-criado | RESOLVIDO (E038) | E038 |
| RD-0025 | Script SQL antigo que os guias mandam não executar | ⬛ | E010 |
| RD-0048 | Pasta seed sem uso | ⬛ | E188 |
| RD-0061 | `DATA_PRIVACY.md` promete descarte automático que não roda e nega… | 📄 | E179 |
| RE-0044 | Referência de API usa colunas que não existem | 📄 | E182 |
| RK-0010 | Endereço de produção diverge entre site, CI, documentos e login | PARCIAL (E035) | E035 · D35 |
| RK-0019 | Runbook de operação só tem comandos de infraestrutura que não… | 📄 | E181 |
| RL-0069 | Guia de limites diz que faltam tela e leitores que já existem | 📄 | E182 |
| RL-0090 | Limite por plano vale em 1 de 64 funções; 21 usam contador em… | 🟨 | E125 |
| RM-0019 | `ROADMAP_2026` diz que tudo está implementado em código, banco e… | 📄 | E177 |
| RM-0033 | Tela de redações DLP não mostra as redações feitas nas capturas… | 🟨 | E099 |
| RM-0037 | Pacote .rpm e Mac universal constam como entregues, mas não… | 🟨 | E089 · D07 |
| RM-0041 | OCR e DLP não rodam em 100% das capturas: só com o modo… | 🟨 | E096 · D11 |
| RM-0055 | Score de risco (UEBA) só é calculado se alguém clicar: não há… | 🟨 | E121 |
| RM-0057 | SIEM sem nenhum conector: fila e envio rodam vazios a cada 5… | 🔑 | E122 · D03 |
| RM-0058 | Conector Microsoft Sentinel usa token fixo que vence em cerca… | 🟨 | E122 · D03 |
| RM-0059 | Syslog por UDP/TCP não existe: o endereço é aceito no cadastro… | 🟨 | excluído, ver excluidos.md |
| RM-0064 | Mapeamento MITRE é manual; a detecção automática prometida não… | 🟨 | E136 |
| RM-0078 | Entrega de cópia ao titular (DSAR) é sempre recusada | 🟨 | E056 |
| RM-0078b | Cópia do titular traz só o cadastro e o pedido chega sem aviso? | PARCIAL (E057, ramo copilot/fix-e057-pacote-titular-261208-2811 commit de5f5576f259; E058, ramo copilot/feat-e058-aviso-dsar-261231-2358 commit 42bd785315dd; aguardam aprovação humana R3 e PR/deploy) | E057, E058 | E058: edge dsar-avisos com aviso ao admin da empresa no pedido novo e lembrete a 3 dias, marca só após envio aceito (avisoRules_test 7/7, behavior_test 4/4); migration com colunas, índice e cron horário aguarda aprovação humana e aplicação; E057: RECURSOS_PERMITIDOS com tabelas reais (security_violations, screen_captures, recording_sessions, time_entries, policy_acknowledgments), type 'completo' devolve um arquivo por fonte com contagem, tela monta ZIP com manifest.json/SHA-256; deno test 32 passed, dataexport-wiring 6 passed; falta aviso do prazo (E058) |
| RM-0079a | Políticas de retenção cadastradas não são aplicadas por nenhuma… | ❔ | E017 · D20 |
| RM-0079b | Termo assinado promete apagar a gravação em 7 dias, e nada a… | ❔ | E012 · D20 |
| RM-0081 | Trilha de auditoria não tem cópia fora do banco (bucket WORM… | 🟨 | E062 · D06 |
| RM-0098 | Login único SAML não funciona: está desligado no projeto e a… | RESOLVIDO (E044) | E044 |
| RM-0099 | OIDC corporativo consta como entregue, mas todo cadastro é… | RESOLVIDO (E044) | E044 |
| RM-0100a | Salvar região da empresa sempre falha no banco | RESOLVIDO (E034) | E034 · D27 |
| RM-0100b | Roteamento por região é só cadastro: nenhum upload consulta a… | RESOLVIDO (E034) | E034 · D27 |
| RM-0101 | Recuperação de desastre nunca foi ensaiada: RTO e RPO são só… | ⚠️ | E163 · D15 |
| RM-0102 | Limite de requisições por plano vale em uma única função | 🟨 | E125 |
| RM-0103 | Fechamento mensal do FinOps depende de clique | 🟨 | E149 · D14 |
| RM-0107 | SCIM nunca foi ligado a um provedor de identidade; certificação… | RESOLVIDO (E044) | E044 |
| RM-0118 | Botão Modo de Calibração do UEBA não faz nada | 🟨 | E020 |
| RM-0153 | Painel de normas marca como atendido o que não funciona | 🟨 | E018 |
| RR-0022 | `ROADMAP.md` da raiz parou em abril de 2026 | 📄 | E177 |
| SA-0089 | Vigias de CI do Zapp não portados: ajustes do GitHub e versões… | ❔ | E169 |
| SA-0132 | Observações antigas de `scripts-autonomos.md` já superadas | 📄 | E009 |
| SC-0052 | Configurações do aplicativo são gravadas e nenhum código as… | RESOLVIDO (E048) | E048 |
| SC-0055 | Funcionário aceita gravação 'descartada em 7 dias', mas nenhuma… | ❔ | E012 · D20 |
| SE-0013 | Política de segurança promete canal, prazos, testes e… | ❔ | E178 · D36 |
| SL-0019 | SLA promete 99,99%, crédito, telefone 24/7 e página de status… | PARCIAL (E036) | E036 · D31 |
| SL-0059 | Contatos oficiais usam o domínio sentinela.app, que não aponta… | 🔑 | E127 · D36 |
| SP-0052 | Varredura de dependências duplicada e sem barreira | ❔ | E167 |
| SP-0054 | SQL órfão `sql/create_missing_rpcs.sql` continua no repositório… | 🟦 | E010 |
| TE-0010 | Guia de testes tem contagens e nomes de guards errados | 📄 | E182 |
| TP-0091 | 54 ramos da pasta `sent_w` não foram conferidos arquivo a arquivo | ⚠️ | E184 |
| TS-0165 | Download e atualização do agente apontam para… | 🔑 | E015, E087 · D07 |
| UG-0037 | Guia do usuário descreve exportações e ajustes que as telas não… | 📄 | E176 |
| VE-0003 | Quatro versões diferentes do produto e números de qualidade… | 📄 | E178 |
| VR-0006 | VPAT da raiz e guia de acessibilidade declaram conformidade… | 📄 | E178 |
| WH-0011 | WEBHOOKS lista eventos que nunca são emitidos e API que não… | 📄 | E183 |

<!-- prettier-ignore-end -->
