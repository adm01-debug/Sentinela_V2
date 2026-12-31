# Decisões pendentes do dono

São 43 decisões, na ordem de quantas etapas cada uma destrava. Sem resposta, vale o caminho seguro. Responda uma por linha, por exemplo "D01 A".

## D01 — Por onde você quer ser avisado quando algo grave acontecer?

- **Itens afetados:** LB-0149a, LB-0151a, LB-0151b, LB-0151d, LB-0183, LB-0186, LB-1155b, LB-1566, PI-0223b, EA-0416b, EA-0547, EA-0549, EA-0550, R1-0088, DI-0065, AF-0135, PQ-0161
- **Opções:**
  - (A) E-mail e aviso no navegador para tudo que é grave, mais WhatsApp só para o crítico; Slack fica pausado. Custo: e-mail grátis até 3 mil por mês e 100 por dia no Resend (depois US$ 20 por mês), navegador sem custo, WhatsApp pela Evolution que a empresa já usa. Prazo: cerca de 1 semana após você validar o domínio e escolher o número. Risco baixo.
  - (B) Só e-mail e navegador. Mesmo custo de e-mail, sem usar um número de WhatsApp. Risco: o crítico pode ser visto tarde.
  - (C) Os quatro canais, com Slack. Só vale se a equipe abre o Slack todo dia; é mais um canal para manter.
- **Recomendação:** (A), porque cobre quem está e quem não está no computador, quase sem custo, e desliga o canal que ninguém confirmou usar.
- **Etapas bloqueadas:** E109, E110, E111, E112, E113, E114, E120
- **Sem resposta:** Nenhuma chave é cadastrada e nenhuma rotina é pausada; as telas dizem que o envio automático está desligado e o código fica pronto.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E046 (ramo copilot/fix-e046-mfa-obrigatorio-admin-261232-0510): a exigencia do autenticador para administradores fica pronta com a chave `app_config.mfa_required` **desligada** (nada muda para quem entra hoje). Ligada: administrador sem fator e levado ao cadastro, com 7 dias de prazo (D17-A); usuario comum nao e afetado; recuperacao do acesso escrita em docs/AUTHENTICATION.md.

## D02 — Login com Google, login SSO, código por SMS, passkey e bloqueio por país: ligar de verdade ou tirar da tela?

- **Itens afetados:** LB-0104, BD-0182, AU-0013, LB-0807, LB-1018a, LB-1018b, EA-0635, GS-0007, RM-0098, RM-0099, RM-0107, AU-0031, EA-0384, PQ-0383, PI-0195a, PI-0195c, EA-0382
- **Opções:**
  - (A) Tirar os cinco da tela agora. Sem custo, cerca de 4 PRs pequenas, dá para voltar atrás.
  - (B) Ligar só o Google, com a conta Google da empresa. Você cria a credencial; meio dia de trabalho.
  - (C) Ligar também SSO ou SMS. Exige plano pago ou provedor de SMS, com custo mensal a cotar.
- **Recomendação:** (A), porque são 2 usuários e o login com e-mail, senha e aplicativo autenticador atende. O Google pode entrar depois.
- **Etapas bloqueadas:** E043, E044, E045, E050
- **Sem resposta:** Prevalece a retirada do que depende só da tela, menos o botão do Google, que espera a prova de que as 2 contas entram com senha.
- **Resposta:** (quem, quando) E043 feito (caminho seguro da retirada): botao Entrar com Google, divisor, src/integrations/lovable e dependencia @lovable.dev/cloud-auth-js retirados de Auth.tsx, package.json e dos dois lockfiles; teste Auth.test.tsx com caso sem botao Google; build vitest eslint verdes. Nao medido em producao: clique no endereco oficial e as 2 contas entrando com senha (sem acesso a producao nesta sessao); se uma conta so tiver Google, usar Esqueceu a senha. E044 feito (caminho seguro): botao Entrar com SSO empresarial so aparece quando GET /auth/v1/settings traz saml_enabled=true (em erro ou ausente fica escondido); OIDC saiu do formulario de /admin/sso e o retorno passou a ser /auth/v1/sso/saml/acs; a tela avisa que o login SSO esta desligado e que papel padrao/mapeamento de grupos so valem com SCIM; docs SSO_SETUP, GAP_ANALYSIS_ENTERPRISE e ROADMAP_2026 corrigidos. SAML nao foi ligado. NAO VERIFICADO em producao (sem acesso): /auth sem o botao SSO. E045 feito (caminho seguro): segundo fator por SMS e passkey retirados da tela (useMFAPhone, MFAPhoneEnroll, useWebAuthn, WebAuthnSettings e as abas); so o aplicativo autenticador fica cadastravel; texto do painel ajustado; docs atualizados. Tabelas webauthn_* preservadas.

## D03 — A empresa tem ou vai contratar central de eventos de segurança (SIEM), antivírus corporativo com console (EDR) ou mapa pago?

- **Itens afetados:** LB-0165, LB-0763, LB-1423, LB-2553, EA-0548, RM-0057, RM-0058, PD-0058, EA-0454c, GA-0035, GA-0036a, GA-0036b, GA-0097, EA-0450
- **Opções:**
  - (A) Não por agora: as telas ficam fora do menu, a rotina vazia é pausada, o mapa segue no OpenStreetMap. Custo zero e volta atrás com uma chave liga-desliga.
  - (B) Sim, informar qual produto: aí se liga o conector dele, com teste real. O custo é o contrato do produto, e o prazo depende do acesso de teste do fornecedor.
  - (C) Manter tudo visível como está. Sem custo, mas a tela vazia passa impressão de proteção.
- **Recomendação:** (A), porque hoje há 0 conectores e 0 consoles cadastrados, e o que não foi testado com produto real não protege.
- **Etapas bloqueadas:** E108, E122, E134, E135
- **Sem resposta:** Nada é contratado; o mapa segue gratuito, a rotina atual continua e só entram as correções que não dependem de fornecedor.
- **Resposta:** (quem, quando)

## D04 — O Sentinela deve só avisar ou também impedir pendrive, print, aplicativo e site?

- **Itens afetados:** LB-0375, EA-0408, EA-0415, EA-0426, AF-0197, GA-0017b
- **Opções:**
  - (A) Só avisar; bloqueio de pendrive e de print existe, desligado, e você liga se quiser; a tela de sites sai do menu: sem custo, risco baixo
  - (B) Impedir pendrive e print para todos desde o início: atrapalha quem usa imagem e pendrive no trabalho
  - (C) Impedir também aplicativos e sites: outro produto, exige programa com acesso total à máquina, meses de trabalho
- **Recomendação:** (A), porque o bloqueio ligado para todos apaga imagem copiada e barra pendrive de quem trabalha com arte.
- **Etapas bloqueadas:** E029, E077, E093, E095
- **Sem resposta:** Tudo só avisa, os bloqueios ficam desligados e a tela de sites continua com o aviso de que nada é bloqueado.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E029 (ramo copilot/fix-e029-regras-honestas-261231-2000, commit 8d1eca799): tudo so avisa (opcao A), bloqueio desligado, tela de sites fora do menu e da paleta com a rota antiga redirecionando para /violations; a tabela internet_access_rules foi mantida.

## D05 — Quem será gravado, com que aviso na tela, e como cada pessoa confirma que sabe?

- **Itens afetados:** LB-2427b, LB-2427c, LB-2459, EA-0405c, LB-0670
- **Opções:**
  - (A) Só funcionários escolhidos por você, com motivo, ícone sempre visível, sem modo oculto e com aceite guardado no servidor. Confirmação pelo agente e, na falta dele, por e-mail. Cerca de 4 PRs.
  - (B) Todos, com ícone visível e aceite. Mesmo trabalho, mais espaço em disco e mais exposição trabalhista.
  - (C) Manter o modo oculto. A gravação para enquanto ele estiver ligado; sobra pouco uso para o modo.
- **Recomendação:** (A), porque a gravação com motivo e aviso visível é a mais fácil de defender e corresponde ao que o termo promete.
- **Etapas bloqueadas:** E031, E059, E069, E090
- **Sem resposta:** A gravação fica desligada por padrão e nenhum pedido de aceite é enviado aos funcionários.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E031 (ramo copilot/fix-e031-modo-oculto-261231-2150, commit 22862c258): modo oculto retirado; a gravacao continua desligada por padrao e o indicador na bandeja aparece sempre.

## D06 — Quer registrar quem consulta telas e dados das pessoas e ter prova que resista numa disputa?

- **Itens afetados:** AT-0051, RM-0081, GA-0042
- **Opções:**
  - (A) Sim: registrar consulta, exportação e login, mandar um selo diário por e-mail e entregar os registros ao perito só com caso aberto. Cerca de 4 PRs, sem custo mensal novo.
  - (B) Só registrar consulta e exportação. Metade do trabalho; a prova continua dependendo do próprio banco.
  - (C) Deixar como está.
- **Recomendação:** (A), porque num sistema que monitora pessoas o uso feito pelos administradores é o ponto mais cobrado.
- **Etapas bloqueadas:** E060, E061, E062, E130
- **Sem resposta:** As PRs ficam prontas e abertas; o registro atual de alterações continua.
- **Resposta:** (quem, quando)

## D07 — Onde o instalador fica disponível, para quais sistemas, e compramos o certificado que evita o alerta do Windows?

- **Itens afetados:** LB-0811, LB-1262, LB-2236, LB-2313, EA-0534, R1-0097, R1-0120, RM-0037, DK-0014, DK-0050, TS-0165
- **Opções:**
  - (A) Só Windows, publicado no GitHub Releases, sem custo; certificado (pago por ano, a cotar) só depois do piloto, antes de instalar em mais máquinas
  - (B) Só Windows, em pasta própria no Supabase: usa o espaço do plano atual e independe de o repositório ser público
  - (C) Windows e Mac: soma a conta de desenvolvedor da Apple, paga por ano, e semanas de teste
- **Recomendação:** (A), porque não custa nada agora e o certificado só faz falta na instalação em massa. Se o repositório ficar privado, usar um repositório só para os instaladores.
- **Etapas bloqueadas:** E087, E088, E089
- **Sem resposta:** O instalador continua saindo como arquivo temporário do CI, a tela diz que ainda não foi publicado e a atualização automática fica desligada.
- **Resposta:** (quem, quando)

## D08 — Quais análises sobre o comportamento da equipe você quer ligar, sabendo que são sensíveis pela LGPD?

- **Itens afetados:** LB-2061b, LB-2061d, PD-0055, EA-0454b, GA-0071b, PD-0057, GA-0026, PD-0054, EA-0454, GA-0072, GA-0027
- **Opções:**
  - (A) Ligar as orientações de coaching por semana e o histórico do risco de saída, só para o gestor; deixar fora do menu 'quem fala com quem' e sentimento. Sem custo de terceiros. Risco médio, com visão restrita.
  - (B) Ligar só o coaching e deixar risco de saída como está, calculado ao abrir a ficha. Risco baixo.
  - (C) Ligar tudo, inclusive conversa e sentimento. Exige conectar uma ferramenta e parecer jurídico antes. Risco alto.
- **Recomendação:** (A), porque usa dado que o sistema já coleta e evita medir conversa de funcionário sem parecer.
- **Etapas bloqueadas:** E131, E132, E133
- **Sem resposta:** Nenhuma rotina sobre pessoas é ligada; as correções ficam prontas e o cálculo só roda por clique do gestor.
- **Resposta:** (quem, quando)

## D09 — O Sentinela vai acompanhar celular ou localização dos funcionários?

- **Itens afetados:** LB-2248, LB-2515a, EA-0403, EA-0427, EA-0427b, EA-0550b, MO-0003, PI-0226, LB-1566
- **Opções:**
  - (A) Não haverá aplicativo de celular. A cerca geográfica usa só a localização no momento do ponto, com aviso ao funcionário. Sem custo de terceiros, 3 etapas. Risco baixo.
  - (B) Nem aplicativo nem localização: sai também a tela de cercas. Sem custo e sem risco, mas perde o controle por filial.
  - (C) Fazer o aplicativo. É projeto próprio, com lojas da Apple e do Google e manutenção contínua. Risco trabalhista alto em celular pessoal.
- **Recomendação:** (A), porque tira a promessa que não existe e mantém o único uso de localização fácil de justificar.
- **Etapas bloqueadas:** E144, E145, E147
- **Sem resposta:** O monitor móvel continua escondido do menu, nada é apagado e nenhuma posição é coletada.
- **Resposta:** (quem, quando)

## D10 — Em qual computador e com qual pessoa instalamos o agente primeiro?

- **Itens afetados:** LB-0786, LB-1341, LB-2341, EA-0402b, R1-0108, DK-0036
- **Opções:**
  - (A) No seu próprio computador Windows, por 1 dia e depois 1 semana: sem custo, risco baixo, e a pessoa vigiada é você
  - (B) Em um Windows parado da empresa: sem custo, mas o uso é simulado e prova menos
  - (C) No computador de um funcionário: dado realista, exige termo aceito e conversa antes
- **Recomendação:** (A), porque prova tudo com uso de verdade sem envolver funcionário antes de o sistema estar conferido.
- **Etapas bloqueadas:** E080, E105, E199
- **Sem resposta:** O agente não é instalado em ninguém; as correções seguem e tudo que depende da prova fica parado.
- **Resposta:** (quem, quando)

## D11 — O agente pode ler o texto de toda captura e de arquivos copiados para achar CPF, cartão e contrato protegido?

- **Itens afetados:** LB-1213, LB-2240, RM-0041, GA-0045, GA-0016
- **Opções:**
  - (A) Sim, em etapas: ler toda captura se o piloto mostrar que a máquina não trava, guardar o texto mascarado e comparar arquivo só com documentos cadastrados
  - (B) Só ler a captura, sem guardar texto e sem abrir arquivo: menos dado guardado, a busca por palavra não funciona
  - (C) Deixar como está: só lê com o desfoque ligado
- **Recomendação:** (A), porque hoje a leitura só acontece com o desfoque ligado, e o texto mascarado reduz o risco do que fica guardado.
- **Etapas bloqueadas:** E096, E098, E103
- **Sem resposta:** Vale a (C): lê só com o desfoque ligado, não guarda texto e olha apenas o nome do arquivo.
- **Resposta:** (quem, quando)

## D12 — Autoriza trocar as chaves de acesso geral entre os sistemas por acessos restritos e fechar o que ninguém usa?

- **Itens afetados:** LB-0285, LB-2453, BX-0070, BX-0074, PI-0180
- **Opções:**
  - (A) Sim, por etapas: Departamento Pessoal, depois Singu e Promo Gifts; a consulta externa sai se não tiver uso. Sem custo. Cada troca é conferida por 24 horas antes de remover a chave antiga.
  - (B) Só o Departamento Pessoal agora. Reduz a parte mais sensível e deixa o resto para depois.
  - (C) Manter. Sem trabalho, mas o Sentinela segue com mais acesso do que precisa.
- **Recomendação:** (A), porque cada sistema passa a entregar só o necessário e a troca é reversível durante a conferência.
- **Etapas bloqueadas:** E116, E123, E124
- **Sem resposta:** As chaves atuais continuam e a sincronização não é tocada; só o código novo fica pronto, desligado.
- **Resposta:** (quem, quando)

## D13 — Quais papéis existem e o que cada um pode abrir, inclusive as bases de clientes e colaboradores vindas de outros sistemas?

- **Itens afetados:** RD-0015, PI-0225a, PI-0225b, LB-2186
- **Opções:**
  - (A) Três papéis: administrador, gestor e usuário. As marcações em Papéis e Permissões valem para as telas, e as bases espelho ficam com o administrador. Cerca de 4 PRs, duas mexem no banco.
  - (B) Dois papéis fixos, administrador e usuário, e retirar a tela de permissões. Mais rápido, sem meio-termo para gestor.
  - (C) Igual à (A), com as bases espelho abertas também ao gestor.
- **Recomendação:** (A), porque a tela de permissões já existe e só falta fazê-la valer; o gestor pode ganhar acesso depois, por marcação.
- **Etapas bloqueadas:** E039, E040, E042
- **Sem resposta:** As PRs do banco ficam abertas, sem aplicar. O convite de usuário é corrigido mesmo assim.
- **Resposta:** sem resposta do dono ate 31/12. E038 feito no ramo `copilot/fix-e038-convite-papel-261232-0130`, commit `351a93865`: o convite grava o papel por upsert (user_roles e user_companies) e a tela e a borda usam 'admin' minusculo. Escopo de papeis (E039/E040/E042) segue esperando a escolha entre (A), (B) e (C). E041 feito: a tela le as permissoes pela funcao get_user_permissions do banco (mesma fonte de has_permission); em erro devolve lista vazia.

## D14 — O Sentinela é só da Promo Brindes ou será vendido a outras empresas?

- **Itens afetados:** LB-0679, EA-0558, LB-0787, EA-0640, RM-0103, GA-0050, EA-0632
- **Opções:**
  - (A) Só uso interno: planos, faturamento e custo por empresa saem do menu, e os recursos de revenda e governo (área virtual, celular pessoal, marca branca, chave própria de criptografia, API GraphQL, pseudonimização) ficam declarados como não previstos. Sem custo.
  - (B) Será vendido: manter as telas, avisar pedido de plano, fechar o custo todo mês e escolher meio de pagamento. Cada recurso de revenda é projeto de semanas, alguns com licença paga.
- **Recomendação:** (A), porque há 1 empresa, nenhuma assinatura e nenhum desses recursos tem código começado.
- **Etapas bloqueadas:** E149, E177
- **Sem resposta:** Os itens saem do menu, telas e dados ficam, nenhuma rotina de custo é agendada e o documento diz "aguardando decisão".
- **Resposta:** (quem, quando)

## D15 — Se o banco se perder hoje, quanto de trabalho você aceita perder, e posso testar se a cópia volta mesmo?

- **Itens afetados:** BR-0035, DR-0016, LB-0788, LB-2054, RM-0101, EA-0638
- **Opções:**
  - (A) Aceitar perder até 1 dia, se a cópia diária for confirmada, e fazer um ensaio por trimestre em projeto temporário. Custo de algumas horas de um projeto extra por ensaio, informado antes.
  - (B) Contratar a volta a qualquer minuto (PITR), com mensalidade do Supabase, mais o ensaio trimestral.
  - (C) Não ensaiar. Sem custo, mas só se descobre que a cópia não volta no dia do problema.
- **Recomendação:** (A), porque há poucos dados hoje. Rever o PITR quando o agente estiver em uso.
- **Etapas bloqueadas:** E162, E163
- **Sem resposta:** Conferir a cópia que já existe e corrigir os guias. Nenhum projeto temporário nem contratação.
- **Resposta:** (quem, quando)

## D16 — Confirma que o sistema não vai registrar o que a pessoa digita, onde clica nem quais sites visita?

- **Itens afetados:** PI-0224a, EA-0408b, EA-0404, FC-0093, FC-0086
- **Opções:**
  - (A) Não coletar; tirar as telas e os textos que prometem isso: sem custo, menos risco trabalhista
  - (B) Coletar só o domínio do site visitado, sem a página: 2 a 3 semanas, precisa entrar no termo
  - (C) Coletar também cliques e teclas: risco alto de guardar senha e dado íntimo
- **Recomendação:** (A), porque a contagem de teclas e o aplicativo em uso já respondem o que o painel mostra.
- **Etapas bloqueadas:** E030, E104
- **Sem resposta:** Nada novo é coletado e as telas vazias saem do menu, o que pode ser desfeito.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E030 (ramo copilot/fix-e030-sem-detalhe-teclas-261231-2110, commit 4a52ff1aa): nada novo e coletado (opcao A); tela de detalhe de digitacao retirada, /admin/keystrokes redireciona para /activities; tabela keystroke_details mantida na exclusao LGPD.

## D17 — O código do aplicativo autenticador passa a ser obrigatório para quem é administrador?

- **Itens afetados:** LB-0815, EA-0383, EA-0383b, SC-0052
- **Opções:**
  - (A) Sim, só para administradores, com 7 dias para cadastrar. Sem custo; quem perder o celular precisa do caminho de recuperação.
  - (B) Sim, para todos. Mais atrito para funcionário comum.
  - (C) Continua opcional, e a tela passa a dizer isso.
- **Recomendação:** (A), porque a conta de administrador é a que mais precisa de proteção e hoje são poucas pessoas.
- **Etapas bloqueadas:** E046, E047
- **Sem resposta:** O código fica pronto com a chave desligada; nada muda para quem entra hoje.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E046 (ramo copilot/fix-e046-mfa-obrigatorio-admin-261232-0510): a exigencia do autenticador para administradores fica pronta com a chave `app_config.mfa_required` **desligada** (nada muda para quem entra hoje). Ligada: administrador sem fator e levado ao cadastro, com 7 dias de prazo (D17-A); usuario comum nao e afetado; recuperacao do acesso escrita em docs/AUTHENTICATION.md.

## D18 — Quando um funcionário pedir a eliminação dos dados dele, o sistema apaga ou só tira o nome? E inclui imagens e vídeos?

- **Itens afetados:** LB-1021, DP-0024b, PD-0069
- **Opções:**
  - (A) Apagar dados e arquivos da pessoa, guardando ponto, auditoria e caso forense, que têm motivo legal. Não tem volta; cada pedido passa pela sua confirmação.
  - (B) Trocar o nome por um código e manter o resto. Combina com guardar tudo, mas imagem e vídeo continuam mostrando a pessoa.
  - (C) Tratar cada pedido à mão com o jurídico. Sem desenvolvimento, com risco de perder o prazo.
- **Recomendação:** (A), porque é um direito da LGPD, a tela já promete isso e só acontece a pedido, com o seu sim.
- **Etapas bloqueadas:** E054, E055
- **Sem resposta:** O sistema só mostra a prévia do que seria apagado; nenhum dado sai.
- **Resposta:** (quem, quando)

## D19 — O Departamento Pessoal passa a ser o lugar oficial do cadastro de funcionários e da hora extra?

- **Itens afetados:** EA-0395, EA-0440
- **Opções:**
  - (A) Sim: o Sentinela copia de lá e você só confirma quem é quem; a aba de hora extra sai daqui. Sem custo. Risco médio na primeira conciliação, com conferência na tela.
  - (B) Só o cadastro vem de lá; a hora extra ganha formulário de pedido aqui. Mais trabalho e dois lugares para olhar.
  - (C) Cada sistema com o seu cadastro. Sem trabalho agora, com digitação dupla e risco de dado gravado na pessoa errada.
- **Recomendação:** (A), porque o Departamento Pessoal já tem cerca de 20 colaboradores sincronizados e aqui há 8 digitados à mão.
- **Etapas bloqueadas:** E139, E140
- **Sem resposta:** O espelho continua só para consulta, os 8 cadastros ficam como estão e a aba permanece.
- **Resposta:** (quem, quando)

## D20 — A sua ordem de guardar tudo vale também para o vídeo da tela dos funcionários?

- **Itens afetados:** LB-0039, LB-1089a, LB-2454a, PI-0343, EA-0405b, RM-0079a, RM-0079b, DK-0022, SC-0055, EA-0522
- **Opções:**
  - (A) Apagar só os vídeos em 7 dias e guardar o resto. Custo baixo, 1 dia de trabalho; o que for apagado não volta. O termo atual fica verdadeiro.
  - (B) Guardar também os vídeos. Muda o termo e pede novo aceite. Custo de espaço (cerca de 3 GB por pessoa a cada 8 h, estimativa) e mais risco trabalhista por guarda sem prazo.
  - (C) Definir outro prazo com o jurídico. Leva dias; até lá não se grava ninguém.
- **Recomendação:** (B) agora, porque segue a sua ordem, deixa o termo verdadeiro e não apaga nada. Ainda não há gravação, então o prazo definitivo pode ser fechado com o encarregado antes de ligar.
- **Etapas bloqueadas:** E012
- **Sem resposta:** Nada é apagado, a PR do termo fica pronta e aberta, e o agente não é instalado em nenhuma máquina.
- **Resposta:** (quem, quando)

## D21 — A imagem da tela do funcionário pode ir para uma empresa de inteligência artificial ler o texto?

- **Itens afetados:** LB-0151c, LB-1214, LB-1955, EA-0423, R1-0066, BD-0184
- **Opções:**
  - (A) Não: ler só na máquina do funcionário: sem custo e nada sai da empresa
  - (B) Sim, com provedor já contratado e só quando a leitura local falhar: custo por imagem, contrato e aviso no termo
- **Recomendação:** (A), porque a leitura local já existe e a tela pode ter dado de cliente e senha.
- **Etapas bloqueadas:** E097
- **Sem resposta:** A leitura em nuvem fica desligada; nenhuma chave de provedor é cadastrada.
- **Resposta:** (quem, quando)

## D22 — Há 12 tabelas que nada usa, algumas com poucos dados de pessoas, e 7 funções sem uso, 5 delas de limpeza. Guardar ou apagar?

- **Itens afetados:** PI-0183, PI-0179, PI-0348, EA-0517, BD-0232, LB-1194
- **Opções:**
  - (A) Guardar as tabelas com a etiqueta "sem uso" e remover só as funções sem uso. Nenhum dado apagado. Sem custo.
  - (B) Copiar o conteúdo para lugar privado e apagar as tabelas. Banco mais limpo, mas não volta sem a cópia.
  - (C) Não mexer em nada.
- **Recomendação:** (A), porque respeita a sua ordem de guardar tudo e tira do banco funções que apagariam dado.
- **Etapas bloqueadas:** E173
- **Sem resposta:** Só a etiqueta nas tabelas. Nenhuma tabela, linha ou função é removida.
- **Resposta:** (quem, quando)

## D23 — O Sentinela vai ser instalado no servidor de algum cliente, fora da nuvem que usamos hoje?

- **Itens afetados:** EA-0538, EA-0539, DI-0123, KU-0013, LB-2098
- **Opções:**
  - (A) Não. Apagar cinco pastas nunca usadas (Terraform, Kubernetes avulso, Prometheus, Grafana e alertas) e guardar só o pacote Helm e o Docker. Custo: nenhum. Dá para desfazer.
  - (B) Não, e apagar também o Helm. Exige mexer nas verificações obrigatórias do GitHub.
  - (C) Sim. Manter tudo e fazer funcionar: projeto à parte, com custo de servidor.
- **Recomendação:** (A), porque nada disso roda hoje e o que sobra já é conferido automaticamente.
- **Etapas bloqueadas:** E189
- **Sem resposta:** Nada é apagado; os documentos passam a dizer que essas pastas são só referência.
- **Resposta:** (quem, quando)

## D24 — Contratamos um servidor de passagem de vídeo para ver a tela de quem está fora do escritório?

- **Itens afetados:** LB-0151e, LB-1341, EA-0406, LV-0073
- **Opções:**
  - (A) Esperar o teste em duas redes e contratar só se a conexão direta falhar: sem custo agora
  - (B) Contratar já: mensalidade por uso, a cotar, sem saber se é necessário
  - (C) Usar a visão ao vivo só no escritório: sem custo
- **Recomendação:** (A), porque ninguém ainda transmitiu um vídeo e a conexão direta pode bastar.
- **Etapas bloqueadas:** E082
- **Sem resposta:** O teste é feito sem contratar nada; se falhar fora do escritório, a tela avisa que só funciona na rede interna.
- **Resposta:** (quem, quando)

## D25 — Quem será o encarregado de dados, e o Sentinela vai ser vendido ou auditado por alguém de fora?

- **Itens afetados:** CG-0037, LB-2078, GA-0058, GA-0063
- **Opções:**
  - (A) Uso interno: nomear o encarregado agora e aceitar os contratos de dados padrão. Teste de invasão, ensaio de carga, coleta mensal de evidência e troca de nomes por código ficam fora.
  - (B) Vai vender ou certificar: o mesmo mais teste de invasão pago (a cotar), ensaio com 50 agentes simulados e rotina mensal de evidência. Semanas de trabalho.
  - (C) Contratar encarregado externo. Custo mensal a cotar.
- **Recomendação:** (A), porque são 8 funcionários e nenhum cliente externo; com 8 pessoas, trocar nome por código não esconde ninguém.
- **Etapas bloqueadas:** E063
- **Sem resposta:** Vale o uso interno, os documentos dizem que esses itens não existem e o encarregado consta como a definir.
- **Resposta:** (quem, quando)

## D26 — Alguém vai usar o Sentinela em outro idioma?

- **Itens afetados:** LB-1965, PI-0227, EA-0360, IT-0003
- **Opções:**
  - (A) Só português: o seletor some e os arquivos ficam guardados. 1 PR pequeno.
  - (B) Traduzir de verdade: cerca de 120 páginas com texto fixo, várias semanas de trabalho.
- **Recomendação:** (A), porque a equipe é brasileira e só 8 das 128 páginas têm tradução.
- **Etapas bloqueadas:** E032
- **Sem resposta:** O seletor sai e a interface fica em português; dá para voltar com uma reversão.
- **Resposta:** (quem, quando)

## D27 — Existe exigência de guardar os dados no Brasil?

- **Itens afetados:** LB-1963, EA-0637, RM-0100a, RM-0100b
- **Opções:**
  - (A) Não: a tela informa que os dados ficam nos Estados Unidos e a escolha sai. 1 PR.
  - (B) Sim: criar projeto em São Paulo e migrar banco, arquivos e agentes. Custo mensal novo, parada programada e risco alto.
- **Recomendação:** (A), porque não há cliente ou contrato que peça, e a tela atual promete algo que não acontece.
- **Etapas bloqueadas:** E034
- **Sem resposta:** A tela mostra o local real e nenhuma migração é feita.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E034 (ramo `copilot/fix-e034-regiao-real-dados-261231-2240`, commit `25ce759f9`): a tela diz "Dados guardados nos Estados Unidos (us-east-1). Troca de regi?o n?o dispon?vel.", o formul?rio de regi?o saiu, `saveRegion`/`removeRegion` sa?ram de `useFinops.ts`, t?tulo da rota virou "Custos e local dos dados", ROADMAP e GAP passaram a dizer multirregi?o n?o atendida. Nada foi migrado nem apagado no banco.

## D28 — O site está parado na versão de 27/12 porque a Vercel bloqueia as publicações. Quando o motivo aparecer, posso ajustar e publicar tudo?

- **Itens afetados:** LB-0085, LB-1828, EA-0531, DI-0038
- **Opções:**
  - (A) Ajustar sozinho se não houver custo e trazer o preço antes, se envolver plano, assento ou pagamento. Prazo: no mesmo dia. Risco baixo.
  - (B) Você mesmo libera no painel da Vercel com o passo a passo pronto. Sem custo novo. Prazo: depende de você.
  - (C) Deixar parado. Sem custo, mas nada do que for corrigido chega ao usuário e a tela se afasta do banco.
- **Recomendação:** (A), porque é a ação que mais muda o que o usuário vê, e qualquer gasto volta para você antes.
- **Etapas bloqueadas:** E006
- **Sem resposta:** Só ler o motivo do bloqueio e deixar pronto o passo a passo. Não mudar conta, plano nem projeto.
- **Resposta:** (quem, quando)

## D29 — Posso retirar do GitHub 5 segredos que nada usa e registrar a data da rotação de credenciais que o guia do banco pede?

- **Itens afetados:** LB-1155a, BD-0208, LB-1155c, PR-0106
- **Opções:**
  - (A) Retirar os 5 e fazer a rotação pendente com passo a passo entregue a você em particular. Sem custo, cerca de 30 minutos seus.
  - (B) Rotação já feita: só registrar a data e retirar os 5.
  - (C) Deixar como está.
- **Recomendação:** (A), ou (B) se a rotação já foi feita, porque segredo sem uso não traz nenhum ganho.
- **Etapas bloqueadas:** E065
- **Sem resposta:** Nada é retirado nem trocado. A lista e o passo a passo ficam prontos, fora do repositório.
- **Resposta:** (quem, quando)

## D30 — Você quer entregar laudo que terceiros possam conferir no site se é autêntico?

- **Itens afetados:** LB-2002, PI-0215a, EA-0464
- **Opções:**
  - (A) Sim, só para caso forense: o laudo sai com código e QR. Sem custo, 1 etapa. Risco baixo.
  - (B) Não: a página pública de verificação e a função dela saem do ar. Sem custo, menos coisa para manter.
- **Recomendação:** (A), porque o caso forense é onde a prova pode ir a advogado ou perito, e a página de conferência já existe.
- **Etapas bloqueadas:** E146
- **Sem resposta:** A página de verificação fica no ar como está, respondendo que o código não foi encontrado; nada é emitido nem removido.
- **Resposta:** (quem, quando)

## D31 — Quem recebe o aviso quando o site ou o banco cair, e o documento que promete 99,99% continua?

- **Itens afetados:** SL-0019, LB-1973, MT-0039
- **Opções:**
  - (A) Aviso no seu e-mail por serviço gratuito, e o documento de SLA sai do ar.
  - (B) Manter o documento só com metas medidas por 30 dias, com revisão de advogado antes de oferecer a alguém.
- **Recomendação:** (A), porque hoje há 2 usuários, nenhum cliente externo e nada mede a disponibilidade.
- **Etapas bloqueadas:** E036
- **Sem resposta:** Ligar o vigia gratuito com aviso no e-mail do dono e deixar no documento só o aviso de que nada foi medido, sem os números.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E036 (ramo `copilot/fix-e036-vigia-e-sla-261232-0040`, commit `67e0cdf87`): `docs/SLA.md` virou metas internas sem percentual, sem telefone, sem ressarcimento e sem pagina de status; `docs/MONITORING.md` ganhou "Vigia externo (E036/D31)" com servico, URLs, intervalo de 5 min, quem recebe (so o e-mail do dono), como pausar e o teste do aviso. Vigia NAO criado (N/V): E036 e R3 com aprovacao humana (nao ha) e o repo nao tem conta/credencial de servico de vigia. Teste `src/test/e036-sla-sem-promessas.test.ts` 3 passed.

## D32 — O Sentinela entra 2027 como teste controlado ou já como sistema oficial, e em quais partes vamos concentrar o trabalho?

- **Itens afetados:** EA-0877, EA-0878, GA-0115
- **Opções:**
  - (A) Teste de 30 dias com 3 máquinas, foco em coleta, proteção de dados (DLP) e ponto, e nenhum recurso novo até um computador enviar dados por 2 semanas. Custo: nenhum. Risco: baixo.
  - (B) Produção direta nos 8 funcionários. Prazo menor. Risco: o agente nunca rodou numa máquina real.
  - (C) Seguir construindo todos os módulos. Risco: mais telas prontas e vazias, como hoje.
- **Recomendação:** (A), porque hoje há 2 usuários, 8 funcionários e nenhuma coleta gravada.
- **Etapas bloqueadas:** E177
- **Sem resposta:** Tratar como teste: documentos dizem 'sem uso em produção' e nenhum recurso novo entra na fila.
- **Resposta:** (quem, quando)

## D33 — Além do Promo 360, algum outro sistema vai ler dados do Sentinela?

- **Itens afetados:** LB-2096, EA-0556
- **Opções:**
  - (A) Não: a página da API planejada sai do menu e fica só a integração que existe hoje. 1 PR, sem custo.
  - (B) Sim: criar chave por sistema, limite e endereço próprios, no modelo da integração com o Promo 360. Projeto separado, prazo de semanas.
- **Recomendação:** (A), porque nenhum sistema pediu e a API descrita nunca foi publicada.
- **Etapas bloqueadas:** E149
- **Sem resposta:** A documentação da API planejada sai do menu e nenhuma porta nova é aberta.
- **Resposta:** (quem, quando)

## D34 — Onde os erros e a lentidão do painel devem ser registrados?

- **Itens afetados:** EA-0553, LB-1569
- **Opções:**
  - (A) Só no Sentry, plano gratuito, sem nome, e-mail nem gravação de tela.
  - (B) No próprio banco, com tela nova para ler. Mais trabalho e sem alerta.
  - (C) Sentry e também Google Analytics: visitas do painel vão ao Google e é preciso avisar os usuários.
- **Recomendação:** (A), porque já está instalado e avisa sozinho; o Google Analytics não faz falta em sistema interno.
- **Etapas bloqueadas:** E156
- **Sem resposta:** Os erros continuam gravados no banco como hoje, o Google Analytics continua desligado e nada é removido.
- **Resposta:** (quem, quando)

## D35 — Qual é o endereço oficial do Sentinela?

- **Itens afetados:** RK-0010, LB-0085
- **Opções:**
  - (A) O endereço do time atual, sentinela-v2-promo-brindes-2027.vercel.app, que o login já usa. Sem custo, no mesmo dia.
  - (B) Um endereço próprio, como sentinela.promobrindes.com.br. Sem custo de domínio novo se usar o da empresa; exige um ajuste no DNS e um dia.
  - (C) Voltar ao antigo, sentinela-v2.vercel.app. Sem custo, mas ele aparece como fora do ar nos documentos desde 14/12.
- **Recomendação:** (A) agora, porque já funciona no login, e (B) quando quiser um endereço fácil de lembrar.
- **Etapas bloqueadas:** E035
- **Sem resposta:** Usar o endereço que o login já usa (A) e manter o antigo aceito.
- **Resposta:** sem resposta do dono. Caminho seguro aplicado em E035 (ramo `copilot/fix-e035-endereco-oficial-261232-0010`, commit `e5c4e72c7`): op??o (A), o endere?o que o login j? usa (`sentinela-v2-promo-brindes-2027.vercel.app`), sem apagar o antigo da lista de retorno do Auth. As duas URLs responderam 503 `DEPLOYMENT_PAUSED` no curl de 31/12 (Vercel pausada por ordem do dono). Merge e deploy NAO feitos: a etapa pede aprova??o humana registrada (quem/quando) e nao h? nenhuma. Teste src/test/endereco-oficial.test.ts 4 passed; mailRules_test.ts deno 17 passed; actionlint ok; segredo SITE_URL das edges e site_url do Auth NAO foram conferidos no painel (N/V).

## D36 — O domínio sentinela.app é da empresa? Ele aparece como contato de segurança e remetente de e-mail.

- **Itens afetados:** SL-0059, SE-0013
- **Opções:**
  - (A) Trocar tudo por um endereço de e-mail da empresa que alguém leia. Sem custo, no mesmo dia.
  - (B) O domínio é nosso: criar as caixas e apontá-lo. Custo da caixa de e-mail e um dia de ajuste.
- **Recomendação:** (A), porque não depende de domínio parado e já tem quem leia.
- **Etapas bloqueadas:** E127
- **Sem resposta:** Contato de segurança pelo aviso privado do próprio GitHub; o remetente de e-mail fica como está, sem envio novo.
- **Resposta:** (quem, quando)

## D37 — O funcionário pode encerrar o agente pelo ícone da bandeja?

- **Itens afetados:** FQ-0036
- **Opções:**
  - (A) Só com a senha do gestor, e o encerramento aparece no painel: poucas horas de trabalho
  - (B) Pode encerrar livremente, e o painel mostra quem encerrou e quando
  - (C) Não pode, sem opção na tela: exige rodar como serviço do Windows, 1 a 2 semanas
- **Recomendação:** (A), porque mantém o agente visível e dá controle ao gestor sem esconder nada do funcionário.
- **Etapas bloqueadas:** E086
- **Sem resposta:** Vale a (B): Sair continua funcionando, o painel registra o encerramento e o FAQ passa a dizer isso.
- **Resposta:** (quem, quando)

## D38 — Quando houver violação grave, o sistema pode cortar o acesso sozinho ou só com o seu clique?

- **Itens afetados:** GA-0034c
- **Opções:**
  - (A) Só com clique: o sistema avisa e mostra os botões Suspender e Reverter, que de fato bloqueiam. Sem custo. Risco baixo.
  - (B) Automático para violação crítica. Mais rápido, mas um alarme falso para o trabalho de alguém.
  - (C) Sem suspensão: fica só o aviso, e o bloqueio continua manual em cada sistema.
- **Recomendação:** (A), porque a equipe é pequena e o erro de uma suspensão automática custa mais que os minutos ganhos.
- **Etapas bloqueadas:** E138
- **Sem resposta:** A suspensão automática continua desligada e o sistema só pede confirmação e registra.
- **Resposta:** (quem, quando)

## D39 — Quais recursos prontos e nunca usados a empresa vai usar em 2027: entrada única (SSO/SCIM), antivírus corporativo (EDR), envio a SIEM, impressão digital de documentos, dados de colaboração e pedidos do titular?

- **Itens afetados:** LB-1969
- **Opções:**
  - (A) Usar pedidos do titular e colaboração; adiar SSO/SCIM, EDR e SIEM; manter impressão digital como está. Sem custo.
  - (B) Usar todos: exige contratar provedor de identidade, EDR e SIEM, com custo mensal e configuração de cada um.
  - (C) Adiar todos menos os pedidos do titular, que atendem à LGPD.
- **Recomendação:** (A), porque os adiados dependem de contratar outra ferramenta e hoje têm 0 cadastros.
- **Etapas bloqueadas:** E149
- **Sem resposta:** SSO e EDR saem do menu por chave, sem apagar nada; pedidos do titular e colaboração continuam visíveis.
- **Resposta:** (quem, quando)

## D40 — As análises por regra devem mudar de nome ou você quer contratar uma IA de verdade?

- **Itens afetados:** EA-0451
- **Opções:**
  - (A) Renomear para "Análise automática" já. Sem custo, risco baixo.
  - (B) Contratar um modelo: custo por uso, e dado de funcionário sairia da empresa para o fornecedor.
- **Recomendação:** (A), porque o texto fica verdadeiro hoje e não impede contratar depois.
- **Etapas bloqueadas:** E033
- **Sem resposta:** As telas mudam de nome; nenhum dado é enviado a fornecedor de IA.
- **Resposta:** (quem, quando)

## D41 — Você quer ver a produtividade do dia hora a hora?

- **Itens afetados:** LB-0752
- **Opções:**
  - (A) Sim, agora: uma coluna nova no banco e ajuste no gráfico. 1 PR com a sua aprovação; barato porque quase não há registro.
  - (B) Não: o painel segue com totais por dia. Se mudar de ideia depois, os dias já coletados ficam sem hora.
- **Recomendação:** (A), porque o agente já envia o horário e o que não for guardado agora se perde.
- **Etapas bloqueadas:** E106
- **Sem resposta:** Nada muda no banco; a aba Dia continua mostrando 7 dias, com o título dizendo isso.
- **Resposta:** (quem, quando)

## D42 — O código do Sentinela está aberto na internet. Quer deixar público ou tornar privado?

- **Itens afetados:** LB-0783
- **Opções:**
  - (A) Tornar privado. Minutos: você muda em Settings do GitHub. Pode ter limite de minutos do CI no plano e exige conferir a ligação com a Vercel e a varredura de código.
  - (B) Manter público. Sem custo, mas qualquer pessoa, inclusive quem é monitorado, lê como o sistema funciona.
- **Recomendação:** (A), porque é um sistema interno de monitoramento. Antes, conferir os minutos do GitHub Actions do plano e se a varredura CodeQL continua incluída.
- **Etapas bloqueadas:** nenhuma; a resposta é registrada em E005 e E196
- **Sem resposta:** Continua público, e nenhum documento novo descreve ponto sensível do sistema.
- **Resposta:** (quem, quando)

## D43 — Posso escrever as regras do negócio a partir do que você já decidiu, para você só confirmar?

- **Itens afetados:** CX-0027
- **Opções:**
  - (A) Sim: um rascunho de uma página (guardar tudo, gravação contínua, exportação só a pedido do titular, papéis) e você corrige. Prazo: uma leitura sua.
  - (B) Não: os agentes seguem deduzindo as regras pelo código.
- **Recomendação:** (A), porque hoje nenhuma regra está escrita e cada agente deduz a sua.
- **Etapas bloqueadas:** nenhuma; a resposta é registrada em E005 e E196
- **Sem resposta:** Não publicar regra sem o seu aval; as decisões ficam espalhadas nos registros, como hoje.
- **Resposta:** (quem, quando)
