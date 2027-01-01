# Plano de 150 etapas de refinamento de design — Sentinela V2

**Total: 150 etapas** escolhidas entre 579 achados com evidência. Cada etapa é uma mudança pequena, com PR própria. Fluxo, menu e identidade ficam iguais. Mudam tamanho, espaço, cor, texto, estado e acabamento; em algumas telas os gráficos passam a abrir por um botão e alguns botões mudam de posição. A coluna "Depende de" diz o que precisa entrar antes.

Tipos: Correção 85 · Padronização 30 · Ajuste 35. Impacto: alto 119 · médio 30 · baixo 1. Esforço: pequeno 74 · médio 73 · grande 3.

Base medida: `main` de 24/12/2026, commit `a51e2e5b`. Os tokens citados estão em [PADRAO-ALVO.md](PADRAO-ALVO.md) e as medições em [AUDITORIA.md](AUDITORIA.md). Os comandos de aceite rodam da raiz do repositório; "hoje" é o valor na base medida.

Critério de escolha: impacto para quem usa × peso da tarefa na rotina ÷ esforço. Achados com a mesma causa viraram uma etapa só. O que ficou de fora, quase todo em telas técnicas de pouco uso, está no fim, em "Backlog além das 150".

## Índice por onda

| Onda                            | Etapas      | Quantidade |
| ------------------------------- | ----------- | ---------- |
| 1 Quebras                       | E001 a E037 | 37         |
| 2 Fundação                      | E038 a E045 | 8          |
| 3 Fontes e proporções globais   | E046 a E048 | 3          |
| 4 Componentes base              | E049 a E066 | 18         |
| 5 Telas das tarefas frequentes  | E067 a E088 | 22         |
| 6 Demais telas                  | E089 a E097 | 9          |
| 7 Estados e retorno             | E098 a E119 | 22         |
| 8 Navegação e acessibilidade    | E120 a E131 | 12         |
| 9 Responsivo, textos e formatos | E132 a E145 | 14         |
| 10 Blindagem                    | E146 a E150 | 5          |
| **Total**                       |             | **150**    |

## As 15 primeiras, se só der para fazer 15

Escolhidas pelo efeito em quem usa todo dia. A ordem abaixo já respeita as dependências entre elas. Quatro precisam antes de etapas de base que não estão na lista: a E070 pede a E057 (e, antes dela, E011, E049 e E053), a E071 pede a E054, a E072 pede a E018 e a E108 pede a E063.

| #   | Etapa                                                                                          | O que a pessoa percebe                                                                                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | E001 — Corrigir o campo que apaga o que se digita e mostrar os valores atuais em Tempo de Foco | O cadastro de funcionário e o "Esqueci a senha" voltam a aceitar o que você digita. "Bloco mínimo", "Pausa que quebra" e "Limite" mostram o valor em uso, e passar pelo campo da pausa não zera mais a regra. |
| 2   | E003 — Consertar a tela de Configurações que quebra enquanto carrega                           | Configurações mostra o desenho de carregamento e abre, em vez de uma mensagem de erro.                                                                                                                        |
| 3   | E036 — Impedir que um clique no crachá do dispositivo o desvincule sem confirmação             | Clicar no computador da pessoa não muda mais nada; para desvincular há um botão próprio, que pergunta antes.                                                                                                  |
| 4   | E002 — Encostar os botões do topo na borda direita                                             | Notificações e menu do usuário ficam no canto direito, onde todo mundo procura.                                                                                                                               |
| 5   | E120 — Manter o botão do menu no topo em todas as telas do celular                             | Dá para abrir o menu e bater o ponto a partir de qualquer tela, sem voltar ao Dashboard.                                                                                                                      |
| 6   | E098 — Manter o menu na tela quando uma página quebra                                          | Se uma tela falhar, o menu continua no lugar e você segue trabalhando nas outras.                                                                                                                             |
| 7   | E038 — Subir o corpo do texto para 14 px e o título de card para 16 px                         | O texto fica mais fácil de ler o dia todo, e o título do cartão se distingue do conteúdo.                                                                                                                     |
| 8   | E039 — Criar tons de leitura para verde, âmbar, azul, vermelho e índigo                        | "Online", "Pendente" e avisos coloridos ficam legíveis nos dois temas, sem mudar a cor da marca.                                                                                                              |
| 9   | E040 — Clarear textos apagados e o item ativo do menu lateral                                  | O menu, usado em toda tela, fica legível e com o item atual bem marcado.                                                                                                                                      |
| 10  | E051 — Compactar as tabelas, prender o cabeçalho e alinhar os números à direita                | Cabem mais linhas na tela, o nome das colunas continua visível ao rolar e os números ficam um embaixo do outro, fáceis de comparar.                                                                           |
| 11  | E070 — Mostrar 8 funcionários na primeira tela e recolher os gráficos                          | A pessoa abre a tela e já vê os funcionários. Os gráficos ficam a um clique.                                                                                                                                  |
| 12  | E071 — Mostrar 8 alertas na primeira tela e recolher os gráficos                               | Quem entra para reconhecer alertas vê 8 de uma vez. Os gráficos ficam a um clique.                                                                                                                            |
| 13  | E072 — Trazer a lista de violações para a primeira tela                                        | Quem entra para tratar violações já vê a lista ao abrir. Os gráficos ficam a um clique.                                                                                                                       |
| 14  | E108 — Avisar quando o Dashboard não consegue carregar números, alertas e aplicativos          | Uma falha de conexão deixa de parecer "está tudo bem": a tela avisa e oferece tentar de novo.                                                                                                                 |
| 15  | E133 — Traduzir filtros, selo, botão e data da lista de Alertas                                | O gestor lê "Reconhecer" no botão, "Pendentes" no filtro e a data como 23/12/2026 14:05.                                                                                                                      |

## Lista rápida

**Onda 1 — Quebras**

- [x] E001 — Corrigir o campo que apaga o que se digita e mostrar os valores atuais em Tempo de Foco (A/P)
- [x] E002 — Encostar os botões do topo na borda direita (A/P)
- [x] E003 — Consertar a tela de Configurações que quebra enquanto carrega (A/P)
- [x] E004 — Fazer as barras de abas rolarem no celular, sem rótulo sobreposto nem cortado (A/P)
- [x] E005 — Quebrar em linhas o cabeçalho do funcionário no celular e com nome longo (A/P)
- [x] E006 — Manter papel e menu do usuário dentro da tela no celular (A/P)
- [x] E007 — Fazer a linha do ranking e os totais de Gamificação caberem no celular (A/P)
- [x] E008 — Fazer os gráficos do Dashboard caberem no quadro no celular (A/P)
- [x] E009 — Quebrar em linhas os botões do topo do Dashboard no celular (A/P)
- [x] E010 — Trocar "Reda??es" e "S? alerta" pelas palavras corretas no Dashboard (A/P)
- [x] E011 — Mostrar o número exato no cartão de indicador, sem contagem animada (A/P)
- [x] E012 — Acertar as cores de Notificações e Status do sistema no Dashboard escuro (A/P)
- [x] E013 — Corrigir as cores dos mapas de calor e tirar mais de 500 botões vazios do teclado (A/P)
- [x] E014 — Deixar legível o texto dos dias do Calendário no tema escuro (A/P)
- [x] E015 — Tornar legíveis os avisos de monitoramento no tema claro (A/P)
- [x] E016 — Mostrar os ícones invisíveis de Analytics e Dispositivos e trocar o emoji por ícone (A/P)
- [x] E017 — Dar a caixa de detalhes do tema aos 7 gráficos que mostram a caixa branca padrão (A/P)
- [x] E018 — Conter legendas e gráfico que saem do cartão em Violações, Gamificação e Funcionários (A/P)
- [x] E019 — Manter os botões da violação visíveis com descrição longa e no celular (A/P)
- [x] E020 — Empilhar no celular os títulos, botões e filtros que saem da tela em 8 telas (A/M)
- [x] E021 — Impedir que as abas das normas cubram o conteúdo da tela (A/P)
- [x] E022 — Impedir que a versão e o menu de ações saiam da tela em Dispositivos (A/P)
- [x] E023 — Mostrar sem corte a borda e a situação das sessões gravadas (A/P)
- [x] E024 — Trocar o texto por um ícone nos dias do calendário no celular (A/P)
- [x] E025 — Impedir que nome longo empurre Ponto e Projetos para o lado no celular (A/P)
- [x] E026 — Desligar o "carregando" eterno do resultado de Métricas (A/P)
- [x] E027 — Deixar legíveis no tema escuro o conteúdo do relatório e as notas de resolução (A/P)
- [x] E028 — Impedir que os cartões da Análise de produtividade estourem a tela no celular (A/P)
- [x] E029 — Conter em 6 telas os cartões que passam da largura do celular (A/M)
- [x] E030 — Parar de sobrepor as linhas do histórico de auditoria no celular (A/P)
- [x] E031 — Impedir que texto longo empurre os cartões de Segurança e Digitação para fora do celular (A/P)
- [x] E032 — Trocar por acentos os códigos que aparecem no texto de Chaves de API (A/P)
- [x] E033 — Mostrar o nome da chave de API no celular (A/P)
- [x] E034 — Mostrar "Criar", "Salvando" e "Excluindo" nos botões da tela Equipes (A/P)
- [x] E035 — Impedir texto sobreposto e coluna Ações cortada com mais de 50 funcionários (A/M)
- [x] E036 — Impedir que um clique no crachá do dispositivo o desvincule sem confirmação (A/M)
- [x] E037 — Mostrar inteiros os rótulos dos gráficos de contestação, tendências e do mapa anual (A/M)

**Onda 2 — Fundação**

- [x] E038 — Subir o corpo do texto para 14 px e o título de card para 16 px (A/P)
- [x] E039 — Criar tons de leitura para verde, âmbar, azul, vermelho e índigo (A/P)
- [x] E040 — Clarear textos apagados e o item ativo do menu lateral (A/P)
- [x] E041 — Parar de enfraquecer texto e ícone com opacidade (A/P)
- [x] E042 — Usar uma só paleta nos gráficos base, com cores que acompanham o tema (A/M)
- [x] E043 — Escurecer o texto sobre botões e selos verdes, azuis e vermelhos (M/P)
- [x] E044 — Dar contorno visível aos campos de formulário (M/P)
- [x] E045 — Ordenar as camadas da tela: menus, janelas, avisos e dicas (M/M)

**Onda 3 — Fontes e proporções globais**

- [x] E046 — Trocar letras miúdas e tamanhos avulsos pela escala, com mínimo de 12 px (A/M)
- [x] E047 — Carregar só a fonte usada e dar a ela uma reserva (M/P)
- [x] E048 — Pôr eixos, legendas e grades dos gráficos em 12 px e na cor do tema (M/M)

**Onda 4 — Componentes base**

- [x] E049 — Baixar o título padrão do card de 22 para 16 px e corrigir a ordem dos títulos (A/P)
- [x] E050 — Fazer janelas e painel lateral caberem e rolarem em tela baixa ou celular (A/P)
- [x] E051 — Compactar as tabelas, prender o cabeçalho e alinhar os números à direita (A/M)
- [x] E052 — Ficar com um só cabeçalho de página e alinhar 12 telas à margem das demais (A/P)
- [x] E053 — Igualar as folgas internas dos cartões com e sem título (A/M)
- [x] E054 — Ficar com 3 alturas de botão (32, 36 e 40 px) e tirar as escritas à mão (A/M)
- [x] E055 — Ficar com 2 alturas de campo (36 e 40 px) e dar foco visível aos botões de dentro (A/M)
- [x] E056 — Usar um só campo de busca e trazer de volta a lupa e os ícones escondidos (A/M)
- [x] E057 — Ficar com um só cartão de indicador, com altura igual e sem efeito de clique falso (A/M)
- [x] E058 — Mostrar todos os avisos rápidos no mesmo lugar e no tema escolhido (A/M)
- [x] E059 — Tirar o roxo ao passar o mouse em botões, menus e linhas de lista (M/P)
- [x] E060 — Deixar vermelho todo botão que confirma exclusão e citar o item no MITRE (M/P)
- [x] E061 — Encurtar para até 250 ms as animações que hoje passam disso (M/P)
- [x] E062 — Tirar a margem extra entre o ícone e o texto dos botões (M/M)
- [x] E063 — Ficar com um só aviso de lista vazia, com ícone de até 48 px (M/M)
- [x] E064 — Unificar o arredondamento dos cantos em 6, 10 e 12 px (M/M)
- [x] E065 — Trocar cores soltas pelas do tema em senha, capturas, comentários e feedback (M/M)
- [x] E066 — Trocar o resto das cores soltas pelas do tema em análises, ponto, segurança e administração (M/M)

**Onda 5 — Telas das tarefas frequentes**

- [x] E067 — Trocar "Acesso Bloqueado" por um convite ao aceite e explicar o botão da foto parado (A/P)
- [x] E068 — Fazer caber 8 folhas na primeira tela de Folhas de Ponto (A/P)
- [x] E069 — Trazer os indicadores do Dashboard para a primeira tela (A/M)
- [x] E070 — Mostrar 8 funcionários na primeira tela e recolher os gráficos (A/M)
- [x] E071 — Mostrar 8 alertas na primeira tela e recolher os gráficos (A/M)
- [x] E072 — Trazer a lista de violações para a primeira tela (A/M)
- [x] E073 — Ocupar a coluna vazia da violação e subir as ações com um só botão principal (A/M)
- [x] E074 — Subir a tabela de Atividades, recolher gráficos e mostrar data e funcionário (A/M)
- [x] E075 — Trazer os funcionários do Monitoramento para a primeira tela e recolher os gráficos (A/M)
- [x] E076 — Mostrar 8 dispositivos na primeira tela e recolher os gráficos (A/M)
- [x] E077 — Identificar cada captura e pôr os filtros em uma linha, com Todos e Limpar filtros (A/M)
- [x] E078 — Trazer a tabela de Assiduidade para a primeira tela e recolher os gráficos (A/M)
- [x] E079 — Abrir Projetos com o primeiro já escolhido, sem área vazia ao lado (A/M)
- [x] E080 — Passar de 3 para 8 ocorrências visíveis nos alertas de cerca geográfica (A/M)
- [x] E081 — Passar de 4 para 8 pessoas visíveis em Tempo de Foco, sem vermelho em toda linha (A/M)
- [x] E082 — Unir os filtros da Análise de produtividade e tirar o ranking repetido (A/M)
- [x] E083 — Transformar Relatórios em tabela com páginas e trazer o gerador para perto (A/M)
- [x] E084 — Mostrar mais eventos por tela na auditoria, com linhas de 40 px (M/P)
- [x] E085 — Usar uma só cor e um só nome para cada severidade em listas, detalhes e gráficos (A/G)
- [x] E086 — Acertar título, botões e nomes cortados do quadro de Ponto Digital (M/P)
- [x] E087 — Fechar os buracos dos quadros de baixo do Dashboard (M/P)
- [x] E088 — Mostrar o nome uma vez na ficha do funcionário e juntar as exclusões num menu (M/M)

**Onda 6 — Demais telas**

- [x] E089 — Subir a lista de políticas DLP para mostrar 8 sem rolar (A/P)
- [x] E090 — Usar o mesmo cabeçalho e a mesma margem nas 15 telas de segurança (A/M)
- [x] E091 — Compactar indicadores, filtros e linhas em 4 telas de administração (A/M)
- [x] E092 — Usar o mesmo cabeçalho e a mesma margem nas telas de análise e relatório (M/M)
- [x] E093 — Compactar Transferências de Arquivos para a tabela aparecer (A/M)
- [x] E094 — Mostrar 8 flags na primeira tela em vez de 1 (A/M)
- [x] E095 — Usar o mesmo cabeçalho e a mesma margem nas 5 telas de ajuste (M/P)
- [x] E096 — Subir a tabela de setores no Benchmarking (A/M)
- [x] E097 — Usar o cabeçalho e as margens padrão nas telas de atividade, captura e dispositivo (M/M)

**Onda 7 — Estados e retorno**

- [x] E098 — Manter o menu na tela quando uma página quebra (A/P)
- [x] E099 — Mostrar vazio e erro na lista de alertas (A/P)
- [x] E100 — Confirmar "Reconhecer todos", avisar que deu certo e atualizar o alerta aberto (A/P)
- [x] E101 — Dizer qual violação está sendo resolvida e oferecer Cancelar (A/P)
- [x] E102 — Consertar o vazio de Funcionários: botão que não age e aviso durante a carga (A/P)
- [x] E103 — Travar botões e nomear a pessoa ao gravar ponto, folha, hora extra e escala (A/P)
- [x] E104 — Pedir confirmação antes de excluir ou desativar um dispositivo (A/P)
- [x] E105 — Pedir confirmação citando o item em 9 exclusões e encerramentos (A/M)
- [x] E106 — Mostrar um aviso só por ação, com texto simples ao salvar ou falhar (A/M)
- [x] E107 — Mostrar borda vermelha no campo, na lista e na área de texto com erro (A/P)
- [x] E108 — Avisar quando o Dashboard não consegue carregar números, alertas e aplicativos (A/M)
- [x] E109 — Mostrar erro com Tentar novamente em 6 telas de pessoas, equipes e papéis (A/M)
- [x] E110 — Avisar quando 10 telas e 4 cartões de monitoramento não carregam (A/M)
- [x] E111 — Diferenciar erro de vazio em regras, disputas, ciência, conformidade e cartões Slack (A/M)
- [x] E112 — Avisar quando ponto, folhas, projetos, escalas, agenda e cercas não carregam (A/M)
- [x] E113 — Mostrar o erro em relatórios, análise com IA e cartões semanais (A/M)
- [x] E114 — Mostrar erro de carga nas telas de vazamento de dados e de risco (A/M)
- [x] E115 — Mostrar erro em chaves, webhooks, notificações, integrações e WhatsApp (A/M)
- [x] E116 — Não mostrar zero enquanto carrega ou quando faltou dado nas telas de análise (A/M)
- [x] E117 — Pedir confirmação com o nome do item antes de excluir cadastros, escalas e projetos (A/M)
- [x] E118 — Avisar quando Coaching, Sentimento, EDR e Mineração não carregam (A/M)
- [x] E119 — Mostrar erro de carga em vez de "vazio" ou "tudo bem" em 8 telas técnicas (A/G)

**Onda 8 — Navegação e acessibilidade**

- [x] E120 — Manter o botão do menu no topo em todas as telas do celular (A/P)
- [x] E121 — Avisar quando a pessoa não tem acesso à tela que abriu (A/P)
- [x] E122 — Tirar da trilha do topo os links que levam a página inexistente (A/P)
- [x] E123 — Retirar o menu Ações sem função do painel de comentários da violação (A/P)
- [x] E124 — Abrir o detalhe pela linha em Alertas e em Violações (A/P)
- [x] E125 — Usar um nome só por tela no menu, na trilha, no título, na busca e na aba (A/G)
- [x] E126 — Dar nome aos filtros e botões só de ícone em violações, alertas e Slack (A/M)
- [x] E127 — Guardar busca, filtros e abas no endereço das telas de pessoas (A/M)
- [x] E128 — Guardar filtros, busca e aba no endereço das telas de violações e normas (A/M)
- [x] E129 — Devolver o foco ao botão que abriu a janela ao fechar (M/P)
- [x] E130 — Ter um só atalho para o conteúdo e nomes claros nas áreas de navegação (M/P)
- [x] E131 — Traduzir os textos em inglês dos componentes base (fechar, paginação, atalhos) (M/P)

**Onda 9 — Responsivo, textos e formatos**

- [x] E132 — Traduzir filtros, tabela e gráfico da tela Atividades (A/P)
- [x] E133 — Traduzir filtros, selo, botão e data da lista de Alertas (A/P)
- [x] E134 — Mostrar severidade, status e tipo das violações em português (A/M)
- [x] E135 — Mostrar status, plano, papel, permissão e tipo em português nas demais telas (A/M)
- [x] E136 — Pôr acentos nas telas de Violações, Regras, Políticas, DLP, Perícia, EDR, Coaching e Sentimento (A/M)
- [x] E137 — Pôr acentos nas telas de LGPD, normas, retenção e ciência das políticas (A/M)
- [x] E138 — Pôr acentos em Ajuda, Papéis, conta, painel, métricas e relatórios (A/M)
- [x] E139 — Usar letra de 16 px nos campos no celular (M/P)
- [x] E140 — Afastar a barra do celular da faixa do iPhone e aumentar a letra dos atalhos (M/P)
- [x] E141 — Colocar os cartões de número em duas colunas no celular em 20 telas (M/M)
- [x] E142 — Dar área de toque de 44 px a botões, campos, abas e menu no celular (M/M)
- [x] E143 — Pôr acentos nas telas de configuração, limites, modelos e integrações (A/M)
- [x] E144 — Usar um só nome para cada coisa: Funcionário, Violação, Papel, Pontuação (M/M)
- [x] E145 — Usar vírgula nos decimais e dia/mês/ano nas datas, sem errar o prazo do caso forense (A/M)

**Onda 10 — Blindagem**

- [x] E146 — Barrar cor solta e tamanho de letra avulso em código novo (A/P)
- [x] E147 — Testar sozinho se as telas principais cabem na largura e mostram 8 linhas (A/M)
- [x] E148 — Criar a página de referência visual com cores, textos e componentes (M/M)
- [x] E149 — Criar trava automática contra texto novo sem acento ou em inglês (M/M)
- [x] E150 — Limpar do estilo as classes, animações e variáveis que nenhuma tela usa (B/P)

## Onda 1 — Quebras (37 etapas)

### E001 — Corrigir o campo que apaga o que se digita e mostrar os valores atuais em Tempo de Foco

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O campo de texto padrão fica preso em vazio quando a tela não informa o valor: em 6 campos o texto some a cada tecla (digitar "Ana" guarda só "a") e em 3 campos o valor salvo aparece em branco.
- Usuário percebe: O cadastro de funcionário e o "Esqueci a senha" voltam a aceitar o que você digita. "Bloco mínimo", "Pausa que quebra" e "Limite" mostram o valor em uso, e passar pelo campo da pausa não zera mais a regra.
- Evidência: `src/components/ui/input.tsx:118` · `src/components/ui/input.tsx:119` · `src/pages/EmployeeCreatePage.tsx:86` · `src/pages/admin/FocusTimePage.tsx:139` · `src/pages/admin/FocusTimePage.tsx:142` (9 campos em 4 arquivos (5 no cadastro, 1 em Esqueci a senha, 2 em Tempo de Foco, 1 no Slack))
- Mudança: input.tsx: value={value !== undefined ? value : internalValue} → passar value ao <input> só quando a tela informar; aplicar {...props} antes de onChange={handleChange}; o X de limpar, sem value, esvazia o campo pela ref. FocusTimePage: defaultValue → value com rascunho local (rascunho ?? valor salvo) e onChange; ao sair, só gravar se o campo não estiver vazio e o número for diferente do salvo.
- Arquivos: `src/components/ui/input.tsx`, `src/pages/admin/FocusTimePage.tsx`, (novo) `src/components/ui/__tests__/input.test.tsx`
- Aceite: `rg -n 'value !== undefined \? value : internalValue' src/components/ui/input.tsx | wc -l` → 0 (hoje 1); `rg -n 'defaultValue=' src/pages/admin/FocusTimePage.tsx | wc -l` → 0 (hoje 2); `ls src/components/ui/__tests__/input.test.tsx 2>/dev/null | wc -l` → >=1 (hoje 0). O teste novo digita "Ana" em campo com register() e lê "Ana". Em /admin/focus-time os campos abrem com 15 e 5 (ou o valor salvo); entrar e sair sem digitar não grava nada.
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: input.tsx sem `value !== undefined ? value : internalValue` (0); FocusTimePage sem defaultValue

### E002 — Encostar os botões do topo na borda direita

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O grupo tema, notificações e avatar termina em x≈942 px numa tela de 1366: sobram cerca de 420 px vazios à direita em toda tela logada.
- Usuário percebe: Notificações e menu do usuário ficam no canto direito, onde todo mundo procura.
- Evidência: `src/components/Header.tsx:170` · `src/components/Header.tsx:223` (1 cabeçalho, presente em todas as telas logadas)
- Mudança: <div className="flex items-center gap-0.5"> → <div className="ml-auto flex shrink-0 items-center gap-1">; a busca continua com max-w-sm.
- Arquivos: `src/components/Header.tsx`
- Aceite: `rg -n '<div className="flex items-center gap-0.5">' src/components/Header.tsx | wc -l` → 0 (hoje 1); `rg -n 'ml-auto flex shrink-0 items-center' src/components/Header.tsx | wc -l` → >=1 (hoje 0). Em 1366 e 1920 o avatar termina a 16 px da borda direita; em 375 busca e botões continuam em uma linha, sem corte.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E003 — Consertar a tela de Configurações que quebra enquanto carrega

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O carregamento de Configurações desenha menu e cabeçalho pela segunda vez; o segundo cabeçalho assina de novo o mesmo canal de avisos e a tela cai em "Algo deu errado" (9 de 10 medições).
- Usuário percebe: Configurações mostra o desenho de carregamento e abre, em vez de uma mensagem de erro.
- Evidência: `src/components/skeletons/SkeletonPageLayout.tsx:7` · `src/components/skeletons/SkeletonPageLayout.tsx:9` · `src/components/skeletons/SettingsSkeleton.tsx:9` · `src/pages/Settings.tsx:74` · `src/services/notificationService.ts:29` (8 menus ou cabeçalhos repetidos em 2 arquivos de carregamento; 1 tela afetada hoje)
- Mudança: SkeletonPageLayout → apagar; SettingsSkeleton devolve só <div className="space-y-6" role="status" aria-label="Carregando configurações">; os 3 carregamentos de página de DashboardSkeleton.tsx perdem menu, cabeçalho e lg:pl-64 e ficam só com o conteúdo; "Loading settings" → "Carregando configurações".
- Arquivos: `src/components/skeletons/SettingsSkeleton.tsx`, `src/components/skeletons/SkeletonPageLayout.tsx`, `src/components/DashboardSkeleton.tsx`
- Aceite: `rg -n '<Sidebar />|<Header />' src/components/skeletons src/components/DashboardSkeleton.tsx | wc -l` → 0 (hoje 8); `rg -n 'SkeletonPageLayout' src | wc -l` → 0 (hoje 4); `rg -n 'Loading settings' src | wc -l` → 0 (hoje 2). /settings com rede lenta e memória do navegador vazia mostra o carregamento e abre, sem "Algo deu errado", em 375 e 1366.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E004 — Fazer as barras de abas rolarem no celular, sem rótulo sobreposto nem cortado

- Onda: 1 Quebras
- Tipo: Correção
- Problema: A barra de abas não rola: em 375 px os rótulos se sobrepõem na ficha do funcionário (6 abas de 57 px) e a barra passa 32 px da tela em WhatsApp, 148 em SSO, 155 em Auditoria e 247 em Geofencing.
- Usuário percebe: No celular dá para ler e tocar todas as abas; basta deslizar a barra para o lado, sem mexer no resto da tela.
- Evidência: `src/components/ui/tabs.tsx:15` · `src/pages/EmployeeDetailPage.tsx:118` · `src/pages/Settings.tsx:87` · `src/pages/GeofencingPage.tsx:140` · `src/pages/AuditLogPage.tsx:130` (24 barras de abas em 24 arquivos; 6 telas com defeito no celular)
- Mudança: TabsList: "inline-flex h-10 items-center justify-center" → "inline-flex h-10 max-w-full items-center justify-start overflow-x-auto [scrollbar-width:none]"; TabsTrigger: + shrink-0. EmployeeDetailPage e Settings: tirar o className com grid-cols-6 e grid-cols-5. WhatsApp, SSO, Auditoria e Geofencing se resolvem só pelo componente.
- Arquivos: `src/components/ui/tabs.tsx`, `src/pages/EmployeeDetailPage.tsx`, `src/pages/Settings.tsx`
- Aceite: `rg -n 'overflow-x-auto' src/components/ui/tabs.tsx | wc -l` → >=1 (hoje 0); `rg -n 'TabsList className="grid w-full max-w-(\[1080px\]|2xl) grid-cols-' src/pages | wc -l` → 0 (hoje 2). Em 375 px, em /employees/:id, /settings, /integrations/whatsapp, /admin/sso, /admin/audit e /geofencing, nenhum rótulo encosta no vizinho, a página não desliza para o lado e a última aba é alcançada rolando só a barra. Em 1366 as barras em grade de janelas e painéis (2, 3 e 9 colunas) mantêm a largura.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E005 — Quebrar em linhas o cabeçalho do funcionário no celular e com nome longo

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O cabeçalho da ficha fica em uma linha só: em 375 px os botões Editar e Excluir vão até 254 px além da tela (410 com nome longo), e o status e o telefone saem cortados.
- Usuário percebe: No celular aparecem nome, status, contato e botões inteiros. Nome longo não empurra mais os botões.
- Evidência: `src/components/EmployeeHeader.tsx:49` · `src/components/EmployeeHeader.tsx:50` · `src/components/EmployeeHeader.tsx:56` · `src/components/EmployeeHeader.tsx:65` · `src/components/EmployeeHeader.tsx:77` (5 blocos sem quebra em 1 arquivo)
- Mudança: Bloco externo: flex items-start justify-between bg-card rounded-lg p-6 → flex flex-col gap-4 rounded-md border bg-card p-4 sm:flex-row sm:items-start sm:justify-between; avatar + dados: + min-w-0 flex-1 (e min-w-0 na coluna de texto); nome e status: + flex-wrap, nome com min-w-0 break-words; contatos: flex flex-wrap gap-x-4 gap-y-1 com break-all no e-mail; botões: + shrink-0.
- Arquivos: `src/components/EmployeeHeader.tsx`
- Aceite: `rg -n 'flex items-start justify-between bg-card rounded-lg p-6' src/components/EmployeeHeader.tsx | wc -l` → 0 (hoje 1); `rg -n '<div className="flex gap-4 mt-2 text-sm">' src/components/EmployeeHeader.tsx | wc -l` → 0 (hoje 1). /employees/:id em 375 px, com nome normal e com 80 caracteres, sem rolagem lateral causada pelo cabeçalho e com Editar e Excluir inteiros; em 1366 o status não encosta em Editar.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E006 — Manter papel e menu do usuário dentro da tela no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375 px a lista de usuários passa até 38 px da tela com nomes comuns e 192 px com nome longo, o que esconde o botão de menu; na ficha do usuário o nome longo passa 6 px.
- Usuário percebe: Dá para ver o papel e abrir o menu de cada usuário pelo celular, qualquer que seja o tamanho do nome.
- Evidência: `src/pages/UsersPage.tsx:111` · `src/pages/UsersPage.tsx:118` · `src/pages/UsersPage.tsx:119` · `src/pages/UserDetailPage.tsx:71` (4 pontos em 2 arquivos)
- Mudança: UsersPage: link flex flex-1 items-center gap-4 → flex min-w-0 flex-1 items-center gap-4; div do nome + min-w-0; nome e e-mail + truncate e title com o texto completo; grupo do papel e do menu: + shrink-0 e ml-4. UserDetailPage: space-y-1 → min-w-0 flex-1 space-y-1, com break-words no nome e no e-mail.
- Arquivos: `src/pages/UsersPage.tsx`, `src/pages/UserDetailPage.tsx`
- Aceite: `rg -n 'className="flex flex-1 items-center gap-4"' src/pages/UsersPage.tsx | wc -l` → 0 (hoje 1); `rg -n '<div className="space-y-1">' src/pages/UserDetailPage.tsx | wc -l` → 0 (hoje 1). /admin/users em 375 px: sobra lateral 0 com nomes comuns e com nome de 80 caracteres (hoje 38 e 192); /admin/users/:id com nome longo: 0 (hoje 6).
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E007 — Fazer a linha do ranking e os totais de Gamificação caberem no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375 px os botões Pontos e Medalha passam 70 px da tela (201 com nomes e pontos grandes), "Nível 9" quebra em 2 linhas e os totais grandes saem do cartão.
- Usuário percebe: No celular o ranking fica inteiro na tela e os dois botões podem ser tocados.
- Evidência: `src/pages/GamificationPage.tsx:252` · `src/pages/GamificationPage.tsx:259` · `src/pages/GamificationPage.tsx:269` · `src/pages/GamificationPage.tsx:274` · `src/pages/GamificationPage.tsx:136` (1 linha de ranking e 4 cartões de total em 1 arquivo)
- Mudança: Linha: flex items-center gap-4 p-4 → flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap; nome: flex-1 → min-w-0 flex-1, com truncate e title; medalhas do nome: + flex-wrap; pontos: text-right → shrink-0 text-right whitespace-nowrap tabular-nums; botões: flex gap-1 → flex w-full justify-end gap-2 sm:w-auto; os 4 totais: + truncate tabular-nums e title com o valor.
- Arquivos: `src/pages/GamificationPage.tsx`
- Aceite: `rg -n 'flex items-center gap-4 p-4' src/pages/GamificationPage.tsx | wc -l` → 0 (hoje 1); `rg -n '<p className="mt-1 text-2xl font-bold">' src/pages/GamificationPage.tsx | wc -l` → 0 (hoje 4). /gamification em 375 px: nenhum botão ou número da lista e dos cartões passa da borda, com dados comuns e com nome de 80 caracteres e pontos de 9 dígitos.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E008 — Fazer os gráficos do Dashboard caberem no quadro no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375 px a caixa do gráfico tem 200 px e o desenho 280: o eixo de datas sai 80 px do quadro e cai sobre o título do quadro seguinte; na rosca são 120 px para um desenho de 150.
- Usuário percebe: No celular, as datas do gráfico param de aparecer escritas por cima do título do quadro de baixo.
- Evidência: `src/pages/dashboard/DashboardCharts.tsx:59` · `src/pages/dashboard/DashboardCharts.tsx:88` · `src/pages/dashboard/DashboardCharts.tsx:154` · `src/pages/dashboard/DashboardCharts.tsx:157` (5 caixas em 1 arquivo)
- Mudança: Caixa dos gráficos: h-[200px] sm:h-[240px] lg:h-[280px] → h-[280px], igual à altura do desenho; rosca, erro, vazio e carregando: h-[120px] sm:h-[150px] → h-[150px].
- Arquivos: `src/pages/dashboard/DashboardCharts.tsx`
- Aceite: `rg -n 'h-\[200px\] sm:h-\[240px\]|h-\[120px\] sm:h-\[150px\]' src/pages/dashboard/DashboardCharts.tsx | wc -l` → 0 (hoje 5). Em /dashboard a 375 e 768 px, a base dos 3 gráficos fica dentro do quadro e a legenda da rosca aparece livre.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E009 — Quebrar em linhas os botões do topo do Dashboard no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375 px a linha com período, Filtros, Apresentação e Personalizar passa 130 px da tela: Apresentação sai cortado e Personalizar fica fora.
- Usuário percebe: No celular, todos os botões do topo aparecem inteiros.
- Evidência: `src/pages/DashboardPage.tsx:165` · `src/pages/DashboardPage.tsx:173` (1 linha de botões em 1 arquivo)
- Mudança: DashboardPage: flex items-center gap-2 → flex flex-wrap items-center gap-2; grupo de período: mr-2 → sm:mr-2.
- Arquivos: `src/pages/DashboardPage.tsx`
- Aceite: `rg -n '<div className="flex items-center gap-2">' src/pages/DashboardPage.tsx | wc -l` → 0 (hoje 1). Em /dashboard a 375 px a sobra lateral é 0 (hoje 130) e os 6 botões podem ser tocados; em 1366 continuam em uma linha.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E010 — Trocar "Reda??es" e "S? alerta" pelas palavras corretas no Dashboard

- Onda: 1 Quebras
- Tipo: Correção
- Problema: 2 dos 3 contadores do quadro Incidentes DLP foram gravados com "?" no lugar das letras acentuadas e aparecem como "REDA??ES" e "S? ALERTA", em letra de 10 px.
- Usuário percebe: O primeiro painel do sistema deixa de mostrar palavras quebradas, e os rótulos ficam mais fáceis de ler.
- Evidência: `src/components/dashboard/SecurityPostureCard.tsx:249` · `src/components/dashboard/SecurityPostureCard.tsx:255` · `src/components/dashboard/SecurityPostureCard.tsx:242` (2 palavras quebradas e 3 rótulos de 10 px em 1 arquivo)
- Mudança: "Reda??es" → "Redações" (mesmo termo do menu "Log de Redações DLP"); "S? alerta" → "Só alerta"; nos 3 rótulos: text-[10px] uppercase → text-xs, sem caixa alta.
- Arquivos: `src/components/dashboard/SecurityPostureCard.tsx`
- Aceite: `rg -n 'Reda\?\?es|S\? alerta' src | wc -l` → 0 (hoje 2); `rg -n 'text-muted-foreground mt-1 text-\[10px\] uppercase' src/components/dashboard/SecurityPostureCard.tsx | wc -l` → 0 (hoje 3). Em /dashboard o quadro mostra "Bloqueios", "Redações" e "Só alerta" em 375 e 1366, em uma linha cada.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E011 — Mostrar o número exato no cartão de indicador, sem contagem animada

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O cartão arredonda e só entende ponto como decimal: 7,4 h vira "7h", "87,5%" viraria "875%" e "1.234" viraria "1"; além disso, conta de zero até o valor por 1.200 ms.
- Usuário percebe: O indicador mostra o valor real (7,4h) logo ao abrir, com vírgula e ponto de milhar no formato brasileiro.
- Evidência: `src/components/StatCard.tsx:20` · `src/components/StatCard.tsx:34` · `src/components/StatCard.tsx:97` · `src/components/StatCard.tsx:165` · `src/components/employees/EmployeeStatsPanel.tsx:95` · NÃO VERIFICADO VISUALMENTE (1 componente usado em 4 telas (Dashboard, ficha do funcionário, pedidos LGPD e produtividade))
- Mudança: StatCard: apagar useCountUp e a leitura do texto; número → value.toLocaleString("pt-BR"), texto → como veio; aria-label com o mesmo valor mostrado; tirar aria-live; + tabular-nums; variação trend.value também em pt-BR (2,8%). EmployeeStatsPanel: `${stats.avgHoursPerDay}h` → avgHoursPerDay.toLocaleString("pt-BR") + "h" e apagar o comentário sobre parseFloat. Ajustar o teste do painel ("7,4h" e "12.345").
- Arquivos: `src/components/StatCard.tsx`, `src/components/employees/EmployeeStatsPanel.tsx`, `src/test/employee-stats-panel.test.tsx`
- Aceite: `rg -n 'useCountUp|Math.round\(eased|parseFloat|aria-live' src/components/StatCard.tsx | wc -l` → 0 (hoje 5); `rg -n 'avgHoursPerDay\}h' src/components/employees/EmployeeStatsPanel.tsx | wc -l` → 0 (hoje 1). `npx vitest run src/test/employee-stats-panel.test.tsx src/components/__tests__/StatCard.sparkline.test.tsx` passa; em /employees/:id a média de 7,4 h/dia aparece como "7,4h".
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E012 — Acertar as cores de Notificações e Status do sistema no Dashboard escuro

- Onda: 1 Quebras
- Tipo: Correção
- Problema: As 21 cores fixas dos dois quadros não mudam no tema escuro: os avisos viram blocos claros (14,3:1 contra o quadro escuro) e o horário, a 60% de opacidade, some dentro deles.
- Usuário percebe: No tema escuro os avisos deixam de aparecer como caixas claras, e o horário volta a ser legível.
- Evidência: `src/components/dashboard/NotificationsWidget.tsx:18` · `src/components/dashboard/NotificationsWidget.tsx:42` · `src/components/dashboard/SystemStatusWidget.tsx:10` · `src/components/dashboard/SystemStatusWidget.tsx:19` (21 classes em 2 arquivos)
- Mudança: Aviso: bg-blue-100 text-blue-800 border-blue-200 → bg-info/10 border-info/20 text-foreground; yellow → warning, green → success, red → destructive, do mesmo modo, com ícone de 16 px na cor do estado ao lado do título; mensagem opacity-80 e horário opacity-60 → text-muted-foreground; opacity-75 do aviso lido → remover. Status: ícone text-green/yellow/red-500 → text-success/warning/destructive; selo → variant="outline" com bg-success/10 border-success/20 (idem warning e destructive).
- Arquivos: `src/components/dashboard/NotificationsWidget.tsx`, `src/components/dashboard/SystemStatusWidget.tsx`
- Aceite: `grep -ohP '(bg|text|border|fill|ring|ring-offset)-(red|orange|amber|yellow|green|emerald|blue|sky|purple|gray|slate)-[0-9]{2,3}' src/components/dashboard/NotificationsWidget.tsx src/components/dashboard/SystemStatusWidget.tsx | wc -l` → 0 (hoje 21); `rg -n 'opacity-(60|75|80)' src/components/dashboard/NotificationsWidget.tsx | wc -l` → 0 (hoje 3). Em /dashboard, nos dois temas, título, mensagem e horário dos avisos têm contraste de pelo menos 4,5:1.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E013 — Corrigir as cores dos mapas de calor e tirar mais de 500 botões vazios do teclado

- Onda: 1 Quebras
- Tipo: Correção
- Problema: No tema escuro a hora sem atividade fica quase branca (16:1) e a mais ativa quase some (3,3:1), porque as 35 cores são fixas; os 2 mapas ainda criam mais de 500 botões sem nome nem ação.
- Usuário percebe: No tema escuro o mapa acende os horários com mais atividade, e não os vazios. Quem usa teclado ou leitor de tela não passa mais por centenas de botões sem função.
- Evidência: `src/components/dashboard/heatmaps.tsx:17` · `src/components/dashboard/heatmaps.tsx:18` · `src/components/dashboard/heatmaps.tsx:38` · `src/components/dashboard/heatmaps.tsx:269` · `src/pages/ActivitiesPage.tsx:80` (35 classes e 2 tipos de botão (168 + cerca de 365 células) em 1 arquivo)
- Mudança: blue → [bg-muted, bg-info/20, /35, /50, /65, /80, bg-info]; green → mesma escada com success; escalas red, purple e orange, que nenhuma tela usa → apagar, inclusive dos tipos. Faixa 0 só para valor zero (qualquer valor acima de zero começa na faixa 1). Célula sem ação: <motion.button> → <div> fora do Tab; célula com onCellClick: <button aria-label="Seg, 9h: 12">. A grade ganha role="img" com um resumo em texto quando não houver ação.
- Arquivos: `src/components/dashboard/heatmaps.tsx`
- Aceite: `grep -ohP '(bg|text|border|fill|ring|ring-offset)-(red|orange|amber|yellow|green|emerald|blue|sky|purple|gray|slate)-[0-9]{2,3}' src/components/dashboard/heatmaps.tsx | wc -l` → 0 (hoje 35); `rg -n '<motion.button' src/components/dashboard/heatmaps.tsx | wc -l` → 0 (hoje 2). Em /activities, claro e escuro, zero é neutro e a célula mais ativa é a de cor mais forte; o Tab passa pelos dois mapas sem parar em cada célula e o valor segue na dica ao passar o mouse.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E014 — Deixar legível o texto dos dias do Calendário no tema escuro

- Onda: 1 Quebras
- Tipo: Correção
- Problema: No tema escuro o texto dos dias tem contraste de 2,28:1 (feriado), 2,52:1 (ausente), 2,96:1 (atrasado) e 3,02:1 (presente), abaixo do mínimo de 4,5:1.
- Usuário percebe: No tema escuro dá para ler "Ausente", "Atrasado" e "Presente" nos dias do mês.
- Evidência: `src/pages/CalendarPage.tsx:34` · `src/pages/CalendarPage.tsx:35` · `src/pages/CalendarPage.tsx:38` · `src/pages/CalendarPage.tsx:109` · `src/pages/CalendarPage.tsx:180` (18 classes em 1 arquivo)
- Mudança: STATUS_COLORS: green → bg-success/10 text-foreground border-success/20; red → destructive; yellow → warning; blue → info, do mesmo modo; ícones dos indicadores text-green/red/yellow-600 → text-success/destructive/warning. Montar a classe do dia com cn(), nesta ordem: borda transparente, cor do estado, destaque de hoje; assim todos os estados mostram a borda (hoje só o amarelo mostra).
- Arquivos: `src/pages/CalendarPage.tsx`
- Aceite: `grep -ohP '(bg|text|border|fill|ring|ring-offset)-(red|orange|amber|yellow|green|emerald|blue|sky|purple|gray|slate)-[0-9]{2,3}' src/pages/CalendarPage.tsx | wc -l` → 0 (hoje 18). Em /calendar, nos dois temas, número e texto do dia têm contraste de pelo menos 4,5:1 e os 4 estados têm borda da própria cor; hoje continua com a borda de destaque.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E015 — Tornar legíveis os avisos de monitoramento no tema claro

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Os avisos usam 21 cores feitas só para fundo escuro: no tema claro o título tem contraste de 1,34:1 (âmbar) e 1,47:1 (azul), e o texto 1,83:1, quando o mínimo é 4,5:1.
- Usuário percebe: O aviso de que há monitoramento, e o de que você está vendo dados de uma pessoa, passam a ser lidos nos dois temas.
- Evidência: `src/components/MonitoringNotice.tsx:40` · `src/components/MonitoringNotice.tsx:60` · `src/components/MonitoringNotice.tsx:64` · `src/components/MonitoringNotice.tsx:111` · `src/components/PolicyGate.tsx:115` (21 classes em 2 arquivos)
- Mudança: Administrador: bg-blue-500/10 border-blue-500/30 text-blue-400 → bg-info/10 border-info/30 text-foreground, ícone text-info; funcionário, aviso flutuante e caixa do aceite: amber → warning do mesmo modo; títulos em text-foreground; texto opacity-80 → text-muted-foreground; hover:bg-white/10 → hover:bg-muted; caixas rounded-lg → rounded-md.
- Arquivos: `src/components/MonitoringNotice.tsx`, `src/components/PolicyGate.tsx`
- Aceite: `grep -ohP '(bg|text|border|fill|ring|ring-offset)-(red|orange|amber|yellow|green|emerald|blue|sky|purple|gray|slate)-[0-9]{2,3}' src/components/MonitoringNotice.tsx src/components/PolicyGate.tsx | wc -l` → 0 (hoje 21); `rg -n 'opacity-(60|80)|bg-white/10' src/components/MonitoringNotice.tsx | wc -l` → 0 (hoje 4). Em /agents/:agentId/live, no aviso flutuante e na tela do aceite diário, título e texto têm contraste de pelo menos 4,5:1 nos dois temas.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E016 — Mostrar os ícones invisíveis de Analytics e Dispositivos e trocar o emoji por ícone

- Onda: 1 Quebras
- Tipo: Correção
- Problema: 2 ícones usam a cor de texto feita para fundo roxo direto no cartão branco (contraste 1,00:1 no claro e cerca de 1,07:1 no escuro) e não aparecem; em Dispositivos o funcionário é marcado com emoji.
- Usuário percebe: Os cartões "Usuários Ativos" e "Mobile" deixam de ter um buraco no lugar do ícone, e a lista de dispositivos tem o mesmo desenho em qualquer computador.
- Evidência: `src/pages/AnalyticsPage.tsx:65` · `src/pages/DevicesPage.tsx:177` · `src/pages/DevicesPage.tsx:387` (2 ícones e 1 emoji em 2 arquivos)
- Mudança: text-accent-foreground → text-accent nos 2 ícones; em Dispositivos, 👤 → <User className="h-4 w-4 shrink-0" aria-hidden="true" /> dentro de <span className="inline-flex items-center gap-1">.
- Arquivos: `src/pages/AnalyticsPage.tsx`, `src/pages/DevicesPage.tsx`
- Aceite: `rg -n '<(Users|Smartphone) className="[^"]*text-accent-foreground' src/pages/AnalyticsPage.tsx src/pages/DevicesPage.tsx | wc -l` → 0 (hoje 2); `rg -n '👤' src/pages/DevicesPage.tsx | wc -l` → 0 (hoje 1). Em /analytics e /devices, nos dois temas, os 4 cartões mostram o ícone com contraste de pelo menos 3:1 (o roxo dá 5,7 no claro e 4,7 no escuro).
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E017 — Dar a caixa de detalhes do tema aos 7 gráficos que mostram a caixa branca padrão

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 7 gráficos, a caixa que abre ao passar o mouse é sempre branca e o texto principal herda a cor do tema, com contraste perto de 1,2 para 1 no tema escuro.
- Usuário percebe: No tema escuro, a caixa que aparece ao passar o mouse no gráfico fica escura e legível, igual à dos outros.
- Evidência: `src/components/ApplicationBreakdown.tsx:21` · `src/pages/AnalyticsTrendsPage.tsx:65` · `src/pages/TrendForecastPage.tsx:167` · `src/pages/admin/EdgeFunctionDashboard.tsx:126` · `src/pages/admin/FinopsPage.tsx:376` · NÃO VERIFICADO VISUALMENTE (7 caixas em 6 arquivos)
- Mudança: De `<Tooltip />` sem estilo → `<Tooltip content={<ChartTooltipContent … />} />`, importado de `@/components/charts/ChartTooltip` (já existe e não precisa mudar). Uso de aplicativos: `valueFormatter` com `%`. Previsão de tendência: `labelFormatter` com "Data: dd/MM/aaaa", lendo a data com `parseISO` do date-fns, porque `new Date("AAAA-MM-DD")` volta um dia no Brasil. Funções do servidor (2 gráficos): `labelFormatter` com "dd/MM HH:mm", porque hoje sai a data crua, e `valueFormatter` com " ms", porque os dois mostram duração. Custos: `valueFormatter` com `usd`. Análise de aplicativos: dar `name="Uso"` à barra, para não aparecer "value". Não mexer nas cores das séries nem no tamanho dos eixos.
- Arquivos: `src/components/ApplicationBreakdown.tsx`, `src/pages/AnalyticsTrendsPage.tsx`, `src/pages/TrendForecastPage.tsx`, `src/pages/AnalyticsApplicationsPage.tsx`, `src/pages/admin/EdgeFunctionDashboard.tsx`, `src/pages/admin/FinopsPage.tsx`
- Aceite: `grep -nE '<Tooltip( />| labelFormatter| formatter)' src/components/ApplicationBreakdown.tsx src/pages/AnalyticsTrendsPage.tsx src/pages/TrendForecastPage.tsx src/pages/AnalyticsApplicationsPage.tsx src/pages/admin/EdgeFunctionDashboard.tsx src/pages/admin/FinopsPage.tsx | wc -l` deve dar 0 (hoje 7). No tema escuro, passar o mouse em cada um dos 7 gráficos mostra caixa com o fundo do cartão, texto legível e valor com a unidade certa.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E018 — Conter legendas e gráfico que saem do cartão em Violações, Gamificação e Funcionários

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 3 telas a legenda do gráfico não quebra linha e sai do cartão, e o gráfico Por Funcionário tem 250px de altura dentro de uma caixa de 180px, invadindo os filtros.
- Usuário percebe: Legendas e barras ficam dentro do próprio cartão, sem cobrir o cartão ao lado nem o filtro de baixo.
- Evidência: `src/pages/ViolationsPage.tsx:479` · `src/pages/ViolationsPage.tsx:496` · `src/components/ViolationsByEmployeeChart.tsx:52` · `src/pages/GamificationPage.tsx:218` · `src/pages/EmployeesPage.tsx:175` (3 legendas em 3 telas e 1 gráfico com 2 alturas fixas)
- Mudança: Legendas: de `flex justify-center gap-3` (ou `gap-4`) → `flex flex-wrap justify-center gap-x-3 gap-y-1`, com `whitespace-nowrap` em cada item. Gráfico Por Funcionário: de `height={250}` → `height="100%"`; aviso de vazio de `h-[250px]` → `h-full text-center`; margem de `right: 30, left: 80` → `right: 10, left: 0`; eixo dos nomes de `width={75}` → `width={90}`, com nome cortado por reticências; `allowDecimals={false}` no eixo dos números; no máximo 6 nomes em vez de 10, para caber em 180px.
- Arquivos: `src/pages/ViolationsPage.tsx`, `src/pages/GamificationPage.tsx`, `src/pages/EmployeesPage.tsx`, `src/components/ViolationsByEmployeeChart.tsx`
- Aceite: `grep -nE '"(mt-1 )?flex justify-center gap-[34]( mt-2)?"' src/pages/ViolationsPage.tsx src/pages/GamificationPage.tsx src/pages/EmployeesPage.tsx | wc -l` deve dar 0 (hoje 3). `grep -nE 'height=\{250\}|h-\[250px\]' src/components/ViolationsByEmployeeChart.tsx | wc -l` deve dar 0 (hoje 2). Em 1366px e em 375px, toda legenda fica dentro do próprio cartão e o gráfico Por Funcionário não encosta nos filtros.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E019 — Manter os botões da violação visíveis com descrição longa e no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: As 3 caixas que montam cada linha da lista de violações não têm limite de largura, e a descrição longa empurra os botões para fora do cartão.
- Usuário percebe: Os botões para tratar a violação ficam sempre à vista, mesmo com descrição longa ou no celular.
- Evidência: `src/pages/ViolationsPage.tsx:598` · `src/pages/ViolationsPage.tsx:599` · `src/pages/ViolationsPage.tsx:620` · `src/pages/ViolationsPage.tsx:630` (3 caixas em 1 linha que se repete em toda a lista)
- Mudança: Linha: de `flex items-center justify-between p-4` → `flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`. Bloco do texto: de `flex flex-1 items-center gap-4` → `flex min-w-0 flex-1 items-center gap-4`, também com `min-w-0` na caixa que guarda a descrição. Descrição: manter `truncate` e pôr o texto inteiro no `title`. Botões: de `ml-4 flex gap-2` → `flex shrink-0 justify-end gap-2 sm:ml-4`.
- Arquivos: `src/pages/ViolationsPage.tsx`
- Aceite: `grep -nE 'className="ml-4 flex gap-2"|className="flex flex-1 items-center gap-4"|className="flex items-center justify-between p-4"' src/pages/ViolationsPage.tsx | wc -l` deve dar 0 (hoje 3). Com uma descrição de 200 letras, em 1366px os botões ficam inteiros dentro do cartão; em 375px eles ficam embaixo do texto, também inteiros.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E020 — Empilhar no celular os títulos, botões e filtros que saem da tela em 8 telas

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px, 8 telas mantêm título, botões ou filtros na mesma linha, e 6 delas passam da largura da tela em 2 a 240px.
- Usuário percebe: No celular, o título ocupa a linha inteira e todos os botões e filtros aparecem na tela.
- Evidência: `src/pages/ViolationsPage.tsx:231` · `src/pages/admin/DisputeEscalationAuditPage.tsx:310` · `src/pages/AdminTelemetriaPage.tsx:136` · `src/pages/WebhooksPage.tsx:232` · `src/pages/ActivityTimelinePage.tsx:48` (8 telas; sobra medida em 375px: telemetria 240, linha do tempo 212, escalações 107, folhas de ponto 78, webhooks 66, normas 2)
- Mudança: Topo de Violações, Folhas de ponto, Projetos, Telemetria e Linha do tempo: de `flex items-center justify-between` → `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`; grupos de botões → `flex flex-wrap gap-2`. Escalações: botões de `flex gap-2` → `flex flex-wrap gap-2`. Normas: grupo com `flex-wrap` e campo de `w-[220px]` → `w-full sm:w-[220px]`. Webhooks: linha do cartão → `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`; botões → `flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap`. Linha do tempo: filtros empilhados, com `w-full sm:w-[200px]` no campo e `w-full sm:w-[220px]` na data; item da lista com `min-w-0 flex-1 break-words` no texto e `shrink-0` nos ícones. Números da Telemetria: ícone acima do número no celular, `min-w-0`, e valor com `truncate tabular-nums` e `title`.
- Arquivos: `src/pages/ViolationsPage.tsx`, `src/pages/admin/DisputeEscalationAuditPage.tsx`, `src/pages/admin/ComplianceFrameworksPage.tsx`, `src/pages/TimesheetsPage.tsx`, `src/pages/ProjectsPage.tsx`, `src/pages/AdminTelemetriaPage.tsx`, `src/pages/admin/TelemetryComponents.tsx`, `src/pages/WebhooksPage.tsx`, `src/pages/ActivityTimelinePage.tsx`
- Aceite: `grep -lE 'flex-col gap-3 sm:flex-row' src/pages/ViolationsPage.tsx src/pages/TimesheetsPage.tsx src/pages/ProjectsPage.tsx src/pages/AdminTelemetriaPage.tsx src/pages/WebhooksPage.tsx src/pages/ActivityTimelinePage.tsx | wc -l` deve dar 6 ou mais (hoje 0). `grep -n 'className="flex gap-2">' src/pages/admin/DisputeEscalationAuditPage.tsx | wc -l` deve dar 0 (hoje 1). `grep -n '"w-\[220px\]"' src/pages/admin/ComplianceFrameworksPage.tsx | wc -l` deve dar 0 (hoje 1). Em 375px, nas 8 telas, todos os botões e filtros do topo e os botões de cada webhook aparecem inteiros, sem rolar para o lado; em 1366px nada muda de lugar.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E021 — Impedir que as abas das normas cubram o conteúdo da tela

- Onda: 1 Quebras
- Tipo: Correção
- Problema: A barra de abas quebra em várias linhas, mas a altura continua presa em 40px, e as linhas extras são desenhadas sobre o conteúdo (9 linhas em 375px no teste com 18 normas).
- Usuário percebe: Dá para ler e tocar as abas das normas sem que elas passem por cima do texto.
- Evidência: `src/pages/admin/ComplianceFrameworksPage.tsx:222` · `src/pages/admin/ComplianceFrameworksPage.tsx:224` (1 barra de abas em 1 tela)
- Mudança: Barra: de `flex-wrap` → `flex h-auto w-full justify-start gap-1 overflow-x-auto sm:flex-wrap`. No celular as abas rolam para o lado em uma linha; em telas maiores quebram linha e a barra cresce junto. Cada aba: `shrink-0` e nome completo da norma no `title`.
- Arquivos: `src/pages/admin/ComplianceFrameworksPage.tsx`
- Aceite: `grep -n '<TabsList className="flex-wrap">' src/pages/admin/ComplianceFrameworksPage.tsx | wc -l` deve dar 0 (hoje 1). Em 375px as abas ficam em uma linha que rola para o lado; em 1366px, com mais de uma linha de abas, o conteúdo começa abaixo da última linha.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E004
- Status: [x]

### E022 — Impedir que a versão e o menu de ações saiam da tela em Dispositivos

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px a linha do dispositivo passa 80px da tela com dados comuns, e chega a 989px com nomes longos, porque nenhum texto tem limite.
- Usuário percebe: No celular, o menu de três pontos do dispositivo fica na tela e responde ao toque.
- Evidência: `src/pages/DevicesPage.tsx:366` · `src/pages/DevicesPage.tsx:368` · `src/pages/DevicesPage.tsx:374` · `src/pages/DevicesPage.tsx:379` · `src/pages/DevicesPage.tsx:392` (1 modelo de linha, repetido em toda a lista; também passa 254px em 1366px com nome longo)
- Mudança: Linha: acrescentar `gap-4`. Bloco da esquerda: `flex min-w-0 flex-1 items-center gap-4`, com ícone e selo em `shrink-0`. Nome: de `font-medium` → `min-w-0 truncate font-medium`, com `title`. Dados (sistema, IP, pessoa): `flex flex-wrap gap-x-4 gap-y-1`, cada um com `min-w-0 truncate` e `title`. Bloco da direita: `flex shrink-0 items-center gap-2 sm:gap-4`. No celular, a última conexão desce para a linha dos dados (`sm:hidden` embaixo, `hidden sm:inline` à direita) e a versão some da linha (`hidden sm:inline-flex`), pois já aparece em Detalhes.
- Arquivos: `src/pages/DevicesPage.tsx`
- Aceite: `grep -nE 'justify-between p-4|mt-1 flex gap-4 text-sm|<p className="font-medium">\{device.name\}' src/pages/DevicesPage.tsx | wc -l` deve dar 0 (hoje 3). Em 375px e em 1366px, com nome longo, o menu de três pontos fica inteiro na tela em todas as linhas e o nome termina em reticências.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E023 — Mostrar sem corte a borda e a situação das sessões gravadas

- Onda: 1 Quebras
- Tipo: Correção
- Problema: A área de rolagem padrão deixa o conteúdo crescer além da largura do cartão, e as 2 listas de Sessões gravadas perdem a borda direita e o selo da situação.
- Usuário percebe: Na lista de sessões gravadas, a borda e a situação de cada sessão aparecem inteiras.
- Evidência: `src/components/ui/scroll-area.tsx:11` · `src/components/recordings/RecordingSessionList.tsx:68` · `src/components/recordings/RecordingEventTimeline.tsx:64` · `src/pages/admin/SessionRecordingsPage.tsx:144` (1 componente base, 2 listas afetadas nesta tela, 19 usos no sistema)
- Mudança: Componente base: de `h-full w-full rounded-[inherit]` → `h-full w-full rounded-[inherit] [&>div]:!block`, para o conteúdo respeitar a largura e o texto longo cortar com reticências. Grade da tela: de `grid gap-6 lg:grid-cols-3` → `grid grid-cols-1 gap-4 lg:grid-cols-3`.
- Arquivos: `src/components/ui/scroll-area.tsx`, `src/pages/admin/SessionRecordingsPage.tsx`
- Aceite: `grep -n '\[&>div\]:!block' src/components/ui/scroll-area.tsx | wc -l` deve dar 1 ou mais (hoje 0). `grep -n 'grid gap-6 lg:grid-cols-3' src/pages/admin/SessionRecordingsPage.tsx | wc -l` deve dar 0 (hoje 1). Em 1366px e em 375px, cada sessão mostra a borda direita e o selo da situação inteiros. Conferir também o menu lateral, os avisos do topo e a tela Segurança, que usam a mesma área de rolagem.
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [x]

### E024 — Trocar o texto por um ícone nos dias do calendário no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px cada dia tem cerca de 34px de largura e o nome da situação, em letra de 10px, passa por cima dos dias vizinhos.
- Usuário percebe: No celular, cada dia do calendário mostra o próprio ícone de presença, sem misturar com o do lado.
- Evidência: `src/pages/CalendarPage.tsx:177` · `src/pages/CalendarPage.tsx:189` · `src/pages/CalendarPage.tsx:41` (1 modelo de dia, repetido em todos os dias com registro)
- Mudança: No celular: um ícone de `h-3.5 w-3.5`, centralizado, em `sm:hidden`, com o nome da situação e a quantidade em `sr-only` e no `title` do dia. Ícones: Presente `CheckCircle`, Ausente `XCircle`, Atrasado `Clock`, Parcial e Saída antecipada `AlertTriangle`, Feriado `Info`. A partir de 640px: de `block text-center text-[10px] leading-tight` → `hidden truncate text-center text-xs sm:block`. Dia: acrescentar `min-w-0 overflow-hidden`. Incluir "Saída antecipada" na lista de nomes, porque hoje aparece `early_departure`.
- Arquivos: `src/pages/CalendarPage.tsx`
- Aceite: `grep -n 'text-\[10px\] leading-tight' src/pages/CalendarPage.tsx | wc -l` deve dar 0 (hoje 1). `grep -n 'sm:hidden' src/pages/CalendarPage.tsx | wc -l` deve dar 1 ou mais (hoje 0). Em 375px nenhum texto sai do próprio dia e cada situação tem um ícone diferente; em 1366px o nome aparece por extenso, em letra de 12px.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E025 — Impedir que nome longo empurre Ponto e Projetos para o lado no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px, um nome longo faz os cartões passarem 381px da tela no Ponto e 397px em Projetos, porque 3 grades não têm limite de largura.
- Usuário percebe: Um nome comprido termina em reticências dentro do cartão, e os outros cartões continuam na tela do celular.
- Evidência: `src/pages/TimeClockPage.tsx:87` · `src/pages/TimeClockPage.tsx:344` · `src/pages/ProjectsPage.tsx:362` (3 grades em 2 telas)
- Mudança: Ponto (2 grades, a de espera e a da lista): de `grid gap-3 sm:grid-cols-2 lg:grid-cols-3` → `grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3`. Projetos: de `grid gap-6 lg:grid-cols-3` → `grid grid-cols-1 gap-4 lg:grid-cols-3`. Nomes que já cortam com `truncate`: pôr o nome completo no `title`. Bloco da direita do cartão do Ponto: `shrink-0`.
- Arquivos: `src/pages/TimeClockPage.tsx`, `src/pages/ProjectsPage.tsx`
- Aceite: `grep -nE 'grid gap-[36] (sm:grid-cols-2 )?lg:grid-cols-3' src/pages/TimeClockPage.tsx src/pages/ProjectsPage.tsx | wc -l` deve dar 0 (hoje 3). Em 375px, com um nome de 80 letras sem espaço, nenhum cartão passa da tela e o nome termina em reticências.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E026 — Desligar o "carregando" eterno do resultado de Métricas

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O código liga o aviso de carregando e nunca o desliga (0 pontos de desligamento), então a tabela de resultados não aparece nunca.
- Usuário percebe: Ao abrir Métricas, o resultado aparece assim que os dados chegam.
- Evidência: `src/hooks/useMetrics.ts:14` · `src/hooks/useMetrics.ts:36` · `src/pages/CustomMetricsPage.tsx:268` (1 ponto liga, 0 desliga; 1 tela afetada)
- Mudança: Envolver o cálculo em `try { … } finally { setIsLoading(false); }`. Se não houver nenhum indicador configurado, limpar os resultados e não ligar o carregando. A tela não muda: a tabela e a frase "Nenhum indicador calculado ainda." já existem.
- Arquivos: `src/hooks/useMetrics.ts`
- Aceite: `grep -n 'setIsLoading(false)' src/hooks/useMetrics.ts | wc -l` deve dar 1 ou mais (hoje 0). Ao abrir Métricas com um indicador salvo, a tabela com o valor aparece; sem nenhum indicador, aparece a frase de vazio, e não o carregando.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E027 — Deixar legíveis no tema escuro o conteúdo do relatório e as notas de resolução

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O texto do relatório usa cinza-escuro fixo e tem contraste de 1,69 para 1 no fundo escuro; o campo de notas da violação usa a mesma regra (2 lugares).
- Usuário percebe: No tema escuro dá para ler o conteúdo do relatório e as notas de resolução.
- Evidência: `src/pages/ReportDetailPage.tsx:88` · `src/components/ui/RichTextEditor.tsx:238` · `src/pages/ViolationsPage.tsx:761` (2 lugares: 1 tela de relatório e 1 campo de texto, usado ao resolver violação)
- Mudança: Relatório: de `prose max-w-none` → `prose prose-sm dark:prose-invert break-words` (sem `max-w-none`, a linha para em cerca de 65 letras). Campo de notas: de `prose prose-sm max-w-none …` → `prose prose-sm dark:prose-invert max-w-none …`.
- Arquivos: `src/pages/ReportDetailPage.tsx`, `src/components/ui/RichTextEditor.tsx`
- Aceite: `grep -n 'prose' src/pages/ReportDetailPage.tsx src/components/ui/RichTextEditor.tsx | grep -v 'dark:prose-invert' | wc -l` deve dar 0 (hoje 2). No tema escuro, o texto do relatório e o texto digitado nas notas de resolução ficam claros sobre fundo escuro, com contraste de 4,5 para 1 ou mais; no tema claro continuam escuros.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E028 — Impedir que os cartões da Análise de produtividade estourem a tela no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px, um nome longo faz Tendência e Ranking passarem 307px da tela, porque as 3 grades da página não têm limite de largura.
- Usuário percebe: No celular, o gráfico e o ranking ficam dentro da tela, qualquer que seja o tamanho do nome.
- Evidência: `src/pages/AnalyticsProductivityPage.tsx:226` · `src/pages/AnalyticsProductivityPage.tsx:238` · `src/pages/AnalyticsProductivityPage.tsx:250` · `src/components/productivity/WeeklyRankingCard.tsx:75` (3 grades em 1 tela)
- Mudança: As 3 grades: acrescentar `grid-cols-1` e usar `gap-4` (de `grid gap-6 md:grid-cols-2` → `grid grid-cols-1 gap-4 md:grid-cols-2`). Ranking: nome completo no `title` e porcentagem com `shrink-0 tabular-nums`. Top Produtivos: caixa do nome de `flex-1` → `min-w-0 flex-1` e nome com `truncate` e `title`.
- Arquivos: `src/pages/AnalyticsProductivityPage.tsx`, `src/components/productivity/WeeklyRankingCard.tsx`
- Aceite: `grep -nE '<div className="grid gap-[46] md:grid-cols-[23]">' src/pages/AnalyticsProductivityPage.tsx | wc -l` deve dar 0 (hoje 3). Em 375px, com um nome de 80 letras sem espaço, nenhum cartão passa da tela, o nome termina em reticências e a porcentagem continua visível.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E029 — Conter em 6 telas os cartões que passam da largura do celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px, os cartões passam da tela em 203px no envio de eventos de segurança, 137px em Custos e 87px em Integrações e Escalações, porque 11 grades não têm limite de largura, e 59px na evolução diária de Sentimento.
- Usuário percebe: No celular, tabelas, gráficos e botões cabem na tela ou rolam dentro do próprio cartão.
- Evidência: `src/pages/admin/SIEMPage.tsx:430` · `src/pages/admin/IntegrationsHealthPage.tsx:583` · `src/pages/admin/FinopsPage.tsx:369` · `src/pages/admin/DisputeEscalationAuditPage.tsx:565` · `src/pages/FontesSincronizacaoPage.tsx:272` (11 grades em 5 telas, 1 cabeçalho de cartão, 1 gráfico, 1 texto de erro e as linhas da evolução diária de Sentimento)
- Mudança: As 11 grades: acrescentar `grid-cols-1` (de `grid gap-6 lg:grid-cols-2` → `grid grid-cols-1 gap-4 lg:grid-cols-2`); assim a tabela rola dentro do cartão. Tempo de recuperação do Slack: cabeçalho → `flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between` e botões → `flex flex-wrap gap-2 sm:shrink-0`. Aviso por e-mail: botões do rodapé com `flex-wrap` e e-mail longo com `max-w-full truncate`. Saúde das integrações: título do cartão com `min-w-0` e selo com `shrink-0`. Custos: gráfico de `h-64` → `aspect-auto h-64 w-full min-w-0` e a caixa ao lado com `min-w-0`. Sincronização: erro com `break-words line-clamp-2` e texto inteiro no `title`. Sentimento, aba Evolução diária: a linha do dia de `flex items-center gap-3` → `flex flex-wrap items-center gap-x-3 gap-y-1`.
- Arquivos: `src/pages/admin/SIEMPage.tsx`, `src/pages/admin/IntegrationsHealthPage.tsx`, `src/pages/admin/FinopsPage.tsx`, `src/pages/admin/DisputeEscalationAuditPage.tsx`, `src/pages/FontesSincronizacaoPage.tsx`, `src/components/admin/SlackWebhookMttrCard.tsx`, `src/components/admin/SlackFallbackSettingsCard.tsx`, `src/pages/admin/SentimentPage.tsx`
- Aceite: `grep -nE 'grid gap-[46] (md|lg):grid-cols-[23]' src/pages/admin/SIEMPage.tsx src/pages/admin/IntegrationsHealthPage.tsx src/pages/admin/FinopsPage.tsx src/pages/admin/DisputeEscalationAuditPage.tsx src/pages/FontesSincronizacaoPage.tsx | wc -l` deve dar 0 (hoje 11). `grep -n 'flex flex-col gap-2 sm:flex-row' src/components/admin/SlackWebhookMttrCard.tsx | wc -l` deve dar 0 (hoje 1). `grep -n 'className="h-64"' src/pages/admin/FinopsPage.tsx | wc -l` deve dar 0 (hoje 1). `grep -n 'run?.erro &&' src/pages/FontesSincronizacaoPage.tsx | grep -v 'break-words' | wc -l` deve dar 0 (hoje 1). `grep -n 'flex items-center gap-3 rounded-md border px-3 py-2' src/pages/admin/SentimentPage.tsx | wc -l` deve dar 0 (hoje 1). Em 375px, nas 6 telas, nenhum cartão passa da tela e as tabelas rolam para o lado dentro do próprio cartão.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E030 — Parar de sobrepor as linhas do histórico de auditoria no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Cada linha do histórico tem altura fixa de 80px, mas em 375px os selos quebram em até 3 linhas e o texto invade o registro de baixo.
- Usuário percebe: No celular, cada registro do histórico ocupa o próprio espaço e pode ser lido inteiro.
- Evidência: `src/pages/AuditLogPage.tsx:92` · `src/pages/AuditLogPage.tsx:179` · `src/pages/AuditLogPage.tsx:185` · `src/pages/AuditLogPage.tsx:188` (1 modelo de linha, repetido em todos os registros)
- Mudança: Primeira linha: de `flex items-center gap-2 flex-wrap` → `flex min-w-0 items-center gap-2`, sem quebra. Selo do tipo: `min-w-0`, com o texto em um `span` com `truncate` e o nome inteiro no `title`. Selo da origem: `shrink-0` e letra de 12px (tirar `text-[10px]`). Endereço IP: no celular vai para a segunda linha, antes do detalhe (`hidden sm:inline` em cima, `sm:hidden` embaixo). Detalhe: manter `truncate` e pôr o texto inteiro no `title`. A altura de 80px não muda.
- Arquivos: `src/pages/AuditLogPage.tsx`
- Aceite: `grep -n 'flex items-center gap-2 flex-wrap' src/pages/AuditLogPage.tsx | wc -l` deve dar 0 (hoje 1). `grep -n 'text-\[10px\]' src/pages/AuditLogPage.tsx | wc -l` deve dar 0 (hoje 1). Em 375px, cada registro ocupa no máximo 2 linhas de texto e nenhum texto passa da divisória, mesmo com nome de tipo longo.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E031 — Impedir que texto longo empurre os cartões de Segurança e Digitação para fora do celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px, um texto longo faz os cartões passarem 377px da tela em Segurança e 180px em Detalhe de digitação, porque 3 grades não têm limite de largura.
- Usuário percebe: No celular, os botões de ligar e desligar de Segurança ficam na tela e podem ser usados.
- Evidência: `src/pages/admin/KeystrokeDetailsPage.tsx:183` · `src/components/security/UnifiedSecurityPanel.tsx:294` (3 grades em 2 arquivos (2 em Detalhe de digitação, 1 em Segurança))
- Mudança: De `grid gap-4 sm:grid-cols-2 lg:grid-cols-4` → `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4` (2 vezes) e de `grid gap-4 md:grid-cols-2` → `grid grid-cols-1 gap-4 md:grid-cols-2`. Textos já cortados com `truncate` (lista de aplicativos e origem do acesso): pôr o texto inteiro no `title`.
- Arquivos: `src/pages/admin/KeystrokeDetailsPage.tsx`, `src/components/security/UnifiedSecurityPanel.tsx`
- Aceite: `grep -nE 'grid gap-4 (sm|md):grid-cols-2' src/pages/admin/KeystrokeDetailsPage.tsx src/components/security/UnifiedSecurityPanel.tsx | wc -l` deve dar 0 (hoje 3). Em 375px, com texto longo sem espaço, os botões de ligar e desligar de Segurança ficam inteiros na tela e os 4 cartões de números de Digitação cabem na largura.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E032 — Trocar por acentos os códigos que aparecem no texto de Chaves de API

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 9 textos da tela Chaves de API aparece um código no lugar da letra com acento, como em "autentica\u00e7\u00e3o".
- Usuário percebe: A pessoa lê "funcionário" no lugar de "funcion\u00e1rio".
- Evidência: `src/pages/ApiKeysPage.tsx:154` · `src/pages/ApiKeysPage.tsx:183` · `src/pages/ApiKeysPage.tsx:266` · `src/pages/ApiKeysPage.tsx:303` · `src/pages/ApiKeysPage.tsx:368` (14 linhas com código; em 9 delas o código aparece na tela)
- Mudança: Escrever a letra de verdade em todas as 14 linhas: de `autentica\u00e7\u00e3o` → `autenticação`, de `Funcion\u00e1rio` → `Funcionário`, de `\u00daltima` → `Última`, e assim por diante. Nas outras 5 linhas (219, 221, 431, 433 e 435) o código já vira letra na tela; trocar também, para não voltar o erro ao copiar. Não mudar nenhuma outra palavra.
- Arquivos: `src/pages/ApiKeysPage.tsx`
- Aceite: `grep -nF '\u00' src/pages/ApiKeysPage.tsx | wc -l` deve dar 0 (hoje 14). Na tela, na janela Nova Chave e nos Detalhes, todos os textos aparecem com acento e nenhum mostra uma barra seguida de números.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E033 — Mostrar o nome da chave de API no celular

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 375px, o selo e os 2 botões ocupam quase toda a linha e sobra espaço para só 1 letra do nome da chave.
- Usuário percebe: No celular, a lista mostra o nome de cada chave.
- Evidência: `src/pages/ApiKeysPage.tsx:213` · `src/pages/ApiKeysPage.tsx:217` · `src/pages/ApiKeysPage.tsx:227` (1 modelo de linha, repetido em todas as chaves)
- Mudança: Linha: de `flex items-center justify-between gap-3 p-4` → `flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`. Selo e botões: de `flex shrink-0 items-center gap-2` → `flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap`. Nome da chave e linha de baixo: texto inteiro no `title`.
- Arquivos: `src/pages/ApiKeysPage.tsx`
- Aceite: `grep -n 'flex items-center justify-between gap-3 p-4' src/pages/ApiKeysPage.tsx | wc -l` deve dar 0 (hoje 1). Em 375px, o nome da chave ocupa a largura do cartão e o selo e os botões ficam embaixo, inteiros; em 1366px a linha continua como hoje.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E034 — Mostrar "Criar", "Salvando" e "Excluindo" nos botões da tela Equipes

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Três botões da tela Equipes usam 2 textos (common.create e common.saving) que não existem em nenhum dos 6 arquivos de idioma.
- Usuário percebe: Os botões dizem "Criar", "Salvando..." e "Excluindo...", em vez de "common.create" e "common.saving".
- Evidência: `src/pages/TeamsPage.tsx:282` · `src/pages/TeamsPage.tsx:323` · `src/pages/TeamsPage.tsx:344` · NÃO VERIFICADO VISUALMENTE (4 chamadas em 3 botões; 6 de 6 arquivos de idioma sem as duas chaves)
- Mudança: Nos 6 arquivos de idioma, dentro de "common": acrescentar "create" (pt "Criar"), "saving" (pt "Salvando...") e "deleting" (pt "Excluindo..."), cada um traduzido. Em TeamsPage linha 344: common.saving → common.deleting, porque a ação ali é excluir.
- Arquivos: `src/pages/TeamsPage.tsx`, `src/i18n/locales/pt.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`, `src/i18n/locales/fr.json`, `src/i18n/locales/de.json`, `src/i18n/locales/it.json`
- Aceite: `rg --files-without-match '"create":' src/i18n/locales -g '*.json' | wc -l` deve dar 0 (hoje 6); `rg --files-without-match '"saving":' src/i18n/locales -g '*.json' | wc -l` deve dar 0 (hoje 6); `rg --files-without-match '"deleting":' src/i18n/locales -g '*.json' | wc -l` deve dar 0 (hoje 6). Na tela: em Equipes, "Nova Equipe" mostra o botão "Criar"; durante a gravação aparece "Salvando..." e durante a exclusão "Excluindo...".
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E035 — Impedir texto sobreposto e coluna Ações cortada com mais de 50 funcionários

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Acima de 50 funcionários a lista usa colunas fixas que somam 1140 px em cerca de 1072 px úteis a 1366, então nome, e-mail, departamento e equipe se sobrepõem e Ações sai da tela.
- Usuário percebe: Com a equipe completa dá para ler os nomes, e os botões de editar e excluir aparecem inteiros.
- Evidência: `src/components/VirtualizedTable.tsx:70` · `src/components/VirtualizedTable.tsx:95` · `src/components/employees/EmployeeTable.tsx:80` · `src/components/employees/EmployeeTable.tsx:90` · `src/components/employees/EmployeeTable.tsx:217` (7 colunas: 250+200+150+120+100+200+120 = 1140 px)
- Mudança: VirtualizedTable: célula "px-4 py-2 flex items-center" → "px-3 py-1 flex items-center min-w-0 overflow-hidden"; cabeçalho "px-4 py-2" → "px-3 py-1 min-w-0" e pr-2 na linha do cabeçalho, para compensar a barra de rolagem de 8 px; caixa externa ganha bg-card overflow-x-auto e uma caixa interna min-w-[1060px] que envolve cabeçalho e lista. EmployeeTable: coluna Nome sem largura fixa, para ocupar a sobra; e-mail 190, departamento 140, equipe 116, status 96, dispositivos 190, Ações 128; nome, e-mail, departamento e equipe com block, truncate e title com o texto inteiro.
- Arquivos: `src/components/VirtualizedTable.tsx`, `src/components/employees/EmployeeTable.tsx`
- Aceite: `grep -c "px-4 py-2 flex items-center'" src/components/VirtualizedTable.tsx` deve dar 0 (hoje 1); `grep -cE 'width: "(250|200|150|120|100)px"' src/components/employees/EmployeeTable.tsx` deve dar 0 (hoje 7). Na tela: em Funcionários com mais de 50 pessoas, a 1366 e a 1920 px, nenhum texto encosta na coluna vizinha, os 3 botões de Ações aparecem inteiros e a página não rola para o lado; a 375 px só a tabela rola.
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

### E036 — Impedir que um clique no crachá do dispositivo o desvincule sem confirmação

- Onda: 1 Quebras
- Tipo: Correção
- Problema: O crachá do dispositivo parece informação, mas 1 clique desfaz o vínculo na hora, sem confirmação, e a dica diz "Excluir", que é outra ação.
- Usuário percebe: Clicar no computador da pessoa não muda mais nada; para desvincular há um botão próprio, que pergunta antes.
- Evidência: `src/components/employees/EmployeeTable.tsx:183` · `src/components/employees/EmployeeTable.tsx:186` · `src/components/employees/EmployeeTable.tsx:190` (1 ação de gravação presa ao crachá; 0 janelas de confirmação no arquivo)
- Mudança: Crachá: tirar onClick e cursor-pointer; a dica passa a mostrar só o nome completo do dispositivo. Dentro do crachá, botão com ícone X (área de 24 px com -my-1, para o crachá não ficar mais alto, aria-label "Desvincular <dispositivo>", com stopPropagation) que abre AlertDialog: título "Desvincular dispositivo?", texto com o nome do dispositivo e do funcionário, botões "Cancelar" e "Desvincular" (bg-destructive text-destructive-foreground). onUnassignDevice só é chamado no botão "Desvincular".
- Arquivos: `src/components/employees/EmployeeTable.tsx`
- Aceite: `grep -c 'flex cursor-pointer items-center gap-1 text-xs' src/components/employees/EmployeeTable.tsx` deve dar 0 (hoje 1); `grep -c 'AlertDialogContent' src/components/employees/EmployeeTable.tsx` deve dar >=1 (hoje 0). Na tela: clicar no crachá não grava nada; o X abre a confirmação com os dois nomes; Cancelar e Esc mantêm o vínculo e devolvem o foco ao X.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E037 — Mostrar inteiros os rótulos dos gráficos de contestação, tendências e do mapa anual

- Onda: 1 Quebras
- Tipo: Correção
- Problema: Em 3 telas de gráfico, 12 eixos sem tamanho definido saem com letra de 16 px e cortam nomes, datas e números, e o mapa anual de cerca de 802 px é cortado num card de 525 px com "Dez" sobre "Jan".
- Usuário percebe: Categorias, meses e valores aparecem inteiros, e o mapa do ano mostra cada dia no lugar certo.
- Evidência: `src/pages/admin/DisputeMetricsPage.tsx:197` · `src/pages/admin/DisputeMetricsPage.tsx:216` · `src/pages/AnalyticsTrendsPage.tsx:63` · `src/components/dashboard/heatmaps.tsx:216` · `src/pages/ActivitiesPage.tsx:79` (12 eixos em 3 telas; 4 leituras de data com fuso errado no mapa)
- Mudança: Eixos das 3 telas: sem tick → tick={{ fill: colors.muted, fontSize: 12 }}; legendas com fontSize 12; Tendências e Uso de aplicações passam a chamar useChartColors(). Contestações: YAxis de categoria width 140 → 160; margem direita 24; XAxis de data com tickFormatter dd/MM e minTickGap 24. Tendências: margin right 32, YAxis width 56 com número compacto em pt-BR, grade com stroke={colors.border}. Uso de aplicações: mesmo YAxis. Mapa anual: new Date("AAAA-MM-DD") → new Date(`${data}T00:00:00`) nos 4 pontos, pois hoje a data é lida em UTC e cai no dia anterior; omitir o rótulo do mês com menos de 3 semanas; em Atividades, os 2 mapas com xl:col-span-2, um por fileira, para não sobrar meia fileira vazia; células do mapa por hora: aspect-square → h-5, para não dobrarem de altura; rolagem abre no mês atual.
- Arquivos: `src/pages/admin/DisputeMetricsPage.tsx`, `src/pages/AnalyticsTrendsPage.tsx`, `src/pages/AnalyticsApplicationsPage.tsx`, `src/components/dashboard/heatmaps.tsx`, `src/pages/ActivitiesPage.tsx`
- Aceite: `grep -hE '<[XY]Axis .*/>' src/pages/admin/DisputeMetricsPage.tsx src/pages/AnalyticsTrendsPage.tsx src/pages/AnalyticsApplicationsPage.tsx | grep -vE 'fontSize|axisTick' | wc -l` deve dar 0 (hoje 12); `grep -cE 'new Date\((date|d|firstDateOfWeek)\)' src/components/dashboard/heatmaps.tsx` deve dar 0 (hoje 4). Na tela: a 1366 e 1920 px, "Classificação incorreta", "Política pouco clara" e o último mês aparecem inteiros; no mapa anual nenhum mês encosta em outro e a dica do dia mostra a mesma data do registro (testar no fuso de São Paulo).
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

## Onda 2 — Fundação (8 etapas)

### E038 — Subir o corpo do texto para 14 px e o título de card para 16 px

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: O corpo do texto sai com 13 px (835 usos de text-sm) e o título de card com 14 px (111 usos de text-base), pequenos e quase iguais entre si.
- Usuário percebe: O texto fica mais fácil de ler o dia todo, e o título do cartão se distingue do conteúdo.
- Evidência: `src/index.css:801` · `src/index.css:802` · `src/index.css:803` (995 usos: 835 text-sm, 111 text-base e 49 text-lg)
- Mudança: Em :root: --text-sm 0.8125rem → 0.875rem (14 px); --text-base 0.875rem → 1rem (16 px); --text-lg 1rem → 1.125rem (18 px). Entrelinha do padrão: --text-lg--line-height 1.4444 (26 px) e --text-2xl--line-height 1.2727 (28 px). --text-xs, --text-2xl e --text-3xl não mudam de tamanho.
- Arquivos: `src/index.css`
- Aceite: `grep -cE -e '--text-sm: 0.8125rem|--text-base: 0.875rem|--text-lg: 1rem' src/index.css` deve dar 0 (hoje 3); `grep -cE -e '--text-(lg|2xl)--line-height:' src/index.css` deve dar >=2 (hoje 0). Na tela: em Funcionários o texto da tabela mede 14 px e o título de um card com text-base mede 16 px; a 1366 px nenhuma das telas principais ganha rolagem lateral nova.
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [x]

### E039 — Criar tons de leitura para verde, âmbar, azul, vermelho e índigo

- Onda: 2 Fundação
- Tipo: Correção
- Problema: No tema claro, o texto verde tem contraste 3,21:1, o âmbar 2,14:1 e o azul 2,85:1 no card, e o vermelho cai a 4,31:1 no escuro, todos abaixo do mínimo de 4,5:1.
- Usuário percebe: "Online", "Pendente" e avisos coloridos ficam legíveis nos dois temas, sem mudar a cor da marca.
- Evidência: `src/index.css:45` · `src/index.css:49` · `src/index.css:53` · `src/index.css:41` · `src/index.css:1253` (734 usos de texto nessas 5 cores; 4 cores de texto nos avisos flutuantes)
- Mudança: Declarar em :root e .dark os 5 tons --success-text, --warning-text, --info-text, --destructive-text e --primary-text com os valores da tabela B2 do padrão. Em @theme: uma linha por cor: `--text-color-success: hsl(var(--success-text));` e o mesmo para warning, info, destructive e primary, cada uma com a sua variável. Nenhuma classe muda nas telas, porque, em classes como `text-success`, o Tailwind 4 lê `--text-color-success` antes de `--color-success`. Nos avisos flutuantes (linhas 1253 a 1271): hsl(var(--success)) → hsl(var(--success-text)), e o mesmo nas outras 3 cores.
- Arquivos: `src/index.css`
- Aceite: `grep -cE -e '--text-color-(success|warning|info|destructive|primary):' src/index.css` deve dar 5 (hoje 0); `grep -cE -e '--normal-text: hsl\(var\(--(success|destructive|warning|info)\)\)' src/index.css` deve dar 0 (hoje 4). Na tela: os 5 tons medem 4,5:1 ou mais sobre o fundo da página, sobre o card e sobre a própria cor a 10% dentro do card, nos dois temas; botões, bordas e gráficos mantêm a cor atual.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E040 — Clarear textos apagados e o item ativo do menu lateral

- Onda: 2 Fundação
- Tipo: Correção
- Problema: No menu, o e-mail e os ícones apagados têm contraste 2,88:1 no claro e 3,78:1 no escuro, e o item ativo 3,34:1 e 4,18:1, abaixo do mínimo de 4,5:1.
- Usuário percebe: O menu, usado em toda tela, fica legível e com o item atual bem marcado.
- Evidência: `src/index.css:745` · `src/index.css:739` · `src/index.css:911` · `src/components/AppSidebar.tsx:433` · `src/components/AppSidebar.tsx:486` (5 valores de cor e 4 degradês no menu)
- Mudança: --sidebar-muted 220 15% 40% → 220 15% 57% (escuro 220 12% 45% → 220 12% 55%); --sidebar-primary 243 75% 65% → 243 75% 73% (escuro 243 75% 68% → 243 75% 70%); --sidebar-group-label escuro 220 12% 50% → 220 12% 55%. Em AppSidebar, nos 4 degradês do logo e das iniciais: from-[hsl(var(--sidebar-primary))] → from-primary, para o branco não perder contraste sobre o roxo mais claro.
- Arquivos: `src/index.css`, `src/components/AppSidebar.tsx`
- Aceite: `grep -cE -e '--sidebar-muted: 220 (15% 40|12% 45)%|--sidebar-primary: 243 75% (65|68)%|--sidebar-group-label: 220 12% 50%' src/index.css` deve dar 0 (hoje 5); `grep -cF 'from-[hsl(var(--sidebar-primary))]' src/components/AppSidebar.tsx` deve dar 0 (hoje 4). Na tela: no menu, nos dois temas, item ativo, e-mail e nomes de grupo medem 4,5:1 ou mais; o axe não acusa contraste em #main-nav.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E041 — Parar de enfraquecer texto e ícone com opacidade

- Onda: 2 Fundação
- Tipo: Correção
- Problema: Há 22 textos e ícones com a cor diluída por opacidade: o cinza a 60% tem contraste 2,50:1 no claro e 3,21:1 no escuro, e o mínimo é 4,5:1.
- Usuário percebe: O horário da notificação, "Tudo tranquilo por aqui" e detalhes de erro deixam de ficar quase apagados.
- Evidência: `src/components/Header.tsx:305` · `src/components/Header.tsx:329` · `src/components/WelcomeBanner.tsx:64` · `src/pages/dashboard/DashboardCards.tsx:64` · `src/components/ui/toast.tsx:113` (19 cores com opacidade e 3 linhas de texto com opacidade)
- Mudança: text-muted-foreground/50, /60 e /80 → text-muted-foreground; ícone de lista vazia /30 e /40 → text-muted-foreground opacity-50; fechar do aviso text-foreground/50 → text-muted-foreground; text-foreground/80 e /90 → text-foreground; warning, success e destructive com /70 ou /80 → sem opacidade; hover:text-primary/80 → hover:text-primary-hover. Opacidade na linha: DashboardCards opacity-70 e atalho do menu opacity-60 → text-muted-foreground; descrição do aviso opacity-90 → sem opacidade, para continuar legível no aviso vermelho.
- Arquivos: `src/components/Header.tsx`, `src/components/WelcomeBanner.tsx`, `src/pages/VerifyReportPage.tsx`, `src/pages/admin/IntegrationsHealthPage.tsx`, `src/components/auth/PasswordStrengthChecker.tsx`, `src/pages/dashboard/DashboardCards.tsx`, `src/pages/Auth.tsx`, `src/components/ui/LoadingSpinner.tsx`, `src/components/ui/toast.tsx`, `src/components/ui/dropdown-menu.tsx`, `src/components/**/*.tsx`
- Aceite: `grep -rnoP '(?<![\w-])text-(muted-foreground|foreground|warning|success|info|destructive|primary)/[0-9]+' src --include=*.tsx --exclude=*.test.tsx | wc -l` deve dar 0 (hoje 19); `grep -hE 'text-(xs|sm) opacity-(70|90)|tracking-widest opacity-60' src/pages/dashboard/DashboardCards.tsx src/components/ui/toast.tsx src/components/ui/dropdown-menu.tsx | wc -l` deve dar 0 (hoje 3). Na tela: com uma notificação aberta, o horário mede 4,5:1 ou mais nos dois temas; ícones de lista vazia seguem suaves.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E039
- Status: [x]

### E042 — Usar uma só paleta nos gráficos base, com cores que acompanham o tema

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: Os 8 gráficos base e a função de cores trazem 41 cores fixas em ordens diferentes: a 1ª série é índigo na linha e vermelha na barra, e no escuro o índigo cai a 2,82:1 (mínimo 3:1).
- Usuário percebe: A mesma informação tem a mesma cor em qualquer gráfico, e o vermelho só aparece onde há problema.
- Evidência: `src/components/charts/BaseBarChart.tsx:41` · `src/components/charts/BaseLineChart.tsx:38` · `src/components/charts/BaseHeatmap.tsx:33` · `src/hooks/useChartColors.ts:18` · `src/components/charts/BaseDonutChart.tsx:39` (41 cores fixas em 9 arquivos; 8 arquivos com paleta própria)
- Mudança: Criar em :root --chart-1 a --chart-6 apontando para --primary, --info, --success, --warning, --accent e --muted-foreground; o tema escuro acompanha sozinho. useChartColors() passa a devolver series com as 6 cores resolvidas; reserva #6366f1 → currentColor. Apagar DEFAULT_COLORS dos 7 gráficos. Em barra, pizza e rosca, colors = DEFAULT_COLORS → usar (colors ?? chartColors.series) dentro do componente, pois a função de cores não pode ser chamada no valor padrão. Mapa de calor: cor final padrão → colors.primary. Vermelho só para crítico. Testes: em base-donut-chart, a função simulada passa a devolver também series: ["#000"]; em improvements-verification, o teste "Charts use HSL color format" passa a ler src/hooks/useChartColors.ts, onde o hsl( continua.
- Arquivos: `src/index.css`, `src/hooks/useChartColors.ts`, `src/components/charts/BaseLineChart.tsx`, `src/components/charts/BaseAreaChart.tsx`, `src/components/charts/BaseBarChart.tsx`, `src/components/charts/BasePieChart.tsx`, `src/components/charts/BaseDonutChart.tsx`, `src/components/charts/BaseRadarChart.tsx`, `src/components/charts/BaseScatterChart.tsx`, `src/components/charts/BaseHeatmap.tsx`, `src/test/base-donut-chart.test.tsx`, `src/test/improvements-verification.test.ts`
- Aceite: `grep -ohE 'hsl\([0-9]+, ?[0-9]+%, ?[0-9]+%\)|#[0-9a-f]{6}' src/components/charts/Base*.tsx src/hooks/useChartColors.ts | wc -l` deve dar 0 (hoje 41); `grep -cE -e '--chart-[1-6]:' src/index.css` deve dar >=6 (hoje 0). Na tela: em Análises, trocar entre área, barra e linha mantém a série em índigo nos dois temas; em Geocercas a primeira barra deixa de ser vermelha. `npx vitest run src/test/base-donut-chart.test.tsx src/test/improvements-verification.test.ts` passa.
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

### E043 — Escurecer o texto sobre botões e selos verdes, azuis e vermelhos

- Onda: 2 Fundação
- Tipo: Correção
- Problema: O branco sobre verde tem contraste 3,21:1 e sobre azul 2,85:1 no tema claro, e o cinza-claro sobre vermelho 3,43:1 no escuro, abaixo do mínimo de 4,5:1.
- Usuário percebe: O texto dentro de botões e selos coloridos passa a ser lido sem esforço.
- Evidência: `src/index.css:699` · `src/index.css:707` · `src/index.css:876` (3 valores de cor)
- Mudança: Claro: --success-foreground 0 0% 100% → 152 69% 7% (5,43:1); --info-foreground 0 0% 100% → 199 89% 10% (5,79:1). Escuro: --destructive-foreground 220 14% 93% → 222 22% 8% (4,61:1). É a regra que o âmbar já segue: texto escuro sobre cor clara.
- Arquivos: `src/index.css`
- Aceite: `grep -cE -e '--(success|info)-foreground: 0 0% 100%|--destructive-foreground: 220 14% 93%' src/index.css` deve dar 0 (hoje 3). Na tela: selo verde e botão azul no claro e botão "Excluir" no escuro medem 4,5:1 ou mais; o vermelho do tema claro não muda.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E044 — Dar contorno visível aos campos de formulário

- Onda: 2 Fundação
- Tipo: Correção
- Problema: A borda dos campos tem contraste 1,37:1 no tema claro e 1,23:1 no escuro, e o mínimo para borda de campo é 3:1.
- Usuário percebe: A pessoa enxerga onde começa e termina cada campo, mesmo em monitor ruim.
- Evidência: `src/index.css:724` · `src/index.css:905` · `src/components/ui/switch.tsx:12` (2 valores de cor)
- Mudança: --input claro 220 13% 87% → 220 13% 55% (3,60:1 no card); escuro 222 16% 18% → 222 12% 42% (3,03:1 no card). --border, das divisórias e dos cards, não muda.
- Arquivos: `src/index.css`
- Aceite: `grep -cE -e '--input: (220 13% 87|222 16% 18)%' src/index.css` deve dar 0 (hoje 2). Na tela: campos, listas de escolha e botões de contorno mostram borda clara nos dois temas; a chave desligada também fica mais visível, e cards e divisórias continuam iguais.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E045 — Ordenar as camadas da tela: menus, janelas, avisos e dicas

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: Há 27 usos de camada com 6 números soltos, 18 deles iguais a 50, enquanto as 7 variáveis de camada já criadas no CSS têm 0 usos.
- Usuário percebe: Avisos, listas e janelas abrem sempre por cima do que está atrás.
- Evidência: `src/index.css:831` · `src/components/ui/toast.tsx:17` · `src/components/ui/SkipLinks.tsx:29` · `src/components/ui/select.tsx:69` · `src/components/layout/BottomNav.tsx:32` · NÃO VERIFICADO VISUALMENTE (27 usos: 18 de 50, 3 de 100, 2 de 20, 2 de 40, 1 de 30 e 1 de 9999)
- Mudança: Apagar --z-\* de :root e declarar em @theme --z-index-sticky 30, nav 40, dropdown 50, modal 60, popover 70, toast 80 e tooltip 90 (viram z-sticky, z-nav etc.). Cabeçalho z-30 → z-sticky; menu lateral, barra do celular, botão de voltar ao topo e convites fixos → z-nav; Dialog, AlertDialog, Sheet, carregamento de tela cheia e apresentação → z-modal; Popover, Select e DropdownMenu → z-popover; toast e avisos de rede ou sem conexão → z-toast; dica e atalho de pular → z-tooltip; calendários z-20 e botões do Lightbox → z-10.
- Arquivos: `src/index.css`, `src/components/ui/tooltip.tsx`, `src/components/ui/LoadingStates.tsx`, `src/components/ui/SkipLinks.tsx`, `src/components/ui/dropdown-menu.tsx`, `src/components/ui/toast.tsx`, `src/components/ui/dialog.tsx`, `src/components/ui/alert-dialog.tsx`, `src/components/ui/calendar.tsx`, `src/components/ui/sheet.tsx`, `src/components/ui/popover.tsx`, `src/components/ui/Lightbox.tsx`, `src/components/ui/select.tsx`, `src/components/ui/DatePicker.tsx`, `src/components/AppSidebar.tsx`, `src/components/ServiceWorkerUpdateNotice.tsx`, `src/components/NetworkStatusBanner.tsx`, `src/components/Header.tsx`, `src/components/layout/BottomNav.tsx`, `src/components/PWAInstallPrompt.tsx`, `src/components/ScrollToTopButton.tsx`, `src/components/dashboard/PresentationMode.tsx`, `src/components/MonitoringNotice.tsx`
- Aceite: `grep -rnoP '(?<![\w-])z-(20|30|40|50|\[[0-9]+\])(?![\w-])' src --include=*.tsx --exclude=*.test.tsx | wc -l` deve dar 0 (hoje 27); `grep -cE -e '--z-index-(sticky|nav|dropdown|modal|popover|toast|tooltip):' src/index.css` deve dar 7 (hoje 0). Na tela: numa janela aberta, lista de escolha, menu e calendário abrem por cima dela; o toast aparece acima da janela; no celular a janela cobre a barra inferior.
- Impacto: M · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

## Onda 3 — Fontes e proporções globais (3 etapas)

### E046 — Trocar letras miúdas e tamanhos avulsos pela escala, com mínimo de 12 px

- Onda: 3 Fontes e proporções globais
- Tipo: Padronização
- Problema: Há 91 tamanhos de letra avulsos, 85 deles entre 8 e 11 px, e 21 usos de text-xl, um tamanho sem função na escala.
- Usuário percebe: Etiquetas, datas e rótulos pequenos demais em dezenas de telas passam a ser lidos.
- Evidência: `src/components/dashboard/SecurityPostureCard.tsx:213` · `src/components/AppSidebar.tsx:493` · `src/components/Header.tsx:329` · `src/pages/VerifyReportPage.tsx:196` · `src/pages/AnalyticsProductivityPage.tsx:279` (91 tamanhos avulsos e 21 text-xl)
- Mudança: text-[8px], text-[10px] e text-[11px] → text-xs; text-[13px] e text-[0.8rem] → text-sm; text-[15px] → text-base; text-[6rem] do selo de verificação → text-5xl; text-xl → text-lg, e na página 404 → text-2xl. Contador do sino no topo: h-4 w-4 → h-5 min-w-5, para o número de 12 px caber. Jornada do dia (src/components/timeline/DailyJourneyTimeline.tsx, linha 56): rótulo a cada 2 horas, para não encostar. Os 120 e 160 px da página 404 ficam. Não mexer em BottomNav.tsx: a letra da barra do celular é da E140.
- Arquivos: `src/components/**/*.tsx`, `src/pages/**/*.tsx`
- Aceite: `grep -rnoP 'text-\[(8|10|11|13|15)px\]|text-\[(0\.8|6)rem\]' src --include=*.tsx --exclude=*.test.tsx --exclude=BottomNav.tsx | wc -l` deve dar 0 (hoje 91); `grep -rnoP '(?<![\w-])text-xl(?![\w-])' src --include=*.tsx --exclude=*.test.tsx | wc -l` deve dar 0 (hoje 21). Na tela: nenhum texto dessas telas mede menos de 12 px; a 1366 px os nomes do menu e os selos cabem em uma linha; na ficha do funcionário as horas não se encostam.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E038
- Status: [x]

### E047 — Carregar só a fonte usada e dar a ela uma reserva

- Onda: 3 Fontes e proporções globais
- Tipo: Padronização
- Problema: O CSS baixa 3 famílias de fonte em 11 pesos, mas só a Geist é usada, e sem reserva além da genérica do navegador.
- Usuário percebe: A tela abre mais leve e, se a fonte falhar, o texto usa a letra do próprio sistema.
- Evidência: `src/index.css:1` · `src/index.css:151` · `src/index.css:1247` (3 famílias e 11 pesos baixados; 2 declarações sem reserva)
- Mudança: @import → só family=Geist:wght@400;500;600;700&display=swap; nas 2 declarações, "Geist", sans-serif → "Geist", ui-sans-serif, system-ui, sans-serif. A letra de código (font-mono) já usa a fonte do sistema e não muda.
- Arquivos: `src/index.css`
- Aceite: `grep -cE 'Plus\+Jakarta|JetBrains' src/index.css` deve dar 0 (hoje 1); `grep -c '"Geist", sans-serif' src/index.css` deve dar 0 (hoje 2). Na tela: na aba de rede só a Geist é baixada; com a fonte bloqueada, a página continua legível na letra do sistema.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E048 — Pôr eixos, legendas e grades dos gráficos em 12 px e na cor do tema

- Onda: 3 Fontes e proporções globais
- Tipo: Padronização
- Problema: Em 14 arquivos, 36 eixos usam letra de 9 a 11 px, e em outros 7 eixos e 9 legendas o tamanho não é definido e sai maior que o texto da tela.
- Usuário percebe: Datas, nomes e valores dos gráficos deixam de ser miúdos numa tela e grandes demais em outra.
- Evidência: `src/pages/AttendancePage.tsx:200` · `src/components/charts/BaseBarChart.tsx:81` · `src/pages/admin/EdgeFunctionDashboard.tsx:123` · `src/pages/HoursTrackingPage.tsx:127` (36 eixos pequenos, 7 eixos e 9 legendas sem tamanho, 2 grades com cor fixa)
- Mudança: useChartColors() passa a devolver axisTick = { fill: cor do texto suave, fontSize: 12 }. Eixos com fontSize 9, 10 ou 11 → 12 (tick={colors.axisTick}). Eixos sem tamanho → tick={colors.axisTick} e stroke={colors.border}. Legendas → fontSize 12 no wrapperStyle. As 2 grades de Funções do servidor → stroke={colors.border}. Letra de 7 e 8 px de PDF gerado não muda.
- Arquivos: `src/hooks/useChartColors.ts`, `src/pages/AttendancePage.tsx`, `src/pages/ViolationsPage.tsx`, `src/pages/GamificationPage.tsx`, `src/pages/MonitoringPage.tsx`, `src/pages/AlertsPage.tsx`, `src/pages/CompliancePage.tsx`, `src/pages/DevicesPage.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx`, `src/pages/admin/DisputeEscalationAuditPage.tsx`, `src/components/admin/telemetry/TelemetryCharts.tsx`, `src/components/admin/SlackUptimeHistoryCard.tsx`, `src/components/ViolationsByEmployeeChart.tsx`, `src/components/charts/BaseRadarChart.tsx`, `src/components/ViolationsBySeverityChart.tsx`, `src/components/charts/BaseBarChart.tsx`, `src/pages/admin/EdgeFunctionDashboard.tsx`, `src/pages/HoursTrackingPage.tsx`, `src/components/ApplicationBreakdown.tsx`, `src/components/productivity/ProductivityCategoryDonut.tsx`, `src/components/charts/Base*Chart.tsx`
- Aceite: `grep -ohE 'fontSize: ?(9|10|11)\b' src/pages/AttendancePage.tsx src/pages/ViolationsPage.tsx src/pages/GamificationPage.tsx src/pages/MonitoringPage.tsx src/pages/AlertsPage.tsx src/pages/CompliancePage.tsx src/pages/DevicesPage.tsx src/pages/admin/ueba/UEBADashboardPage.tsx src/pages/admin/ueba/EmployeeRiskProfilePage.tsx src/pages/admin/DisputeEscalationAuditPage.tsx src/components/admin/telemetry/TelemetryCharts.tsx src/components/admin/SlackUptimeHistoryCard.tsx src/components/ViolationsByEmployeeChart.tsx src/components/charts/BaseRadarChart.tsx | wc -l` deve dar 0 (hoje 36); `grep -hE '<[XY]Axis .*/>' src/components/ViolationsByEmployeeChart.tsx src/components/ViolationsBySeverityChart.tsx src/components/charts/BaseBarChart.tsx src/pages/admin/EdgeFunctionDashboard.tsx src/pages/HoursTrackingPage.tsx | grep -vE 'fontSize|axisTick|tick=.false.' | wc -l` deve dar 0 (hoje 7); `grep -rnE '<Legend.*/>' src --include=*.tsx --exclude=*.test.tsx | grep -vE 'fontSize|DisputeMetricsPage|AnalyticsTrendsPage' | wc -l` deve dar 0 (hoje 9); `grep -c '<CartesianGrid strokeDasharray="3 3" />' src/pages/admin/EdgeFunctionDashboard.tsx` deve dar 0 (hoje 2). Na tela: os textos dos eixos e das legendas medem 12 px nos dois temas; a 1366 px nenhum rótulo encosta no vizinho; no escuro a grade fica mais fraca que os dados.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E042
- Status: [x]

## Onda 4 — Componentes base (18 etapas)

### E049 — Baixar o título padrão do card de 22 para 16 px e corrigir a ordem dos títulos

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O título de card nasce com 22 px, igual ao título da página, em 145 dos 380 usos, e é sempre nível 3, o que faz 97 das 113 telas pularem o nível 2.
- Usuário percebe: O título da tela volta a ser o maior, e o leitor de tela anuncia os cartões na ordem certa.
- Evidência: `src/components/ui/card.tsx:69` · `src/components/ui/card.tsx:72` · `src/pages/AnalyticsTrendsPage.tsx:56` (145 de 380 títulos sem tamanho próprio; 97 de 113 telas com nível pulado (axe))
- Mudança: Em CardTitle: "text-2xl font-semibold leading-none tracking-tight" → "text-base font-semibold leading-6"; aceitar a propriedade as ("h2", "h3" ou "h4"), com padrão "h2" no lugar do h3 fixo. Dentro de seção que já tem h2, usar as="h3". Os títulos que já definem tamanho não mudam nesta etapa.
- Arquivos: `src/components/ui/card.tsx`, `src/pages/**/*.tsx`
- Aceite: `grep -c 'text-2xl font-semibold leading-none' src/components/ui/card.tsx` deve dar 0 (hoje 1); `grep -c '<h3' src/components/ui/card.tsx` deve dar 0 (hoje 1). Na tela: no Dashboard, "Comece em 4 passos" mede 16 px e o título da página 22 px; o axe não acusa heading-order em Dashboard, Funcionários e Análises.
- Impacto: A · Esforço: P · Risco: M
- Depende de: E038
- Status: [x]

### E050 — Fazer janelas e painel lateral caberem e rolarem em tela baixa ou celular

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: Das 82 janelas do sistema, 70 não têm altura máxima nem rolagem, nem as 36 de confirmação, e os 2 painéis laterais fixam 400 px, mais que os 375 px do celular.
- Usuário percebe: Em notebook pequeno e celular dá para rolar o formulário até o botão Salvar, e o painel não passa da tela.
- Evidência: `src/components/ui/dialog.tsx:32` · `src/components/ui/dialog.tsx:98` · `src/components/ui/alert-dialog.tsx:37` · `src/components/ui/sheet.tsx:41` · `src/components/DashboardCustomizer.tsx:71` · NÃO VERIFICADO VISUALMENTE (70 de 82 janelas e 36 de 36 confirmações sem limite; 2 painéis com largura fixa)
- Mudança: Dialog e AlertDialog: w-full → w-[calc(100%-2rem)] max-h-[85dvh] overflow-y-auto; sm:rounded-xl → rounded-lg; shadow-elevation-4 → shadow-lg. Rodapés de Dialog, AlertDialog e Sheet: sm:space-x-2 → gap-2, e tirar o mt-2 do Cancelar. Sheet: base com overflow-y-auto; lado direito w-3/4 sm:max-w-sm → w-full sm:max-w-md. Tirar w-[400px] sm:w-[540px] das 2 telas que usam o painel.
- Arquivos: `src/components/ui/dialog.tsx`, `src/components/ui/alert-dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/DashboardCustomizer.tsx`, `src/pages/MonitoringPage.tsx`
- Aceite: `grep -LE 'max-h-\[85dvh\]' src/components/ui/dialog.tsx src/components/ui/alert-dialog.tsx | wc -l` deve dar 0 (hoje 2); `grep -h 'sm:space-x-2' src/components/ui/dialog.tsx src/components/ui/alert-dialog.tsx src/components/ui/sheet.tsx | wc -l` deve dar 0 (hoje 3); `grep -hF 'w-[400px] sm:w-[540px]' src/components/DashboardCustomizer.tsx src/pages/MonitoringPage.tsx | wc -l` deve dar 0 (hoje 2). Na tela: a 375×667, a janela de funcionário rola até Salvar, com 16 px de borda de cada lado e botões separados por 8 px; o painel de Monitoramento ocupa a largura do celular e rola; o menu do celular continua com 252 px.
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [x]

### E051 — Compactar as tabelas, prender o cabeçalho e alinhar os números à direita

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: A linha da tabela base mede cerca de 53 px e o cabeçalho 48 px, contra 40 px do padrão, o cabeçalho preso de 2 listas não funciona e 16 colunas de número ficam alinhadas à esquerda.
- Usuário percebe: Cabem mais linhas na tela, o nome das colunas continua visível ao rolar e os números ficam um embaixo do outro, fáceis de comparar.
- Evidência: `src/components/ui/table.tsx:7` · `src/components/ui/table.tsx:53` · `src/components/ui/table.tsx:64` · `src/components/ViolationsDrilldownDialog.tsx:219` · `src/pages/admin/SIEMPage.tsx:517` (67 tabelas em 46 arquivos; 11 colunas de número com o componente e 5 numa tabela escrita à mão, todas à esquerda)
- Mudança: TableHead: h-12 px-4 → h-10 px-3; TableCell: p-4 → h-10 px-3 py-2; TableHeader: acrescentar sticky top-0 z-10 bg-card. Table ganha containerClassName, aplicado na div que rola; a altura máxima de ViolationsDrilldownDialog e IPWhitelistManager sai do quadro externo e vai para ela, porque hoje a div interna anula o cabeçalho preso. TableHead e TableCell ganham numeric (separado antes de repassar as props) → text-right tabular-nums; usar no título e nas células das 11 colunas do comando. Em SlackWebhookMttrCard, que usa th e td puros, pôr text-right tabular-nums direto nas 5 colunas de número.
- Arquivos: `src/components/ui/table.tsx`, `src/components/ViolationsDrilldownDialog.tsx`, `src/components/security/IPWhitelistManager.tsx`, `src/components/file-transfers/FileTransferTable.tsx`, `src/components/ActivityTable.tsx`, `src/components/admin/SlackWebhookMttrCard.tsx`, `src/pages/admin/DlpFingerprintsPage.tsx`, `src/pages/admin/SIEMPage.tsx`, `src/pages/admin/DLPRedactionLogPage.tsx`, `src/pages/admin/EdgeFunctionDashboard.tsx`, `src/pages/admin/MobileMonitoringPage.tsx`, `src/pages/admin/FocusTimePage.tsx`, `src/pages/FontesSincronizacaoPage.tsx`
- Aceite: Alturas antigas: `rg -n 'h-12 px-4|"p-4 align-middle' src/components/ui/table.tsx | wc -l` → 0 (hoje 2); Cabeçalho preso na base: `rg -n 'sticky top-0' src/components/ui/table.tsx | wc -l` → ≥ 1 (hoje 0); Colunas de número à esquerda: `rg -n '<TableHead>(Chunks|Tentativas|HTTP|Latência|Regiões|Tamanho|Duração|Duration|% em foco|Qtd\. mín\.)</TableHead>' src -g '*.tsx' | wc -l` → 0 (hoje 11); Tabela escrita à mão: `rg -n '<th className="(pr-4 )?pb-2">(Eventos|Médio|p50|p95|Máx\.)</th>' src/components/admin/SlackWebhookMttrCard.tsx | wc -l` → 0 (hoje 5). Na tela, linha de texto simples e cabeçalho medem 40 px, e o cabeçalho continua visível ao rolar a lista de IPs permitidos e o detalhe de violações.
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

### E052 — Ficar com um só cabeçalho de página e alinhar 12 telas à margem das demais

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Há 3 cabeçalhos de página no código: 2 telas mostram o título com 30 px em vez de 22 px, e 12 telas começam 32 px mais à direita que o resto porque somam uma segunda margem.
- Usuário percebe: O título tem o mesmo tamanho e começa no mesmo ponto em todas as telas, sem deslizar a cada troca.
- Evidência: `src/components/layout/PageHeader.tsx:23` · `src/components/layout/PageHeader.tsx:29` · `src/components/layout/PageLayout.tsx:83` · `src/components/layout/PageLayout.tsx:31` · `src/components/ui/Headers.tsx:131` (70 telas usam o cabeçalho principal; 12 usam PageLayout, 2 delas com o título próprio de 30 px; a cópia em Headers.tsx não tem nenhum uso)
- Mudança: PageHeader: font-bold → font-semibold e remover animate-in fade-in slide-in-from-top-2 duration-500. PageLayout: o bloco próprio de título → <PageHeader title description={subtitle} actions showBackButton={false}>; remover as props padding e maxWidth, que ninguém passa, e o mx-auto, porque a margem e a largura já vêm do MainLayout. Apagar PageHeader de ui/Headers.tsx (e do objeto exportado no fim) e o arquivo components/PageHeader.tsx, trocando o único import, em RolesPage.
- Arquivos: `src/components/layout/PageHeader.tsx`, `src/components/layout/PageLayout.tsx`, `src/components/ui/Headers.tsx`, `src/components/PageHeader.tsx`, `src/pages/RolesPage.tsx`
- Aceite: Cabeçalhos repetidos: `rg -n 'export function PageHeader|export \{ PageHeader|md:text-3xl' src/components/ui/Headers.tsx src/components/PageHeader.tsx src/components/layout/PageLayout.tsx | wc -l` → 0 (hoje 3); Peso e animação: `rg -n 'duration-500|font-bold' src/components/layout/PageHeader.tsx | wc -l` → 0 (hoje 2); Margem somada: `rg -n 'md:p-(6|8|12)' src/components/layout/PageLayout.tsx | wc -l` → 0 (hoje 3). Em /admin/file-transfers a 1366 px o título mede 22 px e começa em 272 px, no mesmo x do caminho da página (hoje 30 px e 304 px).
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E053 — Igualar as folgas internas dos cartões com e sem título

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: O Card aplica folga pela posição do filho: nos 170 cartões que começam direto no conteúdo sobram 16 px em cima e só 6 px embaixo, e a folga escrita na tela é ignorada.
- Usuário percebe: O conteúdo deixa de encostar na borda de baixo do cartão e todos os cartões ficam com a mesma folga.
- Evidência: `src/components/ui/card.tsx:27` · `src/components/ui/card.tsx:59` · `src/components/ui/card.tsx:96` · `src/pages/admin/FileTransfersPage.tsx:187` · `src/pages/admin/AcknowledgmentReportPage.tsx:383` (572 usos de Card: 397 começam com título, 170 com conteúdo e 5 com outro elemento; nenhum usa a prop padding)
- Mudança: card.tsx: remover as 4 opções de padding com [&>\*…]. CardHeader: p-6 → p-4 pb-3; CardContent: p-6 pt-0 → p-4; CardFooter: p-6 pt-0 → p-4 pt-0. CardHeader e CardContent recebem data-card-part, e CardContent ganha [[data-card-part]+&]:pt-0 para não somar folga depois do título. Nos 38 conteúdos com pt-6, tirar o pt-6: a classe hoje é ignorada e passaria a valer, deixando 24 px em cima. CardContent com p-0 passa a encostar a tabela na borda, como foi escrito.
- Arquivos: `src/components/ui/card.tsx`, `src/pages/**/*.tsx`, `src/components/**/*.tsx`
- Aceite: Folga por posição: `rg -n '\[&>\*' src/components/ui/card.tsx | wc -l` → 0 (hoje 3); pt-6 que passaria a valer: `rg -n '<CardContent className="[^"]*\bpt-6\b' src -g '*.tsx' | wc -l` → 0 (hoje 38). Em /admin/file-transfers os cartões de indicador e o de filtros têm 16 px nos 4 lados (hoje 6 px embaixo).
- Impacto: A · Esforço: M · Risco: M
- Depende de: E049
- Status: [x]

### E054 — Ficar com 3 alturas de botão (32, 36 e 40 px) e tirar as escritas à mão

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O botão tem 8 tamanhos declarados e mesmo assim 96 botões trazem a altura escrita à mão, com 7 valores de 24 a 48 px.
- Usuário percebe: Botões lado a lado ficam da mesma altura, e os de 24 px deixam de ser difíceis de acertar.
- Evidência: `src/components/ui/button.tsx:35` · `src/components/ui/button.tsx:38` · `src/pages/EmployeesPage.tsx:131` · `src/pages/WebhooksPage.tsx:268` · `src/pages/ApiKeysPage.tsx:342` (96 alturas à mão: 31 de 32 px, 26 de 36, 18 de 28, 10 de 24, 5 de 44, 5 de 48 e 1 de 40)
- Mudança: button.tsx: xs h-7 rounded px-2 → h-8 rounded-md px-2; sm fica h-9; default fica h-10; icon fica 40 px; icon-sm fica 32 px; apagar lg, xl e icon-lg (só NotificationSettings usa lg → default). Nos usos, trocar a classe pelo tamanho: h-6, h-7 e h-8 → size="xs", ou size="icon-sm" quando só tem ícone; h-9 → size="sm"; h-10, h-11 e h-12 → tamanho padrão ou size="icon"; remover o w-\* fixo que acompanha (w-7, w-9, w-10…); w-full fica. XlsxExportButton: size padrão "default" → "sm", para Baixar Excel ter 36 px nas 5 telas que o usam.
- Arquivos: `src/components/ui/button.tsx`, `src/components/security/NotificationSettings.tsx`, `src/components/**/*.tsx`, `src/pages/**/*.tsx`, `src/components/geofence/GeofenceMapEditor.tsx`
- Aceite: Tamanhos fora do padrão: `rg -n 'h-7 rounded px-2|h-11 rounded-md px-8|h-12 rounded-lg px-10|"icon-lg"' src/components/ui/button.tsx | wc -l` → 0 (hoje 4); Alturas à mão em Button: `rg -l '<Button' src -g '*.tsx' -g '!*.test.tsx' | xargs perl -0777 -ne 'print "x\n" while /<Button\b(?:(?!\/>|<\/Button>)[^<])*?className=(?:"|\{cn\(\s*[\x27"])[^"]*?(?<![\w:-])h-(6|7|8|9|10|11|12)(?![\w.])/gs' | wc -l` → 0 (hoje 96). Em /employees, "Baixar Excel" e "Adicionar Funcionário" têm a mesma altura, 36 px (hoje 40 e 36).
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

### E055 — Ficar com 2 alturas de campo (36 e 40 px) e dar foco visível aos botões de dentro

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O campo de texto oferece 7 estilos e 4 tamanhos que nenhum dos 257 usos escolhe, 14 campos têm altura escrita à mão (de 32 a 48 px) e os botões de limpar e mostrar senha não mostram o foco do teclado.
- Usuário percebe: Campos ficam alinhados com os botões ao lado, e quem usa o teclado vê quando está no botão de limpar ou de mostrar a senha.
- Evidência: `src/components/ui/input.tsx:12` · `src/components/ui/input.tsx:21` · `src/components/ui/input.tsx:24` · `src/components/ui/input.tsx:128` · `src/pages/Auth.tsx:341` (257 usos de Input, 0 com variant ou inputSize; 14 com altura à mão)
- Mudança: input.tsx: apagar as variantes ghost, outline e filled e a prop pública variant (success, error e warning ficam, porque status usa); apagar lg e xl; sm: h-8 px-2.5 py-1 text-xs → h-9 px-3 text-sm; default segue h-10. Botões internos: bloco de right-3 → right-1, para caber nos 40 px do pr-10; cada botão h-8 w-8 inline-flex items-center justify-center rounded-sm focus-visible:ring-2 focus-visible:ring-ring. Nos 14 usos com altura à mão: filtro → inputSize="sm"; formulário e login → tirar a classe.
- Arquivos: `src/components/ui/input.tsx`, `src/pages/Auth.tsx`, `src/components/auth/SsoLoginButton.tsx`, `src/components/Header.tsx`, `src/components/ScreenCapturesCard.tsx`, `src/pages/ProjectsPage.tsx`, `src/pages/TeamsPage.tsx`, `src/pages/TeamDetailPage.tsx`, `src/pages/admin/AppConfigPage.tsx`, `src/pages/admin/ueba/UEBASettingsPage.tsx`
- Aceite: Estilos e tamanhos sem uso: `rg -n 'h-14 px-5|h-12 px-4|ghost: "border|filled:|"h-8 px-2.5' src/components/ui/input.tsx | wc -l` → 0 (hoje 5); Alturas à mão em Input: `rg -l '<Input' src -g '*.tsx' -g '!*.test.tsx' | xargs perl -0777 -ne 'while(/<Input\b.*?\/>/gs){print "x\n" if $&=~/className="[^"]*(?<![\w:-])h-(8|9|10|11|12)(?![\w.])/}' | wc -l` → 0 (hoje 14); Foco dos botões internos: `rg -A6 'aria-label=.*(Limpar campo|Mostrar senha)' src/components/ui/input.tsx | rg 'focus-visible:ring-2' | wc -l` → ≥ 1 (hoje 0). Com Tab em um campo com botão de limpar, aparece o anel de foco em volta do botão.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E001
- Status: [x]

### E056 — Usar um só campo de busca e trazer de volta a lupa e os ícones escondidos

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: Há 2 componentes de busca e 38 buscas montadas à mão, e o fundo do campo cobre a lupa em quase todas; o mesmo erro esconde outros 6 ícones em Novo funcionário e Alertas de cerca.
- Usuário percebe: A lupa volta a aparecer, toda busca tem o mesmo botão de limpar e some o vazio à esquerda do texto.
- Evidência: `src/components/ui/SearchInput.tsx:26` · `src/components/ui/input.tsx:175` · `src/components/employees/EmployeeFilters.tsx:51` · `src/pages/admin/SIEMPage.tsx:270` · `src/pages/EmployeeCreatePage.tsx:85` (39 lupas soltas no comando: 38 à mão mais a do próprio SearchInput; 6 telas já usam o componente)
- Mudança: Causa: o Input vem numa div relative com fundo opaco, desenhada depois do ícone irmão. ui/SearchInput.tsx passa a usar leftIcon do Input, que desenha o ícone por dentro; aceitar também id, autoFocus e inputSize e repassar ao Input (KeystrokeDetailsPage liga o rótulo pelo id, TeamDetailPage usa autoFocus, filtros usam inputSize="sm"); acrescentar pointer-events-none ao leftIcon; o X de limpar vira size="icon-sm". Apagar o SearchInput de ui/input.tsx e do ui/index.ts. Nas 38 buscas, <div relative><Search absolute/><Input/></div> → <SearchInput value onChange>; a do topo, que só abre a busca geral, vira <Input leftIcon>. Nos 6 campos com outro ícone → <Input leftIcon={…}>.
- Arquivos: `src/components/ui/SearchInput.tsx`, `src/components/ui/input.tsx`, `src/components/ui/index.ts`, `src/pages/EmployeeCreatePage.tsx`, `src/pages/GeofenceViolationsPage.tsx`, `src/components/**/*.tsx`, `src/pages/**/*.tsx`
- Aceite: Lupas soltas: `rg -nU -g '*.tsx' '<Search\s+className="[^"]*absolute' src | rg '<Search' | wc -l` → 0 (hoje 39); Outros ícones escondidos: `rg -n '<(User|Mail|Phone|Building2|Briefcase|Smartphone) className="absolute left' src/pages/EmployeeCreatePage.tsx src/pages/GeofenceViolationsPage.tsx | wc -l` → 0 (hoje 6); Componente repetido: `rg -n 'const SearchInput' src/components/ui/input.tsx | wc -l` → 0 (hoje 1). Em /employees, /admin/siem e /employees/new o ícone aparece dentro do campo.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E055
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: zero lupa absoluta em src (era 1, no cabecalho). Aqui o icone da busca saiu do cabecalho: o campo que faz a busca de verdade e a paleta de comandos, e o input do topo so a abre.

### E057 — Ficar com um só cartão de indicador, com altura igual e sem efeito de clique falso

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Existem 7 cartões de indicador além do principal, com número de 22 ou 28 px e peso 600 ou 700, e o principal sobe, brilha e mostra mãozinha ao passar o mouse sem ter clique.
- Usuário percebe: Os números de resumo têm a mesma cara em todas as telas, ficam na mesma altura e não fingem ser botão.
- Evidência: `src/components/StatCard.tsx:125` · `src/components/StatCard.tsx:127` · `src/pages/admin/FileTransfersPage.tsx:176` · `src/pages/admin/DisputeMetricsPage.tsx:256` · `src/components/employees/EmployeeStatsCards.tsx:71` (7 cópias: 4 em telas de administração, EmployeeStatsCards, Cards/StatsCard (0 usos) e ui/StatCard (0 usos))
- Mudança: StatCard.tsx: raiz com h-full; p-5 → p-4; número text-2xl font-bold tabular-nums; tirar group, hover:-translate-y-0.5, hover:shadow-lg, as 2 camadas decorativas e group-hover:scale-110; variant "interactive" só quando houver onClick (prop nova); prop nova badge para a etiqueta de prazo; prop nova compact (rótulo e número na mesma linha, px-4 py-3, até 56 px), que a E070 e a E091 usam. FileTransfersPage, LiveViewReportPage, AcknowledgmentReportPage (value nulo → isLoading), DisputeMetricsPage (hint → description) e EmployeeStatsCards passam a usar o principal. Apagar Cards/StatsCard.tsx com seu teste, ui/StatCard.tsx e a exportação em ui/index.ts.
- Arquivos: `src/components/StatCard.tsx`, `src/components/Cards/StatsCard.tsx`, `src/components/ui/StatCard.tsx`, `src/components/ui/index.ts`, `src/components/employees/EmployeeStatsCards.tsx`, `src/pages/admin/FileTransfersPage.tsx`, `src/pages/admin/LiveViewReportPage.tsx`, `src/pages/admin/AcknowledgmentReportPage.tsx`, `src/pages/admin/DisputeMetricsPage.tsx`, `src/test/stats-card.test.tsx`
- Aceite: Cópias do cartão: `rg -n '^(export )?function (StatCard|StatsCard|MetricCard)\(' src -g '*.tsx' -g '!src/components/StatCard.tsx' | wc -l` → 0 (hoje 6); Efeito de clique: `rg -n 'hover:-translate-y|group-hover:scale-110' src/components/StatCard.tsx | wc -l` → 0 (hoje 2); Números de largura fixa: `rg -n 'tabular-nums' src/components/StatCard.tsx | wc -l` → ≥ 1 (hoje 0); Funcionários usa o principal: `rg -n 'components/StatCard' src/components/employees/EmployeeStatsCards.tsx | wc -l` → ≥ 1 (hoje 0). Os 4 cartões do Dashboard têm a mesma altura em 1366 px (hoje "Ativos Agora" é mais baixo) e o cursor não vira mãozinha.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E011, E053
- Status: [x]

### E058 — Mostrar todos os avisos rápidos no mesmo lugar e no tema escolhido

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O app liga 2 sistemas de aviso ao mesmo tempo: um, usado por 81 arquivos, mostra só 1 aviso por vez e esconde o X até passar o mouse; o outro, usado por 35, ignora o tema escolhido.
- Usuário percebe: Os avisos de "salvo" e "erro" aparecem sempre no mesmo canto, no tema certo, e um não apaga o outro.
- Evidência: `src/providers/AppProviders.tsx:29` · `src/providers/AppProviders.tsx:30` · `src/components/ui/sonner.tsx:1` · `src/hooks/use-toast.ts:5` · `src/components/ui/toast.tsx:17` · NÃO VERIFICADO VISUALMENTE (2 sistemas montados; useToast em 81 arquivos e sonner em 35)
- Mudança: Fica o sonner. use-toast.ts vira um adaptador com a mesma forma de chamar: toast({title, description, variant, action}) → toast(title, {description, action}) de ui/sonner, e variant "destructive" → toast.error; useToast() continua devolvendo toast e dismiss, e toast continua devolvendo id, dismiss e update. Os tipos saem de ui/toast.tsx para use-toast.ts. AppProviders: remover ToasterDaFilaUseToast e mover <Toaster> para dentro de <ThemeProvider>, senão ele não enxerga o tema. sonner.tsx: useTheme falso → import de @/providers/ThemeProvider. Apagar ui/toast.tsx, ui/toaster.tsx e a linha export \* from "./toast" de ui/index.ts.
- Arquivos: `src/providers/AppProviders.tsx`, `src/components/ui/sonner.tsx`, `src/hooks/use-toast.ts`, `src/components/ui/toast.tsx`, `src/components/ui/toaster.tsx`, `src/components/ui/index.ts`, `src/test/avisos-use-toast-visiveis.test.tsx`
- Aceite: Segundo sistema e tema fixo: `rg -n 'ToasterDaFilaUseToast|theme: "system" as string' src/providers src/components/ui | wc -l` → 0 (hoje 3); Aviso dentro do tema: `sed -n '/<ThemeProvider/,/<\/ThemeProvider>/p' src/providers/AppProviders.tsx | rg '<Toaster' | wc -l` → ≥ 1 (hoje 0); useToast usa o sonner: `rg -n 'components/ui/sonner' src/hooks/use-toast.ts | wc -l` → ≥ 1 (hoje 0). O teste src/test/avisos-use-toast-visiveis.test.tsx segue verde, e com o app no tema escuro e o sistema no claro o aviso sai escuro.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E045
- Status: [x]

### E059 — Tirar o roxo ao passar o mouse em botões, menus e linhas de lista

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: Em 20 pontos passar o mouse pinta de roxo, a cor de destaque mais forte da tela: 2 no botão, 6 em menus e listas de escolha, 1 no calendário e 11 em linhas de lista.
- Usuário percebe: Passar o mouse deixa de parecer que algo foi selecionado; só o botão principal continua cheio.
- Evidência: `src/components/ui/button.tsx:18` · `src/components/ui/button.tsx:20` · `src/components/ui/toggle.tsx:13` · `src/components/ui/dropdown-menu.tsx:28` · `src/pages/UsersPage.tsx:108` (20 usos: 9 em componentes base e 11 em telas e painéis)
- Mudança: button.tsx: outline e ghost → hover:bg-muted hover:text-foreground, sem trocar a borda. toggle, select, dropdown-menu e DatePicker: hover:bg-accent e focus:bg-accent → bg-muted com text-foreground no lugar de text-accent-foreground. command.tsx (busca geral): item marcado bg-accent → bg-muted text-foreground. Linhas de lista: hover:bg-accent/30, /40 e /50 → hover:bg-muted/50, igual à tabela. Seleção de verdade (toggle ligado, dia de hoje) não muda.
- Arquivos: `src/components/ui/button.tsx`, `src/components/ui/toggle.tsx`, `src/components/ui/select.tsx`, `src/components/ui/dropdown-menu.tsx`, `src/components/ui/DatePicker.tsx`, `src/components/ui/command.tsx`, `src/pages/**/*.tsx`, `src/components/**/*.tsx`
- Aceite: Roxo ao passar o mouse ou focar: `rg -on '(hover|focus):bg-accent' src -g '*.tsx' | wc -l` → 0 (hoje 20); Item marcado na busca geral: `rg -n "selected='true'\]:bg-accent" src/components/ui/command.tsx | wc -l` → 0 (hoje 1). Ao passar o mouse em "Baixar Excel" e em um item do menu do usuário, o fundo fica cinza claro e o texto não muda de cor.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E060 — Deixar vermelho todo botão que confirma exclusão e citar o item no MITRE

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: O botão de confirmar não tem versão de perigo: 20 usos copiam a classe vermelha à mão e 13 que excluem ou encerram algo saem no azul do botão principal.
- Usuário percebe: Antes de apagar, a pessoa vê um botão vermelho em todas as telas; no MITRE, a pergunta diz qual técnica sai.
- Evidência: `src/components/ui/alert-dialog.tsx:76` · `src/pages/admin/MitreMappingPage.tsx:604` · `src/pages/admin/MitreMappingPage.tsx:594` · `src/pages/admin/SensitiveKeywordsPage.tsx:279` · `src/pages/admin/SIEMPage.tsx:699` · NÃO VERIFICADO VISUALMENTE (35 botões de confirmar: 20 vermelhos à mão, 13 perigosos em azul e 2 que podem ficar azuis (desbloquear IP e continuar a sessão))
- Mudança: AlertDialogAction ganha variant ("default" ou "destructive"), repassada a buttonVariants({ variant }). Nos 20 usos, className="bg-destructive …" → variant="destructive". Pôr variant="destructive" nos 13 azuis: ReportRunsPanel, SessionDevicesPanel, EmployeesPage, GeofencingPage, InternetAccessPage, WorkSchedulesPage, MessageTemplatesPage, PolicyExemptionsPage, RateLimitDashboardPage (2), RetentionPoliciesPage, SIEMPage e SensitiveKeywordsPage. MITRE: "Remover classificação?" → "Remover {técnica} de {incidente}?".
- Arquivos: `src/components/ui/alert-dialog.tsx`, `src/pages/admin/MitreMappingPage.tsx`, `src/components/**/*.tsx`, `src/pages/**/*.tsx`
- Aceite: Vermelho copiado à mão: `rg -nU -g '*.tsx' '<AlertDialogAction[^<]*bg-destructive' src | rg 'bg-destructive' | wc -l` → 0 (hoje 20); Perigosos em azul: `rg -l '<AlertDialogAction' src -g '*.tsx' -g '!*.test.tsx' -g '!BlockedIPsPanel.tsx' -g '!SessionTimeoutWarning.tsx' -g '!alert-dialog.tsx' | xargs perl -0777 -ne 'while(/<AlertDialogAction\b(.*?)<\/AlertDialogAction>/gs){print "x\n" unless $1=~/destructive/}' | wc -l` → 0 (hoje 13); Pergunta sem o item: `rg -n 'Remover classificação\?' src/pages/admin/MitreMappingPage.tsx | wc -l` → 0 (hoje 1). Em Palavras sensíveis e em Funcionários, o botão Excluir da confirmação é vermelho.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: Header.tsx: `flex items-center gap-0.5` = 0, `ml-auto flex shrink-0 items-center` = 1

### E061 — Encurtar para até 250 ms as animações que hoje passam disso

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Fora do cabeçalho e do cartão de indicador, 16 transições em 11 arquivos duram de 300 a 700 ms e outras 7 animações escritas em número levam 400 ou 500 ms, contra o máximo de 250 ms do padrão.
- Usuário percebe: Menu, barras de progresso e tela de abertura respondem na hora, sem sensação de arrasto.
- Evidência: `src/layouts/MainLayout.tsx:66` · `src/components/ui/progress.tsx:63` · `src/components/ui/LoadingSpinner.tsx:46` · `src/components/dashboard/TopApplicationsCard.tsx:76` · `src/components/WelcomeBanner.tsx:31` · NÃO VERIFICADO VISUALMENTE (16 classes acima de 250 ms em 11 arquivos, mais 7 linhas com 0.4, 0.5 ou 400ms)
- Mudança: duration-300 e duration-500 → duration-200, inclusive na abertura e no fechamento de ui/sheet.tsx (painel lateral e menu do celular); duration-700 delay-150 da tela de abertura → remover. WelcomeBanner: duration 0.4 → 0.2; NotFoundPage: 0.5 → 0.25; DashboardPage e dashboard/DashboardSkeleton: animationDuration 400ms → 200ms, sem atraso em cascata acima de 100 ms. Nas barras de progresso, transition-all → transition-transform ou transition-[width].
- Arquivos: `src/pages/dashboard/DashboardSkeleton.tsx`, `src/components/dashboard/DashboardSkeleton.tsx`, `src/layouts/MainLayout.tsx`, `src/components/AppSidebar.tsx`, `src/components/auth/PasswordStrengthChecker.tsx`, `src/components/dashboard/TopApplicationsCard.tsx`, `src/components/NetworkStatusBanner.tsx`, `src/components/ScrollToTopButton.tsx`, `src/components/ui/progress.tsx`, `src/components/ui/LoadingSpinner.tsx`, `src/components/WelcomeBanner.tsx`, `src/pages/NotFoundPage.tsx`, `src/pages/DashboardPage.tsx`, `src/components/ui/sheet.tsx`
- Aceite: Classes lentas: `grep -ohE 'duration-(300|500|700)' src/pages/dashboard/DashboardSkeleton.tsx src/components/dashboard/DashboardSkeleton.tsx src/layouts/MainLayout.tsx src/components/AppSidebar.tsx src/components/auth/PasswordStrengthChecker.tsx src/components/dashboard/TopApplicationsCard.tsx src/components/NetworkStatusBanner.tsx src/components/ScrollToTopButton.tsx src/components/ui/progress.tsx src/components/ui/LoadingSpinner.tsx | wc -l` → 0 (hoje 14); Painel lateral: `grep -ohE 'duration-(300|500)' src/components/ui/sheet.tsx | wc -l` → 0 (hoje 2); Tempos escritos em número: `rg -n "duration: 0\.[3-9]|animationDuration: '400ms'" src/components/WelcomeBanner.tsx src/pages -g '*.tsx' | wc -l` → 0 (hoje 7). Ao recolher o menu lateral, o conteúdo termina de se ajustar em até 200 ms.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E062 — Tirar a margem extra entre o ícone e o texto dos botões

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: O botão já separa ícone e texto em 8 px, mas 220 ícones levam mais uma margem própria, e o vão vai a 12 ou 16 px.
- Usuário percebe: Ícone e texto ficam juntos em todos os botões; hoje cada botão tem um espaço diferente.
- Evidência: `src/components/ui/button.tsx:9` · `src/components/ui/button.tsx:98` · `src/components/ui/button.tsx:103` · `src/components/exports/XlsxExportButton.tsx:41` · `src/components/security/ChangePasswordForm.tsx:219` (220 ícones com margem dentro de Button, em 107 arquivos, e 3 margens no próprio button.tsx)
- Mudança: Em ícone dentro de <Button>, mr-1, mr-1.5, mr-2, ml-1 e ml-2 → remover, inclusive quando a classe é condicional (SmartRecommendationsPage, TrendForecastPage, CustomReportsPage, AIAnalysisPage) ou o ícone vem depois do texto. button.tsx: tirar ml-2 do texto em carregamento, mr-1 do leftIcon e ml-1 do rightIcon. EmptyStates.tsx: tirar mr-2 dos 2 ícones de ação.
- Arquivos: `src/components/ui/button.tsx`, `src/components/EmptyStates.tsx`, `src/components/**/*.tsx`, `src/pages/**/*.tsx`
- Aceite: Ícones com margem em botão: `rg -l '<Button' src -g '*.tsx' -g '!*.test.tsx' | xargs perl -0777 -ne 'while(/<Button\b.*?<\/Button>/gs){$b=$&;print "x\n" while $b=~/<(?!Button|Badge|span)[A-Z]\w+[^<>]*?(?<![\w:-])m[rl]-[\d.]+/gs}' | wc -l` → 0 (hoje 220); Margens no próprio botão: `rg -n '"m[lr]-[12] |"ml-2"' src/components/ui/button.tsx | wc -l` → 0 (hoje 3). Em /admin/siem, "Atualizar" e "Novo conector" têm 8 px entre ícone e texto (hoje 16).
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E063 — Ficar com um só aviso de lista vazia, com ícone de até 48 px

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Há 4 avisos de lista vazia diferentes: 19 arquivos usam os 2 mais antigos, um deles com brilho e degradê, e o que deve ficar põe o ícone num círculo de 80 px ou num desenho de 176 px.
- Usuário percebe: Telas sem dados orientam sempre do mesmo jeito, sem um desenho grande tomando o espaço.
- Evidência: `src/components/EmptyStates.tsx:195` · `src/components/EmptyStates.tsx:178` · `src/components/EmptyState.tsx:37` · `src/components/ui/EmptyState.tsx:6` · `src/components/ui/DataState.tsx:45` · NÃO VERIFICADO VISUALMENTE (17 arquivos importam EmptyState.tsx e 2 importam ui/EmptyState.tsx; em DataState.tsx só DataError é usado)
- Mudança: Fica EmptyStates.tsx, com ícone h-6 num círculo h-12 w-12 em todos os tamanhos, título text-base font-semibold, frase text-sm e ação; tirar o desenho do tamanho lg e ajustar o teste que o espera. Trocar os 17 imports; as props icon, title e description são as mesmas em EmptyState.tsx; nos 2 de ui/EmptyState.tsx, icon={<X className="…"/>} → icon={X}. Apagar EmptyState.tsx e ui/EmptyState.tsx, e tirar DataEmpty, DataLoading e DataState, sem uso, de ui/DataState.tsx (DataError fica). ChartEmptyState segue só para gráfico.
- Arquivos: `src/components/EmptyStates.tsx`, `src/components/EmptyState.tsx`, `src/components/ui/EmptyState.tsx`, `src/components/ui/DataState.tsx`, `src/test/empty-states.test.tsx`, `src/components/**/*.tsx`, `src/pages/**/*.tsx`
- Aceite: Imports antigos: `rg -n "from ['\"]@/components/(EmptyState|ui/EmptyState)['\"]" src -g '*.tsx' -g '!*.test.tsx' | wc -l` → 0 (hoje 19); Ícones grandes: `rg -n 'h-20 w-20|h-28 w-28|viewBox="0 0 200 140"' src/components/EmptyStates.tsx | wc -l` → 0 (hoje 3); Versões sem uso: `rg -n 'export const Data(Empty|State|Loading)' src/components/ui/DataState.tsx | wc -l` → 0 (hoje 3). Em Dispositivos e Violações sem dados, o ícone mede no máximo 48 px e o título 16 px.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E064 — Unificar o arredondamento dos cantos em 6, 10 e 12 px

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Fora do login e do 404, 101 cantos usam medidas que o padrão não tem (2, 4, 16 e 20 px) e 138 cartões e linhas de lista usam 12 px, a medida das janelas, em vez de 10 px.
- Usuário percebe: Os quadros têm o mesmo canto em todas as telas; hoje uns são quase retos e outros bem redondos.
- Evidência: `src/pages/Settings.tsx:111` · `src/components/dashboard/chart/ChartWrapper.tsx:25` · `src/components/WelcomeBanner.tsx:32` · `src/components/EmptyState.tsx:37` · `src/components/ui/chart.tsx:186` (101 fora da escala: rounded solto, rounded-xl, rounded-2xl e rounded-[2px]; 138 linhas com borda e rounded-lg)
- Mudança: rounded-xl e rounded-2xl em cartão → rounded-md; em janela, painel e logo da abertura → rounded-lg; rounded-t-xl → rounded-t-lg; rounded sem sufixo e rounded-[2px] → rounded-sm. rounded-lg com borda em cartão, linha de lista e aviso → rounded-md; janelas, menus e painéis soltos ficam em rounded-lg. Login (Auth) e 404 não mudam.
- Arquivos: `src/components/**/*.tsx`, `src/pages/**/*.tsx`
- Aceite: Medidas fora da escala: `grep -rohP '(?<![\w-])rounded(-t)?-(xl|2xl|\[2px\])(?![\w-])|(?<![\w-])rounded(?=[ "\x27\x60])' src --include=*.tsx --exclude=Auth.tsx --exclude=NotFoundPage.tsx --exclude=*.test.tsx | wc -l` → 0 (hoje 101); Cartão e lista com canto de janela: `grep -rnP '(?<![\w-])rounded-lg(?![\w-])' src/pages src/components --include=*.tsx --exclude=*.test.tsx | grep -P '\bborder\b' | grep -vE 'fixed|absolute|bg-popover|shadow-lg|ui/(dialog|alert-dialog|popover|chart|sheet|toast)' | wc -l` → 0 (hoje 138). Em /settings, o quadro de Dispositivos e as linhas dentro dele têm cantos de 10 px (hoje 16 e 12).
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: UsersPage: `flex flex-1 items-center gap-4` = 0 e `flex min-w-0 flex-1 items-center gap-4` = 1

### E065 — Trocar cores soltas pelas do tema em senha, capturas, comentários e feedback

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: São 87 cores fixas, fora do tema, em 7 arquivos: 33 na aprovação de nova senha, 20 nos campos de senha, 18 nas capturas de tela, 8 nos comentários de violação e 8 no feedback.
- Usuário percebe: Etiquetas e avisos ficam legíveis nos temas claro e escuro, e a mesma cor quer dizer a mesma coisa.
- Evidência: `src/components/auth/PasswordResetApprovalPanel.tsx:254` · `src/components/ScreenCapturesCard.tsx:415` · `src/components/auth/PasswordStrengthChecker.tsx:148` · `src/components/ViolationCommentsPanel.tsx:51` · `src/components/ui/Feedback.tsx:222` · NÃO VERIFICADO VISUALMENTE (87 classes de cor fixa em 7 arquivos)
- Mudança: green e emerald → success; yellow, amber e orange → warning; red → destructive; blue → info; purple → accent; gray e slate → muted com text-muted-foreground. Aviso em fundo claro: bg-warning/10 border-warning/20, sem o par dark:. Etiqueta sobre a imagem da captura: cor cheia com o texto -foreground dela; o véu bg-black fica. Severidade nas capturas: crítica destructive, alta warning, média info, baixa muted. Comentários: Aberto destructive, Reconhecido info, Em investigação warning, Resolvido success, Dispensado muted, em /10 com texto da cor. Força da senha: nível em text-foreground, cor só na barra. Feedback: tirar animate-scale-in, que não existe.
- Arquivos: `src/components/auth/PasswordResetApprovalPanel.tsx`, `src/components/auth/PasswordStrengthChecker.tsx`, `src/components/auth/PasswordResetRequestForm.tsx`, `src/pages/ResetPasswordPage.tsx`, `src/components/ScreenCapturesCard.tsx`, `src/components/ViolationCommentsPanel.tsx`, `src/components/ui/Feedback.tsx`
- Aceite: Cores fixas: `grep -ohP '(?<![\w-])(bg|text|border|from|to|via|fill|stroke|ring|ring-offset)-(red|orange|amber|yellow|green|emerald|blue|sky|purple|gray|slate)-[0-9]{2,3}' src/components/auth/PasswordResetApprovalPanel.tsx src/components/auth/PasswordStrengthChecker.tsx src/components/auth/PasswordResetRequestForm.tsx src/pages/ResetPasswordPage.tsx src/components/ScreenCapturesCard.tsx src/components/ViolationCommentsPanel.tsx src/components/ui/Feedback.tsx | wc -l` → 0 (hoje 87); Animação inexistente: `rg -n 'animate-scale-in' src/components/ui/Feedback.tsx | wc -l` → 0 (hoje 1). No tema escuro, o quadro de pedidos pendentes de senha e as etiquetas das capturas têm contraste de texto de pelo menos 4,5:1.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E039
- Status: [x]

### E066 — Trocar o resto das cores soltas pelas do tema em análises, ponto, segurança e administração

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Restam 118 cores fixas em 29 arquivos, mais 7 linhas com código de cor escrito à mão e um gráfico com 5 cores que não querem dizer nada; no tema escuro várias perdem contraste.
- Usuário percebe: Verde, amarelo, vermelho e azul passam a ser os mesmos em todas as telas e a ler bem nos dois temas.
- Evidência: `src/pages/AIAnalysisPage.tsx:26` · `src/components/ui/TrendIndicators.tsx:209` · `src/pages/admin/EdgeFunctionDashboard.tsx:127` · `src/lib/uebaLevels.ts:40` · `src/components/ViolationsByEmployeeChart.tsx:19` (118 classes em 29 arquivos, 7 linhas com código de cor e 5 cores no gráfico por funcionário)
- Mudança: green e emerald → success; amber, yellow e orange → warning; red → destructive; blue e sky → info; purple → accent; gray → muted; fundo em /10, borda em /20 a /40, sem o par dark: que sobra. Badge com bg-orange-500 → variant="warning". Nível de risco: alto → warning, médio → info, e a linha de corte e o gráfico de risco seguem as mesmas cores. Códigos: #8884d8 → colors.primary; #82ca9d e o verde de tendência → colors.info e success; #ef4444 → destructive; #f97316 → colors.warning; #94a3b8 e #9ca3af → hsl(var(--muted-foreground)). Gráfico de violações por funcionário: uma cor só, colors.destructive. Previsão: variação em text-foreground, com a seta dizendo a direção.
- Arquivos: `src/pages/AIAnalysisPage.tsx`, `src/components/ui/TrendIndicators.tsx`, `src/pages/TrendForecastPage.tsx`, `src/pages/admin/ComplianceFrameworksPage.tsx`, `src/pages/InternetAccessPage.tsx`, `src/hooks/useGamification.ts`, `src/pages/GamificationPage.tsx`, `src/components/ProductivityCard.tsx`, `src/components/EmployeeViolationsRanking.tsx`, `src/pages/FontesSincronizacaoPage.tsx`, `src/pages/admin/SsoSettingsPage.tsx`, `src/pages/admin/ScreenCapturePrivacyPage.tsx`, `src/components/security/SecurityPostureCard.tsx`, `src/components/security/IPWhitelistManager.tsx`, `src/pages/HoursTrackingPage.tsx`, `src/pages/WorkSchedulesPage.tsx`, `src/lib/uebaLevels.ts`, `src/pages/admin/ProcessMiningPage.tsx`, `src/pages/admin/DisasterRecoveryPage.tsx`, `src/pages/ApiDocsPage.tsx`, `src/components/map/OsmMap.tsx`, `src/pages/admin/EdgeFunctionDashboard.tsx`, `src/pages/EmployeeDetailPage.tsx`, `src/pages/DepartmentDetailPage.tsx`, `src/components/geofence/GeofencePositionCheck.tsx`, `src/components/KeystrokeActivityCard.tsx`, `src/components/AlertSettingsPanel.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx`, `src/components/ui/RichTextEditor.tsx`, `src/components/ViolationsByEmployeeChart.tsx`, `src/pages/admin/SentimentPage.tsx`, `src/hooks/useCollaborationSentiment.ts`
- Aceite: Cores fixas: `grep -ohP '(?<![\w-])(bg|text|border|from|to|via|fill|stroke|ring|ring-offset)-(red|orange|amber|yellow|green|emerald|blue|sky|purple|gray|slate)-[0-9]{2,3}' src/pages/admin/SentimentPage.tsx src/hooks/useCollaborationSentiment.ts src/pages/AIAnalysisPage.tsx src/components/ui/TrendIndicators.tsx src/pages/TrendForecastPage.tsx src/pages/admin/ComplianceFrameworksPage.tsx src/pages/InternetAccessPage.tsx src/hooks/useGamification.ts src/pages/GamificationPage.tsx src/components/ProductivityCard.tsx src/components/EmployeeViolationsRanking.tsx src/pages/FontesSincronizacaoPage.tsx src/pages/admin/SsoSettingsPage.tsx src/pages/admin/ScreenCapturePrivacyPage.tsx src/components/security/SecurityPostureCard.tsx src/components/security/IPWhitelistManager.tsx src/pages/HoursTrackingPage.tsx src/pages/WorkSchedulesPage.tsx src/lib/uebaLevels.ts src/pages/admin/ProcessMiningPage.tsx src/pages/admin/DisasterRecoveryPage.tsx src/pages/ApiDocsPage.tsx src/components/map/OsmMap.tsx src/pages/admin/EdgeFunctionDashboard.tsx src/pages/EmployeeDetailPage.tsx src/pages/DepartmentDetailPage.tsx src/components/geofence/GeofencePositionCheck.tsx src/components/KeystrokeActivityCard.tsx src/components/AlertSettingsPanel.tsx | wc -l` → 0 (hoje 118); Códigos de cor: `grep -nE '#(8884d8|82ca9d|f97316|94a3b8|9ca3af|22c55e|ef4444)' src/pages/admin/EdgeFunctionDashboard.tsx src/pages/admin/ueba/UEBADashboardPage.tsx src/pages/admin/ueba/EmployeeRiskProfilePage.tsx src/pages/HoursTrackingPage.tsx src/components/ui/RichTextEditor.tsx src/components/ui/TrendIndicators.tsx | wc -l` → 0 (hoje 7); Gráfico com 5 cores: `rg -n '^  "hsl\([0-9]' src/components/ViolationsByEmployeeChart.tsx | wc -l` → 0 (hoje 5). No tema escuro, os 4 níveis de risco têm 4 cores diferentes, sempre com texto e ícone, e as etiquetas da Análise com IA são legíveis.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E039
- Status: [x]

## Onda 5 — Telas das tarefas frequentes (22 etapas)

### E067 — Trocar "Acesso Bloqueado" por um convite ao aceite e explicar o botão da foto parado

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O aceite de todo dia aparece como erro, com 3 sinais de bloqueio (título, cartão vermelho e cadeado), e o botão da foto fica parado sem dizer que espera a localização.
- Usuário percebe: Quem entra de manhã entende que só precisa confirmar a política, e sabe por que o botão da foto ainda não funciona.
- Evidência: `src/components/PolicyGate.tsx:104` · `src/components/PolicyGate.tsx:98` · `src/components/PolicyGate.tsx:102` · `src/components/PolicyAcknowledgmentDialog.tsx:418` · `src/components/PolicyAcknowledgmentDialog.tsx:370` · NÃO VERIFICADO VISUALMENTE (3 sinais de bloqueio na tela de aceite; 1 botão parado sem motivo; 1 botão de 12 px sem nome)
- Mudança: Título "Acesso Bloqueado" → "Confirme a política de hoje para entrar"; cartão border-destructive/50 bg-destructive/5 → Card padrão, sem cor; cadeado vermelho → ShieldCheck em text-primary sobre bg-primary/10; "Confirmação Obrigatória" → "Vamos pedir uma foto e sua localização". Botão da foto: sem localização e sem erro → texto "Aguardando localização…"; com localização → "Capturar Foto". Localização negada: ícone sem nome → botão outline de 36 px "Tentar de novo", com o texto "Libere a localização no navegador e tente de novo" acima. O botão da foto continua travado sem localização: a regra não muda.
- Arquivos: `src/components/PolicyGate.tsx`, `src/components/PolicyAcknowledgmentDialog.tsx`, `src/test/policy-gate.test.tsx`
- Aceite: `grep -cE 'Acesso Bloqueado|bg-destructive/5|<Lock ' src/components/PolicyGate.tsx` deve dar 0 (hoje 3); `grep -c 'Aguardando localização' src/components/PolicyAcknowledgmentDialog.tsx` deve dar 1 ou mais (hoje 0); `grep -c 'Tentar de novo' src/components/PolicyAcknowledgmentDialog.tsx` deve dar 1 ou mais (hoje 0). Sem o aceite do dia, a tela mostra o convite sem vermelho; negando a localização, aparecem o motivo e o botão com texto.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E068 — Fazer caber 8 folhas na primeira tela de Folhas de Ponto

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A 1366×768 cabem 6 folhas: a primeira linha começa em 409 px e o botão Aprovar, de 36 px, deixa a linha pendente mais alta que as outras.
- Usuário percebe: Para aprovar as folhas do mês, 8 aparecem de uma vez, sem rolar a cada três.
- Evidência: `src/pages/TimesheetsPage.tsx:135` · `src/pages/TimesheetsPage.tsx:201` · `src/pages/TimesheetsPage.tsx:206` · `src/pages/TimesheetsPage.tsx:212` (6 linhas visíveis em 1366×768 (medido); 1 botão por linha pendente)
- Mudança: Botão Aprovar size="sm" → size="xs" (32 px, E054), com a célula da ação em py-1, para a linha ficar em 40 px; busca de 40 → 36 px com inputSize="sm" (E055) e seletor de período de 40 → 36 px (h-9); nome em max-w-[220px] truncate com title; horas com tabular-nums; h1 text-3xl → PageHeader (text-2xl), se a E020 ainda não tiver trocado. A altura das demais células vem da tabela base (E051): não repetir aqui.
- Arquivos: `src/pages/TimesheetsPage.tsx`
- Aceite: `grep -c 'text-3xl' src/pages/TimesheetsPage.tsx` deve dar 0 (hoje 1); `grep -c 'tabular-nums' src/pages/TimesheetsPage.tsx` deve dar 1 ou mais (hoje 0). A 1366×768 aparecem pelo menos 8 folhas inteiras, e a linha com Aprovar tem a mesma altura das outras.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E020, E051, E054, E055
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: GamificationPage: `flex items-center gap-4 p-4` = 0, linha do ranking com `gap-x-4 gap-y-3 sm:flex-nowrap`

### E069 — Trazer os indicadores do Dashboard para a primeira tela

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 o número do primeiro indicador só aparece em y=714, porque antes vêm a saudação (89 px) e o quadro "Comece em 4 passos" (381 px).
- Usuário percebe: Ao abrir o sistema, os quatro números do dia aparecem sem rolar a tela.
- Evidência: `src/components/onboarding/OnboardingChecklist.tsx:71` · `src/components/onboarding/OnboardingChecklist.tsx:87` · `src/components/WelcomeBanner.tsx:32` · `src/pages/DashboardPage.tsx:181` · `src/components/dashboard/PresentationMode.tsx:81` (Título da página em y=587; número do 1º indicador em y=714; 3 botões do topo com 44 px)
- Mudança: Passos: ol space-y-2 → grid gap-2 sm:grid-cols-2 xl:grid-cols-4; item p-3 → p-2; descrição escondida em xl e mantida no title; "Ir" vira botão só de seta de 32 px (o aria-label já existe); barra de progresso na linha do título, em text-base (381 → cerca de 130 px). Saudação: p-5 → p-3 e ícone w-12 h-12 → w-9 h-9 (89 → cerca de 60 px). Botões do topo: min-h-11 min-w-11 → 36 px a partir de sm (min-h-11 sm:min-h-9), mantendo 44 px no celular.
- Arquivos: `src/components/onboarding/OnboardingChecklist.tsx`, `src/components/WelcomeBanner.tsx`, `src/pages/DashboardPage.tsx`, `src/components/dashboard/PresentationMode.tsx`
- Aceite: `grep -cE '<ol className="space-y-2">|border p-3' src/components/onboarding/OnboardingChecklist.tsx` deve dar 0 (hoje 2); `grep -c 'to-transparent p-5' src/components/WelcomeBanner.tsx` deve dar 0 (hoje 1). Em /dashboard a 1366×768, com os passos abertos: título da página em y ≤ 340 e os 4 números em y ≤ 500; no celular os botões do topo seguem com 44 px.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E057
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: DashboardPage: `<div className="flex items-center gap-2">` = 0 e `flex flex-wrap items-center gap-2` = 1

### E070 — Mostrar 8 funcionários na primeira tela e recolher os gráficos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 aparece 0 funcionário: a primeira linha começa em 724 px, depois dos indicadores (104 px) e dos gráficos (277 px), e cada linha tem cerca de 72 px.
- Usuário percebe: A pessoa abre a tela e já vê os funcionários. Os gráficos ficam a um clique.
- Evidência: `src/components/employees/EmployeeStatsCards.tsx:15` · `src/pages/EmployeesPage.tsx:149` · `src/components/employees/EmployeeTable.tsx:302` · `src/components/employees/EmployeeTable.tsx:329` · `src/components/employees/EmployeeFilters.tsx:49` (0 linhas visíveis em 1366×768 e 4 em 1920 (medido))
- Mudança: Gráficos entre os indicadores e os filtros → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos" de 36 px na linha dos filtros; o conteúdo abre entre os filtros e a lista. Indicadores: StatCard na forma compact, criada na E057, em uma faixa de até 72 px. Filtros: gap-4 → gap-2 e campos de 36 px. Tabela: linha h-16 → h-10 e cabeçalho h-12 → h-10; nome com cargo e e-mail com telefone seguem em duas linhas, em leading-4 e célula py-1, com avatar h-7 w-7; na lista com mais de 50 pessoas, rowHeight 64 → 40. Baixar Excel com 36 px (size="sm"), igual a Adicionar.
- Arquivos: `src/pages/EmployeesPage.tsx`, `src/components/employees/EmployeeStatsCards.tsx`, `src/components/employees/EmployeeFilters.tsx`, `src/components/employees/EmployeeTable.tsx`, `src/pages/__tests__/Employees.test.tsx`
- Aceite: `grep -c '<CollapsibleTrigger' src/pages/EmployeesPage.tsx` deve dar 1 ou mais (hoje 0); `grep -cE 'className="h-16"|rowHeight=\{64\}' src/components/employees/EmployeeTable.tsx` deve dar 0 (hoje 2). Em /employees a 1366×768 aparecem 8 funcionários ou mais, inteiros, com 20 e com 60 cadastrados; o botão Gráficos abre e fecha os dois gráficos.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E051, E057
- Status: [x]

### E071 — Mostrar 8 alertas na primeira tela e recolher os gráficos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 só 2 alertas aparecem inteiros: os dois gráficos ocupam 260 px antes da lista e cada alerta gasta 118 px.
- Usuário percebe: Quem entra para reconhecer alertas vê 8 de uma vez. Os gráficos ficam a um clique.
- Evidência: `src/pages/AlertsPage.tsx:78` · `src/pages/AlertsPage.tsx:97` · `src/components/AlertList.tsx:33` · `src/components/AlertList.tsx:37` · `src/components/AlertList.tsx:48` (2 alertas inteiros em 1366×768 (medido); 118 px por alerta)
- Mudança: Gráficos → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos" de 36 px na linha dos filtros. Lista: space-y-4 de blocos soltos → um só Card com divide-y; alerta p-4 → px-4 py-2, com a data na linha do título (à direita) e a mensagem em uma linha truncate com title (118 → cerca de 56 px). Botão de reconhecer com 32 px e variant outline, porque se repete em toda linha.
- Arquivos: `src/pages/AlertsPage.tsx`, `src/components/AlertList.tsx`
- Aceite: `grep -c '<CollapsibleTrigger' src/pages/AlertsPage.tsx` deve dar 1 ou mais (hoje 0); `grep -cE 'space-y-4|p-4 bg-card' src/components/AlertList.tsx` deve dar 0 (hoje 2). Em 1366×768 aparecem pelo menos 8 alertas inteiros; o botão Gráficos abre e fecha os dois gráficos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051, E054
- Status: [x]

### E072 — Trazer a lista de violações para a primeira tela

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 nenhuma violação aparece inteira: a primeira começa em y=723, depois de indicadores (114 px) e gráficos (239 px), e cada linha ocupa 89 px.
- Usuário percebe: Quem entra para tratar violações já vê a lista ao abrir. Os gráficos ficam a um clique.
- Evidência: `src/pages/ViolationsPage.tsx:230` · `src/pages/ViolationsPage.tsx:319` · `src/pages/ViolationsPage.tsx:367` (0 violações inteiras em 1366×768 (medido); 4 números de 28 px)
- Mudança: space-y-6 p-6 → space-y-6 (tela e esqueleto). Indicadores: pt-6 e text-3xl → faixa p-3 com ícone, número text-2xl tabular-nums e legenda lado a lado (114 → até 72 px). Gráficos → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos" na linha dos filtros. "Selecionar todas" e as ações em lote → na linha dos filtros. Lista: cartões soltos → um só Card com divide-y; linha p-4 → px-4 py-2, com a data na linha do nome (89 → cerca de 58 px). Baixar Excel com a mesma altura de Exportar PDF.
- Arquivos: `src/pages/ViolationsPage.tsx`, `src/pages/__tests__/Violations.test.tsx`
- Aceite: `grep -cE 'text-3xl|space-y-6 p-6' src/pages/ViolationsPage.tsx` deve dar 0 (hoje 6); `grep -c '<CollapsibleTrigger' src/pages/ViolationsPage.tsx` deve dar 1 ou mais (hoje 0). Em 1366×768 aparecem pelo menos 7 violações inteiras.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E018, E051
- Status: [x]

### E073 — Ocupar a coluna vazia da violação e subir as ações com um só botão principal

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A coluna da direita fica vazia (394 px em 1366 e 583 px em 1920, 34% da tela) e os 4 botões de decisão só aparecem em y≈1113, abaixo da captura.
- Usuário percebe: Quem analisa a violação encontra os botões no topo, com um só Voltar e sem metade da tela em branco.
- Evidência: `src/pages/ViolationDetailPage.tsx:73` · `src/pages/ViolationDetailPage.tsx:75` · `src/pages/ViolationDetailPage.tsx:100` · `src/pages/ViolationDetailPage.tsx:155` · `src/pages/ViolationDetailPage.tsx:239` (34% da tela vazia; 4 botões fora da 1ª tela; 2 botões Voltar; 2 títulos iguais)
- Mudança: Comentários e Histórico de ações → terceira coluna, que já está reservada na grade (gap-6 → gap-4). Bloco de 4 botões → actions do PageHeader, com 36 px e flex-wrap, só quando a violação carregou; Reconhecer é o único principal e Contestar fica sempre outline. Apagar o Voltar manual (o PageHeader já tem um). Título repetido do cartão → "Evidência" em text-base. Captura max-h-[420px] → max-h-[320px]. space-y-6 p-6 → space-y-6.
- Arquivos: `src/pages/ViolationDetailPage.tsx`
- Aceite: `grep -cE 'space-y-6 p-6|navigate\(-1\)|max-h-\[420px\]' src/pages/ViolationDetailPage.tsx` deve dar 0 (hoje 3); `grep -c 'dispute_status ? "outline" : "default"' src/pages/ViolationDetailPage.tsx` deve dar 0 (hoje 1). Em 1366×768 os botões de decisão ficam acima de y=250, há um só Voltar e a coluna da direita mostra comentários e histórico; no celular tudo fica em uma coluna.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E074 — Subir a tabela de Atividades, recolher gráficos e mostrar data e funcionário

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 nenhum registro aparece (o primeiro está em y=1152), e a tabela mostra só a hora, sem o dia e sem o nome do funcionário.
- Usuário percebe: Os registros aparecem ao abrir a tela, e dá para saber de quem e de que dia é cada linha.
- Evidência: `src/pages/ActivitiesPage.tsx:69` · `src/pages/ActivitiesPage.tsx:88` · `src/components/ActivityTable.tsx:16` · `src/components/ActivityTable.tsx:46` · `src/hooks/useActivities.ts:31` (0 linhas visíveis; 362 px de gráficos, 263 px de mapas e 138 px de anomalias antes da tabela)
- Mudança: Gráficos, mapas de calor e anomalias → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos e anomalias" de 36 px na linha dos filtros; grades gap-6 → gap-4. Tabela: HH:mm → dd/MM/yyyy HH:mm; coluna Title, que repete o nome do aplicativo, → coluna "Funcionário", com o nome que já vem no registro (a.employeeId), truncate e title; duração text-right tabular-nums. Baixar Excel com 36 px.
- Arquivos: `src/pages/ActivitiesPage.tsx`, `src/components/ActivityTable.tsx`, `src/pages/__tests__/Activities.test.tsx`
- Aceite: `grep -c '<CollapsibleTrigger' src/pages/ActivitiesPage.tsx` deve dar 1 ou mais (hoje 0); `grep -c "'HH:mm'" src/components/ActivityTable.tsx` deve dar 0 (hoje 1); `grep -c 'a.employeeId' src/components/ActivityTable.tsx` deve dar 1 ou mais (hoje 0). Em 1366×768 aparecem pelo menos 8 registros inteiros, cada um com data, hora e funcionário; o botão abre e fecha gráficos, mapas e anomalias.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051
- Status: [x]

### E075 — Trazer os funcionários do Monitoramento para a primeira tela e recolher os gráficos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 o primeiro funcionário aparece em y≈913, fora da tela, depois de indicadores (94 px), painel do leitor de imagens (243 px) e gráficos (259 px).
- Usuário percebe: Quem abre o tempo real chega antes às pessoas, e não ao desempenho do leitor de imagens.
- Evidência: `src/pages/MonitoringPage.tsx:130` · `src/pages/MonitoringPage.tsx:137` · `src/pages/MonitoringPage.tsx:144` · `src/pages/MonitoringPage.tsx:169` · `src/pages/MonitoringPage.tsx:300` (596 px de blocos antes da lista; 7 cartões de indicador com ícone empilhado)
- Mudança: Indicadores: pt-4 text-center → flex items-center gap-3 p-3, com número e legenda ao lado do ícone e tabular-nums (94 → até 72 px). Painel do leitor de imagens e os dois gráficos → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos" de 36 px na linha dos filtros. Filtros gap-4 → gap-2 e campos de 36 px. Seção de equipe sem mt-8. Textos text-xl da ficha lateral → text-lg.
- Arquivos: `src/pages/MonitoringPage.tsx`, `src/pages/__tests__/Monitoring.test.tsx`
- Aceite: `grep -cE 'pt-4 text-center|text-xl|mt-8' src/pages/MonitoringPage.tsx` deve dar 0 (hoje 9); `grep -c '<CollapsibleTrigger' src/pages/MonitoringPage.tsx` deve dar 1 ou mais (hoje 0). Em 1366×768 o primeiro cartão de funcionário começa em y ≤ 360 (hoje cerca de 913); o botão Gráficos abre e fecha o painel do leitor e os dois gráficos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E049
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: `Reda??es` e `S? alerta` = 0 ocorrencias em src

### E076 — Mostrar 8 dispositivos na primeira tela e recolher os gráficos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 cabe 1 dos 24 dispositivos: a lista começa em y≈646, depois de indicadores (94 px) e gráficos (259 px), e cada item tem 79 px.
- Usuário percebe: Dá para comparar vários aparelhos de uma vez, sem rolar a cada consulta.
- Evidência: `src/pages/DevicesPage.tsx:155` · `src/pages/DevicesPage.tsx:191` · `src/pages/DevicesPage.tsx:277` · `src/pages/DevicesPage.tsx:366` · `src/pages/DevicesPage.tsx:387` (1 de 24 dispositivos visível em 1366×768 (medido); 4 indicadores e 3 gráficos antes da lista)
- Mudança: Indicadores: pt-4 text-center → flex items-center gap-3 p-3, número e legenda ao lado do ícone, tabular-nums (94 → até 72 px). Três gráficos → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos" de 36 px na linha dos filtros. Filtros gap-4 → gap-2 e campos de 36 px. Linha p-4 → px-4 py-2, nome em leading-5 e dados em text-xs na segunda linha (79 → até 53 px). Desenho 👤 no texto → ícone User de 12 px. Menu da linha size="icon" → size="icon-sm" com aria-label "Ações do dispositivo".
- Arquivos: `src/pages/DevicesPage.tsx`, `src/pages/__tests__/Devices.test.tsx`
- Aceite: `grep -cE 'pt-4 text-center|justify-between p-4|👤' src/pages/DevicesPage.tsx` deve dar 0 (hoje 6); `grep -c '<CollapsibleTrigger' src/pages/DevicesPage.tsx` deve dar 1 ou mais (hoje 0). Em 1366×768 aparecem pelo menos 8 dispositivos inteiros; o botão Gráficos abre e fecha os três gráficos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: heatmaps.tsx sem nenhuma cor solta `bg/text/border/fill/ring-<cor>-NNN` (0)

### E077 — Identificar cada captura e pôr os filtros em uma linha, com Todos e Limpar filtros

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Nenhuma das 24 miniaturas mostra de quem é nem a hora, a data ocupa sozinha uma segunda linha de filtros e não há como voltar a ver todos os funcionários.
- Usuário percebe: Acha-se a captura certa pelo nome e horário, sem abrir uma por uma. E dá para desfazer o filtro sem recarregar a página.
- Evidência: `src/components/ui/ImageGallery.tsx:61` · `src/components/ui/ImageGallery.tsx:29` · `src/pages/ScreenshotsPage.tsx:56` · `src/pages/ScreenshotsPage.tsx:92` · `src/pages/ScreenshotsPage.tsx:102` (24 de 24 miniaturas sem nome; 0 botões de limpar; 4 colunas fixas, com miniatura de 62 px no celular)
- Mudança: Miniatura: aspect-square → aspect-video, com faixa embaixo mostrando image.title (text-xs truncate bg-black/60 text-white px-2 py-1); título HH:mm → dd/MM/yyyy HH:mm. Colunas: grid-cols-4 → grid-cols-2 md:grid-cols-3 lg:grid-cols-4, também no esqueleto. Filtros na mesma linha: DatePicker de largura total → w-full sm:w-[220px] e campos de 36 px. Lista de funcionários ganha a primeira opção "Todos os funcionários"; botão ghost "Limpar filtros" aparece quando há busca, funcionário ou data. Botão ativo de grade ou lista: default → secondary.
- Arquivos: `src/components/ui/ImageGallery.tsx`, `src/pages/ScreenshotsPage.tsx`
- Aceite: `grep -c 'aspect-square' src/components/ui/ImageGallery.tsx` deve dar 0 (hoje 1); `grep -c '{image.title}' src/components/ui/ImageGallery.tsx` deve dar 1 ou mais (hoje 0); `grep -c 'Todos os funcionários' src/pages/ScreenshotsPage.tsx` deve dar 1 ou mais (hoje 0); `grep -c 'Limpar filtros' src/pages/ScreenshotsPage.tsx` deve dar 1 ou mais (hoje 0). Em 1366 px, busca, funcionário e data ficam na mesma linha; cada miniatura traz nome, data e hora; Limpar filtros volta às 24 capturas; no celular são 2 colunas.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: sem `flex justify-center gap-3/4` em Violacoes, Gamificacao e Funcionarios (0); legenda com `flex-wrap`

### E078 — Trazer a tabela de Assiduidade para a primeira tela e recolher os gráficos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 aparecem 0 linhas: a primeira começa em 730 px, depois dos indicadores (92 px) e dos gráficos (278 px).
- Usuário percebe: Você abre a tela para ver quem faltou e já vê os nomes. Os gráficos ficam a um clique.
- Evidência: `src/pages/AttendancePage.tsx:176` · `src/pages/AttendancePage.tsx:182` · `src/pages/AttendancePage.tsx:190` · `src/pages/AttendancePage.tsx:213` · `src/pages/AttendancePage.tsx:238` (0 linhas visíveis em 1366×768 (medido); 6 indicadores e 3 gráficos antes da tabela)
- Mudança: Indicadores: p-4 text-center → flex items-center gap-3 p-3, com número e legenda ao lado do ícone; número truncate tabular-nums com title, para Horas Extra não sair do cartão (92 → até 72 px). Três gráficos → dentro de Collapsible, fechado ao abrir, com o botão outline "Gráficos" de 36 px na linha dos filtros. Filtros gap-4 → gap-2 e campos de 36 px. A altura da linha vem da tabela base (E051).
- Arquivos: `src/pages/AttendancePage.tsx`
- Aceite: `grep -c 'p-4 text-center' src/pages/AttendancePage.tsx` deve dar 0 (hoje 6); `grep -c '<CollapsibleTrigger' src/pages/AttendancePage.tsx` deve dar 1 ou mais (hoje 0). Em 1366×768 aparecem pelo menos 8 linhas inteiras; nenhum número sai do cartão; o botão Gráficos abre e fecha os três gráficos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: 6 telas com `flex-col gap-3 sm:flex-row`; `className="flex gap-2"` e `w-[220px]` fora das telas alvo

### E079 — Abrir Projetos com o primeiro já escolhido, sem área vazia ao lado

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Sem projeto escolhido, sobra um buraco de 744×408 px em 1366 (38% da tela) e de 1104×720 px em 1920, e o pedido para escolher aparece duas vezes.
- Usuário percebe: Você abre Projetos e já vê as tarefas do primeiro, em vez de meia tela vazia.
- Evidência: `src/pages/ProjectsPage.tsx:75` · `src/pages/ProjectsPage.tsx:376` · `src/pages/ProjectsPage.tsx:443` · `src/pages/ProjectsPage.tsx:518` · `src/pages/ProjectsPage.tsx:362` (38% da tela vazia em 1366 e 46% em 1920; 2 avisos iguais)
- Mudança: Usar o projeto escolhido ou, na falta dele, o primeiro da lista filtrada (projetoAtivo = selectedProject ?? filteredProjects[0]?.id ?? null) no destaque, na busca de tarefas (enabled: !!projetoAtivo) e em Nova Tarefa, com o filtro da lista calculado antes da busca de tarefas; clicar no projeto aberto não desmarca mais. Coluna de tarefas com lg:sticky lg:top-4 lg:self-start. Título "— Selecione um projeto" → só "Tarefas"; aviso → "Crie ou escolha um projeto para ver as tarefas", só quando não há projeto. Grade gap-6 → gap-4; nome do projeto em text-sm.
- Arquivos: `src/pages/ProjectsPage.tsx`
- Aceite: `grep -cE '— Selecione um projeto|projeto à esquerda' src/pages/ProjectsPage.tsx` deve dar 0 (hoje 2); `grep -c 'isSelected ? null' src/pages/ProjectsPage.tsx` deve dar 0 (hoje 1); `grep -c 'lg:sticky' src/pages/ProjectsPage.tsx` deve dar 1 ou mais (hoje 0). Ao abrir em 1366 e 1920 px, a coluna da direita mostra as tarefas do primeiro projeto e acompanha a rolagem; sem nenhum projeto, o aviso aparece uma única vez.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: ComplianceFrameworksPage: `<TabsList className="flex-wrap">` = 0 e a nova TabsList com `overflow-x-auto sm:flex-wrap` = 1

### E080 — Passar de 3 para 8 ocorrências visíveis nos alertas de cerca geográfica

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 cabem 3 linhas: a primeira começa em 526 px, depois de indicadores (86 px) e filtros (121 px), e cada linha mede 73 px por causa do botão do mapa.
- Usuário percebe: As ocorrências do dia aparecem 8 por tela, sem rolar a cada três linhas.
- Evidência: `src/pages/GeofenceViolationsPage.tsx:65` · `src/pages/GeofenceViolationsPage.tsx:86` · `src/pages/GeofenceViolationsPage.tsx:118` · `src/pages/GeofenceViolationsPage.tsx:199` · `src/pages/GeofenceViolationsPage.tsx:218` (3 linhas visíveis em 1366×768 (medido); com texto longo a linha chega a 200 px)
- Mudança: p-6 space-y-6 → space-y-6. Indicadores: pt-6 e text-3xl mt-2 → faixa p-3 com ícone, número text-2xl tabular-nums e legenda lado a lado (86 → até 72 px). Cartão "Filtros Avançados" → uma linha de filtros sem cartão nem título, campos de 36 px e rótulo no aria-label. Botão do mapa size="icon" → size="icon-sm" com aria-label e célula py-1. Funcionário e dispositivo truncate max-w-[200px] com title. Distância text-right tabular-nums, sem selo. A altura das demais células vem da tabela base (E051).
- Arquivos: `src/pages/GeofenceViolationsPage.tsx`
- Aceite: `grep -cE 'p-6 space-y-6|text-3xl|Filtros Avançados|size="icon"' src/pages/GeofenceViolationsPage.tsx` deve dar 0 (hoje 6). Em 1366×768 aparecem pelo menos 8 linhas de até 41 px, também com nomes e endereços longos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051
- Status: [x]

### E081 — Passar de 4 para 8 pessoas visíveis em Tempo de Foco, sem vermelho em toda linha

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 cabem 4 linhas: a primeira começa em 506 px, depois de margem extra (24 px), filtros (62 px), indicadores (77 px) e cabeçalho do cartão (cerca de 75 px).
- Usuário percebe: Dá para comparar 8 pessoas de uma vez, e o vermelho marca só quem precisa de atenção.
- Evidência: `src/pages/admin/FocusTimePage.tsx:78` · `src/pages/admin/FocusTimePage.tsx:80` · `src/pages/admin/FocusTimePage.tsx:173` · `src/pages/admin/FocusTimePage.tsx:224` (4 linhas visíveis em 1366×768 (medido); 6 colunas de número alinhadas à esquerda)
- Mudança: space-y-6 p-6 → space-y-6 e h1 manual → PageHeader. Filtros: rótulo em cima → rótulo ao lado do campo, na mesma linha, com 36 px (62 → 36 px). Indicadores numa faixa p-3 de até 72 px, com tabular-nums. Cabeçalho do cartão em uma linha: título text-base e, à direita, "Clique em uma linha para ver os blocos do dia". As 6 colunas de número text-right tabular-nums. Interrupções: selo vermelho acima de 5 → texto comum. A altura da linha vem da tabela base (E051).
- Arquivos: `src/pages/admin/FocusTimePage.tsx`
- Aceite: `grep -cE 'space-y-6 p-6|<h1' src/pages/admin/FocusTimePage.tsx` deve dar 0 (hoje 2); `grep -c 'r.interruptions > 5' src/pages/admin/FocusTimePage.tsx` deve dar 0 (hoje 1); `grep -c 'tabular-nums' src/pages/admin/FocusTimePage.tsx` deve dar 1 ou mais (hoje 0). Em 1366×768 aparecem pelo menos 8 pessoas; os números ficam alinhados à direita e nenhuma linha tem selo vermelho.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: zero `<AlertDialogAction ... bg-destructive` escrito a mao em src

### E082 — Unir os filtros da Análise de produtividade e tirar o ranking repetido

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A tela tem 3.030 px em 1366 (mais de 4 telas), com duas barras de filtro que repetem o período, o ranking duas vezes e o maior texto (48 px) só em y≈870.
- Usuário percebe: O gestor vê a produtividade da equipe logo ao abrir, sem o mesmo ranking duas vezes.
- Evidência: `src/pages/AnalyticsProductivityPage.tsx:155` · `src/pages/AnalyticsProductivityPage.tsx:228` · `src/pages/AnalyticsProductivityPage.tsx:246` · `src/components/productivity/ProductivityScoreCard.tsx:58` · `src/components/productivity/WeeklyTrendCard.tsx:121` (2 barras de filtro; 2 rankings; 3 textos grandes (28 a 48 px); página de 3.030 px)
- Mudança: Duas barras → uma só linha: atalhos de período, Funcionário (w-48), Dispositivo (w-40), Salvar filtro, Limpar e Exportar PDF, todos com 36 px e rótulo no aria-label; sair o Select Período, que oferece os mesmos 4 prazos dos atalhos. Ranking: tirar o de 5 pessoas e manter o de 10; no lugar dele, ao lado de Tendência, entra o Score. Rosca em largura total e, sem dados, height 280 → 120. Tamanhos: Score text-5xl → text-2xl; Tendência segue text-3xl, como número principal; período anterior text-2xl → text-base; Métricas text-3xl → text-2xl; Por Departamento text-xl → text-lg; todos com tabular-nums.
- Arquivos: `src/pages/AnalyticsProductivityPage.tsx`, `src/components/productivity/ProductivityScoreCard.tsx`, `src/components/productivity/WeeklyTrendCard.tsx`, `src/components/productivity/ProductivityCategoryDonut.tsx`
- Aceite: `grep -c '<WeeklyRankingCard' src/pages/AnalyticsProductivityPage.tsx` deve dar 1 (hoje 2); `grep -c 'prod-range' src/pages/AnalyticsProductivityPage.tsx` deve dar 0 (hoje 2); `cat src/pages/AnalyticsProductivityPage.tsx src/components/productivity/ProductivityScoreCard.tsx src/components/productivity/WeeklyTrendCard.tsx | grep -cE 'text-(3xl|5xl)'` deve dar 1 (hoje 3). Em 1366×768, Tendência e Score aparecem inteiros sem rolar e a página fica com até 2.400 px (hoje 3.030); mudar o período pelos atalhos continua atualizando todos os cartões.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E028
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: zero `rounded-xl/2xl/[2px]` fora de Auth e NotFound (medido 8 antes; corretos aqui: cartaо -> rounded-md, logo e janela -> rounded-lg, rounded-t-xl -> rounded-t-lg)

### E083 — Transformar Relatórios em tabela com páginas e trazer o gerador para perto

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Cada relatório ocupa 72 px com um vazio no meio (816×600 px, 61% da área) e o painel do gerador começa em y=1.942 com 24 relatórios e em y=21.814 com 300.
- Usuário percebe: Mais relatórios por tela, e o andamento da geração sem rolar dezenas de telas.
- Evidência: `src/pages/ReportsPage.tsx:49` · `src/pages/ReportsPage.tsx:104` · `src/pages/ReportsPage.tsx:121` · `src/pages/ReportsPage.tsx:142` · `src/components/reports/ReportRunsPanel.tsx:114` (72 px por relatório; 0 paginação; botões do topo com 40 e 36 px)
- Mudança: Cartões soltos → uma Table em Card com as colunas Nome (link para o relatório, truncate com title), Tipo, Criado em (dd/MM/yyyy HH:mm) e Status (selo), linha de 40 px. 20 por página com ui/pagination, visível só acima de 20. Baixar Excel com size="sm", 36 px, igual a Novo Relatório. Gerar agora: default → outline, para ficar um só botão principal na tela.
- Arquivos: `src/pages/ReportsPage.tsx`, `src/components/reports/ReportRunsPanel.tsx`
- Aceite: `grep -c '<TableRow' src/pages/ReportsPage.tsx` deve dar 1 ou mais (hoje 0); `grep -c 'ui/pagination' src/pages/ReportsPage.tsx` deve dar 1 ou mais (hoje 0); `grep -c 'justify-between gap-4 p-4' src/pages/ReportsPage.tsx` deve dar 0 (hoje 1). Em 1366×768 aparecem pelo menos 8 relatórios; o painel do gerador começa em y ≤ 1.300 com 24 e com 300 relatórios; o nome abre o relatório pelo teclado e pelo mouse.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: TimesheetsPage: `text-3xl` = 0 (passou a usar PageHeader) e `tabular-nums` = 3

### E084 — Mostrar mais eventos por tela na auditoria, com linhas de 40 px

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366×768 cabem 5 eventos inteiros: cada linha tem 80 px, a lista tem altura fixa de 600 px com rolagem própria e a página rola mais 580 px por fora.
- Usuário percebe: Você lê o dobro de eventos sem rolar, com uma barra de rolagem só, e o detalhe cortado aparece inteiro ao passar o mouse.
- Evidência: `src/pages/AuditLogPage.tsx:92` · `src/pages/AuditLogPage.tsx:160` · `src/pages/AuditLogPage.tsx:96` · `src/pages/AuditLogPage.tsx:190` · `src/pages/AuditLogPage.tsx:130` (1 tela; linha de 80 px; 580 px de rolagem extra)
- Mudança: Lista: h-[600px] → h-[60dvh] min-h-[320px] lg:h-[calc(100dvh-280px)]. Linha: em lg, tudo em uma fileira (tipo, detalhe, IP, origem, data) com px-4 py-2; abaixo de lg, 2 fileiras. estimateSize 80 → 40, com a altura real medida por linha (E030). Detalhe truncado ganha title. Busca, tipo e abas na mesma linha em lg. Carregamento: tirar p-6.
- Arquivos: `src/pages/AuditLogPage.tsx`
- Aceite: `rg -n 'h-\[600px\]|estimateSize: \(\) => 80|"p-6"' src/pages/AuditLogPage.tsx | wc -l` → 0 (hoje 3). Em /admin/audit a 1366×768: 10 eventos ou mais inteiros na tela, linha de 40 px e a página sem rolagem própria. A 375 px nenhuma linha sobrepõe a outra.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E030, E051
- Status: [x]

### E085 — Usar uma só cor e um só nome para cada severidade em listas, detalhes e gráficos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Padronização
- Problema: A severidade média é azul em 6 mapas do código, amarela em 13 e cinza ou roxa em outros 4, a alta varia entre vermelho, amarelo e laranja, e o nome em português está copiado em 13 arquivos.
- Usuário percebe: A mesma cor quer dizer a mesma gravidade em todas as telas: vermelho é crítica, amarelo é alta, azul é média e cinza é baixa.
- Evidência: `src/components/AlertList.tsx:16` · `src/pages/AlertsPage.tsx:36` · `src/pages/admin/ueba/UEBADashboardPage.tsx:58` · `src/pages/AlertDetailPage.tsx:34` · `src/hooks/useDlpFingerprintsPage.ts:33` (23 mapas de cor, 4 funções de cor e 13 cópias do nome)
- Mudança: Criar src/lib/severity.ts: SEVERITY_LABEL (Crítica, Alta, Média, Baixa), RISK_LABEL (Crítico, Alto, Médio, Baixo, para nível de risco) e SEVERITY_CLASS: crítica bg-destructive/10 text-destructive border-destructive/20; alta warning; média info (mesma receita); baixa bg-muted text-muted-foreground border-border. Gráfico: destructive, warning, info e muted de useChartColors. Mapas e funções locais → importar daqui; etiqueta = Badge variant="outline" com a classe.
- Arquivos: (novo) `src/lib/severity.ts`, `src/components/AIInsightsPanel.tsx`, `src/components/AlertList.tsx`, `src/components/AnomalyDetectionPanel.tsx`, `src/components/Header.tsx`, `src/components/ViolationsBySeverityChart.tsx`, `src/components/ViolationsDrilldownDialog.tsx`, `src/components/dashboard/SecurityPostureCard.tsx`, `src/components/employees/EmployeeViolationsTab.tsx`, `src/components/employees/ForensicTimelineTab.tsx`, `src/components/recordings/RecordingEventTimeline.tsx`, `src/components/security/SecurityAlertsTab.tsx`, `src/components/violations/ViolationDetailDialog.tsx`, `src/components/violations/ViolationTimelineDialog.tsx`, `src/constants/index.ts`, `src/hooks/useDlpFingerprintsPage.ts`, `src/hooks/useMitreMappingPage.ts`, `src/hooks/useSIEMPage.ts`, `src/hooks/useSecurityNotifications.ts`, `src/hooks/useViolationsRealtime.ts`, `src/lib/uebaLevels.ts`, `src/pages/AlertDetailPage.tsx`, `src/pages/AlertsPage.tsx`, `src/pages/ViolationDetailPage.tsx`, `src/pages/ViolationsPage.tsx`, `src/pages/admin/DLPIncidentsPage.tsx`, `src/pages/admin/DLPPoliciesPage.tsx`, `src/pages/admin/DlpFingerprintsPage.tsx`, `src/pages/admin/ViolationRulesPage.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/pages/dashboard/dashboardData.ts`, `src/test/comprehensive-validation.test.ts`, `src/test/mitre-mapping.test.tsx`, `src/utils/violationsPdf.ts`, `src/pages/admin/EdrConsolesPage.tsx`, `src/components/admin/ForensicCasesTab.tsx`
- Aceite: `grep -rnE "medium['\"]?: *(c\.|colors\.|['\"](bg-|warning|yellow|default|secondary))" src --include=*.ts --include=*.tsx | grep -vE 'src/lib/severity.ts|src/pages/ProjectsPage.tsx|src/utils/violationsPdf.ts|/test/' | wc -l` → 0 (hoje 22); `grep -rnE "severity === ['\"]medium['\"](\) return| *$)" src --include=*.ts --include=*.tsx | wc -l` → 0 (hoje 4); `grep -rniE "critical['\"]?[:,] *(label: *)?['\"]cr.{1,2}tic[ao]['\"]" src --include=*.ts --include=*.tsx | grep -vE 'src/lib/severity.ts|SlackFallback|components/security/SecurityPostureCard|useAuditTrail|/test/' | wc -l` → 0 (hoje 13); `ls src/lib/severity.ts 2>/dev/null | wc -l` → >=1 (hoje 0). Alertas, Violações, detalhe de cada uma, Incidentes DLP, Análise de comportamento, Dashboard e sino do topo mostram a mesma cor e o mesmo nome para o mesmo nível, no claro e no escuro.
- Impacto: A · Esforço: G · Risco: M
- Depende de: E039, E066
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: OnboardingChecklist sem `space-y-2`/`border p-3` antigos (0); WelcomeBanner sem `to-transparent p-5`

### E086 — Acertar título, botões e nomes cortados do quadro de Ponto Digital

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O título tem 28 px contra 22 px das outras telas, os 12 botões do quadro têm 28 px de altura e todos usam a cor de ação principal, e o nome cortado não mostra o texto inteiro.
- Usuário percebe: O título fica igual ao das outras telas, o botão é mais fácil de acertar e o nome completo aparece ao passar o mouse.
- Evidência: `src/pages/TimeClockPage.tsx:262` · `src/pages/TimeClockPage.tsx:375` · `src/pages/TimeClockPage.tsx:394` · `src/pages/TimeClockPage.tsx:393` (1 título, 12 botões na tela (150 com lista cheia) e 1 nome sem dica)
- Mudança: h1 text-3xl e frase → <PageHeader title description showBackButton={false}>; botões da linha em size="xs" (32 px; a troca do h-7 é feita na E054); Entrada: variant default → outline com text-primary; Saída: destructive → outline com text-destructive; nome e departamento truncados ganham title.
- Arquivos: `src/pages/TimeClockPage.tsx`
- Aceite: `grep -cE 'text-3xl|variant="destructive"|truncate">\{emp\.name\}' src/pages/TimeClockPage.tsx` → 0 (hoje 3). Em /time-clock a 1366: h1 com 22 px, botões Entrada e Saída com 32 px, nome de 80 caracteres cortado com dica. No celular os botões também ficam com 32 px, como a E142 define para botão de linha.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E054
- Status: [x]

### E087 — Fechar os buracos dos quadros de baixo do Dashboard

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em 1366 px sobram cerca de 285 px em branco ao lado de Incidentes DLP e 375 px em Status do sistema, o 4º alerta aparece cortado e o prazo quebra em 2 linhas.
- Usuário percebe: Os quadros têm o tamanho do que mostram, o 4º alerta aparece inteiro e mais pessoas em risco cabem na lista.
- Evidência: `src/pages/dashboard/DashboardCards.tsx:47` · `src/components/dashboard/NotificationsWidget.tsx:29` · `src/components/dashboard/SecurityPostureCard.tsx:103` · `src/components/dashboard/DashboardOperationalWidgets.tsx:126` · `src/components/dashboard/UpcomingEventsWidget.tsx:31` (3 listas de altura fixa, 1 lista curta e 1 quadro esticado)
- Mudança: Listas: ScrollArea h-[240px] e h-[250px] → div max-h-[280px] overflow-y-auto. Pessoas em risco: 5 → 8. Grade dos 4 quadros finais: grid gap-4 → grid items-start gap-4 e tirar h-full do Status do sistema. Prazo: linha com flex-wrap e data e situação com whitespace-nowrap.
- Arquivos: `src/pages/dashboard/DashboardCards.tsx`, `src/pages/DashboardPage.tsx`, `src/components/dashboard/NotificationsWidget.tsx`, `src/components/dashboard/SecurityPostureCard.tsx`, `src/components/dashboard/DashboardOperationalWidgets.tsx`, `src/components/dashboard/UpcomingEventsWidget.tsx`
- Aceite: `rg -n 'ScrollArea className="h-\[2[45]0px\]"' src/pages/dashboard/DashboardCards.tsx src/components/dashboard/NotificationsWidget.tsx | wc -l` → 0 (hoje 3); `grep -c 'useTopRiskEmployees(5)' src/components/dashboard/SecurityPostureCard.tsx` → 0 (hoje 1); `grep -c 'services={services} className="h-full"' src/components/dashboard/DashboardOperationalWidgets.tsx` → 0 (hoje 1). Em /dashboard a 1366 e 1920: nenhum quadro de baixo com mais de 120 px em branco, 4 alertas inteiros sem rolar e "2 dia(s)" na mesma linha.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: MonitoringPage: `pt-4 text-center|text-xl|mt-8` = 0 e `<CollapsibleTrigger` = 1

### E088 — Mostrar o nome uma vez na ficha do funcionário e juntar as exclusões num menu

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O nome aparece 3 vezes no topo (título, frase e cartão, os dois maiores com 22 px) e há 2 botões de excluir em lugares diferentes, então as abas só começam em 449 px.
- Usuário percebe: A ficha mostra o nome uma vez, "Editar" fica em destaque, as exclusões ficam em "Mais ações" e o histórico sobe na tela.
- Evidência: `src/pages/EmployeeDetailPage.tsx:71` · `src/pages/EmployeeDetailPage.tsx:72` · `src/components/EmployeeHeader.tsx:57` · `src/components/EmployeeHeader.tsx:51` · `src/components/EmployeeHeader.tsx:81` (3 vezes o nome, 2 botões de excluir, 1 grade de indicadores com vão de 12 px)
- Mudança: PageHeader fica com o nome e perde a frase e o botão. EmployeeHeader: sai a linha do nome; cargo, departamento e situação na 1ª linha; avatar h-16 w-16 → h-12 w-12; cartão p-4. Ações: Editar vira variant default; os dois botões de excluir → DropdownMenu "Mais ações" com "Excluir funcionário" e "Excluir dados (LGPD)" em text-destructive (nova prop onDeleteData). Indicadores da jornada: gap-3 → gap-4.
- Arquivos: `src/pages/EmployeeDetailPage.tsx`, `src/components/EmployeeHeader.tsx`
- Aceite: `grep -cE '>\{displayName\}<|h-16 w-16|variant="destructive"' src/components/EmployeeHeader.tsx` → 0 (hoje 3); `grep -cE 'Detalhes e histórico de atividades de|grid gap-3 md:grid-cols-4' src/pages/EmployeeDetailPage.tsx` → 0 (hoje 2). Em /employees/:id a 1366: um só h1, nome escrito uma vez no topo, abas 60 px ou mais acima (hoje em 449 px). Excluir continua pedindo confirmação.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E005
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: DevicesPage: `pt-4 text-center|justify-between p-4|emoji pessoa` = 0 (medido em utf-8) e Collapsible

## Onda 6 — Demais telas (9 etapas)

### E089 — Subir a lista de políticas DLP para mostrar 8 sem rolar

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Em 1366×768 aparecem 4 políticas: o quadro de classificadores ocupa 173 px antes da tabela e os dois quadros gastam mais uma linha de descrição cada.
- Usuário percebe: As políticas, que são o motivo da tela, aparecem logo ao abrir.
- Evidência: `src/pages/admin/DLPPoliciesPage.tsx:320` · `src/pages/admin/DLPPoliciesPage.tsx:321` · `src/pages/admin/DLPPoliciesPage.tsx:344` · `src/pages/admin/DLPPoliciesPage.tsx:345` · `src/pages/admin/DLPPoliciesPage.tsx:326` (2 descrições e 1 quadro de 173 px)
- Mudança: Classificadores: título e etiquetas no mesmo bloco (flex flex-col gap-2 lg:flex-row lg:items-start lg:gap-4), cartão p-3, sem descrição, título "Classificadores". Políticas: descrição sai e a quantidade vai para o título: "Políticas ativas (24)". Interruptor em célula py-2, linha de 40 px.
- Arquivos: `src/pages/admin/DLPPoliciesPage.tsx`
- Aceite: `grep -c '<CardDescription>' src/pages/admin/DLPPoliciesPage.tsx` → 0 (hoje 2). Em /admin/dlp/policies a 1366×768: 1ª linha até 440 px (hoje 509) e 8 políticas ou mais visíveis (hoje 4).
- Impacto: A · Esforço: P · Risco: B
- Depende de: E049, E051
- Status: [x]

### E090 — Usar o mesmo cabeçalho e a mesma margem nas 15 telas de segurança

- Onda: 6 Demais telas
- Tipo: Padronização
- Problema: 8 das 15 telas montam o título à mão, 6 somam margem própria (o conteúdo começa a 44 px em vez de 20 px em cinco delas) e 7 telas do menu gastam 40 px com um "Voltar" acima do título.
- Usuário percebe: Título, margem e botões ficam no mesmo lugar em todas as telas, com mais espaço para a lista.
- Evidência: `src/pages/admin/DLPPoliciesPage.tsx:185` · `src/pages/admin/DLPIncidentsPage.tsx:73` · `src/pages/admin/ueba/UEBADashboardPage.tsx:67` · `src/pages/AdminSecurityPage.tsx:21` · `src/pages/admin/DLPRedactionLogPage.tsx:58` (8 títulos à mão, 6 margens próprias e 7 "Voltar" sobrando em 15 telas)
- Mudança: <h1> à mão, ícone e frase → <PageHeader title description actions>; tirar p-6 e container mx-auto py-6; showBackButton={false} nas 13 telas que estão no menu; o Voltar fica só em /admin/ueba/settings e /admin/ueba/:employeeId (que perdem o botão próprio); a nota de risco do perfil vai para actions.
- Arquivos: `src/pages/admin/DLPPoliciesPage.tsx`, `src/pages/admin/DLPIncidentsPage.tsx`, `src/pages/admin/ForensicsPage.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/pages/admin/ueba/UEBASettingsPage.tsx`, `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx`, `src/pages/AdminSecurityPage.tsx`, `src/pages/admin/DLPRedactionLogPage.tsx`, `src/pages/admin/SensitiveKeywordsPage.tsx`, `src/pages/admin/DlpFingerprintsPage.tsx`, `src/pages/admin/KeystrokeDetailsPage.tsx`, `src/pages/admin/SIEMPage.tsx`, `src/pages/admin/MitreMappingPage.tsx`, `src/pages/admin/EdrConsolesPage.tsx`, `src/pages/admin/ThreatIntelPage.tsx`
- Aceite: `rg -n '<h1|className="space-y-6 p-6"|container mx-auto py-6' src/pages/admin/DLPPoliciesPage.tsx src/pages/admin/DLPIncidentsPage.tsx src/pages/admin/ForensicsPage.tsx src/pages/admin/ueba/UEBADashboardPage.tsx src/pages/admin/ueba/UEBASettingsPage.tsx src/pages/admin/ueba/EmployeeRiskProfilePage.tsx src/pages/AdminSecurityPage.tsx src/pages/admin/EdrConsolesPage.tsx src/pages/admin/ThreatIntelPage.tsx | wc -l` → 0 (hoje 14); `grep -L 'showBackButton={false}' src/pages/admin/DLPPoliciesPage.tsx src/pages/admin/DLPIncidentsPage.tsx src/pages/admin/ForensicsPage.tsx src/pages/admin/ueba/UEBADashboardPage.tsx src/pages/AdminSecurityPage.tsx src/pages/admin/DLPRedactionLogPage.tsx src/pages/admin/SensitiveKeywordsPage.tsx src/pages/admin/DlpFingerprintsPage.tsx src/pages/admin/KeystrokeDetailsPage.tsx src/pages/admin/SIEMPage.tsx src/pages/admin/MitreMappingPage.tsx src/pages/admin/EdrConsolesPage.tsx src/pages/admin/ThreatIntelPage.tsx | wc -l` → 0 (hoje 13). Um h1 por tela. A 1366 e 1920 o título começa na mesma posição nas 13 telas do menu (y=103); no celular o botão desce para baixo do título.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E052
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: ImageGallery sem `aspect-square` e com identificacao de cada captura

### E091 — Compactar indicadores, filtros e linhas em 4 telas de administração

- Onda: 6 Demais telas
- Tipo: Padronização
- Problema: Em 1366×768 aparecem só 3 regras, 3 isenções, 4 políticas e 4 pedidos: a 1ª linha começa entre 482 e 524 px e cada linha tem de 69 a 84 px (200 px com motivo longo).
- Usuário percebe: O administrador compara 8 registros de uma vez, sem rolar de 3 em 3.
- Evidência: `src/pages/admin/ViolationRulesPage.tsx:238` · `src/pages/admin/PolicyExemptionsPage.tsx:240` · `src/pages/admin/PolicyExemptionsPage.tsx:114` · `src/pages/admin/MonitoringPoliciesPage.tsx:85` · `src/pages/admin/DsarRequestsPage.tsx:102` (4 telas; 16 indicadores; 3 descrições de cartão repetidas)
- Mudança: Indicadores: cartão de 78 a 101 px → StatCard na forma compact, criada na E057, gap-4. Descrição do cartão sai. Filtros em uma linha com controles de 36 px. Linha: descrição, chave e e-mail na mesma linha do nome com truncate max-w-[280px] e title; motivo truncado com title; etiquetas flex-nowrap; botões de 32 px em célula py-1, linha de 40 px; cabeçalho sem quebra. showBackButton={false} nas 4 e sem p-6 em Pedidos.
- Arquivos: `src/pages/admin/ViolationRulesPage.tsx`, `src/pages/admin/PolicyExemptionsPage.tsx`, `src/pages/admin/MonitoringPoliciesPage.tsx`, `src/pages/admin/DsarRequestsPage.tsx`, `src/components/StatCard.tsx`
- Aceite: `grep -hE '<CardTitle className="text-2xl">|<CardDescription' src/pages/admin/ViolationRulesPage.tsx src/pages/admin/PolicyExemptionsPage.tsx src/pages/admin/MonitoringPoliciesPage.tsx | wc -l` → 0 (hoje 27); `grep -L 'showBackButton={false}' src/pages/admin/ViolationRulesPage.tsx src/pages/admin/PolicyExemptionsPage.tsx src/pages/admin/MonitoringPoliciesPage.tsx src/pages/admin/DsarRequestsPage.tsx | wc -l` → 0 (hoje 4); `grep -c '<div className="space-y-6 p-6">' src/pages/admin/DsarRequestsPage.tsx` → 0 (hoje 1). Em 1366×768, nas 4 telas: 8 registros ou mais visíveis (hoje 3, 3, 4 e 4), 1ª linha até 420 px e linha de 40 px, também com textos longos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E049, E051, E057
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: AttendancePage: `p-4 text-center` = 0 e tabela com `Collapsible`

### E092 — Usar o mesmo cabeçalho e a mesma margem nas telas de análise e relatório

- Onda: 6 Demais telas
- Tipo: Padronização
- Problema: 10 telas somam margem própria à do sistema (44 px da borda contra 20 px, e 40 contra 16 no celular), 7 montam o título à mão e outras 2 só pulam de lugar ao carregar.
- Usuário percebe: Ao passar de uma tela para outra o título não pula de lugar, e no celular sobra mais espaço para o dado.
- Evidência: `src/pages/AnalyticsProductivityPage.tsx:122` · `src/pages/CustomReportsPage.tsx:43` · `src/pages/SmartRecommendationsPage.tsx:50` · `src/pages/admin/BenchmarkingPage.tsx:114` · `src/pages/ReportDetailPage.tsx:40` (10 telas com margem própria, 7 títulos à mão, 2 telas só no carregamento e 5 do menu com "Voltar")
- Mudança: p-6 space-y-6 e space-y-6 p-6 → space-y-6; p-6 dos retornos de carregamento e de "não encontrado" sai; <h1> à mão → <PageHeader title description actions showBackButton={false}>; Benchmarking, Mineração de Processos, Mineração de Integrações, Sentimento e Coaching (que estão no menu) ganham showBackButton={false}; grades gap-6 → gap-4.
- Arquivos: `src/pages/AnalyticsProductivityPage.tsx`, `src/pages/AnalyticsApplicationsPage.tsx`, `src/pages/AnalyticsTrendsPage.tsx`, `src/pages/CustomReportsPage.tsx`, `src/pages/AIAnalysisPage.tsx`, `src/pages/SmartRecommendationsPage.tsx`, `src/pages/TrendForecastPage.tsx`, `src/pages/admin/BenchmarkingPage.tsx`, `src/pages/admin/ProcessMiningPage.tsx`, `src/pages/ReportDetailPage.tsx`, `src/pages/ScheduledReportsPage.tsx`, `src/pages/admin/IntegrationMiningPage.tsx`, `src/pages/admin/SentimentPage.tsx`, `src/pages/admin/CoachingNudgesPage.tsx`
- Aceite: `grep -hE 'p-6 space-y-6|space-y-6 p-6|className="p-6"|<h1|grid gap-6' src/pages/AnalyticsProductivityPage.tsx src/pages/AnalyticsApplicationsPage.tsx src/pages/AnalyticsTrendsPage.tsx src/pages/CustomReportsPage.tsx src/pages/AIAnalysisPage.tsx src/pages/SmartRecommendationsPage.tsx src/pages/TrendForecastPage.tsx src/pages/admin/BenchmarkingPage.tsx src/pages/admin/ProcessMiningPage.tsx src/pages/ReportDetailPage.tsx src/pages/ScheduledReportsPage.tsx src/pages/admin/IntegrationMiningPage.tsx | wc -l` → 0 (hoje 26); `grep -L 'showBackButton={false}' src/pages/AnalyticsProductivityPage.tsx src/pages/AnalyticsApplicationsPage.tsx src/pages/AnalyticsTrendsPage.tsx src/pages/CustomReportsPage.tsx src/pages/AIAnalysisPage.tsx src/pages/SmartRecommendationsPage.tsx src/pages/TrendForecastPage.tsx src/pages/admin/BenchmarkingPage.tsx src/pages/admin/ProcessMiningPage.tsx src/pages/admin/IntegrationMiningPage.tsx src/pages/admin/SentimentPage.tsx src/pages/admin/CoachingNudgesPage.tsx | wc -l` → 0 (hoje 12). Nas 12 rotas a 1366 o conteúdo começa a 20 px da borda (hoje 44) e o h1 fica em y=103.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E052
- Status: [x]

### E093 — Compactar Transferências de Arquivos para a tabela aparecer

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Em 1366×768 nenhuma transferência aparece: a 1ª linha começa em 910 px, atrás de gráficos de 343 px e de 32 px de margem própria, e cada linha tem 55 px (71 com texto longo).
- Usuário percebe: O que saiu da empresa aparece com menos rolagem, e o tamanho dos arquivos fica fácil de comparar.
- Evidência: `src/components/file-transfers/FileTransferCharts.tsx:75` · `src/components/file-transfers/FileTransferCharts.tsx:56` · `src/components/file-transfers/FileTransferTable.tsx:78` · `src/components/file-transfers/FileTransferTable.tsx:106` · `src/pages/admin/FileTransfersPage.tsx:55` (4 blocos de 256 px, 1 coluna de número à esquerda, 0 linhas visíveis)
- Mudança: Gráficos e esqueletos h-64 → h-40 e grade gap-6 → gap-4; sai a descrição dos dois gráficos. A margem própria da página já sai na E052: não repetir aqui. Tabela: etiquetas whitespace-nowrap, linha de 40 px, Tamanho já à direita pela E051, arquivo e destino truncados com title.
- Arquivos: `src/components/file-transfers/FileTransferCharts.tsx`, `src/components/file-transfers/FileTransferTable.tsx`, `src/pages/admin/FileTransfersPage.tsx`
- Aceite: `rg -n 'h-64|gap-6|<TableHead>Tamanho|<TableCell>\{formatBytes' src/components/file-transfers | wc -l` → 0 (hoje 7). Em /admin/file-transfers a 1366×768: 1ª linha até 740 px (hoje 910) e linha de até 41 px, também com nomes longos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051, E052
- Status: [x]

### E094 — Mostrar 8 flags na primeira tela em vez de 1

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Em 1366×768 só 1 flag aparece: a tabela começa em 692 px, depois de dois avisos (73 e 122 px) e de cartões de 110 px, e cada linha tem 69 px.
- Usuário percebe: A lista de flags aparece ao abrir a tela, sem rolar, e o aviso importante continua visível.
- Evidência: `src/pages/admin/FeatureFlagsPage.tsx:90` · `src/pages/admin/FeatureFlagsPage.tsx:97` · `src/pages/admin/FeatureFlagsPage.tsx:169` · `src/pages/admin/FeatureFlagsPage.tsx:172` · `src/pages/admin/FeatureFlagsPage.tsx:236` (2 avisos com moldura, 3 cartões de 110 px e 1 linha visível)
- Mudança: 1º aviso → frase na descrição do título (só administrador altera; flag nova nasce desligada). Cartões: rótulo e número na mesma linha, até 56 px, legenda em title. 2º aviso → uma linha text-sm com ícone, sem moldura, border-b px-4 py-2: "Nenhuma tela do app lê estas flags ainda: ligar ou desligar aqui não muda o que o usuário vê." Botões da linha com 32 px em célula py-1, linha de 40 px; showBackButton={false}.
- Arquivos: `src/pages/admin/FeatureFlagsPage.tsx`
- Aceite: `grep -cE '<AlertTitle>|<CardContent className="text-muted-foreground text-xs">' src/pages/admin/FeatureFlagsPage.tsx` → 0 (hoje 5); `grep -c 'showBackButton={false}' src/pages/admin/FeatureFlagsPage.tsx` → >=1 (hoje 0). Em /admin/feature-flags a 1366×768: 8 flags ou mais visíveis (hoje 1), 1ª linha até 450 px (hoje 692) e linha de 40 px. O aviso de que as flags não têm efeito continua na tela.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E049, E051, E091
- Status: [x]

### E095 — Usar o mesmo cabeçalho e a mesma margem nas 5 telas de ajuste

- Onda: 6 Demais telas
- Tipo: Padronização
- Problema: As 5 telas somam 24 px à margem do sistema, então o título cai em 127 px (167 no SSO) contra 103 px nas demais, e 4 delas montam o título à mão.
- Usuário percebe: Ao trocar de tela o título não pula de lugar e o conteúdo ganha largura.
- Evidência: `src/pages/ProfileSettingsPage.tsx:35` · `src/pages/NotificationSettingsPage.tsx:44` · `src/pages/IntegrationSettingsPage.tsx:27` · `src/pages/BillingSettingsPage.tsx:147` · `src/pages/admin/SsoSettingsPage.tsx:196` (7 margens próprias (2 em carregamento ou erro) e 4 títulos à mão em 5 telas)
- Mudança: space-y-6 p-6 e p-6 space-y-6 → space-y-6; p-6 do carregamento de Notificações e do erro do SSO sai; <h1> à mão com ícone → <PageHeader title description showBackButton={false}>; no SSO, "Novo provedor" → actions do PageHeader, com showBackButton={false}.
- Arquivos: `src/pages/ProfileSettingsPage.tsx`, `src/pages/NotificationSettingsPage.tsx`, `src/pages/IntegrationSettingsPage.tsx`, `src/pages/BillingSettingsPage.tsx`, `src/pages/admin/SsoSettingsPage.tsx`
- Aceite: `grep -hE '"(space-y-6 p-6|p-6 space-y-6|p-6)"|<h1' src/pages/ProfileSettingsPage.tsx src/pages/NotificationSettingsPage.tsx src/pages/IntegrationSettingsPage.tsx src/pages/BillingSettingsPage.tsx src/pages/admin/SsoSettingsPage.tsx | wc -l` → 0 (hoje 11); `grep -L 'showBackButton={false}' src/pages/ProfileSettingsPage.tsx src/pages/NotificationSettingsPage.tsx src/pages/IntegrationSettingsPage.tsx src/pages/BillingSettingsPage.tsx src/pages/admin/SsoSettingsPage.tsx | wc -l` → 0 (hoje 5). Nas 5 rotas a 1366 o h1 fica em y=103, e a tela não se desloca quando termina de carregar.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E052
- Status: [x]

### E096 — Subir a tabela de setores no Benchmarking

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Em 1366×768 só 2 setores aparecem e a tabela começa em 637 px, porque o quadro de filtros gasta 150 px, os indicadores 77 px e a descrição da tabela mais uma linha.
- Usuário percebe: A comparação entre setores, que é o motivo da tela, aparece logo ao abrir.
- Evidência: `src/pages/admin/BenchmarkingPage.tsx:135` · `src/pages/admin/BenchmarkingPage.tsx:140` · `src/pages/admin/BenchmarkingPage.tsx:201` · `src/pages/admin/BenchmarkingPage.tsx:217` · `src/pages/admin/BenchmarkingPage.tsx:312` (2 setores visíveis; 150 px de filtros; 1 coluna de texto alinhada à direita)
- Mudança: Filtros: sem título nem descrição, numa linha (flex flex-wrap items-end gap-3, controles de 36 px); a frase sobre "Sem setor" vira dica ao lado do título da tabela. Indicadores: forma compacta de até 56 px; "Melhor setor" com truncate e title. Descrição da tabela sai. Linhas de 40 px. Tabela diária: coluna Setor (título e célula) text-right → à esquerda.
- Arquivos: `src/pages/admin/BenchmarkingPage.tsx`
- Aceite: `grep -cE 'text-base">Filtros<|text-right">(\{p\.setor\}|Setor<)' src/pages/admin/BenchmarkingPage.tsx` → 0 (hoje 3). Em /admin/benchmarking a 1366×768: 1ª linha até 510 px (hoje 637) e 6 setores ou mais (hoje 2). Com E092 aplicada: até 445 px e 8 setores.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E051, E091, E092
- Status: [x]

### E097 — Usar o cabeçalho e as margens padrão nas telas de atividade, captura e dispositivo

- Onda: 6 Demais telas
- Tipo: Padronização
- Problema: 4 telas somam 24 px à margem do sistema e montam o topo à mão (a de uma captura nem tem título e repete a trilha), e em outras 3 a tela pula 24 px quando os dados chegam.
- Usuário percebe: Os títulos ficam sempre no mesmo lugar, a captura aberta ganha título e a tela não dá mais um salto ao carregar.
- Evidência: `src/pages/ActivityDetailPage.tsx:30` · `src/pages/ActivityTimelinePage.tsx:45` · `src/pages/ScreenshotDetailPage.tsx:41` · `src/pages/DevicesPage.tsx:126` · `src/pages/InternetAccessPage.tsx:30` (11 margens próprias, 3 títulos à mão e 1 tela sem título em 7 telas)
- Mudança: Tirar p-6 das 11 ocorrências (telas, carregamento e "não encontrado"); <h1> e botões à mão → <PageHeader title actions>, com Voltar só nos 2 detalhes; captura aberta ganha título "Captura de tela", com "Baixar" em actions, e perde a segunda trilha; filtros da linha do tempo saem do topo para uma linha própria com flex-wrap; gap-6 → gap-4; esqueletos com o mesmo número de cartões da tela pronta (Internet 4 → 5).
- Arquivos: `src/pages/ActivityDetailPage.tsx`, `src/pages/ActivityTimelinePage.tsx`, `src/pages/ScreenshotsPage.tsx`, `src/pages/ScreenshotDetailPage.tsx`, `src/pages/DevicesPage.tsx`, `src/pages/InternetAccessPage.tsx`, `src/pages/MonitoringPage.tsx`
- Aceite: `rg -n '"(p-6( space-y-6)?|space-y-6 p-6)"' src/pages/ActivityDetailPage.tsx src/pages/ActivityTimelinePage.tsx src/pages/ScreenshotsPage.tsx src/pages/ScreenshotDetailPage.tsx src/pages/DevicesPage.tsx src/pages/InternetAccessPage.tsx src/pages/MonitoringPage.tsx | wc -l` → 0 (hoje 11); `grep -hE '<h1|<Breadcrumb$' src/pages/ActivityDetailPage.tsx src/pages/ActivityTimelinePage.tsx src/pages/ScreenshotsPage.tsx src/pages/ScreenshotDetailPage.tsx src/pages/DevicesPage.tsx src/pages/InternetAccessPage.tsx src/pages/MonitoringPage.tsx | wc -l` → 0 (hoje 4); `grep -L '<PageHeader' src/pages/ActivityDetailPage.tsx src/pages/ActivityTimelinePage.tsx src/pages/ScreenshotsPage.tsx src/pages/ScreenshotDetailPage.tsx src/pages/DevicesPage.tsx src/pages/InternetAccessPage.tsx src/pages/MonitoringPage.tsx | wc -l` → 0 (hoje 4). A 1366 o h1 das 7 telas começa na mesma posição horizontal; ao recarregar Dispositivos, Internet e Monitoramento nada se desloca; a 375 os filtros da linha do tempo não passam da borda.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E052
- Status: [x]

## Onda 7 — Estados e retorno (22 etapas)

### E098 — Manter o menu na tela quando uma página quebra

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A única proteção contra erro envolve todas as rotas por fora do menu: uma falha em 1 tela apaga também o menu e o topo, e o botão Voltar do navegador continua mostrando o erro.
- Usuário percebe: Se uma tela falhar, o menu continua no lugar e você segue trabalhando nas outras.
- Evidência: `src/routes/AppRoutes.tsx:149` · `src/layouts/MainLayout.tsx:90` · `src/layouts/MainLayout.tsx:84` · `src/components/layout/RouteErrorBoundary.tsx:36` (1 proteção para todas as rotas; 0 dentro do layout)
- Mudança: MainLayout: <Outlet /> → <RouteErrorBoundary key={location.pathname}><Outlet /></RouteErrorBoundary>, dentro do motion.div. A proteção de fora continua para as telas públicas. "Tentar novamente": queryClient.clear() → queryClient.removeQueries({ type: "inactive" }), para não apagar os dados do menu e do topo que seguem na tela.
- Arquivos: `src/layouts/MainLayout.tsx`, `src/components/layout/RouteErrorBoundary.tsx`
- Aceite: `grep -c 'RouteErrorBoundary' src/layouts/MainLayout.tsx` → >=2 (hoje 0); `grep -c 'queryClient.clear()' src/components/layout/RouteErrorBoundary.tsx` → 0 (hoje 1). Com uma tela forçada a falhar: menu e topo continuam visíveis, abrir outra tela pelo menu ou pelo Voltar limpa o erro e "Tentar novamente" recarrega só a tela.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E099 — Mostrar vazio e erro na lista de alertas

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Sem alertas a tela mostra só os filtros e 73% da área em branco, e quando a consulta falha o resultado é igual, porque a página não lê o erro e a lista não trata 0 itens.
- Usuário percebe: Você sabe se está tudo bem, se o filtro escondeu os alertas ou se deu erro, e tem um botão para resolver.
- Evidência: `src/pages/AlertsPage.tsx:18` · `src/components/AlertList.tsx:34` · `src/pages/AlertsPage.tsx:123` (2 estados sem tratamento em 1 tela)
- Mudança: AlertsPage: ler isError, error e refetch; com erro, mostrar DataError com "Não foi possível carregar os alertas" e "Tentar novamente" no lugar da lista. Lista vazia: EmptyState de components/EmptyStates — sem filtro, "Nenhum alerta" e "Novas violações aparecem aqui"; com filtro, "Nenhum alerta com esses filtros" e botão "Limpar filtros", que chama setFilters({}).
- Arquivos: `src/pages/AlertsPage.tsx`, `src/components/AlertList.tsx`
- Aceite: `grep -L 'isError' src/pages/AlertsPage.tsx | wc -l` → 0 (hoje 1); `grep -l 'EmptyState' src/pages/AlertsPage.tsx src/components/AlertList.tsx | wc -l` → >=1 (hoje 0). Em /alerts: sem dados aparece a mensagem de vazio; com severidade sem resultado aparece "Limpar filtros" e ele funciona; com a rede cortada aparece o erro com "Tentar novamente".
- Impacto: A · Esforço: P · Risco: B
- Depende de: E063
- Status: [x]

### E100 — Confirmar "Reconhecer todos", avisar que deu certo e atualizar o alerta aberto

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: "Reconhecer Todos" marca todos os alertas pendentes no 1º clique, até os que não estão na lista (que mostra 100), nenhum dos 3 botões trava ou avisa que deu certo, e o alerta aberto continua com o botão depois de gravar.
- Usuário percebe: Um clique sem querer não limpa mais a fila, você recebe o aviso de que deu certo e o alerta aberto muda para "Reconhecido".
- Evidência: `src/pages/AlertsPage.tsx:65` · `src/hooks/useAlerts.ts:62` · `src/hooks/useAlerts.ts:54` · `src/pages/AlertDetailPage.tsx:46` · `src/components/AlertList.tsx:53` (3 botões sem trava, 2 gravações sem aviso de sucesso, 1 ação em massa sem confirmação)
- Mudança: AlertsPage: botão abre AlertDialog "Reconhecer todos os alertas pendentes?", com o texto "Inclui os que não aparecem nesta lista. Não dá para desfazer." e Cancelar / Reconhecer todos. useAlerts: aviso Sonner "Alerta reconhecido" e "Alertas reconhecidos" no sucesso; atualizar também a chave do alerta aberto (['alert', id]) e o sino (header-notifications). Os 3 botões ganham disabled={isPending} com ícone girando (na lista, só o do item clicado). Detalhe: botão → selo "Reconhecido" com ícone.
- Arquivos: `src/hooks/useAlerts.ts`, `src/components/AlertList.tsx`, `src/pages/AlertsPage.tsx`, `src/pages/AlertDetailPage.tsx`
- Aceite: `grep -c 'toast' src/hooks/useAlerts.ts` → >=3 (hoje 0); `grep -c "\['alert'" src/hooks/useAlerts.ts` → >=2 (hoje 1); `grep -c 'AlertDialog' src/pages/AlertsPage.tsx` → >=1 (hoje 0); `grep -L 'isPending\|variables' src/pages/AlertsPage.tsx src/pages/AlertDetailPage.tsx | wc -l` → 0 (hoje 2). Em /alerts o 1º clique em "Reconhecer Todos" só abre a pergunta; Cancelar não muda nada. Em /alerts/:id o botão vira "Reconhecido" sem recarregar. Clique duplo grava uma vez só.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E101 — Dizer qual violação está sendo resolvida e oferecer Cancelar

- Onda: 7 Estados e retorno
- Tipo: Ajuste
- Problema: A janela "Resolver Violação" não diz de quem é a violação e tem 2 botões que gravam (Descartar e Marcar como Resolvida) e nenhum Cancelar.
- Usuário percebe: A janela diz qual violação está em jogo e tem um Cancelar, então ninguém encerra uma violação por engano.
- Evidência: `src/pages/ViolationsPage.tsx:754` · `src/pages/ViolationsPage.tsx:774` (1 janela; 2 botões que gravam; 0 Cancelar)
- Mudança: DialogHeader só com o título → acrescentar DialogDescription com funcionário, tipo e data (dd/MM/yyyy HH:mm) de selectedViolation; rodapé → Cancelar (variant="ghost", fecha com setIsResolveOpen(false)), "Descartar violação" (variant="outline") e "Marcar como Resolvida" (primário), nessa ordem. A gravação não muda.
- Arquivos: `src/pages/ViolationsPage.tsx`
- Aceite: `sed -n '/Resolve Dialog/,/isBulkResolveOpen/p' src/pages/ViolationsPage.tsx | grep -c 'Cancelar'` deve dar ao menos 1 (hoje 0). Ao abrir, a janela mostra nome, tipo e data; Cancelar e Esc fecham sem gravar nada.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E102 — Consertar o vazio de Funcionários: botão que não age e aviso durante a carga

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A tabela de Funcionários recebe só a lista: mostra o aviso de vazio enquanto ainda carrega e o botão de criar chama 1 função vazia.
- Usuário percebe: Ao abrir a tela aparece o carregamento, e não um aviso de lista vazia; o botão para cadastrar funciona.
- Evidência: `src/components/employees/EmployeeTable.tsx:284` · `src/components/employees/EmployeeTable.tsx:289` · `src/pages/EmployeesPage.tsx:198` (1 ação vazia; 0 estado de carga na tabela)
- Mudança: EmployeeTable passa a receber isLoading, hasFilters, onCreate e onClearFilters. isLoading → 8 linhas Skeleton h-10 no formato da tabela; vazio com filtro → TableEmptyState com "Limpar filtros"; vazio sem filtro → TableEmptyState com "Novo funcionário" → navigate("/employees/new"). hasFilters = busca preenchida, ou status ou equipe diferente de "all" (mesma regra de EmployeeFilters).
- Arquivos: `src/components/employees/EmployeeTable.tsx`, `src/pages/EmployeesPage.tsx`
- Aceite: `grep -cE 'handled by parent' src/components/employees/EmployeeTable.tsx` deve dar 0 (hoje 1). Com rede lenta aparece o esqueleto e nunca o aviso de vazio; sem funcionários, o botão abre /employees/new; com busca sem resultado, "Limpar filtros" traz a lista de volta.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E103 — Travar botões e nomear a pessoa ao gravar ponto, folha, hora extra e escala

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Os 6 botões de gravar (Entrada, Saída, Aprovar folha, Aprovar e Rejeitar hora extra, Salvar escala) continuam clicáveis durante o envio, e 4 avisos do ponto dizem "Clock-in" ou "Clock-out" sem o nome da pessoa.
- Usuário percebe: O botão trava enquanto grava, ninguém registra duas vezes, e o aviso diz de quem foi o ponto.
- Evidência: `src/pages/TimeClockPage.tsx:395` · `src/pages/TimeClockPage.tsx:175` · `src/pages/TimesheetsPage.tsx:212` · `src/pages/WorkSchedulesPage.tsx:347` · `src/pages/WorkSchedulesPage.tsx:445` · NÃO VERIFICADO VISUALMENTE (6 botões em 3 telas; 4 avisos em inglês)
- Mudança: Botões → disabled enquanto a gravação estiver pendente, com Loader2 animate-spin só na linha que está sendo gravada; useWorkSchedulesPage passa a devolver o isPending das gravações. onSuccess → devolver Promise.all das invalidações, para o botão só liberar com a lista já atualizada. Avisos → "Entrada de {nome} registrada", "Saída de {nome} registrada", "Não foi possível registrar a entrada" e "Não foi possível registrar a saída".
- Arquivos: `src/pages/TimeClockPage.tsx`, `src/pages/TimesheetsPage.tsx`, `src/pages/WorkSchedulesPage.tsx`, `src/hooks/useWorkSchedulesPage.ts`, `src/hooks/useOvertimeRequests.ts`, `src/hooks/useWorkSchedules.ts`, `src/lib/queryClient.ts`
- Aceite: `grep -LE '(clockOut|approveTimesheet)\.isPending' src/pages/TimeClockPage.tsx src/pages/TimesheetsPage.tsx | wc -l` deve dar 0 (hoje 2); `grep -c 'isPending' src/hooks/useWorkSchedulesPage.ts` deve dar ao menos 1 (hoje 0); `grep -cE "title: '[^']*[Cc]lock-(in|out)" src/pages/TimeClockPage.tsx` deve dar 0 (hoje 4). Com rede lenta, dois cliques seguidos em Entrada fazem uma gravação só, e o aviso traz o nome.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E104 — Pedir confirmação antes de excluir ou desativar um dispositivo

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Remover e Desativar um dispositivo gravam no primeiro clique em 4 pontos da tela (menu da lista e janela de detalhes), sem confirmação.
- Usuário percebe: Um clique errado deixa de apagar o cadastro de um computador.
- Evidência: `src/pages/DevicesPage.tsx:422` · `src/pages/DevicesPage.tsx:434` · `src/pages/DevicesPage.tsx:505` · `src/pages/DevicesPage.tsx:517` · `src/hooks/useDevicesPage.ts:171` (4 pontos: 2 de excluir e 2 de desativar)
- Mudança: Os 4 cliques → guardar o dispositivo e a ação em estado e abrir um AlertDialog único: "Excluir dispositivo {nome}?" com AlertDialogAction variant="destructive" (criado na E060), ou "Desativar dispositivo {nome}?" com botão comum; cada um com uma frase sobre o efeito e Cancelar. "Remover" → "Excluir" nos botões e nos avisos; DropdownMenuSeparator antes de Excluir.
- Arquivos: `src/pages/DevicesPage.tsx`, `src/hooks/useDevicesPage.ts`
- Aceite: `rg -n 'onClick=\{\(\) => handleDelete\(' src/pages/DevicesPage.tsx | wc -l` deve dar 0 (hoje 2); `rg -n 'onClick=\{\(\) => handleDeactivate\(' src/pages/DevicesPage.tsx | wc -l` deve dar 0 (hoje 2). Clicar em Excluir ou Desativar abre a pergunta com o nome; Cancelar não grava nada.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E060
- Status: [x]

### E105 — Pedir confirmação citando o item em 9 exclusões e encerramentos

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Oito ações em 5 arquivos agem no primeiro clique (categoria, filtro salvo, telemetria antiga, região, fechar o mês, provedor, token e regra de acesso) e a exclusão de relatório gerado pergunta sem dizer qual é.
- Usuário percebe: Um clique errado deixa de apagar um cadastro, cortar um acesso ou fechar o mês sem querer.
- Evidência: `src/components/productivity/AppCategoryManager.tsx:159` · `src/components/SavedFiltersBar.tsx:129` · `src/components/reports/ReportRunsPanel.tsx:250` · `src/pages/admin/FinopsPage.tsx:304` · `src/pages/admin/SsoSettingsPage.tsx:415` (9 ações em 6 arquivos: 8 sem pergunta e 1 sem o nome)
- Mudança: Clique direto → AlertDialog com o nome do item no título, uma frase sobre a consequência, Cancelar e AlertDialogAction variant="destructive" (criado na E060). Títulos: "Excluir categoria {nome}?", "Excluir filtro {nome}?", "Excluir relatório {nome} de {data}?", "Excluir telemetria com mais de 7 dias?", "Excluir região {nome}?", "Fechar o mês de {empresa}?" (com o período; botão comum), "Excluir provedor {nome}?", "Revogar token {nome}?", "Excluir regra do grupo {nome}?". Em ReportRunsPanel o estado passa a guardar o item, não só o id. Aviso "Filtro removido" → "Filtro excluído"; botão só com lixeira ganha aria-label.
- Arquivos: `src/components/productivity/AppCategoryManager.tsx`, `src/components/SavedFiltersBar.tsx`, `src/components/reports/ReportRunsPanel.tsx`, `src/pages/AdminTelemetriaPage.tsx`, `src/pages/admin/FinopsPage.tsx`, `src/pages/admin/SsoSettingsPage.tsx`, `src/hooks/useSavedFilters.ts`
- Aceite: `grep -nE 'onClick=\{\(\) => (remove\.mutate|deleteFilter)\(' src/components/productivity/AppCategoryManager.tsx src/components/SavedFiltersBar.tsx | wc -l` deve dar 0 (hoje 2); `grep -n 'Excluir execução do gerador?' src/components/reports/ReportRunsPanel.tsx | wc -l` deve dar 0 (hoje 1); `rg --no-filename 'onClick=\{handleCleanup\}|onClick=\{\(\) => (removeRegion|closePeriod)\.mutate' src/pages/AdminTelemetriaPage.tsx src/pages/admin/FinopsPage.tsx | wc -l` deve dar 0 (hoje 3); `rg 'onClick=\{\(\) => (removeProvider|revokeToken|removeMapping)\.mutate' src/pages/admin/SsoSettingsPage.tsx | wc -l` deve dar 0 (hoje 3). Nas 9 ações o primeiro clique abre a pergunta com o nome do item, e Cancelar não grava nada.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E060
- Status: [x]

### E106 — Mostrar um aviso só por ação, com texto simples ao salvar ou falhar

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: O aviso geral de erro dispara em toda gravação: 194 das 234 já mostram o próprio aviso e saem em dobro, e o texto geral é a mensagem técnica do sistema.
- Usuário percebe: Cada ação gera um aviso só, com texto que qualquer pessoa entende.
- Evidência: `src/lib/queryClient.ts:258` · `src/hooks/useEmployeesPage.ts:190` · `src/components/EmployeeHeader.tsx:34` · `src/components/EmployeeEditDialog.tsx:68` · `src/pages/TimesheetsPage.tsx:100` · NÃO VERIFICADO VISUALMENTE (234 gravações: 197 com tratamento próprio (194 com aviso) e 37 sem; 5 avisos de sucesso repetidos em Funcionários)
- Mudança: mutationCache.onError → não avisar quando a gravação tem onError próprio ou meta.silent; nos demais, "Não foi possível concluir a ação. Tente novamente." e o detalhe técnico só no logger. Colocar meta: { silent: true } nas 9 gravações cuja tela já mostra o erro (useDeleteSubjectData, useAppCategories, useViolationDisputes 2x, useFocusTime, useEvidenceExports 2x, useUsers 2x). Tirar os avisos repetidos de useEmployeesPage, EmployeeHeader, EmployeeEditDialog e do teste em WebhooksPage, deixando o do hook. Criar onError próprio em useFeedback e useScreenshots, que têm mensagem útil, em Aprovar folha ("Não foi possível aprovar a folha") e em mudar tarefa ("Não foi possível atualizar a tarefa"). Título "Erro" de TimesheetsPage → frase que diz o que falhou.
- Arquivos: `src/lib/queryClient.ts`, `src/hooks/useDeleteSubjectData.ts`, `src/hooks/useAppCategories.ts`, `src/hooks/useViolationDisputes.ts`, `src/hooks/useFocusTime.ts`, `src/hooks/useEvidenceExports.ts`, `src/hooks/useUsers.ts`, `src/hooks/useFeedback.ts`, `src/hooks/useScreenshots.ts`, `src/hooks/useEmployeesPage.ts`, `src/components/EmployeeHeader.tsx`, `src/components/EmployeeEditDialog.tsx`, `src/pages/WebhooksPage.tsx`, `src/pages/TimesheetsPage.tsx`, `src/pages/ProjectsPage.tsx`
- Aceite: `rg -n 'toast.error\(error instanceof Error \? error.message' src/lib/queryClient.ts | wc -l` deve dar 0 (hoje 1); `rg --files-without-match 'silent: true' src/hooks/useDeleteSubjectData.ts src/hooks/useAppCategories.ts src/hooks/useViolationDisputes.ts src/hooks/useFocusTime.ts src/hooks/useEvidenceExports.ts src/hooks/useUsers.ts | wc -l` deve dar 0 (hoje 6); `rg -n 'toast.success\(.Funcion' src/hooks/useEmployeesPage.ts src/components/EmployeeHeader.tsx src/components/EmployeeEditDialog.tsx | wc -l` deve dar 0 (hoje 5); `grep -hE "title: 'Erro'," src/pages/TimesheetsPage.tsx | wc -l` deve dar 0 (hoje 1). Com a rede bloqueada, salvar um funcionário, aprovar uma folha e excluir um usuário mostram exatamente 1 aviso cada; criar um funcionário mostra 1 aviso de sucesso.
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

### E107 — Mostrar borda vermelha no campo, na lista e na área de texto com erro

- Onda: 7 Estados e retorno
- Tipo: Padronização
- Problema: Os 3 componentes de formulário (campo, lista e área de texto) recebem a marca de erro, mas nenhum muda de cor; só quem pinta a borda à mão fica vermelho.
- Usuário percebe: Quem erra um formulário vê na hora qual campo corrigir.
- Evidência: `src/components/ui/form.tsx:94` · `src/components/ui/textarea.tsx:11` · `src/components/ui/select.tsx:20` · `src/components/security/IPWhitelistManager.tsx:120` · `src/components/forms/index.tsx:162` · NÃO VERIFICADO VISUALMENTE (3 componentes sem estilo de erro; 4 bordas pintadas à mão em 2 arquivos)
- Mudança: Input, Textarea e SelectTrigger → acrescentar "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive"; em SelectTrigger, focus:ring-2 → focus-visible:ring-2. Tirar o border-destructive condicional de forms/index.tsx (3) e de IPWhitelistManager (1), que passa a enviar aria-invalid. As alturas não mudam aqui.
- Arquivos: `src/components/ui/input.tsx`, `src/components/ui/textarea.tsx`, `src/components/ui/select.tsx`, `src/components/forms/index.tsx`, `src/components/security/IPWhitelistManager.tsx`
- Aceite: `rg --files-without-match 'aria-invalid:' src/components/ui/input.tsx src/components/ui/textarea.tsx src/components/ui/select.tsx | wc -l` deve dar 0 (hoje 3); `grep -hE "(error|ip_address) (&&|\?) 'border-destructive'" src/components/forms/index.tsx src/components/security/IPWhitelistManager.tsx | wc -l` deve dar 0 (hoje 4). Enviar um formulário vazio deixa vermelha a borda dos três tipos de campo, no claro e no escuro, com a mensagem embaixo.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E055
- Status: [x]

### E108 — Avisar quando o Dashboard não consegue carregar números, alertas e aplicativos

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: As 4 consultas principais do Dashboard e o cartão de aplicativos ignoram a falha: os números viram 0 e os cartões dizem "Tudo tranquilo" e "Sem alertas ativos".
- Usuário percebe: Uma falha de conexão deixa de parecer "está tudo bem": a tela avisa e oferece tentar de novo.
- Evidência: `src/pages/DashboardPage.tsx:56` · `src/pages/DashboardPage.tsx:59` · `src/components/dashboard/TopApplicationsCard.tsx:32` · `src/components/dashboard/AIInsights.tsx:82` · `src/pages/dashboard/DashboardCards.tsx:49` · NÃO VERIFICADO VISUALMENTE (5 consultas sem leitura de erro; só os gráficos já tratam)
- Mudança: Ler isError e refetch das 5 consultas. Sem dado por falha: indicador → "—" com "Não foi possível carregar"; cartões de alertas, atividade e aplicativos → ErrorEmptyState de src/components/EmptyStates.tsx (py-10) com "Tentar novamente"; AIInsights recebe a falha e não afirma "Sem alertas ativos". Com dado já carregado, uma atualização que falha mantém os números na tela.
- Arquivos: `src/pages/DashboardPage.tsx`, `src/pages/dashboard/DashboardCards.tsx`, `src/components/dashboard/TopApplicationsCard.tsx`, `src/components/dashboard/AIInsights.tsx`
- Aceite: `rg -n '\{ data: (stats|realAlerts|realActivity|onlineNow)(, isLoading: statsLoading)? \}' src/pages/DashboardPage.tsx | wc -l` deve dar 0 (hoje 4); `rg --files-without-match 'isError' src/components/dashboard/TopApplicationsCard.tsx src/components/dashboard/AIInsights.tsx | wc -l` deve dar 0 (hoje 2). Com as consultas bloqueadas, nenhum indicador mostra 0, nenhum cartão diz que está tudo tranquilo e "Tentar novamente" recarrega.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E109 — Mostrar erro com Tentar novamente em 6 telas de pessoas, equipes e papéis

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 6 telas (Funcionários, Usuários, Papéis, Departamentos, Organograma e Gamificação) a falha de carga aparece como lista vazia, com frases como "Nenhum usuário encontrado.".
- Usuário percebe: Se a internet ou o banco falhar, a tela diz isso e oferece tentar de novo, em vez de parecer que os dados sumiram.
- Evidência: `src/pages/UsersPage.tsx:34` · `src/pages/DepartmentsPage.tsx:29` · `src/pages/OrgChartPage.tsx:166` · `src/pages/RolesPage.tsx:36` · `src/pages/GamificationPage.tsx:87` · NÃO VERIFICADO VISUALMENTE (6 telas sem bloco de erro)
- Mudança: Ler isError e refetch de cada consulta (useEmployeesPage e useGamificationPage passam a devolver os dois; no Organograma o catch guarda a falha e a carga vira função repetível). Falha sem dado → o bloco ErrorEmptyState de src/components/EmptyStates.tsx, com o botão "Tentar novamente" ligado ao refetch, antes do ramo de vazio. Usuários e Departamentos também ganham esqueleto (Skeleton h-10) na carga. Em Funcionários, os indicadores mostram "—" na falha.
- Arquivos: `src/pages/EmployeesPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/RolesPage.tsx`, `src/pages/DepartmentsPage.tsx`, `src/pages/OrgChartPage.tsx`, `src/pages/GamificationPage.tsx`, `src/hooks/useEmployeesPage.ts`, `src/hooks/useGamificationPage.ts`
- Aceite: `rg --files-without-match 'ErrorEmptyState' src/pages/EmployeesPage.tsx src/pages/UsersPage.tsx src/pages/RolesPage.tsx src/pages/DepartmentsPage.tsx src/pages/OrgChartPage.tsx src/pages/GamificationPage.tsx | wc -l` deve dar 0 (hoje 6). Com a consulta bloqueada, as 6 telas mostram o aviso com "Tentar novamente" e nenhuma diz "nenhum" ou mostra 0.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E110 — Avisar quando 10 telas e 4 cartões de monitoramento não carregam

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 10 telas e 4 cartões de monitoramento a falha de carga vira lista vazia, como "Nenhuma atividade registrada neste dia." ou "Screenshot não encontrado".
- Usuário percebe: Uma falha do sistema deixa de ser lida como "não houve atividade".
- Evidência: `src/hooks/useDevicesPage.ts:187` · `src/pages/ActivityTimelinePage.tsx:63` · `src/pages/ActivityTimelinePage.tsx:39` · `src/components/KeystrokeActivityCard.tsx:38` · `src/components/LiveViewCard.tsx:94` (10 telas e 4 cartões sem bloco de erro)
- Mudança: Ler isError e refetch de cada consulta (os hooks de monitoramento, dispositivos e internet passam a devolver os dois). Falha sem dado → o bloco ErrorEmptyState de src/components/EmptyStates.tsx, com o botão "Tentar novamente" ligado ao refetch, antes do ramo de vazio ou de "não encontrado". Nos 4 cartões → o mesmo bloco com className="py-6"; LiveViewCard passa a ler o error da consulta e KeystrokeActivityCard e ProductivityCard guardam a falha do catch. Onde a tela atualiza sozinha e já há dado, manter o dado.
- Arquivos: `src/pages/MonitoringPage.tsx`, `src/pages/DevicesPage.tsx`, `src/pages/InternetAccessPage.tsx`, `src/pages/ActivitiesPage.tsx`, `src/pages/ActivityDetailPage.tsx`, `src/pages/ActivityTimelinePage.tsx`, `src/pages/ScreenshotDetailPage.tsx`, `src/pages/admin/SessionRecordingsPage.tsx`, `src/pages/admin/FileTransfersPage.tsx`, `src/pages/admin/LiveViewReportPage.tsx`, `src/hooks/useMonitoringPage.ts`, `src/hooks/useDevicesPage.ts`, `src/hooks/useInternetAccessPage.ts`, `src/components/KeystrokeActivityCard.tsx`, `src/components/ProductivityCard.tsx`, `src/components/LiveViewCard.tsx`, `src/components/OcrTelemetriaCard.tsx`
- Aceite: `rg --files-without-match 'ErrorEmptyState' src/pages/MonitoringPage.tsx src/pages/DevicesPage.tsx src/pages/InternetAccessPage.tsx src/pages/ActivitiesPage.tsx src/pages/ActivityDetailPage.tsx src/pages/ActivityTimelinePage.tsx src/pages/ScreenshotDetailPage.tsx src/pages/admin/SessionRecordingsPage.tsx src/pages/admin/FileTransfersPage.tsx src/pages/admin/LiveViewReportPage.tsx | wc -l` deve dar 0 (hoje 10); `rg --files-without-match 'ErrorEmptyState' src/components/KeystrokeActivityCard.tsx src/components/ProductivityCard.tsx src/components/LiveViewCard.tsx src/components/OcrTelemetriaCard.tsx | wc -l` deve dar 0 (hoje 4). Com a consulta bloqueada, as 10 telas e os 4 cartões mostram o aviso com "Tentar novamente"; com dado já na tela, uma atualização que falha não apaga a lista.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E111 — Diferenciar erro de vazio em regras, disputas, ciência, conformidade e cartões Slack

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 6 telas e 6 cartões do Slack a falha de carga aparece como vazio, e o histórico de disponibilidade chega a mostrar 100% quando não há dado.
- Usuário percebe: O administrador deixa de concluir que não há regra ou que está tudo no ar quando na verdade o sistema falhou.
- Evidência: `src/pages/admin/ViolationRulesPage.tsx:215` · `src/pages/admin/AcknowledgmentReportPage.tsx:45` · `src/pages/admin/DisputeMetricsPage.tsx:228` · `src/pages/CompliancePage.tsx:31` · `src/components/admin/SlackUptimeHistoryCard.tsx:103` (6 telas e 6 cartões sem bloco de erro; 1 indicador com 100% sem dado)
- Mudança: Ler isError e refetch de cada consulta (useViolationRulesPage e useMonitoringPoliciesPage passam a devolver os dois; em Conformidade usar o error e o refetch que useCompliance já devolve). Falha sem dado → o bloco ErrorEmptyState de src/components/EmptyStates.tsx, com o botão "Tentar novamente" ligado ao refetch, antes do vazio; na ficha de métricas de disputas, no lugar do "null". Disponibilidade sem dado: 100 → "—". SlackFallbackSettingsCard: na falha, esconder o formulário para não salvar os valores de fábrica por cima.
- Arquivos: `src/pages/admin/ViolationRulesPage.tsx`, `src/pages/admin/MonitoringPoliciesPage.tsx`, `src/pages/admin/AcknowledgmentReportPage.tsx`, `src/pages/admin/DisputeMetricsPage.tsx`, `src/pages/admin/DisputeEscalationAuditPage.tsx`, `src/pages/CompliancePage.tsx`, `src/hooks/useViolationRulesPage.ts`, `src/hooks/useMonitoringPoliciesPage.ts`, `src/components/admin/SlackIntegrationsCard.tsx`, `src/components/admin/SlackDlqCard.tsx`, `src/components/admin/SlackWebhookMttrCard.tsx`, `src/components/admin/SlackUptimeHistoryCard.tsx`, `src/components/admin/SlackFallbackSettingsCard.tsx`, `src/components/admin/SlackFallbackHistoryCard.tsx`
- Aceite: `rg --files-without-match 'ErrorEmptyState' src/pages/admin/ViolationRulesPage.tsx src/pages/admin/MonitoringPoliciesPage.tsx src/pages/admin/AcknowledgmentReportPage.tsx src/pages/admin/DisputeMetricsPage.tsx src/pages/admin/DisputeEscalationAuditPage.tsx src/pages/CompliancePage.tsx | wc -l` deve dar 0 (hoje 6); `rg --files-without-match 'isError' src/components/admin/SlackIntegrationsCard.tsx src/components/admin/SlackDlqCard.tsx src/components/admin/SlackWebhookMttrCard.tsx src/components/admin/SlackUptimeHistoryCard.tsx src/components/admin/SlackFallbackSettingsCard.tsx src/components/admin/SlackFallbackHistoryCard.tsx | wc -l` deve dar 0 (hoje 6); `grep -c 'envios: 0, uptime: 100' src/components/admin/SlackUptimeHistoryCard.tsx` deve dar 0 (hoje 1). Com a consulta bloqueada, as telas e os cartões mostram o aviso com "Tentar novamente", nenhum diz "nenhuma regra" e a disponibilidade mostra "—".
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E112 — Avisar quando ponto, folhas, projetos, escalas, agenda e cercas não carregam

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 10 telas e painéis de ponto, folha, projetos, escalas, agenda e cercas geográficas a falha de carga aparece como lista vazia ou zero.
- Usuário percebe: Se a internet cair, a tela para de dizer que não há ninguém trabalhando ou nenhuma folha.
- Evidência: `src/pages/TimeClockPage.tsx:111` · `src/pages/TimeClockPage.tsx:137` · `src/pages/TimesheetsPage.tsx:28` · `src/hooks/useGeofencingPage.ts:76` · `src/components/geofence/GeofenceDashboard.tsx:8` · NÃO VERIFICADO VISUALMENTE (10 arquivos sem leitura de erro)
- Mudança: Ler isError e refetch de cada consulta (useWorkSchedulesPage e useGeofencingPage passam a devolver os dois). Falha sem dado → o bloco ErrorEmptyState de src/components/EmptyStates.tsx, com o botão "Tentar novamente" ligado ao refetch, antes do vazio; indicadores → "—". No Ponto, contar também a falha da lista de pessoas e a dos registros abertos: nesse segundo caso, desligar o botão Saída, que sem o registro não teria o que fechar.
- Arquivos: `src/pages/TimeClockPage.tsx`, `src/pages/TimesheetsPage.tsx`, `src/pages/AttendancePage.tsx`, `src/pages/HoursTrackingPage.tsx`, `src/pages/ProjectsPage.tsx`, `src/pages/WorkSchedulesPage.tsx`, `src/pages/CalendarPage.tsx`, `src/pages/GeofencingPage.tsx`, `src/pages/GeofenceViolationsPage.tsx`, `src/components/geofence/GeofenceDashboard.tsx`, `src/hooks/useWorkSchedulesPage.ts`, `src/hooks/useGeofencingPage.ts`
- Aceite: `grep -L 'isError' src/pages/TimeClockPage.tsx src/pages/TimesheetsPage.tsx src/pages/AttendancePage.tsx src/pages/HoursTrackingPage.tsx src/pages/ProjectsPage.tsx | wc -l` deve dar 0 (hoje 5); `grep -L 'isError' src/hooks/useWorkSchedulesPage.ts src/pages/CalendarPage.tsx src/hooks/useGeofencingPage.ts src/pages/GeofenceViolationsPage.tsx src/components/geofence/GeofenceDashboard.tsx | wc -l` deve dar 0 (hoje 5). Com a consulta bloqueada, as 10 áreas mostram o aviso com "Tentar novamente" e nenhuma mostra 0 ou "nenhum".
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E113 — Mostrar o erro em relatórios, análise com IA e cartões semanais

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 6 telas e painéis de relatório a falha aparece como "nenhum relatório"; 2 cartões semanais ficam carregando sem fim e 2 blocos de Benchmarking e Mineração de processos aparecem vazios.
- Usuário percebe: Quando o sistema falha, a pessoa é avisada e pode tentar de novo, em vez de achar que perdeu os relatórios.
- Evidência: `src/components/productivity/WeeklyTrendCard.tsx:83` · `src/components/productivity/WeeklyInsightsCard.tsx:97` · `src/pages/ReportDetailPage.tsx:40` · `src/hooks/useScheduledReportsPage.ts:89` · `src/hooks/useReportsPage.ts:88` (6 telas e painéis sem bloco de erro; 2 cartões com carga sem fim; 2 blocos vazios)
- Mudança: Ler isError e refetch de cada consulta (useScheduledReportsPage, useReportsPage e useAIAnalysisPage passam a devolver os dois). Falha sem dado → o bloco ErrorEmptyState de src/components/EmptyStates.tsx, com o botão "Tentar novamente" ligado ao refetch, antes do vazio e de "Relatório não encontrado". Cartões semanais: "isLoading || !data" → esqueleto só com isLoading, erro com isError e vazio quando não há dado. Série diária do Benchmarking e caminhos da Mineração: o mesmo bloco que as outras partes dessas telas já usam.
- Arquivos: `src/pages/ReportsPage.tsx`, `src/pages/CustomReportsPage.tsx`, `src/pages/ReportDetailPage.tsx`, `src/pages/ScheduledReportsPage.tsx`, `src/pages/AIAnalysisPage.tsx`, `src/components/reports/ReportRunsPanel.tsx`, `src/hooks/useReportsPage.ts`, `src/hooks/useScheduledReportsPage.ts`, `src/hooks/useAIAnalysisPage.ts`, `src/components/productivity/WeeklyTrendCard.tsx`, `src/components/productivity/WeeklyInsightsCard.tsx`, `src/pages/admin/BenchmarkingPage.tsx`, `src/pages/admin/ProcessMiningPage.tsx`
- Aceite: `grep -L 'ErrorEmptyState' src/pages/ReportsPage.tsx src/pages/CustomReportsPage.tsx src/pages/ReportDetailPage.tsx src/pages/ScheduledReportsPage.tsx src/pages/AIAnalysisPage.tsx src/components/reports/ReportRunsPanel.tsx | wc -l` deve dar 0 (hoje 6); `grep -nE 'isLoading \|\| !data' src/components/productivity/WeeklyTrendCard.tsx src/components/productivity/WeeklyInsightsCard.tsx | wc -l` deve dar 0 (hoje 2); `cat src/pages/admin/BenchmarkingPage.tsx src/pages/admin/ProcessMiningPage.tsx | grep -cE '(seriesQuery|pathsQuery)\.isError'` deve dar ao menos 2 (hoje 0). Com a consulta bloqueada, todas mostram o aviso com "Tentar novamente", e nenhum cartão semanal continua carregando.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E114 — Mostrar erro de carga nas telas de vazamento de dados e de risco

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 5 telas de segurança (incidentes e políticas de vazamento, painel, ajustes e perfil de risco) a falha aparece como "Nenhum incidente registrado ainda." ou tela sem dados; 4 consultas descartam o erro.
- Usuário percebe: Se a consulta falhar, a tela avisa e oferece tentar de novo, em vez de dizer que está tudo limpo.
- Evidência: `src/pages/admin/DLPIncidentsPage.tsx:61` · `src/pages/admin/DLPIncidentsPage.tsx:93` · `src/pages/admin/DLPPoliciesPage.tsx:101` · `src/hooks/useRiskScores.ts:76` · `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx:19` (4 consultas descartam o erro; 5 telas sem bloco de erro)
- Mudança: "const { data }" → "const { data, error }" nas 4 consultas, guardando a falha em estado; useTopRiskyUsers passa a devolver error e refresh; o perfil de risco usa o error e o refresh que useRiskScores já devolve. Falha sem dado → ErrorEmptyState de src/components/EmptyStates.tsx, com "Tentar novamente" chamando a carga de novo, antes do vazio. Em Ajustes de risco, a falha esconde o botão de salvar.
- Arquivos: `src/pages/admin/DLPIncidentsPage.tsx`, `src/pages/admin/DLPPoliciesPage.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/pages/admin/ueba/UEBASettingsPage.tsx`, `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx`, `src/hooks/useRiskScores.ts`
- Aceite: `rg -n 'const \{ data \} = await supabase|\{ data: cls \}' src/pages/admin/DLPIncidentsPage.tsx src/pages/admin/DLPPoliciesPage.tsx src/pages/admin/ueba/UEBASettingsPage.tsx src/hooks/useRiskScores.ts | wc -l` deve dar 0 (hoje 4); `rg --files-without-match 'ErrorEmptyState' src/pages/admin/DLPIncidentsPage.tsx src/pages/admin/DLPPoliciesPage.tsx src/pages/admin/ueba/UEBADashboardPage.tsx src/pages/admin/ueba/UEBASettingsPage.tsx src/pages/admin/ueba/EmployeeRiskProfilePage.tsx | wc -l` deve dar 0 (hoje 5). Com a consulta bloqueada, as 5 telas mostram o aviso com "Tentar novamente" e nenhuma diz "nenhum incidente".
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E115 — Mostrar erro em chaves, webhooks, notificações, integrações e WhatsApp

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 6 telas de configuração a falha de carga aparece como lista vazia, tudo desligado ou formulário com valores de fábrica.
- Usuário percebe: Uma queda deixa de parecer que tudo foi apagado, e ninguém cria chave repetida nem salva por cima do que já existia.
- Evidência: `src/pages/ApiKeysPage.tsx:201` · `src/pages/WebhooksPage.tsx:88` · `src/pages/NotificationSettingsPage.tsx:16` · `src/hooks/useIntegrations.ts:89` · `src/hooks/useWhatsAppIntegrationPage.ts:76` (6 telas sem bloco de erro)
- Mudança: Ler isError e refetch de cada consulta (useAgentKeysPage, useIntegrations e useWhatsAppIntegrationPage passam a devolver os dois). Falha sem dado → o bloco ErrorEmptyState de src/components/EmptyStates.tsx, com o botão "Tentar novamente" ligado ao refetch, antes do vazio. Em Notificações e WhatsApp, na falha não mostrar o formulário nem Salvar; em Chaves, desligar o botão de criar.
- Arquivos: `src/pages/ApiKeysPage.tsx`, `src/pages/WebhooksPage.tsx`, `src/pages/NotificationSettingsPage.tsx`, `src/pages/IntegrationsPage.tsx`, `src/pages/IntegrationSettingsPage.tsx`, `src/pages/WhatsAppIntegrationPage.tsx`, `src/hooks/useAgentKeysPage.ts`, `src/hooks/useIntegrations.ts`, `src/hooks/useWhatsAppIntegrationPage.ts`
- Aceite: `rg --files-without-match 'ErrorEmptyState' src/pages/ApiKeysPage.tsx src/pages/WebhooksPage.tsx src/pages/NotificationSettingsPage.tsx src/pages/IntegrationsPage.tsx src/pages/IntegrationSettingsPage.tsx src/pages/WhatsAppIntegrationPage.tsx | wc -l` deve dar 0 (hoje 6). Com a consulta bloqueada, as 6 telas mostram o aviso com "Tentar novamente" e nenhum formulário pode ser salvo.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E116 — Não mostrar zero enquanto carrega ou quando faltou dado nas telas de análise

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 5 telas de análise os indicadores mostram 0 durante a carga ou na falha: só na Analytics são 4, e a nota de produtividade vira 0 "Baixo" em vermelho quando não há uso no período.
- Usuário percebe: Ninguém toma decisão em cima de um zero que só queria dizer "ainda carregando" ou "sem dados".
- Evidência: `src/pages/AnalyticsPage.tsx:63` · `src/pages/SmartRecommendationsPage.tsx:78` · `src/pages/admin/BenchmarkingPage.tsx:196` · `src/pages/admin/ProcessMiningPage.tsx:196` · `src/components/productivity/ProductivityScoreCard.tsx:31` (4 indicadores na Analytics, 3 em Recomendações, 2 em Benchmarking, 2 em Mineração e 1 nota)
- Mudança: Durante a carga → Skeleton h-8 w-20 no lugar do número; falha ou sem dado → "—"; zero só quando a consulta respondeu zero. ProductivityScoreCard: total 0 → devolver null e mostrar "—" com "Sem dados no período" em text-muted-foreground, sem cor de nota. Na Mineração, o funil ganha esqueleto enquanto carrega, em vez de parecer vazio.
- Arquivos: `src/pages/AnalyticsPage.tsx`, `src/pages/SmartRecommendationsPage.tsx`, `src/pages/admin/BenchmarkingPage.tsx`, `src/pages/admin/ProcessMiningPage.tsx`, `src/components/productivity/ProductivityScoreCard.tsx`
- Aceite: `grep -nE 'data\?\.[a-zA-Z]+ \|\| 0' src/pages/AnalyticsPage.tsx | wc -l` deve dar 0 (hoje 4); `grep -c 'if (total === 0) return 0;' src/components/productivity/ProductivityScoreCard.tsx` deve dar 0 (hoje 1); `grep -cE 'roi\?\.(valor_economizado|horas_por_incidente) \?\? 0' src/pages/admin/ProcessMiningPage.tsx` deve dar 0 (hoje 2). Com rede lenta aparece o esqueleto e nunca 0; sem uso no período, a nota mostra "—" e "Sem dados no período", sem vermelho.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E117 — Pedir confirmação com o nome do item antes de excluir cadastros, escalas e projetos

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 11 pontos a exclusão não segue o padrão: 4 agem no primeiro clique (departamento, conquista, comentário e escala de uma pessoa), 3 usam a caixa cinza do navegador, 1 usa uma janela comum e 3 perguntam sem dizer o nome (equipe, projeto e tarefa).
- Usuário percebe: Um toque errado não apaga mais nada, e a pergunta mostra exatamente o que será excluído.
- Evidência: `src/pages/DepartmentsPage.tsx:89` · `src/components/gamification/EmployeeGamificationPanel.tsx:208` · `src/pages/RolesPage.tsx:321` · `src/pages/TeamsPage.tsx:332` · `src/pages/WorkSchedulesPage.tsx:310` · `src/pages/ProjectsPage.tsx:704` (11 pontos em 10 arquivos: 4 no primeiro clique, 3 na caixa do navegador, 1 em janela comum e 3 sem o nome.)
- Mudança: Nos 11 pontos, usar AlertDialog com título "Excluir {nome}?" (conquista: "Remover a conquista {nome}?"; fila do Slack: "Descartar a mensagem {título}?"), uma frase com a consequência, Cancelar e a ação com variant="destructive" criada na E060. Guardar em estado o item escolhido e só chamar a gravação no botão da janela. Em Equipes, buscar o nome na lista pelo confirmDeleteId. Em Papéis, trocar Dialog por AlertDialog e manter o texto que já cita o nome. Comentário não tem nome: usar "Excluir este comentário?" com o começo do texto. Escala: "Remover {funcionário} da escala {escala}?", com os nomes que a linha já mostra. Projetos: "Excluir o projeto {nome}?" e "Excluir a tarefa {nome}?", pelo id guardado.
- Arquivos: `src/pages/DepartmentsPage.tsx`, `src/components/gamification/EmployeeGamificationPanel.tsx`, `src/components/ViolationCommentsPanel.tsx`, `src/components/EmployeeHeader.tsx`, `src/components/admin/SlackDlqCard.tsx`, `src/components/admin/SlackIntegrationsCard.tsx`, `src/pages/RolesPage.tsx`, `src/pages/TeamsPage.tsx`, `src/pages/WorkSchedulesPage.tsx`, `src/pages/ProjectsPage.tsx`
- Aceite: Nenhuma caixa do navegador: `rg -n '[^a-zA-Z.]confirm\(' src --glob '!*.test.*' | wc -l` (hoje 3, alvo 0). Nenhuma exclusão direta e nenhum título sem nome: `rg -n '=> deleteDepartment.mutate\(dept.id\)|=> handleRemover\(conquista.id\)|=> deleteComment.mutate\(|<DialogTitle>Excluir fun|>Excluir equipe\?<' src/pages/DepartmentsPage.tsx src/components/gamification/EmployeeGamificationPanel.tsx src/components/ViolationCommentsPanel.tsx src/pages/RolesPage.tsx src/pages/TeamsPage.tsx | wc -l` (hoje 5, alvo 0). Na tela: clicar em Excluir abre a janela com o nome do item; Cancelar e Esc não gravam nada. Escala: `rg -n 'onClick=\{\(\) => handleRemoveAssignment\(es.id\)\}' src/pages/WorkSchedulesPage.tsx | wc -l` (hoje 1, alvo 0). Projetos: `rg -n '>Excluir (projeto|tarefa)\?<' src/pages/ProjectsPage.tsx | wc -l` (hoje 2, alvo 0).
- Impacto: A · Esforço: M · Risco: M
- Depende de: E060
- Status: [x]

### E118 — Avisar quando Coaching, Sentimento, EDR e Mineração não carregam

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: As 4 telas tratam falha e espera como "não há nada": Coaching diz "Nada para empurrar agora" e nunca avisa que não conseguiu ler a empresa; Sentimento e EDR dizem "Sem empresa vinculada" quando a consulta falha; Mineração diz "Nenhuma interação" enquanto carrega.
- Usuário percebe: A tela diz quando falhou ou ainda está carregando, e o gestor não conclui que a equipe está bem sem ter visto os dados.
- Evidência: `src/pages/admin/CoachingNudgesPage.tsx:93` · `src/pages/admin/CoachingNudgesPage.tsx:185` · `src/pages/admin/SentimentPage.tsx:135` · `src/pages/admin/EdrConsolesPage.tsx:144` · `src/pages/admin/IntegrationMiningPage.tsx:240` (9 pontos em 4 telas: 4 falhas ao ler a empresa, 3 listas de Mineração sem aviso de carga ou de erro, a Evolução diária de Sentimento e as abas Detecções e Ações de EDR durante a carga)
- Mudança: Falha ao ler a empresa → ErrorEmptyState com "Tentar novamente", nas 4 telas, antes de qualquer "vazio" ou "Sem empresa vinculada". Leitura ainda em curso, inclusive a da empresa → Skeleton: Coaching (lista e os 3 números; manter "Carregando nudges" em sr-only, porque o teste coaching-nudges-wiring procura esse texto), Mineração (Rede, Pessoas e Conectores), Detecções e Ações em EDR. Mineração: "fora do expediente" e Conectores passam a mostrar o erro. Sentimento: Evolução diária com erro → ErrorEmptyState. EDR: "Tentar novamente" repete a consulta, em vez de recarregar a página; para isso useEdrConsole passa a devolver o refetch e a carga e o erro também da consulta de ações, que hoje ficam de fora. useEmpresaDoUsuario em useIntegrationMining deixa de descartar o erro da consulta. Só apresentação: a consulta de Coaching que nunca encontra a empresa está em "Fora de escopo".
- Arquivos: `src/pages/admin/CoachingNudgesPage.tsx`, `src/pages/admin/SentimentPage.tsx`, `src/pages/admin/IntegrationMiningPage.tsx`, `src/pages/admin/EdrConsolesPage.tsx`, `src/hooks/useIntegrationMining.ts`, `src/hooks/useEdrConsole.ts`
- Aceite: Erro da empresa: `rg -o 'empresa(Query)?\.isError' src/pages/admin/CoachingNudgesPage.tsx src/pages/admin/SentimentPage.tsx src/pages/admin/IntegrationMiningPage.tsx src/pages/admin/EdrConsolesPage.tsx | wc -l` (hoje 0, alvo >=4). Recarregar a página: `rg -n 'window.location.reload\(\)' src/pages/admin/EdrConsolesPage.tsx | wc -l` (hoje 1, alvo 0). Erro descartado: `rg -n 'const \{ data \} = await supabase' src/hooks/useIntegrationMining.ts | wc -l` (hoje 1, alvo 0). Mineração: `rg -o '(redeQuery|pessoasQuery|connectorsQuery)\.isLoading' src/pages/admin/IntegrationMiningPage.tsx | wc -l` (hoje 0, alvo >=3) e `rg -o 'pessoasQuery\.isError|connectorsQuery\.isError' src/pages/admin/IntegrationMiningPage.tsx | wc -l` (hoje 1, alvo >=3). Evolução diária: `rg -o 'diarioQuery\.isError' src/pages/admin/SentimentPage.tsx | wc -l` (hoje 0, alvo >=1). Na tela, com o servidor respondendo erro, as 4 mostram o aviso com "Tentar novamente"; com a rede lenta, nenhuma diz "Nenhum" ou "Nada" antes da resposta.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E063
- Status: [x]

### E119 — Mostrar erro de carga em vez de "vazio" ou "tudo bem" em 8 telas técnicas

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em 8 telas, 11 pontos não tratam a falha da consulta: a telemetria diz "Isso é bom!", os limites dizem "Nenhum limite configurado" e a privacidade mostra o valor padrão como se fosse o salvo.
- Usuário percebe: Quando os dados não carregam, a tela avisa e deixa tentar de novo, em vez de afirmar que está tudo certo.
- Evidência: `src/pages/admin/TelemetryTable.tsx:43` · `src/pages/FontesSincronizacaoPage.tsx:527` · `src/pages/admin/DisasterRecoveryPage.tsx:198` · `src/hooks/useRateLimitDashboardPage.ts:339` · `src/pages/admin/ScreenCapturePrivacyPage.tsx:24` (11 pontos em 8 telas: telemetria, histórico de sincronização, empresas e regiões do FinOps, backups e testes de recuperação, limites e exceções por empresa, funções do servidor, saúde das integrações e privacidade das capturas.)
- Mudança: Em cada ponto, testar o erro antes do vazio e mostrar DataError (src/components/ui/DataState.tsx) com o que falhou e "Tentar novamente" ligado ao refetch da mesma consulta. Telemetria: passar isError e onRetry para a tabela. FinOps: ler companiesQuery.isError e o isError que useCompanyRegions já devolve; expor refetch no hook. Limites: separar no hook o erro dos limites e o erro das exceções (overridesQuery.isError, hoje ignorado). Privacidade: o hook passa a devolver isError e refetch; no erro o formulário não aparece, para ninguém salvar o valor padrão por cima do real.
- Arquivos: `src/pages/AdminTelemetriaPage.tsx`, `src/pages/admin/TelemetryTable.tsx`, `src/pages/FontesSincronizacaoPage.tsx`, `src/pages/admin/FinopsPage.tsx`, `src/hooks/useFinops.ts`, `src/pages/admin/DisasterRecoveryPage.tsx`, `src/pages/admin/RateLimitDashboardPage.tsx`, `src/hooks/useRateLimitDashboardPage.ts`, `src/pages/admin/EdgeFunctionDashboard.tsx`, `src/pages/admin/IntegrationsHealthPage.tsx`, `src/pages/admin/ScreenCapturePrivacyPage.tsx`, `src/hooks/useScreenCapturePrivacy.ts`
- Aceite: Telas que nunca leem o erro: `rg --files-without-match 'isError' src/pages/AdminTelemetriaPage.tsx src/pages/admin/EdgeFunctionDashboard.tsx src/pages/admin/IntegrationsHealthPage.tsx src/pages/admin/ScreenCapturePrivacyPage.tsx | wc -l` (hoje 4, alvo 0). Consultas tratadas nas outras: `rg -o 'companiesQuery.isError|runs.isError|backups.isError|drills.isError' src/pages/FontesSincronizacaoPage.tsx src/pages/admin/FinopsPage.tsx src/pages/admin/DisasterRecoveryPage.tsx | sort -u | wc -l` (hoje 0, alvo >=4). Exceções por empresa: `rg -n 'overridesQuery.isError' src/hooks/useRateLimitDashboardPage.ts | wc -l` (hoje 0, alvo >=1). Na tela: com a consulta falhando, as 8 telas mostram a mensagem de erro e o botão "Tentar novamente", e a de privacidade não mostra o formulário.
- Impacto: A · Esforço: G · Risco: B
- Depende de: E063
- Status: [x]

## Onda 8 — Navegação e acessibilidade (12 etapas)

### E120 — Manter o botão do menu no topo em todas as telas do celular

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: No celular o botão do menu só existe no Dashboard: nas outras telas ele vira a seta de voltar, e a barra de baixo leva a apenas 5 destinos.
- Usuário percebe: Dá para abrir o menu e bater o ponto a partir de qualquer tela, sem voltar ao Dashboard.
- Evidência: `src/components/Header.tsx:133` · `src/components/Header.tsx:146` · `src/components/layout/BottomNav.tsx:24` (1 condição no topo, que vale para todas as telas fora do Dashboard.)
- Mudança: Botão do menu sem condição (continua só abaixo de 768 px) e sempre na primeira posição. A seta de voltar aparece ao lado apenas nas telas de detalhe, reconhecidas por uma lista de rotas com identificador usada com matchPath: funcionário, atividade, alerta, violação, captura, relatório, usuário, equipe, departamento, risco por funcionário e tela ao vivo. As outras telas já têm menu, trilha e barra de baixo.
- Arquivos: `src/components/Header.tsx`, `src/test/header-enhanced.test.tsx`
- Aceite: Condição removida: `rg -n '^\s*\{isDashboard && \($' src/components/Header.tsx | wc -l` (hoje 1, alvo 0). Na tela, em 375 px: o botão "Abrir menu de navegação" existe em /time-clock e abre o menu; em /violations/:id aparecem menu e voltar, sem rolagem lateral no topo.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E121 — Avisar quando a pessoa não tem acesso à tela que abriu

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: O menu mostra os mesmos 94 itens para todos os perfis, e 3 bloqueios de acesso mandam a pessoa para o Dashboard sem nenhuma mensagem.
- Usuário percebe: Quem clica em uma tela restrita entende que falta permissão, em vez de achar que o sistema falhou.
- Evidência: `src/guards/index.tsx:52` · `src/guards/index.tsx:71` · `src/guards/index.tsx:91` · NÃO VERIFICADO VISUALMENTE (3 bloqueios: administrador, permissão e gestor.)
- Mudança: Criar no mesmo arquivo um componente único que, ao montar (useEffect), mostra o aviso "Seu perfil não tem acesso a esta tela. Fale com o administrador." e devolve o redirecionamento atual. Usar um id fixo no toast do sonner para não repetir o aviso. Trocar os 3 retornos por ele. O bloqueio de visitante (tela de entrada com sessão aberta) continua sem aviso. As regras de permissão não mudam.
- Arquivos: `src/guards/index.tsx`, `src/test/permission-guard.test.tsx`, `src/test/supervisor-guard.test.tsx`
- Aceite: Aviso existe: `rg --files-without-match 'não tem acesso' src/guards/index.tsx | wc -l` (hoje 1, alvo 0). Redirecionamentos mudos: `rg -n 'return <Navigate to="/dashboard" replace />;' src/guards/index.tsx | wc -l` (hoje 4, alvo <=2) (ficam o de visitante e o do componente novo). Na tela: usuário comum que abre /admin/users cai no Dashboard e lê o aviso uma única vez; o teste do bloqueio por permissão confere o texto.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E122 — Tirar da trilha do topo os links que levam a página inexistente

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em 58 telas a trilha do topo tem link para um dos 7 endereços que não existem, como /admin, /admin/dlp e /ai.
- Usuário percebe: Clicar na trilha do topo nunca mais abre "Página não encontrada".
- Evidência: `src/components/layout/Breadcrumbs.tsx:70` · `src/components/layout/Breadcrumbs.tsx:74` · `src/components/layout/Breadcrumbs.tsx:108` (58 telas (sem contar as 3 de desenvolvimento) e 7 endereços: /admin (52 telas), /admin/dlp (5), /agents, /agents/:id, /ai, /docs e /organization.)
- Mudança: Cada item da trilha passa a saber se é página real: só vira link quando o caminho está cadastrado em routeLabels; o resto vira texto simples (BreadcrumbPage sem marcar como página atual). Cadastrar, em português, os 12 caminhos pais que existem e hoje não estão na lista (/activities, /admin/departments, /admin/teams, /admin/ueba, /admin/users, /alerts, /alerts/rules, /analytics, /geofencing, /integrations, /reports, /screenshots), para não perderem o link, e mais /docs/api ("Documentação da API") e /agents/onboarding ("Instalar agente"). Não usar src/constants/routes.ts como critério: ele tem /admin, que não é página, e não tem 6 pais reais.
- Arquivos: `src/components/layout/Breadcrumbs.tsx`, `src/test/breadcrumbs.test.tsx`
- Aceite: Link sem condição: `rg -n '<BreadcrumbLink asChild><Link to=\{item.path\}' src/components/layout/Breadcrumbs.tsx | wc -l` (hoje 1, alvo 0). Caminhos reais ainda não cadastrados: `for p in /activities /admin/departments /admin/teams /admin/ueba /admin/users /alerts /alerts/rules /analytics /geofencing /integrations /reports /screenshots /docs/api /agents/onboarding; do grep -q "'$p':" src/components/layout/Breadcrumbs.tsx || echo $p; done | wc -l` (hoje 14, alvo 0). Na tela: em /admin/dlp/incidents, "Admin" e "DLP" não são clicáveis; em /reports/:id, "Relatórios" continua clicável; em /docs/api e /agents/onboarding nenhum link abre página inexistente.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E123 — Retirar o menu Ações sem função do painel de comentários da violação

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Os 6 itens do menu "Ações" do painel de comentários não fazem nada ao clicar, e não há aviso.
- Usuário percebe: O gestor não acredita mais que resolveu uma violação que continua aberta: a ação fica só onde funciona.
- Evidência: `src/components/ViolationCommentsPanel.tsx:111` · `src/components/ViolationCommentsPanel.tsx:133` · `src/components/ViolationActionsTimeline.tsx:100` (6 itens: Reconhecer, Investigar, Escalar, Resolver, Dispensar e Reabrir.)
- Mudança: Retirar o menu "Ações" (linhas 102 a 146) e deixar só a situação atual. As ações reais já estão em "Registrar ação", na mesma tela, com justificativa e histórico. Limpar as importações que ficam sem uso. O menu de Editar e Excluir de cada comentário continua.
- Arquivos: `src/components/ViolationCommentsPanel.tsx`
- Aceite: Itens sem função: `rg -n '^\s*<DropdownMenuItem>$' src/components/ViolationCommentsPanel.tsx | wc -l` (hoje 6, alvo 0). Na tela /violations/:id há um só lugar para mudar a situação, o botão "Registrar ação", e ele grava.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E124 — Abrir o detalhe pela linha em Alertas e em Violações

- Onda: 8 Navegação e acessibilidade
- Tipo: Ajuste
- Problema: Em Alertas, 0 itens levam ao detalhe nem mostram o funcionário; em Violações, cada linha tem 2 ícones para ver o mesmo registro, e o do olho não tem nome.
- Usuário percebe: Você clica no título do alerta ou no nome da violação e abre a página completa.
- Evidência: `src/components/AlertList.tsx:41` · `src/pages/dashboard/DashboardCards.tsx:56` · `src/pages/ViolationsPage.tsx:636` · `src/pages/ViolationsPage.tsx:640` (2 listas; em Violações, 24 botões de olho sem nome medidos na tela.)
- Mudança: Alertas: título vira Link para generateRoute.alert(alert.id), e a linha mostra o nome do funcionário, que já vem na consulta; preencher employeeName no mapeamento de useAlerts. Violações: o nome do funcionário vira Link para a página completa, sai o ícone de link externo e fica só o olho, que abre o resumo na janela, com aria-label "Ver resumo da violação de {nome}" e title igual.
- Arquivos: `src/components/AlertList.tsx`, `src/hooks/useAlerts.ts`, `src/pages/ViolationsPage.tsx`
- Aceite: Lista de alertas sem link: `rg --files-without-match '<Link' src/components/AlertList.tsx | wc -l` (hoje 1, alvo 0). Ícone repetido em Violações: `rg -n 'Ver página completa da violação' src/pages/ViolationsPage.tsx | wc -l` (hoje 1, alvo 0). Olho sem nome: `rg -n '<Button variant=\"ghost\" size=\"sm\" onClick=\{\(\) => handleViewDetails\(violation\)\}>$' src/pages/ViolationsPage.tsx | wc -l` (hoje 1, alvo 0). Na tela: clicar no título abre /alerts/:id e a linha diz de quem é o alerta; clicar no nome abre /violations/:id.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E071, E072
- Status: [x]

### E125 — Usar um nome só por tela no menu, na trilha, no título, na busca e na aba

- Onda: 8 Navegação e acessibilidade
- Tipo: Padronização
- Problema: Dos 94 itens do menu, 51 têm nome diferente do título da tela (37 mesmo ignorando acento e maiúscula), porque há 5 listas de nomes separadas.
- Usuário percebe: Você clica em "Papéis" e chega em uma tela com esse mesmo nome, igual no topo, na busca e na aba do navegador.
- Evidência: `src/components/AppSidebar.tsx:205` · `src/components/layout/Breadcrumbs.tsx:19` · `src/components/CommandPalette.tsx:101` · `src/hooks/useDocumentTitle.ts:4` · `src/components/layout/BottomNav.tsx:22` (51 telas com nomes diferentes; 5 listas: menu, trilha, busca rápida, barra de baixo e aba do navegador.)
- Mudança: Criar src/constants/route-names.ts (rota → nome, ou chave do dicionário quando ela já existe, para manter os 6 idiomas) e fazer menu, trilha, busca rápida, barra de baixo e aba do navegador lerem dali. Nas telas com nome diferente, o PageHeader usa o mesmo nome e o complemento vai para a descrição. Seguir os termos do padrão, com acento e só a primeira letra maiúscula: "Papéis e permissões", "Escalas de trabalho", "Políticas DLP", "Incidentes DLP", "Documentos protegidos (DLP)", "Análise de comportamento (UEBA)", "Classificação MITRE ATT&CK", "Alta disponibilidade", "Diagnóstico ICE/TURN", "Edge Functions". Na barra de baixo, /violations passa de "Segurança" para "Violações".
- Arquivos: (novo) `src/constants/route-names.ts`, (novo) `src/test/route-names.test.ts`, `src/components/AppSidebar.tsx`, `src/components/layout/Breadcrumbs.tsx`, `src/components/CommandPalette.tsx`, `src/components/layout/BottomNav.tsx`, `src/hooks/useDocumentTitle.ts`, `src/pages/*.tsx`, `src/pages/admin/*.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/test/breadcrumbs.test.tsx`
- Aceite: Nomes escritos à mão no menu, na trilha e na busca: `rg -nP '(label|labelKey): ?[\x27"][A-ZÀ-Ú][^,]*, (path|parent):' src/components/AppSidebar.tsx src/components/layout/Breadcrumbs.tsx src/components/CommandPalette.tsx | wc -l` (hoje 94, alvo 0). Nomes à mão na aba do navegador: `rg -n "^  '/[a-z-]+': '" src/hooks/useDocumentTitle.ts | wc -l` (hoje 23, alvo 0). Títulos de segurança diferentes do menu: `rg -n 'DLP — |UEBA — |Fingerprints de Documentos|Fingerprints DLP|"Politicas DLP"|"Analise de Comportamento' src/components/AppSidebar.tsx src/pages/admin/DLPPoliciesPage.tsx src/pages/admin/DLPIncidentsPage.tsx src/pages/admin/DlpFingerprintsPage.tsx src/pages/admin/ueba/UEBADashboardPage.tsx | wc -l` (hoje 7, alvo 0). Títulos técnicos diferentes do menu: `rg --no-filename 'Monitoramento de Edge Functions|STUN / TURN|Alta Disponibilidade e Failover' src/pages/admin/EdgeFunctionDashboard.tsx src/pages/admin/IceDiagnosticsPage.tsx src/pages/admin/DisasterRecoveryPage.tsx | wc -l` (hoje 3, alvo 0). O teste novo percorre as rotas do menu e falha se alguma não tiver nome na lista. Na tela: menu, trilha, título e aba iguais nas 51 telas.
- Impacto: A · Esforço: G · Risco: M
- Depende de: E122
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: ProjectsPage: `Selecione um projeto`/`projeto a esquerda` = 0 e `isSelected ? null` = 0

### E126 — Dar nome aos filtros e botões só de ícone em violações, alertas e Slack

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em 8 arquivos, 20 controles não têm nome para o leitor de tela (13 seletores, 4 botões de ícone, 2 chaves e 1 busca), e Excluir regra usa o triângulo de alerta no lugar da lixeira.
- Usuário percebe: O leitor de tela diz o que cada controle faz, e o ícone de excluir deixa de parecer um aviso.
- Evidência: `src/components/AlertFilters.tsx:38` · `src/pages/ViolationsPage.tsx:515` · `src/components/admin/SlackIntegrationsCard.tsx:398` · `src/components/admin/SlackFallbackSettingsCard.tsx:227` · `src/pages/admin/ViolationRulesPage.tsx:291` (20 controles sem nome em 8 arquivos e 1 ícone errado em Regras. Medido na tela: 11 em Escalações, 10 em Saúde das integrações, 3 em Violações (sem contar os olhos), 2 em Alertas, 1 no detalhe da violação e 1 em Normas.)
- Mudança: Filtro sem rótulo visível: aria-label no SelectTrigger ("Filtrar por severidade", "Filtrar por situação", "Filtrar por tipo", "Empresa"). Campo com rótulo visível: ligar com id e htmlFor (cards do Slack, "Aplicação" em Políticas, "Situação" em Normas). Botões: "Limpar filtros", "Ações do comentário", "Enviar comentário", "Adicionar destinatário". Chaves do e-mail reserva: nome igual ao texto ao lado. Busca de Políticas: "Buscar por nome". Regras: Excluir usa Trash2 e os ícones da linha ganham title igual ao aria-label.
- Arquivos: `src/components/AlertFilters.tsx`, `src/components/ViolationCommentsPanel.tsx`, `src/components/admin/SlackFallbackSettingsCard.tsx`, `src/components/admin/SlackIntegrationsCard.tsx`, `src/pages/ViolationsPage.tsx`, `src/pages/admin/ComplianceFrameworksPage.tsx`, `src/pages/admin/DisputeEscalationAuditPage.tsx`, `src/pages/admin/MonitoringPoliciesPage.tsx`, `src/pages/admin/ViolationRulesPage.tsx`
- Aceite: Seletores sem nome: `rg -Uno '<SelectTrigger(\s[^>]*)?>' src/components/AlertFilters.tsx src/pages/ViolationsPage.tsx src/components/admin/SlackIntegrationsCard.tsx src/components/admin/SlackFallbackSettingsCard.tsx src/pages/admin/DisputeEscalationAuditPage.tsx src/pages/admin/ComplianceFrameworksPage.tsx src/pages/admin/MonitoringPoliciesPage.tsx | grep -vE 'aria-label|id=' | wc -l` (hoje 13, alvo 0). Triângulo em Excluir regra: `rg -n '<AlertTriangle className="text-destructive h-4 w-4" />' src/pages/admin/ViolationRulesPage.tsx | wc -l` (hoje 1, alvo 0). Na tela: a regra button-name do axe dá 0 em Alertas, detalhe da violação, Normas, Escalações e Saúde das integrações.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E127 — Guardar busca, filtros e abas no endereço das telas de pessoas

- Onda: 8 Navegação e acessibilidade
- Tipo: Ajuste
- Problema: Nenhuma das 8 telas de pessoas guarda busca, filtro, aba, período ou dia no endereço, então abrir um item e voltar perde tudo.
- Usuário percebe: Voltar da ficha devolve a lista filtrada como estava, e o link filtrado pode ser enviado a um colega.
- Evidência: `src/hooks/useEmployeesPage.ts:94` · `src/pages/EmployeeDetailPage.tsx:117` · `src/pages/UsersPage.tsx:32` · `src/pages/GamificationPage.tsx:231` · `src/hooks/useGamificationPage.ts:29` (8 telas em 9 arquivos: Funcionários, ficha do funcionário, Usuários, Equipes, detalhe da equipe, Departamentos, Organograma e Gamificação.)
- Mudança: Trocar o useState de busca, filtro, aba, período e dia por useSearchParams, no mesmo formato de src/pages/admin/FileTransfersPage.tsx: replace: true e valor padrão fora do endereço. Parâmetros: q, status, equipe, aba, periodo e dia. Abas: defaultValue → value e onValueChange; valor desconhecido cai na aba padrão. Limpar filtros faz uma gravação só, porque duas seguidas se anulam. Estado de janela e de formulário continua fora do endereço.
- Arquivos: `src/hooks/useEmployeesPage.ts`, `src/pages/EmployeeDetailPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/TeamsPage.tsx`, `src/pages/TeamDetailPage.tsx`, `src/pages/DepartmentsPage.tsx`, `src/pages/OrgChartPage.tsx`, `src/pages/GamificationPage.tsx`, `src/hooks/useGamificationPage.ts`, `src/test/gamification-award-badge.test.tsx`, `src/test/gamification-period.test.tsx`
- Aceite: Arquivos que não leem o endereço: `rg --files-without-match "useSearchParams" src/hooks/useEmployeesPage.ts src/pages/EmployeeDetailPage.tsx src/pages/UsersPage.tsx src/pages/TeamsPage.tsx src/pages/TeamDetailPage.tsx src/pages/DepartmentsPage.tsx src/pages/OrgChartPage.tsx src/pages/GamificationPage.tsx src/hooks/useGamificationPage.ts | wc -l` (hoje 9, alvo 0). Na tela: filtrar Funcionários por equipe, abrir uma ficha e voltar mantém o filtro; recarregar a ficha na aba Forense abre na mesma aba.
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [x]

### E128 — Guardar filtros, busca e aba no endereço das telas de violações e normas

- Onda: 8 Navegação e acessibilidade
- Tipo: Ajuste
- Problema: Nenhuma das 10 telas com filtro guarda severidade, situação, tipo, busca, período, empresa ou aba da norma no endereço.
- Usuário percebe: Ao abrir uma violação e voltar, a lista continua filtrada, e o link filtrado pode ser enviado a um colega.
- Evidência: `src/pages/AlertsPage.tsx:17` · `src/hooks/useViolationsPage.ts:42` · `src/hooks/useDsarRequests.ts:182` · `src/pages/admin/DisputeMetricsPage.tsx:36` · `src/pages/admin/ComplianceFrameworksPage.tsx:221` (10 telas, uma por arquivo.)
- Mudança: Trocar o useState do filtro por useSearchParams, no mesmo formato de src/pages/admin/FileTransfersPage.tsx: replace: true e valor padrão fora do endereço. Parâmetros: q, severidade, situacao, tipo, de, ate, empresa e norma. Normas: a aba usa value e onValueChange; sem parâmetro ou com norma desconhecida, abre a primeira da lista depois da carga. Pedidos do titular: mexer só em useAdminDsarRequests, porque o cartão do próprio usuário usa outro hook do mesmo arquivo. Limpar filtros faz uma gravação só. Seleção de linhas e janelas continuam fora do endereço.
- Arquivos: `src/pages/AlertsPage.tsx`, `src/hooks/useViolationsPage.ts`, `src/hooks/useViolationRulesPage.ts`, `src/hooks/usePolicyExemptionsPage.ts`, `src/hooks/useMonitoringPoliciesPage.ts`, `src/hooks/useDsarRequests.ts`, `src/pages/admin/AcknowledgmentReportPage.tsx`, `src/pages/admin/DisputeMetricsPage.tsx`, `src/pages/admin/DisputeEscalationAuditPage.tsx`, `src/pages/admin/ComplianceFrameworksPage.tsx`, `src/test/policy-exemptions.test.tsx`, `src/test/dsar-requests.test.tsx`, `src/test/violations-bulk-resolve.test.tsx`
- Aceite: Arquivos que não leem o endereço: `rg --files-without-match "useSearchParams" src/pages/AlertsPage.tsx src/hooks/useViolationsPage.ts src/hooks/useViolationRulesPage.ts src/hooks/usePolicyExemptionsPage.ts src/hooks/useMonitoringPoliciesPage.ts src/hooks/useDsarRequests.ts src/pages/admin/AcknowledgmentReportPage.tsx src/pages/admin/DisputeMetricsPage.tsx src/pages/admin/DisputeEscalationAuditPage.tsx src/pages/admin/ComplianceFrameworksPage.tsx | wc -l` (hoje 10, alvo 0). Na tela: filtrar Violações por severidade alta, abrir uma e voltar mantém o filtro; recarregar mantém o filtro nas 10 telas.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: FocusTimePage: `space-y-6 p-6|<h1` = 0 e `r.interruptions > 5` = 0

### E129 — Devolver o foco ao botão que abriu a janela ao fechar

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Medido no navegador: ao fechar com Esc, 20 de 22 janelas perdem o foco, porque abrem sem um gatilho ligado a elas.
- Usuário percebe: Quem usa teclado fecha a janela e continua de onde estava, sem voltar ao começo da página.
- Evidência: `src/components/ui/dialog.tsx:55` · `src/components/ui/sheet.tsx:54` · `src/components/ui/alert-dialog.tsx:28` (20 de 22 janelas medidas; a causa está em 3 componentes base.)
- Mudança: Criar um hook único que guarda o elemento com foco no momento em que o conteúdo da janela monta (na primeira renderização de um componente interno, antes do autoFocus de qualquer campo). Em onCloseAutoFocus: chamar primeiro o que a tela passou; se ela não tratou e o elemento guardado ainda existe na página, chamar preventDefault e focar nele. Sem elemento guardado, manter o comportamento atual. Ligar em Dialog, Sheet e AlertDialog, para valer também nas confirmações de exclusão.
- Arquivos: `src/components/ui/dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/ui/alert-dialog.tsx`, (novo) `src/hooks/useReturnFocus.ts`, (novo) `src/components/ui/__tests__/return-focus.test.tsx`
- Aceite: Componentes sem tratamento: `rg --files-without-match 'onCloseAutoFocus' src/components/ui/dialog.tsx src/components/ui/sheet.tsx src/components/ui/alert-dialog.tsx | wc -l` (hoje 3, alvo 0). O teste novo abre por estado, fecha com Esc e confere o foco nos três. Na tela: em /admin/roles, abrir "Nova função", Esc, e o foco volta ao botão.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Entregue: hook `useReturnFocus` + `useOpenerTracking` na raiz (App); os três componentes base devolvem o foco ao gatilho em `onCloseAutoFocus`.
- Status: [x]

### E130 — Ter um só atalho para o conteúdo e nomes claros nas áreas de navegação

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em 107 telas a tecla Tab passa por 2 links iguais "Pular para o conteúdo principal", 2 áreas têm o mesmo nome "Navegação principal" e as 9 seções do menu não dizem se estão abertas.
- Usuário percebe: Quem usa teclado ou leitor de tela chega ao conteúdo com menos passos e entende cada área.
- Evidência: `index.html:50` · `src/layouts/MainLayout.tsx:42` · `src/components/AppSidebar.tsx:387` · `src/components/Header.tsx:275` · `src/components/layout/BottomNav.tsx:32` (6 pontos: link repetido, área repetida, botão de notificações, menu do usuário, barra de baixo sem nome e botão das seções do menu.)
- Mudança: Tirar o link fixo de index.html e ficar com o de SkipLinks, que tem os dois destinos. <nav id="main-nav"> → <div id="main-nav">, porque o menu de dentro já é a área de navegação. Nome de Notificações → "Notificações, {n} não lidas" (sem número quando for zero) e do avatar → "Menu do usuário, {iniciais}", contendo o texto visível. Barra de baixo: aria-label "Atalhos". Botão de seção do menu: type="button", aria-expanded e, só quando aberta, aria-controls com o id da lista; rótulo text-[10px] → text-xs. Criar as chaves novas nos 6 arquivos de idioma.
- Arquivos: `index.html`, `src/layouts/MainLayout.tsx`, `src/components/Header.tsx`, `src/components/AppSidebar.tsx`, `src/components/layout/BottomNav.tsx`, `src/i18n/locales/*.json`, `src/test/header-enhanced.test.tsx`
- Aceite: Link e área repetidos: `rg -n '<nav id="main-nav"|Pular para o conte' src/layouts/MainLayout.tsx index.html | wc -l` (hoje 2, alvo 0). Nomes sem o texto visível: `rg -n 'aria-label=\{t\("header.(notifications|userMenu)"\)\}' src/components/Header.tsx | wc -l` (hoje 2, alvo 0). Seções sem estado: `rg --files-without-match 'aria-expanded' src/components/AppSidebar.tsx | wc -l` (hoje 1, alvo 0). Barra de baixo sem nome: `rg --files-without-match 'aria-label' src/components/layout/BottomNav.tsx | wc -l` (hoje 1, alvo 0). Rótulo de seção em 10 px: `rg -n 'text-\[10px\] font-semibold tracking' src/components/AppSidebar.tsx | wc -l` (hoje 1, alvo 0). Na tela: o primeiro Tab mostra um só link para o conteúdo, e o axe não aponta landmark-unique nem label-content-name-mismatch no topo.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E131 — Traduzir os textos em inglês dos componentes base (fechar, paginação, atalhos)

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Os componentes base têm 18 linhas com texto em inglês, como "Close" em toda janela e "Previous" e "Next" na paginação.
- Usuário percebe: O leitor de tela diz "Fechar", e a paginação mostra "Anterior" e "Próxima".
- Evidência: `src/components/ui/dialog.tsx:70` · `src/components/ui/sheet.tsx:62` · `src/components/ui/pagination.tsx:52` · `src/components/skeletons/SettingsSkeleton.tsx:9` · `src/hooks/useSkipLinks.ts:74` · NÃO VERIFICADO VISUALMENTE (18 linhas em 7 arquivos: 6 na paginação, 5 nos atalhos de teclado, 2 na trilha, 2 no carregamento de Configurações, 1 na janela, 1 no painel lateral e 1 na busca.)
- Mudança: Close → Fechar; Previous e Next → Anterior e Próxima; Go to previous/next page → Ir para a página anterior/próxima; More pages → Mais páginas; More → Mais; pagination → Paginação; breadcrumb → Trilha de navegação; Search... → Buscar...; Loading settings → Carregando configurações; Skip to main content, navigation, search e footer → Pular para o conteúdo principal, a navegação, a busca e o rodapé; Navigated to → Foco em.
- Arquivos: `src/components/ui/pagination.tsx`, `src/components/ui/dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/ui/breadcrumb.tsx`, `src/components/ui/input.tsx`, `src/components/skeletons/SettingsSkeleton.tsx`, `src/hooks/useSkipLinks.ts`, `src/test/breadcrumbs.test.tsx`
- Aceite: Textos em inglês: `rg -n 'Skip to |Navigated to|Go to (previous|next) page|>(Previous|Next|More pages|Close|More)<|Search\.\.\.|Loading settings|aria-label="(pagination|breadcrumb)"' src/components/ui src/components/skeletons src/hooks/useSkipLinks.ts | wc -l` (hoje 18, alvo 0). Na árvore de acessibilidade, o botão de fechar da janela e do painel lateral se chama "Fechar".
- Impacto: M · Esforço: P · Risco: B
- Depende de: E056
- Status: [x]

## Onda 9 — Responsivo, textos e formatos (14 etapas)

### E132 — Traduzir filtros, tabela e gráfico da tela Atividades

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: A tela Atividades tem 15 linhas com texto em inglês: 7 nos filtros, 7 na tabela e 1 no gráfico.
- Usuário percebe: Filtros, colunas e o selo de tempo produtivo ficam todos em português.
- Evidência: `src/components/ActivityFilters.tsx:34` · `src/components/ActivityFilters.tsx:47` · `src/components/ActivityTable.tsx:37` · `src/components/ActivityTable.tsx:50` · `src/components/ApplicationBreakdown.tsx:13` (15 linhas em 3 arquivos.)
- Mudança: Employee → Funcionário; All employees → Todos os funcionários; Start Date e End Date → Data inicial e Data final; Last 7 days e Last 30 days → Últimos 7 dias e Últimos 30 dias; Time, Application, Title, Duration e Type → Horário, Aplicativo, Título, Duração e Classificação (se a E074 já entrou, a coluna Title virou Funcionário e fica como está); Unknown app → Aplicativo desconhecido; Productive e Unproductive → Produtivo e Improdutivo; Applications → Aplicativos. Ligar o rótulo Funcionário ao seletor com htmlFor e id.
- Arquivos: `src/components/ActivityFilters.tsx`, `src/components/ActivityTable.tsx`, `src/components/ApplicationBreakdown.tsx`
- Aceite: Textos em inglês: `rg -n 'Employee<|All employees|Start Date|End Date|Last (7|30) days|<TableHead>(Time|Application|Title|Duration|Type)<|Unknown app|Unproductive|>Applications<' src/components/ActivityFilters.tsx src/components/ActivityTable.tsx src/components/ApplicationBreakdown.tsx | wc -l` (hoje 15, alvo 0). Na tela /activities não há texto da interface em inglês.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E133 — Traduzir filtros, selo, botão e data da lista de Alertas

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: A lista de Alertas tem 12 linhas em inglês, inclusive o único botão da linha ("Acknowledge") e a data no formato "Dec 23, 2026".
- Usuário percebe: O gestor lê "Reconhecer" no botão, "Pendentes" no filtro e a data como 23/12/2026 14:05.
- Evidência: `src/components/AlertFilters.tsx:17` · `src/components/AlertFilters.tsx:26` · `src/components/AlertList.tsx:45` · `src/components/AlertList.tsx:49` · `src/components/AlertList.tsx:54` (12 linhas em 2 arquivos.)
- Mudança: All Severities, Low, Medium, High e Critical → Todas as severidades, Baixa, Média, Alta e Crítica; All, Unacknowledged e Acknowledged → Todos, Pendentes e Reconhecidos; selo → Reconhecido; botão → Reconhecer (o variant="outline" é da E071; não repetir aqui); placeholder Severity → Severidade; data → dd/MM/yyyy HH:mm.
- Arquivos: `src/components/AlertFilters.tsx`, `src/components/AlertList.tsx`
- Aceite: Textos e data em inglês: `cat src/components/AlertList.tsx src/components/AlertFilters.tsx | grep -E "'All Severities'|label: '(Low|Medium|High|Critical|All|Unacknowledged|Acknowledged)'|>Acknowledged<|^ *Acknowledge$|MMM dd, yyyy|placeholder=.Severity" | wc -l` (hoje 12, alvo 0). Na tela /alerts não há texto da interface em inglês nos filtros, no selo, no botão nem na data.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E134 — Mostrar severidade, status e tipo das violações em português

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: Em 15 pontos a severidade, em 10 o status, a origem ou o motivo e em 23 linhas o tipo da violação aparecem com o código do banco, como low, investigating e usb_device.
- Usuário percebe: Quem investiga lê Alta, Investigando e Dispositivo USB, com os mesmos nomes dos filtros e dos gráficos.
- Evidência: `src/pages/ViolationDetailPage.tsx:116` · `src/pages/ViolationsPage.tsx:249` · `src/pages/admin/DLPIncidentsPage.tsx:115` · `src/hooks/useDashboard.ts:272` · `src/components/disputes/DisputeSlaAlertsCard.tsx:57` (15 pontos de severidade, 10 de status, origem, categoria e motivo, 23 linhas de tipo, em cerca de 25 arquivos)
- Mudança: Severidade → SEVERITY_LABEL de src/lib/severity.ts, criado na E085. Status e tipo → novo src/lib/violation-labels.ts, com violationStatusLabel (Aberta, Investigando, Resolvida, Descartada) e violationTypeLabel, que reaproveita VIOLATION_TYPES e RULE_TYPES. Regra do tipo: código conhecido → nome em português; código desconhecido → troca _ por espaço e põe a primeira letra maiúscula; texto que já vem escrito, como "DLP: CPF", fica como está. Status ou severidade desconhecidos → "Outro". Categoria de contestação → DISPUTE_CATEGORY_LABEL, que já existe. Colunas do Excel também. No gráfico por tipo, traduzir só o rótulo: o valor passado ao clique continua o do banco.
- Arquivos: (novo) `src/lib/violation-labels.ts`, `src/pages/ViolationsPage.tsx`, `src/pages/ViolationDetailPage.tsx`, `src/pages/AlertDetailPage.tsx`, `src/pages/admin/DLPPoliciesPage.tsx`, `src/pages/admin/DLPIncidentsPage.tsx`, `src/components/AlertList.tsx`, `src/components/ScreenCapturesCard.tsx`, `src/components/ViolationsByTypeChart.tsx`, `src/components/ViolationsDrilldownDialog.tsx`, `src/components/violations/ViolationDetailDialog.tsx`, `src/components/violations/ViolationTimelineDialog.tsx`, `src/components/recordings/RecordingEventTimeline.tsx`, `src/components/employees/EmployeeViolationsTab.tsx`, `src/components/security/SecurityAlertsTab.tsx`, `src/components/disputes/DisputeSlaAlertsCard.tsx`, `src/components/admin/SlackDlqCard.tsx`, `src/components/admin/SlackFallbackHistoryCard.tsx`, `src/hooks/useDashboard.ts`, `src/hooks/useDashboardWidgets.ts`, `src/hooks/useNotifications.ts`, `src/hooks/useAlerts.ts`, `src/hooks/useRecordingSessions.ts`, `src/hooks/useDailyJourney.ts`, `src/hooks/useSecurityNotifications.ts`, `src/utils/violationsPdf.ts`, `src/components/admin/ForensicCasesTab.tsx`
- Aceite: Severidade: `rg -nP '(^\s*|>)\{[\w.]*severity( ?\?\? ?["\x27]medium["\x27])?\}\s*(<|$)' src -g '*.tsx' -g '!*.test.tsx' -g '!TelemetryComponents.tsx' | wc -l` → 0 (hoje 15). Status, origem, categoria e motivo: `rg -nP '\{(main|data|violation|selectedViolation|v)\.status\}|Status: v\.status|Severidade: v\.severity|\{i\.source_type\}|\$\{a\.category\}|fb\?\.reason \?\? "unknown"' src -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' | wc -l` → 0 (hoje 10). Tipo: `rg -nP '(title|label|message|description): [^(]*\.violation_type|message: \(v\.violation_type|[$ ]\{[\w.]+\.violation_type( \?\? "[^"]*")?\}|^\s+v\.violation_type,|\|\| v(iolation)?\.violation_type(?! ===)' src -g '*.ts' -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' -g '!useComplianceFrameworks.ts' | wc -l` → 0 (hoje 23). Em /violations, em /dashboard e no sino, nenhum texto com sublinhado ou em inglês; a janela de detalhes nunca deixa o Tipo em branco.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E085
- Status: [x]

### E135 — Mostrar status, plano, papel, permissão e tipo em português nas demais telas

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: Em 35 linhas de 20 arquivos o status, a prioridade, o plano, o papel, a permissão ou o tipo sai com o código do banco, como active, half_day e pending, e a ficha do usuário cita nomes de tabela.
- Usuário percebe: Em Projetos, Calendário, Usuários e Relatórios a pessoa lê Ativo, Meio período e Administrador, sem palavras de programador.
- Evidência: `src/pages/ProjectsPage.tsx:391` · `src/pages/CalendarPage.tsx:226` · `src/components/EmployeeHeader.tsx:59` · `src/pages/UserDetailPage.tsx:98` · `src/pages/RolesPage.tsx:201` (35 linhas em 20 arquivos)
- Mudança: Criar src/constants/labels.ts com um dicionário por assunto e uma função label(mapa, valor), que devolve "Outro" quando não conhece o valor. Reaproveitar os nomes que já existem: status e prioridade dos seletores de ProjectsPage, "Saída antecipada" e "Meio período" de AttendancePage, eventLabel de GeofenceEventsPanel e os planos de BillingSettingsPage. {project.status} → label(PROJECT_STATUS, project.status), e assim nos demais. Papel: Admin → Administrador, Supervisor fica, User → Usuário. Permissão: módulo e ação em português (view → Ver, create → Criar, edit → Editar, delete → Excluir). Ficha do usuário: tirar user_roles, user_companies e AuthProvider do texto. Tirar a classe capitalize, que só disfarça o código.
- Arquivos: (novo) `src/constants/labels.ts`, `src/components/DashboardCustomizer.tsx`, `src/components/EmployeeHeader.tsx`, `src/components/geofence/GeofencePositionCheck.tsx`, `src/components/security/WebAuthnSettings.tsx`, `src/pages/admin/DisasterRecoveryPage.tsx`, `src/pages/admin/PlanRequestsPage.tsx`, `src/pages/CustomReportsPage.tsx`, `src/pages/ReportDetailPage.tsx`, `src/pages/ReportsPage.tsx`, `src/pages/BillingSettingsPage.tsx`, `src/pages/WhatsAppIntegrationPage.tsx`, `src/pages/DevicesPage.tsx`, `src/pages/ProjectsPage.tsx`, `src/pages/CalendarPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/UserDetailPage.tsx`, `src/pages/RolesPage.tsx`, `src/pages/VerifyReportPage.tsx`, `src/pages/ScheduledReportsPage.tsx`, `src/pages/AuditLogPage.tsx`
- Aceite: `rg -nP '(?<!=)\{(widget\.type|d\.kind|r\.current_plan \?\? "—"|(r|pendingRequest)\.requested_plan|r\.report_type|r\.status \|\| .pending.|r\.type \|\| r\.report_type|subscription\.plan|m\.status|employee\.status|selectedDevice\.device_type|project\.status|task\.priority|module|perm\.action|role|row\.report_type|event\.type)\}|\{credential\.device_type|: execution\.status\}|\(user\.role \|\||\?\? (dominant|r\.status)\}|<code>user_|· \$\{row\.event_type|Tipo: r\.report_type|r(eport)?\.name \|\| r(eport)?\.report_type' src/components/DashboardCustomizer.tsx src/components/EmployeeHeader.tsx src/components/geofence/GeofencePositionCheck.tsx src/components/security/WebAuthnSettings.tsx src/pages/admin/DisasterRecoveryPage.tsx src/pages/admin/PlanRequestsPage.tsx src/pages/CustomReportsPage.tsx src/pages/ReportDetailPage.tsx src/pages/ReportsPage.tsx src/pages/BillingSettingsPage.tsx src/pages/WhatsAppIntegrationPage.tsx src/pages/DevicesPage.tsx src/pages/ProjectsPage.tsx src/pages/CalendarPage.tsx src/pages/UsersPage.tsx src/pages/UserDetailPage.tsx src/pages/RolesPage.tsx src/pages/VerifyReportPage.tsx src/pages/ScheduledReportsPage.tsx src/pages/AuditLogPage.tsx | wc -l` → 0 (hoje 35). Em /projects, /calendar, /admin/users, /admin/roles e /reports nenhum status, papel ou tipo aparece em inglês ou com sublinhado; um valor novo do banco aparece como "Outro".
- Impacto: A · Esforço: M · Risco: B
- Depende de: E134
- Status: [x]

### E136 — Pôr acentos nas telas de Violações, Regras, Políticas, DLP, Perícia, EDR, Coaching e Sentimento

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: 123 linhas de texto visível em 16 arquivos de segurança e 119 nas telas novas de EDR, Coaching, Sentimento e casos forenses estão sem acento, como "Violacao de Politica", "Acoes" e "Deteccoes".
- Usuário percebe: A tela de segurança passa a parecer acabada, e o texto pode ir para um laudo sem parecer descuido.
- Evidência: `src/hooks/useViolationsPage.ts:28` · `src/pages/AdminSecurityPage.tsx:23` · `src/pages/admin/MonitoringPoliciesPage.tsx:145` · `src/pages/admin/ViolationRulesPage.tsx:226` · `src/pages/ViolationsPage.tsx:493` (123 linhas em 16 arquivos, 119 em 7 arquivos das telas novas e 1 em useSecurityPosture)
- Mudança: Só o texto visível ganha acento e til: Violacao → Violação, Politica → Política, Acoes → Ações, nao → não, ja → já, horario → horário, critica → crítica, e "e" verbo → "é". Chaves, nomes de variável, valores gravados no banco, nomes de arquivo e comentários não mudam. "Por que esta regra existe" já está certo e fica.
- Arquivos: `src/hooks/useDlpFingerprintsPage.ts`, `src/hooks/useForensicTimeline.ts`, `src/hooks/useMitreMappingPage.ts`, `src/hooks/useMonitoringPoliciesPage.ts`, `src/hooks/useScreenCapturePrivacy.ts`, `src/hooks/useSensitiveKeywordsPage.ts`, `src/hooks/useViolationRulesPage.ts`, `src/hooks/useViolationsPage.ts`, `src/pages/AdminSecurityPage.tsx`, `src/pages/ViolationsPage.tsx`, `src/pages/admin/DLPRedactionLogPage.tsx`, `src/pages/admin/ForensicsPage.tsx`, `src/pages/admin/MonitoringPoliciesPage.tsx`, `src/pages/admin/ScreenCapturePrivacyPage.tsx`, `src/pages/admin/SensitiveKeywordsPage.tsx`, `src/pages/admin/ViolationRulesPage.tsx`, `src/hooks/useSecurityPosture.ts`, `src/hooks/useEvidenceExports.ts`, `src/pages/admin/EdrConsolesPage.tsx`, `src/pages/admin/CoachingNudgesPage.tsx`, `src/pages/admin/SentimentPage.tsx`, `src/components/admin/ForensicCasesTab.tsx`, `src/hooks/useEdrConsole.ts`, `src/hooks/useCoachingNudges.ts`, `src/hooks/useForensicCases.ts`
- Aceite: `rg -niP '(?<![\w./$-])(?!(?<=["\x27])(?-i:[a-z_-]+)["\x27])(?:[a-z]{2,}(?:[cs]ao|[cs]oes|encias?|[ai]vel|[ai]veis)|acao|acoes|automatica|confianca|conteudo|critica|criticas|custodia|dai|divida|estao|extensao|extensoes|funcionario|horario|invalido|invalidos|ja|maiusculas|minusculas|mudanca|nao|numeros|padrao|politica|politicas|proprios|proxima|proximas|regioes|sao|seguranca|sera|tambem|tecnica|tecnicas|ultimo|uteis|validos)(?!\w|[/=-]|[(](?!oes)|[.?][\w.]|: ?["\x27\w{$])' src/hooks/useDlpFingerprintsPage.ts src/hooks/useForensicTimeline.ts src/hooks/useMitreMappingPage.ts src/hooks/useMonitoringPoliciesPage.ts src/hooks/useScreenCapturePrivacy.ts src/hooks/useSensitiveKeywordsPage.ts src/hooks/useViolationRulesPage.ts src/hooks/useViolationsPage.ts src/pages/AdminSecurityPage.tsx src/pages/ViolationsPage.tsx src/pages/admin/DLPRedactionLogPage.tsx src/pages/admin/ForensicsPage.tsx src/pages/admin/MonitoringPoliciesPage.tsx src/pages/admin/ScreenCapturePrivacyPage.tsx src/pages/admin/SensitiveKeywordsPage.tsx src/pages/admin/ViolationRulesPage.tsx | grep -vE ':[0-9]+: *([{]?/?[*]|//|import )|console\.|logger\.|ForensicSource|data: funcionario|\.uuid' | wc -l` → 0 (hoje 123). `rg -n '"nao classificado"|Pacote de custodia' src/hooks/useSecurityPosture.ts src/hooks/useEvidenceExports.ts | wc -l` → 0 (hoje 1). Leitura de /violations, /admin/violation-rules, /admin/monitoring-policies e /admin/forensics sem palavra sem acento; os testes que comparam esses textos são ajustados na mesma PR. Telas novas: `rg -niP '(?<![\w./$-])(?!(?<=["\x27])(?-i:[a-z_-]+)["\x27])(?:[a-z]{2,}(?:[cs]ao|[cs]oes|encias?|[ai]vel|[ai]veis)|acao|acoes|automatica|confianca|conteudo|critica|criticas|custodia|dai|divida|estao|extensao|extensoes|funcionario|horario|invalido|invalidos|ja|maiusculas|minusculas|mudanca|nao|numeros|padrao|politica|politicas|proprios|proxima|proximas|regioes|sao|seguranca|sera|tambem|tecnica|tecnicas|ultimo|uteis|validos|atencao|ausencia|criticos|empurrao|importacao|juridico|maquina|media|periodo|proximo|reacao|saida|saude|titulo|ultimos|usuario|serie)(?!\w|[/=-]|[(](?!oes)|[.?][\w.]|: ?["\x27\w{$])' src/pages/admin/EdrConsolesPage.tsx src/pages/admin/CoachingNudgesPage.tsx src/pages/admin/SentimentPage.tsx src/components/admin/ForensicCasesTab.tsx src/hooks/useEdrConsole.ts src/hooks/useCoachingNudges.ts src/hooks/useForensicCases.ts | grep -vE 'EdrAcao|EdrDeteccao|[aA]lvoAcao|[mM]otivoAcao|deteccoes[,.}]|\[deteccoes|"id, |titulo[,}]' | wc -l` → 0 (hoje 119). O teste sentiment-wiring procura "Nenhum sinal de sentimento no periodo" (linha 94) e é ajustado na mesma PR; o coaching-nudges-wiring não confere nenhum desses textos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E125
- Status: [x]

### E137 — Pôr acentos nas telas de LGPD, normas, retenção e ciência das políticas

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: 142 linhas de texto visível em 10 arquivos de LGPD e normas estão sem acento, como "Politica da empresa", "Evidencia" e "nao puderam ser medidos".
- Usuário percebe: O texto que serve de prova para auditoria e para o titular dos dados sai escrito corretamente.
- Evidência: `src/pages/admin/RetentionPoliciesPage.tsx:54` · `src/pages/admin/ComplianceFrameworksPage.tsx:279` · `src/hooks/useComplianceFrameworks.ts:578` · `src/hooks/useCompliance.ts:151` · `src/pages/admin/AcknowledgmentReportPage.tsx:244` · NÃO VERIFICADO VISUALMENTE (142 linhas em 10 arquivos)
- Mudança: Só o texto visível ganha acento e til: Politica → Política, Evidencia → Evidência, Medicao → Medição, retencao → retenção, nao → não, e "e" verbo → "é". Os valores "automatico", "padrao" e "sem-padrao" são códigos usados na lógica e não mudam; muda só o rótulo mostrado.
- Arquivos: `src/components/PolicyAcknowledgmentDialog.tsx`, `src/components/compliance/DeleteSubjectDataDialog.tsx`, `src/hooks/useComplianceFrameworks.ts`, `src/hooks/useDeleteSubjectData.ts`, `src/hooks/usePolicyExemptionsPage.ts`, `src/hooks/useRetentionPoliciesPage.ts`, `src/pages/admin/AcknowledgmentReportPage.tsx`, `src/pages/admin/ComplianceFrameworksPage.tsx`, `src/pages/admin/RetentionPoliciesPage.tsx`, `src/hooks/useCompliance.ts`
- Aceite: `rg -niP '(?<![\w./$-])(?!(?<=["\x27])(?-i:[a-z_-]+)["\x27])(?:[a-z]{2,}(?:[cs]ao|[cs]oes|encias?|[ai]vel|[ai]veis)|acao|acoes|atribuidas|atribuido|atribuidos|automatica|automatico|automaticos|binario|catalogo|codigo|estao|excluidos|funcionario|ja|nao|nucleo|obrigatorio|obrigatorios|padrao|pagina|papeis|periodicas|politica|politicas|proximo|proximos|sao|seguranca|sera|tambem|tecnica|ultimo|usuario|videos|vinculo|voce)(?!\w|[/=-]|[(](?!oes)|[.?][\w.]|: ?["\x27\w{$])' src/components/PolicyAcknowledgmentDialog.tsx src/components/compliance/DeleteSubjectDataDialog.tsx src/hooks/useComplianceFrameworks.ts src/hooks/useDeleteSubjectData.ts src/hooks/usePolicyExemptionsPage.ts src/hooks/useRetentionPoliciesPage.ts src/pages/admin/AcknowledgmentReportPage.tsx src/pages/admin/ComplianceFrameworksPage.tsx src/pages/admin/RetentionPoliciesPage.tsx src/hooks/useCompliance.ts | grep -vE ':[0-9]+: *([{]?/?[*]|//|import )|console\.|logger\.' | wc -l` → 0 (hoje 142). Leitura de /admin/compliance-frameworks, /admin/retention e da janela de exclusão de dados sem palavra sem acento; os testes que comparam esses textos são ajustados na mesma PR.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E125
- Status: [x]

### E138 — Pôr acentos em Ajuda, Papéis, conta, painel, métricas e relatórios

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: 181 linhas de texto visível em 34 arquivos do uso diário estão sem acento, como "Voce", "Usuarios" e "Nao foi possivel validar o link".
- Usuário percebe: Quem redefine a senha, lê a Ajuda ou olha o painel encontra português correto.
- Evidência: `src/pages/ResetPasswordPage.tsx:215` · `src/pages/HelpPage.tsx:90` · `src/pages/RolesPage.tsx:234` · `src/pages/CustomMetricsPage.tsx:151` · `src/components/ui/ErrorFallback.tsx:15` (181 linhas em 34 arquivos)
- Mudança: Só o texto visível ganha acento e til: Voce → Você, Usuarios → Usuários, Ultimos → Últimos, permissoes → permissões, nao → não, ja → já, e "e" verbo → "é". Corrigir também "sem usalo" → "sem usá-lo". Identificadores como htmlFor="periodo", definicoes e areas não mudam. Em Papéis, a palavra "funcao" ganha acento aqui e vira "papel" na E144.
- Arquivos: `src/components/security/SessionDevicesPanel.tsx`, `src/hooks/usePWAPushNotifications.ts`, `src/hooks/usePlanChangeRequests.ts`, `src/pages/ApiKeysPage.tsx`, `src/pages/HelpPage.tsx`, `src/pages/InviteUserPage.tsx`, `src/pages/ResetPasswordPage.tsx`, `src/pages/RolesPage.tsx`, `src/pages/UserDetailPage.tsx`, `src/components/ActivityTimeline.tsx`, `src/components/ServiceWorkerUpdateNotice.tsx`, `src/components/geofence/GeofenceOccupancyMap.tsx`, `src/components/map/OsmMap.tsx`, `src/components/security/ColorBlindModePanel.tsx`, `src/components/ui/RichTextEditor.tsx`, `src/components/versions/EntityVersionsPanel.tsx`, `src/hooks/useAIAnalysisPage.ts`, `src/hooks/useDashboardLayout.ts`, `src/hooks/useDashboardWidgets.ts`, `src/hooks/useFeedback.ts`, `src/hooks/useInternetAccessPage.ts`, `src/hooks/usePolicyAckPendings.ts`, `src/hooks/useScheduledReportsPage.ts`, `src/hooks/useSessionManager.ts`, `src/hooks/useUsers.ts`, `src/pages/ActivitiesPage.tsx`, `src/pages/CustomMetricsPage.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/GamificationPage.tsx`, `src/pages/InternetAccessPage.tsx`, `src/pages/dashboard/DashboardCharts.tsx`, `src/components/ui/ErrorFallback.tsx`, `src/utils/agenteAoVivo.ts`, `src/utils/analysisReportPdf.ts`
- Aceite: `rg -niP '(?<![\w./$-])(?!(?<=["\x27])(?-i:[a-z_-]+)["\x27])(?:[a-z]{2,}(?:[cs]ao|[cs]oes|encias?|[ai]vel|[ai]veis)|acoes|areas|atribuida|calculo|codigo|concluida|conteudo|diferencas|dominio|duvida|endereco|especifico|estao|excluido|funcionario|funcionarios|historico|invalido|italico|ja|maiuscula|maximo|metricas|minimo|minuscula|mudanca|nao|numero|pagina|paginas|papeis|politica|programatico|proprios|proximos|rapidas|relatorio|relatorios|seguranca|sera|serao|servicos|simbolo|tambem|ultimo|ultimos|unica|usuario|usuarios|validas|versao|versoes|visao|voce)(?!\w|[/=-]|[(](?!oes)|[.?][\w.]|: ?["\x27\w{$])' src/components/security/SessionDevicesPanel.tsx src/hooks/usePWAPushNotifications.ts src/hooks/usePlanChangeRequests.ts src/pages/ApiKeysPage.tsx src/pages/HelpPage.tsx src/pages/InviteUserPage.tsx src/pages/ResetPasswordPage.tsx src/pages/RolesPage.tsx src/pages/UserDetailPage.tsx src/components/ActivityTimeline.tsx src/components/ServiceWorkerUpdateNotice.tsx src/components/geofence/GeofenceOccupancyMap.tsx src/components/map/OsmMap.tsx src/components/security/ColorBlindModePanel.tsx src/components/ui/RichTextEditor.tsx src/components/versions/EntityVersionsPanel.tsx src/hooks/useAIAnalysisPage.ts src/hooks/useDashboardLayout.ts src/hooks/useDashboardWidgets.ts src/hooks/useFeedback.ts src/hooks/useInternetAccessPage.ts src/hooks/usePolicyAckPendings.ts src/hooks/useScheduledReportsPage.ts src/hooks/useSessionManager.ts src/hooks/useUsers.ts src/pages/ActivitiesPage.tsx src/pages/CustomMetricsPage.tsx src/pages/DashboardPage.tsx src/pages/GamificationPage.tsx src/pages/InternetAccessPage.tsx src/pages/dashboard/DashboardCharts.tsx src/components/ui/ErrorFallback.tsx src/utils/agenteAoVivo.ts src/utils/analysisReportPdf.ts | grep -vE ':[0-9]+: *([{]?/?[*]|//|import )|console\.|logger\.|definicoes\b.*(=|=>)|const definicao|!definicao|return areas|areas, data|areas }|ACOES\[|<code>user_' | wc -l` → 0 (hoje 181). Leitura de /help, /reset-password, /admin/roles e /dashboard sem palavra sem acento; os testes que comparam esses textos são ajustados na mesma PR.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E032, E125
- Status: [x]

### E139 — Usar letra de 16 px nos campos no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: Os 4 campos base e mais 10 campos com classe própria usam letra de até 14 px; abaixo de 16 px o iPhone dá zoom ao tocar e desloca a tela.
- Usuário percebe: No celular, tocar num campo não faz mais a tela pular.
- Evidência: `src/components/ui/input.tsx:22` · `src/components/ui/textarea.tsx:11` · `src/components/ui/select.tsx:20` · `src/components/ui/command.tsx:47` · `src/components/geofence/PolygonUpload.tsx:172` (5 definições na base (Input tem 2 tamanhos, Select, Textarea e busca rápida) e 10 usos com letra própria)
- Mudança: Input (tamanhos sm e default), SelectTrigger, Textarea e CommandInput: text-sm → text-base md:text-sm. Nos 10 usos com classe própria: text-sm → tirar a classe, ou text-base md:text-sm no campo que não usa a base; font-mono text-xs → font-mono text-base md:text-xs.
- Arquivos: `src/components/ui/input.tsx`, `src/components/ui/select.tsx`, `src/components/ui/textarea.tsx`, `src/components/ui/command.tsx`, `src/components/Header.tsx`, `src/components/ScreenCapturesCard.tsx`, `src/components/geofence/PolygonUpload.tsx`, `src/pages/EmployeeCreatePage.tsx`, `src/pages/GamificationPage.tsx`, `src/pages/WhatsAppIntegrationPage.tsx`, `src/pages/VerifyReportPage.tsx`, `src/pages/admin/SsoSettingsPage.tsx`, `src/pages/admin/FeatureFlagsPage.tsx`, `src/pages/admin/ThreatIntelPage.tsx`
- Aceite: Base: `rg -n 'text-base md:text-sm' src/components/ui/input.tsx src/components/ui/select.tsx src/components/ui/textarea.tsx src/components/ui/command.tsx | wc -l` → >=5 (hoje 0). Usos com letra própria: `rg -l '<(Input|SelectTrigger|Textarea|select|textarea)\b' src/pages src/components -g '*.tsx' -g '!*.test.tsx' -g '!**/dev/**' -g '!**/ui/**' | xargs perl -0777 -ne 'while(/<(?:Input|SelectTrigger|Textarea|select|textarea)\b(?:[^>]|=>)*?className=(?:"|\{cn\(\s*[\x22\x27])([^"\x27]*)/gs){print "x\n" if $1=~/(?<![\w:-])text-(xs|sm)(?![\w-])/}' | wc -l` → 0 (hoje 10). Em 375 px, a letra do campo de nome em /employees/new e da busca do topo mede 16 px; em 1366 px continua 14 px.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E055
- Status: [x]

### E140 — Afastar a barra do celular da faixa do iPhone e aumentar a letra dos atalhos

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: A barra de baixo usa uma classe que não existe, a página não pede ao iPhone a medida da borda e os 5 rótulos têm 10 px: são 2 linhas erradas na barra e nenhuma permissão no index.html.
- Usuário percebe: Os 5 atalhos deixam de ficar embaixo da faixa do iPhone e dá para ler o nome de cada um.
- Evidência: `src/components/layout/BottomNav.tsx:32` · `src/components/layout/BottomNav.tsx:59` · `src/index.css:342` · `index.html:6` · `src/layouts/MainLayout.tsx:78` (2 linhas em BottomNav.tsx, 1 no index.html e 2 distâncias que dependem da altura da barra)
- Mudança: index.html: acrescentar viewport-fit=cover ao viewport; sem isso a medida da borda é sempre zero. BottomNav: safe-area-bottom → safe-area-pb; text-[10px] → text-xs; px-3 → px-0.5 no item, para "Configurações" caber em 360 px. MainLayout: safe-area-pl e safe-area-pr na moldura da página, para o celular deitado, e pb-20 → pb-[calc(5rem+env(safe-area-inset-bottom))]. Botão de voltar ao topo: bottom-20 → a mesma soma.
- Arquivos: `index.html`, `src/components/layout/BottomNav.tsx`, `src/layouts/MainLayout.tsx`, `src/components/ScrollToTopButton.tsx`
- Aceite: `rg -n 'safe-area-bottom|text-\[10px\]' src/components/layout/BottomNav.tsx | wc -l` → 0 (hoje 2). `grep -c 'viewport-fit=cover' index.html` → >=1 (hoje 0). Em 360 e 375 px os 5 rótulos medem 12 px, sem corte e sem encostar um no outro; num iPhone com faixa, os atalhos ficam acima dela.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [x]

### E141 — Colocar os cartões de número em duas colunas no celular em 20 telas

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Em 20 telas os 3 a 6 cartões de número ficam um embaixo do outro em 375 px, e a primeira linha da lista só aparece entre 798 e 1.918 px de altura.
- Usuário percebe: No celular a pessoa vê os números e já o começo da lista, sem rolar uma ou duas telas.
- Evidência: `src/pages/AttendancePage.tsx:176` · `src/pages/TimeClockPage.tsx:267` · `src/pages/AIAnalysisPage.tsx:74` · `src/pages/admin/SIEMPage.tsx:181` · `src/pages/admin/ueba/UEBADashboardPage.tsx:98` (23 grades em 20 telas (Análise com IA, Ponto Digital e Inteligência de Ameaças têm duas: a de espera e a dos números))
- Mudança: Grade dos cartões de número: grid gap-4 md:grid-cols-4 (e variações com grid-cols-1, sm: e gap-3) → grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4, mantendo o número de colunas que cada tela já tem no computador. Com 3 cartões, o último leva col-span-2 md:col-span-1. Folga do cartão p-3 abaixo de 768 px, número com truncate e title. A grade de espera (esqueleto) muda igual à dos números, para a tela não pular ao carregar. Onde hoje já é gap-3 (DLPRedactionLogPage e SensitiveKeywordsPage), não acrescentar md:gap-4. As outras grades das mesmas telas não mudam.
- Arquivos: `src/pages/TimeClockPage.tsx`, `src/pages/TimesheetsPage.tsx`, `src/pages/AttendancePage.tsx`, `src/pages/HoursTrackingPage.tsx`, `src/pages/GeofenceViolationsPage.tsx`, `src/pages/admin/FocusTimePage.tsx`, `src/pages/AnalyticsPage.tsx`, `src/pages/AIAnalysisPage.tsx`, `src/pages/SmartRecommendationsPage.tsx`, `src/pages/admin/BenchmarkingPage.tsx`, `src/pages/admin/DLPRedactionLogPage.tsx`, `src/pages/admin/SensitiveKeywordsPage.tsx`, `src/pages/admin/DlpFingerprintsPage.tsx`, `src/pages/admin/SIEMPage.tsx`, `src/pages/admin/MitreMappingPage.tsx`, `src/pages/admin/ueba/UEBADashboardPage.tsx`, `src/pages/admin/CoachingNudgesPage.tsx`, `src/pages/admin/SentimentPage.tsx`, `src/pages/admin/EdrConsolesPage.tsx`, `src/pages/admin/ThreatIntelPage.tsx`
- Aceite: `rg -n 'grid grid-cols-2 gap-3 ' src/pages/TimeClockPage.tsx src/pages/TimesheetsPage.tsx src/pages/AttendancePage.tsx src/pages/HoursTrackingPage.tsx src/pages/GeofenceViolationsPage.tsx src/pages/admin/FocusTimePage.tsx src/pages/AnalyticsPage.tsx src/pages/AIAnalysisPage.tsx src/pages/SmartRecommendationsPage.tsx src/pages/admin/BenchmarkingPage.tsx src/pages/admin/DLPRedactionLogPage.tsx src/pages/admin/SensitiveKeywordsPage.tsx src/pages/admin/DlpFingerprintsPage.tsx src/pages/admin/SIEMPage.tsx src/pages/admin/MitreMappingPage.tsx src/pages/admin/ueba/UEBADashboardPage.tsx src/pages/admin/CoachingNudgesPage.tsx src/pages/admin/SentimentPage.tsx src/pages/admin/EdrConsolesPage.tsx src/pages/admin/ThreatIntelPage.tsx | wc -l` → >=23 (hoje 0). Em 375 px os cartões ficam em pares e nenhum número sai do cartão; em /attendance e /analytics a lista ou o gráfico começa pelo menos 150 px mais acima; em 1366 px nada muda.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [x]

### E142 — Dar área de toque de 44 px a botões, campos, abas e menu no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Em 375 px, 4.163 dos 4.897 controles medidos têm menos de 44 px em um dos lados, e nenhuma das 6 peças base trata o toque; os botões do topo têm 32 px.
- Usuário percebe: No celular, o dedo acerta o botão na primeira vez.
- Evidência: `src/components/Header.tsx:137` · `src/components/ui/button.tsx:40` · `src/components/ui/button.tsx:34` · `src/components/AppSidebar.tsx:431` (4.163 de 4.897 controles medidos em 375 px; 6 arquivos base a mudar)
- Mudança: button.tsx: tamanhos default e sm ganham max-md:min-h-11; icon ganha max-md:min-h-11 max-md:min-w-11. xs e icon-sm ficam em 32 px, porque a E054 os reserva para linha de tabela, com 8 px entre eles. Input, SelectTrigger e TabsTrigger: max-md:min-h-11; TabsList: max-md:h-auto, para caber a aba de 44 px com a folga em volta. Topo: os botões de voltar, menu, tema, sino e conta ganham max-md:min-h-11 max-md:min-w-11, e a barra h-12 → h-14 md:h-12. Item do menu lateral: max-md:min-h-11.
- Arquivos: `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/select.tsx`, `src/components/ui/tabs.tsx`, `src/components/Header.tsx`, `src/components/AppSidebar.tsx`
- Aceite: `grep -l 'max-md:min-h-11' src/components/ui/button.tsx src/components/ui/input.tsx src/components/ui/select.tsx src/components/ui/tabs.tsx src/components/Header.tsx src/components/AppSidebar.tsx | wc -l` → >=6 (hoje 0). Em 375 px os botões do topo, as abas, os campos e os itens do menu medem 44 px ou mais; o topo continua em uma linha; em 1366 px as medidas não mudam.
- Impacto: M · Esforço: M · Risco: M
- Depende de: E054
- Status: [x]

### E143 — Pôr acentos nas telas de configuração, limites, modelos e integrações

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: 137 linhas de texto visível em 10 arquivos de administração estão sem acento, como "Modo de manutencao", "Sessao" e "Funcoes publicadas".
- Usuário percebe: O administrador lê avisos e campos escritos corretamente.
- Evidência: `src/pages/admin/AppConfigPage.tsx:163` · `src/pages/admin/IntegrationsHealthPage.tsx:307` · `src/pages/admin/MessageTemplatesPage.tsx:403` · `src/hooks/useAppConfigPage.ts:141` · `src/pages/admin/RateLimitDashboardPage.tsx:568` (137 linhas em 10 arquivos)
- Mudança: Só o texto visível ganha acento e til: manutencao → manutenção, Sessao → Sessão, Funcoes → Funções, Descricao → Descrição, nao → não, ja → já, e "e" verbo → "é". Ajustar o teste integrations-health-edges, que compara "funcoes publicadas". src/config/edge-functions.ts não muda nesta etapa.
- Arquivos: `src/components/MobileDevicesMap.tsx`, `src/hooks/useAppConfigPage.ts`, `src/hooks/useFeatureFlagsPage.ts`, `src/hooks/useFinops.ts`, `src/pages/admin/AppConfigPage.tsx`, `src/pages/admin/FocusTimePage.tsx`, `src/pages/admin/IntegrationsHealthPage.tsx`, `src/pages/admin/MessageTemplatesPage.tsx`, `src/pages/admin/MobileMonitoringPage.tsx`, `src/pages/admin/RateLimitDashboardPage.tsx`, `src/test/integrations-health-edges.test.tsx`
- Aceite: `rg -niP '(?<![\w./$-])(?!(?<=["\x27])(?-i:[a-z_-]+)["\x27])(?:[a-z]{2,}(?:[cs]ao|[cs]oes|encias?|[ai]vel|[ai]veis)|acoes|analise|automaticos|codigo|comecando|decisao|especifico|estao|estatisticas|funcionario|ha|historico|ingles|invalido|ja|maximo|minimo|minusculas|moveis|nao|nivel|numeros|obrigatorio|padrao|padroes|periodos|politica|portugues|previsao|primaria|publica|recalculo|regiao|relatorio|sao|saude|seguranca|sera|tambem|ultimas|ultimo|unicos|usuario|usuarios|virgula|voce)(?!\w|[/=-]|[(](?!oes)|[.?][\w.]|: ?["\x27\w{$])' src/components/MobileDevicesMap.tsx src/hooks/useAppConfigPage.ts src/hooks/useFeatureFlagsPage.ts src/hooks/useFinops.ts src/pages/admin/AppConfigPage.tsx src/pages/admin/FocusTimePage.tsx src/pages/admin/IntegrationsHealthPage.tsx src/pages/admin/MessageTemplatesPage.tsx src/pages/admin/MobileMonitoringPage.tsx src/pages/admin/RateLimitDashboardPage.tsx | grep -vE ':[0-9]+: *([{]?/?[*]|//|import )|console\.|logger\.|{{variavel' | wc -l` → 0 (hoje 137). Leitura de /admin/app-config, /admin/rate-limits, /admin/message-templates e /admin/integrations-health sem palavra sem acento; `npx vitest run src/test/integrations-health-edges.test.tsx` passa.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E125
- Status: [x]

### E144 — Usar um só nome para cada coisa: Funcionário, Violação, Papel, Pontuação

- Onda: 9 Responsivo, textos e formatos
- Tipo: Padronização
- Problema: A mesma pessoa é Colaborador em 105 linhas e Funcionário no menu, e outras 34 linhas dizem Infrações, Timeline, Score, Screenshots ou Empregado para coisas que já têm nome em português.
- Usuário percebe: O nome no menu, na tela e no PDF passa a ser o mesmo, e ninguém pensa que são cadastros diferentes.
- Evidência: `src/components/layout/Breadcrumbs.tsx:22` · `src/pages/EmployeeDetailPage.tsx:123` · `src/pages/EmployeeDetailPage.tsx:119` · `src/pages/admin/ProcessMiningPage.tsx:43` · `src/pages/GeofenceViolationsPage.tsx:181` (105 linhas com Colaborador, 34 com os outros termos e 3 na tela de alertas de cerca)
- Mudança: Colaborador e Empregado → Funcionário, com plural certo ("24 funcionários", não "colaborador(es)"); Infração → Violação; Timeline → Linha do tempo; Score → Pontuação; Screenshots → Capturas de tela; badges → medalhas. Papéis: função → papel. Alertas de cerca: coluna Ação → Medida tomada, Ações → Mapa, Exportar → Baixar PDF. Sincronização: a coluna de botão Contatos → Ações. Vale para telas, avisos e PDFs. "Titular" fica nos textos de LGPD e "usuário" para conta de acesso. Nomes de variável, tabela, rota e valores internos não mudam.
- Arquivos: `src/components/**/*.tsx`, `src/pages/**/*.tsx`, `src/hooks/*.ts`, `src/utils/*Pdf.ts`, `src/utils/geofenceReport.ts`, `src/services/analyticsService.ts`, `src/test/*.test.tsx`, `src/test/sentiment-wiring.test.ts`
- Aceite: Pessoa: `rg -ni 'colaborador' src -g '*.ts' -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' -g '!**/test/**' -g '!**/integrations/**' | grep -viE ':[0-9]+: *([*]|//|/[*])|colaborador(es)?Espelho|buscaColaborador|(filtros|fonteKeys|p)[.:].*colaborador|colaboradores?([.:_]| =)|"colaboradores"|nao conseguiria' | wc -l` → 0 (hoje 105). Outros termos: `rg -nP '[>"](Timeline|Infrações|Screenshots|Score)[<"]|Infraç|infraç|Score (médio|coletivo|subiu|caiu|atual|de [Pp]rodutividade)|Maior Score|(?<![a-z])Score:|Rankings, badges|Timeline de (Atividades|Risk)|[Ee]mpregado|: "Score de risco' src/pages src/components src/hooks src/utils -g '*.ts' -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' | grep -vE ':[0-9]+: *([*]|//|/[*])' | wc -l` → 0 (hoje 34). Alertas de cerca: `rg -n '>Ação<|>Ações<|^ *Exportar$' src/pages/GeofenceViolationsPage.tsx | wc -l` → 0 (hoje 3). Em /employees, na ficha do funcionário, em /violations e no PDF de violações, só aparecem os termos do padrão; os testes que procuram os textos antigos são ajustados na mesma PR.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E125, E138
- Status: [x]

### E145 — Usar vírgula nos decimais e dia/mês/ano nas datas, sem errar o prazo do caso forense

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: 43 linhas mostram decimal com ponto, 13 datas saem sem ano ou com o mês antes do dia, 7 saem como 2026-12-23, 7 mudam conforme o idioma do navegador, e o prazo do caso forense aparece um dia antes do digitado.
- Usuário percebe: A pessoa lê 87,5% e 23/12/2026, sem confundir 12/08 com 12 de agosto nem 1.250 com mil duzentos e cinquenta.
- Evidência: `src/pages/admin/FocusTimePage.tsx:160` · `src/utils/disputeMetricsPdf.ts:62` · `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx:25` · `src/pages/WorkSchedulesPage.tsx:299` · `src/pages/ApiKeysPage.tsx:222` · `src/components/admin/ForensicCasesTab.tsx:98` (43 decimais com toFixed, 9 horas com ponto, 13 datas sem ano, 7 datas no formato do banco, 7 chamadas sem idioma e 1 prazo com o dia errado)
- Mudança: Percentual: x.toFixed(1)% → formatPercent(x, 1). Número e tamanho de arquivo → formatNumber e formatBytes, que passa a usar vírgula. Hora em decimal, como 7.3h → "7 h 18 min", como manda o padrão, com um formatHours novo em src/lib/utils/number.ts, que recebe horas (as duas funções locais de mesmo nome recebem segundos). Vale também para as 9 linhas sem toFixed: Assiduidade, Folhas de Ponto, Controle de Horas e ProductivityComparison. useCountUp.ts fica sem uso depois da E057: apagar o arquivo e o teste dele. Data e hora: "dd/MM HH:mm" e "MM/dd" → dd/MM/yyyy HH:mm em lista e PDF; no eixo do gráfico de risco, dd/MM, com a data completa na dica. Data de escala: 2026-12-23 → 23/12/2026 com parseISO do date-fns, porque new Date() nesse texto volta um dia no Brasil. toLocaleString() → formatDateTime ou formatNumber. Coordenadas de mapa e contas internas continuam com ponto. Prazo do caso forense: new Date(form.due_at) → fim do dia no horário local, com endOfDay(parseISO(form.due_at)).
- Arquivos: `src/pages/**/*.tsx`, `src/components/**/*.tsx`, `src/hooks/useProcessMining.ts`, `src/hooks/useCountUp.ts`, `src/lib/utils/number.ts`, `src/utils/disputeMetricsPdf.ts`, `src/utils/acknowledgmentReportPdf.ts`, `src/utils/escalationAuditPdf.ts`, `src/utils/violationsPdf.ts`, `src/test/useCountUp.test.ts`, `src/components/admin/ForensicCasesTab.tsx`
- Aceite: Decimais: `rg -nP '\.toFixed\([1-9]\)' src -g '*.ts' -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' -g '!**/test/**' | grep -vE 'lat|lng|itude|passo|Number\(\(|Number\(u\.|useProductivityComparison|PolygonPreview' | wc -l` → 0 (hoje 43). Datas sem ano: `rg -nP "[\"'](MM/dd|dd/MM HH:mm)" src -g '*.ts' -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' | wc -l` → 0 (hoje 13). Datas do banco: `rg -nP 'vigente em \{|Vale em \{|effective_(from|until)\.slice\(0, 10\)\}|partir de \{es\.|até \$\{es\.' src/pages/EmployeeDetailPage.tsx src/pages/WorkSchedulesPage.tsx | wc -l` → 0 (hoje 7). Sem idioma: `rg -nP 'toLocale(Date|Time)?String\(\)' src -g '*.tsx' -g '!*.test.*' -g '!**/dev/**' | wc -l` → 0 (hoje 7). Contador sem uso: `ls src/hooks/useCountUp.ts 2>/dev/null | wc -l` → 0 (hoje 1). Horas com ponto: `rg -n '(regular_hours|total_hours|workedHours|(emp|proj)\.hours|(active|idle)_time_hours)\}h|overtime_hours\}h|\* 10\) / 10\}h' src/pages src/components -g '*.tsx' -g '!*.test.*' | wc -l` → 0 (hoje 9). Em /admin/focus-time aparece 87,5%; na ficha do funcionário, a escala de 23/12/2026 não vira 22/12/2026; os PDFs de contestações e de ciência usam vírgula. Prazo: `rg -n 'new Date\(form.due_at\)' src/components/admin/ForensicCasesTab.tsx | wc -l` → 0 (hoje 1); digitar 30/12/2026 mostra 30/12/2026 na lista de casos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E057, E133
- Status: [x]

## Onda 10 — Blindagem (5 etapas)

### E146 — Barrar cor solta e tamanho de letra avulso em código novo

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Nenhuma regra impede novos usos: hoje há 294 cores fora do tema e 94 tamanhos de letra avulsos, e o ESLint não tem regra de estilo.
- Usuário percebe: As telas novas já nascem com as mesmas cores e letras das outras, inclusive no tema escuro.
- Evidência: `eslint.config.js:67` · `scripts/ci/lint-ratchet.mjs:11` · NÃO VERIFICADO VISUALMENTE (0 regras de estilo hoje; 294 cores e 94 tamanhos medidos em src, antes das etapas que os corrigem)
- Mudança: eslint.config.js, em um bloco só para src/**/\*.tsx e \*.ts, sem testes: no-restricted-syntax em nível error para Literal[value=/…/] e TemplateElement[value.raw=/…/] com as cores (bg|text|border|ring|from|via|to|fill|stroke)-(slate|gray|zinc|red|orange|amber|yellow|green|emerald|blue|sky|indigo|violet|purple|pink|rose)-número e com text-[Npx] ou text-[Nrem]. A mensagem manda ver docs/auditoria-design/PADRAO-ALVO.md. O que sobrar entra na linha de base com node scripts/ci/lint-ratchet.mjs --update-baseline. A PR fica aberta para o dono, porque muda trava de CI.
- Arquivos: `eslint.config.js`, `scripts/ci/eslint-baseline.json`
- Aceite: `grep -c 'no-restricted-syntax' eslint.config.js` → >=1 (hoje 0). Um arquivo de rascunho em src com bg-blue-500 faz `npx eslint` nesse arquivo falhar com a mensagem em português; `node scripts/ci/lint-ratchet.mjs` passa sem erro novo.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E046, E065, E066
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: AnalyticsProductivityPage: `<WeeklyRankingCard` = 1 (era 2) e `prod-range` = 0

### E147 — Testar sozinho se as telas principais cabem na largura e mostram 8 linhas

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Os 5 testes de navegador só abrem telas públicas e nenhum mede largura ou linhas visíveis; na auditoria, 22 telas passavam da largura em 375 px.
- Usuário percebe: Uma mudança que quebre a tela é barrada antes de chegar a quem usa.
- Evidência: `e2e/not-found.spec.ts:5` · `playwright.config.ts:4` · NÃO VERIFICADO VISUALMENTE (5 testes, 0 de layout)
- Mudança: Criar e2e/layout.spec.ts com sessão e respostas do Supabase simuladas por page.route, sem tocar no banco real. Nas 12 rotas /dashboard, /employees, /activities, /monitoring, /violations, /alerts, /time-clock, /timesheets, /attendance, /screenshots, /devices e /reports, em 375×812 e 1366×768: falhar se #main-content tiver scrollWidth maior que clientWidth. Em /employees, /activities, /violations, /timesheets, /attendance e /reports, com 20 registros simulados, falhar se menos de 8 linhas da tabela estiverem visíveis em 1366×768.
- Arquivos: (novo) `e2e/layout.spec.ts`
- Aceite: `ls e2e/layout.spec.ts 2>/dev/null | wc -l` → >=1 (hoje 0). `cat e2e/*.spec.ts | grep -c 'scrollWidth'` → >=1 (hoje 0). `npx playwright test e2e/layout.spec.ts --project=chromium` passa; voltar uma tela à versão antiga, com a tabela larga, faz o teste falhar.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E009, E018 a E037, E068 a E097
- Status: [x]

### E148 — Criar a página de referência visual com cores, textos e componentes

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Nenhuma tela mostra juntos os 7 papéis de texto, as cores, os botões, os campos e os avisos do padrão; as 3 páginas de desenvolvimento são simuladores.
- Usuário percebe: Quem cria ou confere uma tela vê o padrão em um lugar só, nos dois temas.
- Evidência: `src/routes/AppRoutes.tsx:159` · `src/routes/AppRoutes.tsx:155` · NÃO VERIFICADO VISUALMENTE (3 rotas de desenvolvimento, 0 de referência visual)
- Mudança: Criar src/pages/dev/DesignSystemPage.tsx na rota /dev/design-system, dentro do bloco import.meta.env.DEV que já existe, para não ir para produção. Mostrar, em claro e escuro lado a lado: os 7 papéis de texto, as cores do tema com o nome, as cores de gráfico, os botões em cada tamanho e variante, campo, seletor, etiqueta de severidade, cartão de número, tabela, estado vazio, de erro e de carga. Usar os componentes reais, sem cópia.
- Arquivos: (novo) `src/pages/dev/DesignSystemPage.tsx`, `src/routes/AppRoutes.tsx`
- Aceite: `rg -n 'dev/design-system' src/routes/AppRoutes.tsx | wc -l` → >=1 (hoje 0). Com `npm run dev`, /dev/design-system abre sem login e sem erro no console, em 375 e 1366 px; no pacote de produção a rota não existe.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E038, E039, E042, E054, E055, E057, E063, E085
- Status: [x]

### E149 — Criar trava automática contra texto novo sem acento ou em inglês

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Nenhuma das verificações de scripts/ci olha o texto da tela, e assim 703 linhas sem acento chegaram às telas tratadas em E136, E137, E138 e E143.
- Usuário percebe: Os textos corrigidos não voltam a aparecer errados na próxima mudança.
- Evidência: `src/hooks/useDeleteSubjectData.ts:100` · `scripts/ci/lint-ratchet.mjs:11` · NÃO VERIFICADO VISUALMENTE (0 verificações de texto hoje; 703 linhas sem acento medidas)
- Mudança: Criar scripts/ci/textos-ptbr.mjs no modelo de lint-ratchet.mjs: lê textos de JSX, avisos e rótulos pela árvore do TypeScript, compara com uma lista de palavras sem acento, de termos em inglês e de termos proibidos pelo padrão, congela o que restar em uma linha de base e reprova só o que for novo. Código entre aspas em minúsculas, nome de variável, comentário e teste ficam de fora. Criar o teste .unit.mjs, descrever no README e ligar em ci.yml. A PR fica aberta para o dono, porque muda o CI.
- Arquivos: (novo) `scripts/ci/textos-ptbr.mjs`, (novo) `scripts/ci/textos-ptbr.unit.mjs`, (novo) `scripts/ci/textos-ptbr-baseline.json`, `scripts/ci/README.md`, `.github/workflows/ci.yml`
- Aceite: `ls scripts/ci/textos-ptbr.mjs 2>/dev/null | wc -l` → >=1 (hoje 0). `node --test scripts/ci/textos-ptbr.unit.mjs` passa; um texto novo "Nao foi possivel" em uma tela faz `node scripts/ci/textos-ptbr.mjs` falhar com arquivo e linha.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E134 a E138, E143 a E145
- Status: [x]

### E150 — Limpar do estilo as classes, animações e variáveis que nenhuma tela usa

- Onda: 10 Blindagem
- Tipo: Ajuste
- Problema: O index.css guarda 54 classes, 14 animações e 72 linhas de variáveis sem uso, e o arredondamento médio e o grande têm dois valores cada um.
- Usuário percebe: A tela não muda; os próximos ajustes de cor e canto passam a dar o resultado esperado.
- Evidência: `src/index.css:186` · `src/index.css:609` · `src/index.css:711` · `src/index.css:89` · `src/index.css:730` · NÃO VERIFICADO VISUALMENTE (54 classes, 14 animações, 72 linhas de variáveis e 2 arredondamentos definidos em dobro)
- Mudança: Apagar as classes do comando 1 e as animações do comando 4, com seus @media; text-gradient fica só na versão @utility. Apagar as variáveis do comando 2. Arredondamento: valores finais só no @theme, com --radius-sm 0.375rem, --radius-md 0.625rem e --radius-lg 0.75rem, e apagar os repetidos de :root; o resultado na tela é o mesmo de hoje. Ficam todas as que começam com: `safe-area-`, que a E140 usa; `--elevation-`, `--blur-`, `--text-` e `--leading-`; também `--shadow-elevation-3` e `--shadow-elevation-4`; e a escala `--z-index-`, criada na E045.
- Arquivos: `src/index.css`
- Aceite: `for c in glass-heavy text-gradient-secondary glow-sm glow-lg elevation-1 elevation-2 elevation-3 elevation-4 elevation-5 hover-lift bg-gradient-secondary animate-pulse-slow animate-float interactive skeleton overlay dot-pattern pb-safe touch-target touch-target-lg mobile-full-width mobile-hidden mobile-only text-responsive-xs text-responsive-sm text-responsive-base text-responsive-lg text-responsive-xl text-responsive-2xl gap-responsive p-responsive px-responsive py-responsive pull-indicator swipe-container swipe-action swipe-action-left swipe-action-right table-responsive card-stack scroll-horizontal bottom-sheet-content fab mobile-header mobile-content table-row-hover page-enter bg-stripes stat-number nav-active-pill no-print focus-ring glass glow; do grep -qE "^ *(\.|@utility )$c( |:|\.|$)" src/index.css && echo $c; done | wc -l` → 0 (hoje 54). `grep -cE '^ *--(neutral-[0-9]+|gradient-(glow|shine|subtle|sidebar|secondary)|space-[0-9]+|spacing-(page|section|card)|transition-[a-z]+|touch-target(-lg)?|radius-(card|pill|full)|font-(normal|medium|semibold|bold)|animate-[a-z-]+|shadow-(card-hover|elevated|inner|elevation-[125])):' src/index.css` → 0 (hoje 72). `grep -cE '^ *--radius-(md|lg):' src/index.css` → 2 (hoje 4). `grep -cE '^@keyframes (page-fade-in|accordion-down|accordion-up|progress-stripes|shake|ripple|float|slide-up|slide-down|scale-in|spin-slow|bounce-in|slide-in-bottom|slide-out-bottom) ' src/index.css` → 0 (hoje 14). Print idêntico antes e depois em /dashboard, /violations e /auth, em claro e escuro, em 375 e 1366 px; repetir a busca de uso de cada classe no dia da PR.
- Impacto: B · Esforço: P · Risco: M
- Depende de: E045, E050, E140, E142
- Status: [x]
- Fechada em: 2026-12-31 · medido na main: as 54 classes do aceite = 0, as variaveis do aceite = 0, `--radius-(md|lg)` = 2 (so no `@theme`, com 0.625rem/0.75rem), os 14 keyframes = 0; ficam `safe-area-` (8), `--elevation-` (12), `--z-index-` (7), `--shadow-elevation-3/4` (1 cada). Nesta data saiu a ultima sobra: o `@utility text-gradient` era codigo morto (as duas regras caem no mesmo `@layer utilities` e a de baixo vencia) e sumiu do build sem mudar o resultado na tela

## Backlog além das 150

301 achados reais, com evidência no anexo de [AUDITORIA.md](AUDITORIA.md). Só os títulos, por onda.

**Onda 1 — Quebras (31)**

- Conter texto longo de "Criado por" e "Tipo" no detalhe do relatório — `/reports/:id` (`ANALISE-03`)
- Tirar o botão Executar de cima do "Enviado há…" no celular — `/reports/scheduled` (`ANALISE-04`)
- Fazer o cabeçalho e os selos quebrarem linha no celular — `/reports/custom`, `/ai-analysis`, `/ai/trends` (`ANALISE-05`)
- Fazer as linhas de Previsões caberem no celular — `/analytics/trends` (`ANALISE-07`)
- Conter a descrição dos riscos de processo no celular — `/admin/process-mining` (`ANALISE-09`)
- Descobrir o nome do plano sob o selo Recomendado — `/settings/billing` (`CONFIG-05`)
- Fazer caber a coluna Ações em Solicitações de plano — `/admin/plan-requests` (`CONFIG-06`)
- Quebrar a linha dos botões Salvar e Descartar no celular — `/admin/app-config` (`CONFIG-08`)
- Trocar &hellip; por reticências nos botões do WhatsApp — `/integrations/whatsapp` (`CONFIG-09`)
- Manter a cor da produtividade ao trocar Área por Barras em Analytics — `/analytics` (`COR-24`)
- Dar cor visível à 2ª fatia da pizza de Uso de Aplicações — `/analytics/applications` (`COR-34`)
- Mostrar inteiros os números do eixo vertical dos gráficos — `/dashboard` (`ENTRADA-03`)
- Conter os endereços longos e o botão de copiar na tela da API — `/docs/api` (`ENTRADA-05`)
- Tirar o selo de cima dos dados do relatório verificado — `/verify-report` (`ENTRADA-06`)
- Abrir o calendário de 12 meses já na semana atual — `/activities` (`MONITOR-04`)
- Manter editar e excluir visíveis em regras de nome longo — `/internet-access` (`MONITOR-05`)
- Conter nomes longos nos cartões de equipe do Monitoramento — `/monitoring` (`MONITOR-06`)
- Limitar a largura do campo Serviço no registro de drill em 375px — `/admin/disaster-recovery` (`OPER-05`)
- Truncar nome de empresa e endpoint nas tabelas de limites e modelos — `/admin/rate-limits`, `/admin/message-templates` (`OPER-06`)
- Impedir que o valor "Desativado" encoste fora da caixa do WhatsApp — `/admin/integrations-health` (`OPER-07`)
- Trazer o botão de aumentar zoom do organograma para dentro da tela no celular — `/organization/chart` (`PESSOAS-05`)
- Cortar com reticências o nome do cliente no cartão do projeto — `/projects` (`PONTO-03`)
- Alinhar o campo Período com os outros filtros — `/geofencing/alerts` (`PONTO-06`)
- Encurtar os dias no eixo do gráfico Horas por Dia — `/hours-tracking` (`PONTO-08`)
- Cortar o nome longo da tática dentro do card "Cobertura por tática" — `/admin/mitre` (`SEGUR-05`)
- Limitar a altura da lista de classificadores nas políticas DLP — `/admin/dlp/policies` (`SEGUR-06`)
- Cortar nomes longos nas tabelas de segurança em vez de empilhar 9 linhas — `/admin/dlp/incidents`, `/admin/dlp/redactions`, `/admin/dlp/fingerprints` e outras (`SEGUR-07`)
- Separar nome e nota na lista de maior risco — `/admin/ueba` (`SEGUR-08`)
- Reorganizar o formulário e o item de Integrações Slack em meia coluna — `/admin/dispute-escalation-audit` (`VIOLACAO-06`)
- Quebrar textos longos sem espaço nos alertas e na violação — `/alerts`, `/alerts/:id`, `/violations/:id` (`VIOLACAO-08`)
- Empilhar cabeçalhos e linhas de aceite e SLA no celular — `/admin/acknowledgment-report`, `/admin/dispute-metrics` (`VIOLACAO-09`)

**Onda 2 — Fundação (2)**

- Tirar o contorno branco das fatias no tema escuro — `/dashboard`, `/attendance`, `/violations` e outras (`COR-31`)
- Avisar ao navegador que o tema é escuro nos campos nativos — `/export` (`ENTRADA-07`)

**Onda 4 — Componentes base (21)**

- Apagar 6 variantes de botão sem uso e a sombra que não existe (`COMP-10`)
- Enxugar variantes de Card e Badge que ninguém usa (`COMP-16`)
- Corrigir etiqueta pequena que não encolhe (text-2xs não existe) (`COMP-17`)
- Reduzir as larguras de janela para 4 tamanhos nomeados (`COMP-19`)
- Adotar um só componente de paginação (`COMP-26`)
- Ficar com um só Skeleton (ui/skeleton.tsx) (`COMP-30`)
- Ficar com um só esqueleto do Dashboard (`COMP-31`)
- Ficar com uma só trilha de navegação (Breadcrumbs) — `/screenshots/:id` (`COMP-33`)
- Apagar CardHeader, SectionHeader e Divider repetidos (`COMP-34`)
- Unificar o mini gráfico de tendência (Sparkline) — `/dashboard` (`COMP-35`)
- Dar nomes diferentes aos dois SecurityPostureCard (`COMP-36`)
- Trocar tabela, lista e área de texto cruas pelas do sistema (`COMP-38`)
- Fazer a barra de progresso respeitar a altura e informar o valor (`COMP-40`)
- Devolver a bolinha de cor à dica do gráfico de custos (`COMP-41`)
- Usar a mesma dica (tooltip) em todos os gráficos (`COMP-42`)
- Usar um só indicador de carregamento giratório (`COMP-47`)
- Trocar text-white e ring-white fora de foto e vídeo por tokens — todas as telas (`COR-18`)
- Igualar o véu escuro de diálogo, confirmação e painel lateral — todas as telas (`COR-19`)
- Reduzir as sombras a sm, md e lg — todas as telas (`COR-36`)
- Parar os pulsos infinitos em telas de trabalho — todas as telas (`COR-43`)
- Remover o efeito de levantar e crescer de quem não é clicável — `/dashboard`, `/organization/chart`, `/activities` e outras (`COR-44`)

**Onda 5 — Telas das tarefas frequentes (24)**

- Usar a paleta única nas telas que montam a própria lista de cores — `/dashboard`, `/employees`, `/analytics/applications` e outras (`COR-23`)
- Pintar a severidade da telemetria pelo nome, não pela ordem — `/admin/telemetria` (`COR-25`)
- Trocar o estilo de tooltip copiado em 20 arquivos por ChartTooltipContent — `/attendance`, `/violations`, `/monitoring` e outras (`COR-28`)
- Arrumar o painel Personalizar do Dashboard — `/dashboard` (`ENTRADA-10`)
- Oferecer o próximo passo no painel lateral do Monitoramento — `/monitoring` (`MAPA-22`)
- Mostrar o relatório pelo nome e com situação em português — `/reports/custom`, `/reports/:id` (`MAPA-33`)
- Juntar as regras de internet em uma lista única e compacta — `/internet-access` (`MONITOR-13`)
- Fazer o relatório de sessões remotas caber em linhas simples — `/admin/live-view-report` (`MONITOR-16`)
- Reduzir mapa e cartões do Monitoramento de celulares — `/admin/mobile-monitoring` (`MONITOR-17`)
- Eliminar vazios e excesso de altura em Gravações — `/admin/session-recordings` (`MONITOR-18`)
- Dizer de quem é o aviso de foco no Coaching — `/admin/coaching` (`NOVAS-10`)
- Subir os filtros e encurtar os gráficos da telemetria — `/admin/telemetria` (`OPER-09`)
- Compactar o topo da sincronização para mostrar 8 linhas — `/admin/fontes-sincronizacao` (`OPER-10`)
- Compactar os blocos de limites para caber mais linhas — `/admin/rate-limits` (`OPER-11`)
- Dar a primeira tela aos logs, não aos dois gráficos gigantes — `/admin/edge-functions` (`OPER-12`)
- Reduzir a linha de 73px da lista de modelos de mensagem — `/admin/message-templates` (`OPER-14`)
- Limitar a tabela de regiões para o custo do mês subir na tela — `/admin/finops` (`OPER-16`)
- Fixar a cor de cada status no gráfico de funcionários — `/employees` (`PESSOAS-11`)
- Compactar a lista de usuários para 10 linhas por tela — `/admin/users` (`PESSOAS-13`)
- Dar destaque à lista e não ao título repetido em Incidentes DLP — `/admin/dlp/incidents` (`SEGUR-12`)
- Fazer o risco crítico e a lista mandarem na tela do UEBA — `/admin/ueba` (`SEGUR-21`)
- Mostrar de quem é o perfil e dar destaque à nota de risco — `/admin/ueba/:employeeId` (`SEGUR-22`)
- Baixar as notas gigantes e juntar os títulos repetidos de Segurança — `/admin/security` (`SEGUR-24`)
- Reequilibrar os cards do detalhe do alerta — `/alerts/:id` (`VIOLACAO-15`)

**Onda 6 — Demais telas (65)**

- Trazer o funil para a primeira tela na Mineração de processos — `/admin/process-mining` (`ANALISE-16`)
- Compactar Relatórios agendados para caber 8 itens — `/reports/scheduled` (`ANALISE-17`)
- Enxugar os itens de Relatórios personalizados e paginar — `/reports/custom` (`ANALISE-18`)
- Preencher a faixa de destaque e separar as cores em Tendências — `/analytics/trends` (`ANALISE-19`)
- Igualar o número dos indicadores de IA ao resto do sistema — `/ai-analysis`, `/ai/recommendations`, `/ai/trends` (`ANALISE-20`)
- Alinhar botões e campos da linha de indicador em Métricas — `/reports/metrics` (`ANALISE-21`)
- Reduzir a altura das linhas de Solicitações de plano — `/admin/plan-requests` (`CONFIG-12`)
- Compactar a lista de Chaves de API — `/settings/api` (`CONFIG-13`)
- Compactar o cartão de cada webhook — `/integrations/webhooks` (`CONFIG-14`)
- Tirar cartão dentro de cartão em Segurança — `/settings/security` (`CONFIG-15`)
- Dar um só botão cheio e largura de formulário a Segurança — `/settings/security` (`CONFIG-16`)
- Limitar a largura dos formulários de Perfil e Notificações — `/settings/profile`, `/settings/notifications` (`CONFIG-17`)
- Subir o formulário de Configurações globais — `/admin/app-config` (`CONFIG-19`)
- Encostar o seletor de cor no campo do código — `/admin/app-config` (`CONFIG-20`)
- Enxugar o topo da Integração WhatsApp — `/integrations/whatsapp` (`CONFIG-21`)
- Mostrar mais provedores por tela em SSO — `/admin/sso` (`CONFIG-22`)
- Compactar as políticas e dar ícone certo a cada uma — `/settings` (`CONFIG-23`)
- Limitar a largura do formulário de exportação — `/export` (`ENTRADA-11`)
- Alinhar a tela da API à margem e aos títulos das outras telas — `/docs/api` (`ENTRADA-12`)
- Alinhar a tela de instalação do agente e as etapas do topo — `/agents/onboarding` (`ENTRADA-13`)
- Dar destaque à mensagem da página não encontrada, não ao 404 — todas as telas (`ENTRADA-14`)
- Igualar as margens dos cartões de senha — `/forgot-password`, `/reset-password` (`ENTRADA-15`)
- Centralizar e completar a tela de verificar relatório — `/verify-report` (`ENTRADA-16`)
- Aproximar cada atalho da tecla na Central de ajuda — `/help` (`ENTRADA-17`)
- Tornar confortável a leitura da política de monitoramento — `/monitoring-policies` (`ENTRADA-18`)
- Mostrar os indicadores na hora, sem contagem e entrada longas — `/dashboard`, todas as telas (`ENTRADA-20`)
- Mostrar o papel do usuário em português e sem termos de banco — `/admin/users`, `/admin/users/invite`, `/admin/users/:id` (`MAPA-19`)
- Usar a lixeira no botão de excluir regra — `/admin/violation-rules` (`MAPA-26`)
- Mostrar "Iniciar sessão" sem rolar na Visualização remota — `/agents/:agentId/live` (`MONITOR-19`)
- Alinhar rótulo e valor nas telas de detalhe — `/activities/:id`, `/screenshots/:id` (`MONITOR-21`)
- Mostrar os consoles de EDR na primeira tela — `/admin/edr` (`NOVAS-07`)
- Deixar um só botão cheio na tela de EDR — `/admin/edr` (`NOVAS-08`)
- Trocar a barra de uma aba só do Coaching por um título — `/admin/coaching` (`NOVAS-11`)
- Mostrar os casos forenses antes do formulário — `/admin/forensics` (`NOVAS-16`)
- Encurtar a saúde de integrações e igualar os cards de canal — `/admin/integrations-health` (`OPER-13`)
- Fazer os 6 tipos de dado da retenção caberem sem rolar — `/admin/retention` (`OPER-15`)
- Alinhar os formulários e deixar uma ação principal em DR — `/admin/disaster-recovery` (`OPER-17`)
- Igualar os 3 cards e estreitar o formulário de privacidade — `/admin/screen-capture-privacy` (`OPER-18`)
- Alinhar o cadastro de funcionário à esquerda e em uma coluna — `/employees/new` (`PESSOAS-14`)
- Limitar a largura do convite de usuário e deixar um só Voltar — `/admin/users/invite` (`PESSOAS-15`)
- Enxugar a ficha do usuário e tirar a repetição de nome e e-mail — `/admin/users/:id` (`PESSOAS-16`)
- Igualar os cards de papéis e abrir a edição de permissões em painel — `/admin/roles` (`PESSOAS-17`)
- Encolher o gráfico e os cards de equipes para caber mais por tela — `/admin/teams` (`PESSOAS-18`)
- Dar prioridade ao nome do membro na lista da equipe — `/admin/teams/:id` (`PESSOAS-19`)
- Pôr Departamentos no mesmo cabeçalho e tamanho de card das outras telas — `/admin/departments` (`PESSOAS-20`)
- Rebaixar os indicadores do departamento e alinhar a tela — `/admin/departments/:id` (`PESSOAS-21`)
- Abrir o organograma centralizado na empresa e sem faixa vazia — `/organization/chart` (`PESSOAS-22`)
- Mostrar o ranking na primeira tela da Gamificação — `/gamification` (`PESSOAS-23`)
- Fazer o número mandar mais que o ícone e o título em Horas — `/hours-tracking` (`PONTO-15`)
- Juntar busca e abas em uma linha e baixar os indicadores de Escalas — `/work-schedules` (`PONTO-16`)
- Alinhar o Calendário à mesma margem das outras telas — `/calendar` (`PONTO-18`)
- Acertar tamanhos e o ponto de cor em Geofencing — `/geofencing` (`PONTO-19`)
- Mostrar 8 eventos sem rolar no log do DLP — `/admin/dlp/redactions` (`SEGUR-14`)
- Mostrar 8 palavras sem rolar e tirar o status repetido — `/admin/dlp/keywords` (`SEGUR-15`)
- Mostrar 8 documentos sem rolar em Fingerprints — `/admin/dlp/fingerprints` (`SEGUR-16`)
- Pôr a lista de teclas na primeira tela em Detalhe de Digitação — `/admin/keystrokes` (`SEGUR-17`)
- Mostrar os conectores sem rolar e baixar a altura das linhas — `/admin/siem` (`SEGUR-18`)
- Pôr as classificações MITRE na primeira tela — `/admin/mitre` (`SEGUR-19`)
- Compactar o formulário para os pacotes aparecerem na primeira tela — `/admin/forensics` (`SEGUR-20`)
- Deixar "Salvar" sempre à mão e aproximar peso e nome do fator — `/admin/ueba/settings` (`SEGUR-23`)
- Enxugar o relatório de ciência para o ranking aparecer antes — `/admin/acknowledgment-report` (`VIOLACAO-17`)
- Subir o período e alinhar os indicadores de contestação — `/admin/dispute-metrics` (`VIOLACAO-18`)
- Fechar os vazios e aproximar a tabela de escalações do topo — `/admin/dispute-escalation-audit` (`VIOLACAO-19`)
- Encurtar o histórico e alinhar os cards de conformidade — `/compliance` (`VIOLACAO-20`)
- Reduzir KPIs e equilibrar as colunas da tabela de normas — `/admin/compliance-frameworks` (`VIOLACAO-21`)

**Onda 7 — Estados e retorno (54)**

- Dar carregando, vazio e erro às telas de Aplicações e Tendências — `/analytics/applications`, `/analytics/trends`, `/analytics/productivity` (`ANALISE-23`)
- Trocar erro técnico em inglês por aviso claro com "Tentar novamente" — `/reports`, `/ai/recommendations`, `/ai/trends` e outras (`ANALISE-26`)
- Distinguir "sem resultado" de "sem cadastro" e pôr botão no vazio — `/reports/scheduled`, `/reports/custom` (`ANALISE-27`)
- Avisar sucesso e falha de salvar com toast — `/admin/benchmarking`, `/admin/process-mining` (`ANALISE-29`)
- Corrigir o menu de exportar do gráfico, que só baixa CSV — `/analytics` (`ANALISE-30`)
- Usar o estado de carregando do próprio botão (`COMP-11`)
- Trocar as caixas nativas do navegador por janelas do sistema — `/employees/:id` (`COMP-22`)
- Fazer o X das notificações do Dashboard funcionar — `/dashboard` (`COMP-48`)
- Avisar falha de carga em Configurações, IPs e Planos — `/settings`, `/settings/security`, `/settings/billing` (`CONFIG-25`)
- Confirmar aprovação, recusa, cancelamento e fim de sessão — `/admin/plan-requests`, `/settings/billing`, `/settings/security` (`CONFIG-27`)
- Dizer qual webhook ou chave será excluído — `/integrations/webhooks`, `/settings/api` (`CONFIG-28`)
- Confirmar na tela a troca de política e de situação do app — `/settings` (`CONFIG-29`)
- Trocar textos e blocos soltos de carga por esqueleto da tela — `/settings/billing`, `/admin/plan-requests`, `/integrations/webhooks` e outras (`CONFIG-30`)
- Dar texto à gravidade da notificação e do alerta de SLA recolhido — todas as telas (`COR-40`)
- Simplificar a tela de carregamento do sistema — todas as telas (`COR-45`)
- Remover o botão X sem função das notificações do Dashboard — `/dashboard` (`ENTRADA-22`)
- Tornar visível, confirmada e avisada a exclusão de tarefa — `/dashboard` (`ENTRADA-23`)
- Mostrar o erro junto do campo e o que está em andamento no login — `/auth`, `/forgot-password` (`ENTRADA-24`)
- Tratar erro e campo obrigatório na instalação do agente — `/agents/onboarding` (`ENTRADA-25`)
- Impedir exportação com data final antes da inicial — `/export` (`ENTRADA-26`)
- Só dizer "Copiado" quando a cópia deu certo — `/docs/api`, `/agents/onboarding` (`ENTRADA-27`)
- Dizer que período Gerar Semanal e Gerar Mensal vão criar — `/timesheets` (`MAPA-16`)
- Corrigir rótulo da atualização automática e o vazio do Monitoramento — `/monitoring` (`MAPA-23`)
- Mostrar a confirmação de envio do feedback — `/dashboard` (`MAPA-29`)
- Marcar os campos obrigatórios no cadastro de funcionário — `/employees/new` (`MAPA-36`)
- Dizer período, carregamento e falta de dados em Aplicativos — `/analytics/applications` (`MAPA-37`)
- Dar mensagem a gráficos e tabela sem dados — `/activities`, `/monitoring`, `/devices` (`MONITOR-25`)
- Separar "nada com este filtro" de "nada cadastrado" — `/monitoring`, `/devices`, `/internet-access` (`MONITOR-26`)
- Avisar "salvo" e "falhou" no canto da tela em Mineração — `/admin/integration-mining` (`NOVAS-14`)
- Explicar a falha e o vazio no diagnóstico de servidores ICE — `/admin/ice-diagnostics` (`OPER-20`)
- Trocar o confirm() do navegador pelo diálogo do sistema — `/admin/integrations-health` (`OPER-22`)
- Avisar quando o teste de backup é registrado — `/admin/disaster-recovery` (`OPER-23`)
- Manter o diálogo do modelo aberto até salvar dar certo — `/admin/message-templates` (`OPER-24`)
- Manter o título da tela visível enquanto carrega — `/admin/edge-functions`, `/admin/screen-capture-privacy` (`OPER-25`)
- Avisar quando um departamento é criado, excluído ou dá erro — `/admin/departments` (`PESSOAS-28`)
- Orientar quando o registro não existe e carregar no formato da ficha — `/employees/:id`, `/admin/departments/:id`, `/admin/teams/:id` e outras (`PESSOAS-29`)
- Mostrar o erro do convite no próprio campo e limpar após enviar — `/admin/users/invite` (`PESSOAS-30`)
- Não mostrar zero nos indicadores enquanto carrega — `/timesheets`, `/attendance`, `/hours-tracking` (`PONTO-24`)
- Dizer que a tabela de Assiduidade para em 100 registros — `/attendance` (`PONTO-28`)
- Explicar o próximo passo quando a lista está vazia — `/timesheets`, `/attendance`, `/hours-tracking` e outras (`PONTO-29`)
- Mostrar os blocos do dia onde a pessoa clicou — `/admin/focus-time` (`PONTO-30`)
- Não mostrar zero nem nota falsa enquanto os números carregam — `/admin/dlp/redactions`, `/admin/dlp/keywords`, `/admin/dlp/fingerprints` e outras (`SEGUR-28`)
- Orientar o próximo passo quando a lista está vazia — `/admin/ueba/settings`, `/admin/dlp/incidents`, `/admin/audit` e outras (`SEGUR-29`)
- Manter título e filtros na tela durante a carga da auditoria — `/admin/audit`, `/admin/ueba/settings`, `/admin/ueba/:employeeId` (`SEGUR-30`)
- Confirmar na tela quando uma política DLP é ligada ou desligada — `/admin/dlp/policies` (`SEGUR-31`)
- Traduzir as mensagens de erro em inglês dos hooks e do utilitário (`TEXTO-10`)
- Trocar o título "Erro" por uma frase que diga o que falhou — `/internet-access`, `/work-schedules`, `/violations` e outras (`TEXTO-34`)
- Parar de mostrar o erro técnico dentro das telas — `/admin/teams`, `/reports`, `/admin/rate-limits` e outras (`TEXTO-35`)
- Traduzir o erro técnico nos avisos dos hooks (`TEXTO-36`)
- Traduzir o erro técnico nos avisos das telas e componentes (`TEXTO-37`)
- Padronizar o começo das mensagens de falha (`TEXTO-39`)
- Separar erro de "não encontrado" nos detalhes — `/alerts/:id`, `/violations/:id` (`VIOLACAO-24`)
- Pedir confirmação com AlertDialog nas ações sem volta — `/admin/dispute-escalation-audit`, `/admin/violation-rules`, `/admin/monitoring-policies` e outras (`VIOLACAO-26`)
- Explicar o vazio com filtro e guardar a seleção até o lote terminar — `/violations` (`VIOLACAO-27`)

**Onda 8 — Navegação e acessibilidade (44)**

- Guardar filtros e abas na URL das telas de análise — `/analytics`, `/analytics/productivity`, `/reports/scheduled` e outras (`ANALISE-31`)
- Dar nome a campos, seletores, barras e botões de ícone — `/analytics`, `/analytics/productivity`, `/reports/custom` e outras (`ANALISE-32`)
- Tornar a lista de funcionários uma tabela de verdade — `/employees` (`COMP-25`)
- Trocar botões feitos à mão pelo Button ou dar foco visível (`COMP-39`)
- Mostrar sempre os botões que só aparecem com o mouse (`COMP-49`)
- Dar nome aos botões do visualizador de imagem e tirar o X duplicado (`COMP-50`)
- Guardar aba e filtro no endereço da página — `/settings`, `/integrations/whatsapp`, `/admin/sso` e outras (`CONFIG-31`)
- Dar nome às chaves e botões só com ícone — `/settings`, `/settings/notifications`, `/integrations/webhooks` e outras (`CONFIG-32`)
- Ligar o rótulo ao campo nos formulários — `/settings/profile`, `/settings/notifications`, `/settings/api` e outras (`CONFIG-33`)
- Transformar Configurar e Gerenciar em links — `/integrations`, `/settings/integrations` (`CONFIG-34`)
- Guardar período e departamento do Dashboard no endereço — `/dashboard` (`ENTRADA-28`)
- Ligar os rótulos aos campos de exportação — `/export` (`ENTRADA-30`)
- Dar título principal e área principal às telas públicas — `/auth`, `/forgot-password`, `/reset-password` e outras (`ENTRADA-31`)
- Aumentar os alvos de clique das telas de senha — `/auth`, `/forgot-password`, `/reset-password` (`ENTRADA-32`)
- Fazer o Voltar da página não encontrada sempre funcionar — todas as telas (`ENTRADA-33`)
- Permitir verificar o relatório com Enter — `/verify-report` (`ENTRADA-34`)
- Tirar os mini gráficos da navegação por teclado — `/dashboard` (`ENTRADA-35`)
- Levar o clique na notificação do sino ao item avisado — `/dashboard`, `/alerts` (`MAPA-07`)
- Trocar Gerenciar permissões pelo que o item do menu realmente faz — `/admin/users`, `/admin/users/:id` (`MAPA-20`)
- Fazer o Voltar da visualização remota retornar a Dispositivos — `/agents/:agentId/live`, `/devices` (`MAPA-32`)
- Guardar os filtros de atividades e capturas no endereço — `/activities`, `/activities/timeline`, `/screenshots` (`MONITOR-27`)
- Guardar os filtros das listas de monitoramento no endereço — `/monitoring`, `/devices`, `/internet-access` e outras (`MONITOR-28`)
- Dar rótulo aos seletores que mostram só "Todos" — `/monitoring`, `/devices`, `/internet-access` e outras (`MONITOR-29`)
- Permitir abrir o funcionário do Monitoramento pelo teclado — `/monitoring` (`MONITOR-30`)
- Tirar as 526 células dos mapas de calor da ordem do Tab — `/activities` (`MONITOR-31`)
- Dar título e uma só trilha ao detalhe da captura — `/screenshots/:id` (`MONITOR-32`)
- Remover o "Voltar" repetido e o "Limpar seleção" que nunca serve — `/agents/:agentId/live`, `/admin/mobile-monitoring` (`MONITOR-33`)
- Dar nome aos controles sem rótulo das telas novas — `/admin/threat-intel`, `/admin/edr`, `/admin/sentiment` e outras (`NOVAS-15`)
- Guardar filtros, busca e aba na URL — `/admin/telemetria`, `/admin/fontes-sincronizacao`, `/admin/finops` e outras (`OPER-26`)
- Dar nome aos botões de ícone e aos seletores de filtro — `/admin/rate-limits`, `/admin/message-templates`, `/admin/telemetria` e outras (`OPER-27`)
- Fazer Voltar levar à lista de origem quando se entra por link direto — `/employees/:id`, `/employees/new`, `/admin/users/invite` e outras (`PESSOAS-32`)
- Fazer empresa e departamentos do organograma responderem ao clique — `/organization/chart` (`PESSOAS-33`)
- Ligar rótulo e campo nos diálogos e buscas de administração — `/admin/departments`, `/admin/teams`, `/admin/users` (`PESSOAS-34`)
- Guardar busca e filtros no endereço em ponto, folhas e projetos — `/time-clock`, `/timesheets`, `/attendance` e outras (`PONTO-31`)
- Guardar aba, mês, dia e filtros no endereço nas outras telas — `/work-schedules`, `/calendar`, `/geofencing` e outras (`PONTO-32`)
- Dar teclado e efeito real aos cartões e linhas clicáveis — `/geofencing`, `/admin/focus-time`, `/calendar` (`PONTO-33`)
- Ligar cada rótulo ao seu campo nos formulários e filtros — `/work-schedules`, `/projects`, `/geofencing` e outras (`PONTO-34`)
- Tornar o estado da pessoa legível por leitor de tela no Ponto — `/time-clock` (`PONTO-35`)
- Guardar aba e filtros das telas de segurança no endereço — `/admin/audit`, `/admin/security`, `/admin/dlp/redactions` e outras (`SEGUR-33`)
- Dar nome a botões, interruptores e buscas das telas de segurança — `/admin/dlp/policies`, `/admin/ueba/settings`, `/admin/dlp/keywords` e outras (`SEGUR-34`)
- Mostrar o nome das 9 abas de Segurança no celular — `/admin/security` (`SEGUR-35`)
- Retirar o botão Ver painel que aponta para a própria tela — `/admin/dispute-metrics` (`VIOLACAO-29`)
- Deixar um só Voltar no detalhe da violação — `/violations/:id` (`VIOLACAO-31`)
- Dizer no botão que excluir dados leva a Funcionários — `/compliance` (`VIOLACAO-34`)

**Onda 9 — Responsivo, textos e formatos (60)**

- Pôr os acentos em Métricas e nos avisos de relatório e IA — `/reports/metrics`, `/reports/scheduled`, `/ai-analysis` (`ANALISE-33`)
- Traduzir códigos do banco e termos técnicos mostrados na tela — `/reports`, `/reports/:id`, `/reports/custom` e outras (`ANALISE-35`)
- Mostrar datas, horas e porcentagens no formato brasileiro — `/analytics`, `/analytics/trends`, `/ai/trends` e outras (`ANALISE-36`)
- Tirar os avisos flutuantes de cima do menu inferior do celular (`COMP-07`)
- Traduzir os textos em inglês dos componentes de atividades e alertas — `/activities`, `/alerts` (`COMP-51`)
- Colocar acento nos textos dos componentes compartilhados (`COMP-52`)
- Empilhar os campos dos formulários em janela no celular (`COMP-55`)
- Mostrar número e data no formato brasileiro (`COMP-56`)
- Acentuar os textos de Configurações globais e Segurança — `/admin/app-config`, `/settings/security` (`CONFIG-35`)
- Acentuar as mensagens de planos, flags e ajustes globais — `/settings/billing`, `/admin/plan-requests`, `/admin/app-config` e outras (`CONFIG-36`)
- Traduzir rótulos em inglês das telas de integração — `/integrations/whatsapp`, `/integrations/webhooks`, `/integrations` e outras (`CONFIG-37`)
- Usar data e hora no formato do sistema em Chaves de API — `/settings/api` (`CONFIG-38`)
- Permitir ler o texto cortado com reticências — `/admin/feature-flags`, `/admin/sso`, `/integrations/whatsapp` (`CONFIG-39`)
- Acentuar os textos da ajuda, da senha e do Dashboard — `/help`, `/reset-password`, `/dashboard` (`ENTRADA-36`)
- Trocar jargão técnico por linguagem de gestor — `/dashboard`, `/agents/onboarding`, `/docs/api` e outras (`ENTRADA-38`)
- Traduzir cabeçalhos da tabela de Incidentes DLP — `/admin/dlp/incidents` (`MAPA-25`)
- Trocar o jargão do assistente de instalação do agente — `/agents/onboarding` (`MAPA-35`)
- Aumentar as miniaturas de Capturas no celular — `/screenshots` (`MONITOR-34`)
- Acomodar as etiquetas do vídeo remoto em 375 — `/agents/:agentId/live` (`MONITOR-35`)
- Usar um só nome em português para captura, sessão e linha do tempo — `/activities/timeline`, `/monitoring`, `/screenshots` e outras (`MONITOR-37`)
- Acentuar textos e explicar os avisos de sucesso — `/activities`, `/internet-access`, `/admin/mobile-monitoring` (`MONITOR-39`)
- Traduzir códigos internos mostrados como etiqueta — `/internet-access`, `/admin/session-recordings`, `/admin/live-view-report` e outras (`MONITOR-40`)
- Escrever tamanhos, porcentagens e durações no formato brasileiro — `/admin/session-recordings`, `/admin/file-transfers`, `/admin/live-view-report` e outras (`MONITOR-41`)
- Trocar o jargão de Mineração por palavras do gestor — `/admin/integration-mining` (`NOVAS-13`)
- Padronizar data, decimal e duração no formato brasileiro — `/admin/disaster-recovery`, `/admin/finops`, `/admin/fontes-sincronizacao` e outras (`OPER-30`)
- Traduzir termos técnicos e códigos do banco que vão para a tela — `/admin/telemetria`, `/admin/rate-limits`, `/admin/edge-functions` e outras (`OPER-31`)
- Tirar emojis e textos de 9 a 11px da telemetria e do uptime — `/admin/telemetria`, `/admin/integrations-health` (`OPER-33`)
- Acentuar os textos de usuários, papéis, histórico e exclusão LGPD — `/admin/users/:id`, `/admin/users/invite`, `/admin/roles` e outras (`PESSOAS-35`)
- Formatar datas e números no padrão brasileiro — `/employees/:id`, `/admin/users/:id`, `/admin/departments/:id` e outras (`PESSOAS-38`)
- Empilhar os campos de editar funcionário no celular — `/employees` (`PESSOAS-39`)
- Trocar emojis das abas e lista nativa por componentes do sistema — `/gamification` (`PESSOAS-40`)
- Trocar clock-in, timesheets e tracking por português — `/time-clock`, `/timesheets`, `/hours-tracking` (`PONTO-37`)
- Colocar os acentos em Tempo de Foco e no mapa do time — `/admin/focus-time`, `/geofencing` (`PONTO-38`)
- Mostrar datas, horas e percentuais no formato brasileiro — `/work-schedules`, `/geofencing/alerts`, `/admin/focus-time` (`PONTO-40`)
- Pôr acentos nos textos das telas de segurança — `/admin/dlp/keywords`, `/admin/dlp/redactions`, `/admin/forensics` e outras (`SEGUR-38`)
- Traduzir os valores em inglês que vêm direto do banco — `/admin/dlp/policies`, `/admin/dlp/incidents`, `/admin/dlp/fingerprints` e outras (`SEGUR-39`)
- Trocar "Redigir" por "Ocultar" nas telas de DLP — `/admin/dlp/redactions`, `/admin/dlp/policies`, `/admin/dlp/incidents` e outras (`SEGUR-40`)
- Tirar termos internos dos textos de ajuda das telas de segurança — `/admin/dlp/incidents`, `/admin/dlp/redactions`, `/admin/dlp/fingerprints` e outras (`SEGUR-41`)
- Traduzir a visualização ao vivo e as telas de risco (UEBA) — `/monitoring`, `/admin/ueba`, `/admin/ueba/settings` e outras (`TEXTO-09`)
- Traduzir os tipos de evento da Auditoria (settings.update, login) — `/admin/audit` (`TEXTO-14`)
- Usar Violação no lugar de Infração na ficha do funcionário — `/employees/:id` (`TEXTO-17`)
- Trocar Aparelho por Dispositivo no monitoramento mobile — `/admin/mobile-monitoring` (`TEXTO-18`)
- Usar Papel no lugar de Função e Role na gestão de acesso — `/admin/roles` (`TEXTO-19`)
- Trocar Screenshot por Captura de tela — `/screenshots`, `/screenshots/:id`, `/violations/:id` e outras (`TEXTO-20`)
- Escolher um só nome para área monitorada, cerca e geofence — `/geofencing`, `/geofencing/alerts` (`TEXTO-21`)
- Escrever E-mail com hífen em toda a interface — `/auth`, `/forgot-password`, `/employees/new` e outras (`TEXTO-22`)
- Usar Aplicativo no lugar de Aplicação e App — `/analytics/applications`, `/screenshots`, `/dashboard` (`TEXTO-23`)
- Traduzir estrangeirismos com termo comum em português — `/time-clock`, `/hours-tracking`, `/activities/timeline` e outras (`TEXTO-24`)
- Escrever o menu lateral só com a primeira maiúscula — `/dashboard` (`TEXTO-25`)
- Padronizar títulos de cartão, janela e página em caixa de frase — `/violations`, `/projects`, `/geofencing` e outras (`TEXTO-26`)
- Padronizar botões e rótulos de campo em caixa de frase — `/employees/new`, `/alerts`, `/projects` e outras (`TEXTO-27`)
- Usar os formatadores de src/lib/utils em vez de cópias por tela — `/admin/forensics`, `/admin/mitre`, `/admin/feature-flags` e outras (`TEXTO-33`)
- Remover o plural entre parênteses das contagens (`TEXTO-42`)
- Mostrar campo vazio sempre com travessão — `/devices`, `/alerts/:id`, `/activities/:id` (`TEXTO-43`)
- Trocar jargão de programador por linguagem de gestor — `/admin/dlp/incidents`, `/admin/dlp/fingerprints`, `/admin/compliance-frameworks` e outras (`TEXTO-44`)
- Trocar emojis de títulos e avisos por ícones do sistema — `/gamification`, `/admin/telemetria`, `/ai-analysis` e outras (`TEXTO-45`)
- Padronizar avisos de sucesso sem exclamação e com o que foi feito (`TEXTO-46`)
- Acentuar os textos de regras, políticas, normas e violações — `/admin/violation-rules`, `/admin/monitoring-policies`, `/admin/compliance-frameworks` e outras (`VIOLACAO-37`)
- Padronizar números, durações e datas em pt-BR — `/admin/acknowledgment-report`, `/admin/dispute-metrics`, `/admin/dispute-escalation-audit` e outras (`VIOLACAO-39`)
- Trocar termos técnicos e em inglês por linguagem do dia a dia — `/admin/dispute-metrics`, `/admin/dispute-escalation-audit`, `/admin/policy-exemptions` e outras (`VIOLACAO-40`)

## Propostas além do refinamento

65 ideias que mudam estrutura, fluxo ou regra. Ficam fora das 150 e só valem com decisão do dono.

- Trazer a lista de trabalho para antes dos gráficos em Monitoramento, Violações e Funcionários
- Abrir o formulário direto ao clicar em Novo relatório (hoje leva a /reports/custom e exige outro clique)
- Tornar clicáveis os itens de Relatórios personalizados
- Unir Relatórios e Relatórios personalizados numa lista só
- Separar horas e porcentagem em eixos próprios no gráfico de Tendências
- Escolher a coluna de Métricas numa lista em vez de texto livre
- Trocar a tabela diária do Benchmarking por gráfico de linhas
- Teste automático que digita em Input com register() e com defaultValue
- Trava no lint contra ícone com mr-\*/ml-\* dentro de Button
- Trava no lint contra text-[Npx], paleta crua e z-[N] em src/components
- Página interna com todos os componentes base e seus estados
- Unificar /integrations e /settings/integrations
- Mostrar quem fez o pedido em Solicitações de plano
- Unificar notificações de /settings (aba) e /settings/notifications
- Trocar o cartão "Detalhes" e a lista solta da aba Perfil por links para Perfil e Segurança
- Lista de webhooks e chaves de API em tabela com ordenação
- Regra de lint que barra paleta crua, hex e text-[Npx] em src (impede a volta)
- Página interna com a paleta de gráficos nos dois temas e o validador de contraste
- Contagem na escala do mapa de calor (menos/mais com valores)
- Unificar o "esqueci a senha" do login com a tela /forgot-password
- Recolher "Comece em 4 passos" depois do primeiro uso
- Marcar os 4 passos como concluídos a partir dos dados reais, não do clique
- Colocar o passo da instalação do agente no endereço
- Menu lateral mostrar só o que o papel da pessoa pode abrir
- Meu ponto: botão único de Entrada/Saída em destaque para o próprio funcionário
- Trocar o papel do usuário na tela de detalhe do usuário
- Rejeitar folha de ponto com motivo
- Barra inferior do celular com Ponto Digital e Alertas conforme o perfil
- Unificar Alertas e Violações, que hoje leem a mesma tabela
- Área Minhas violações para o funcionário ver e contestar só as próprias
- Subir a tabela de Atividades para logo abaixo dos filtros
- Mostrar a tabela antes dos gráficos em Transferências de arquivos
- Colocar a lista de aparelhos antes do mapa no Monitoramento de celulares
- Mover a telemetria de OCR do Monitoramento para uma tela de administração
- Retirar dos gráficos de Dispositivos o que os cartões já dizem
- Abrir o detalhe ao clicar em uma linha de Atividades
- Juntar os dois blocos de números do Monitoramento de celulares
- Abrir caso forense em janela, deixando a lista como tela principal da aba
- Ficha do caso forense com responsável, situação e eventos ligados
- Escolher o evento numa lista, em vez de colar o código
- Abrir a ficha do funcionário a partir de Sentimento, Coaching e Mineração
- Telemetria: pôr a tabela antes dos gráficos ou deixar os gráficos recolhíveis
- FinOps: mostrar o custo do mês antes da residência de dados
- Saúde de integrações: separar a configuração do Slack em uma aba própria
- Alta disponibilidade: cadastrar serviços e metas pela tela, sem ir ao banco
- Edge Functions: filtro por função e por status com erro nos logs
- Em /employees, mover os dois gráficos para baixo da tabela ou para uma aba Indicadores (sobe a lista mais ~150px)
- Em /admin/roles, matriz papéis x permissões para comparar acessos lado a lado
- No detalhe do departamento, listar os funcionários e o gestor (hoje há só 3 números)
- No organograma, recolher e expandir ramos para empresas com centenas de pessoas
- Colocar os gráficos de Assiduidade abaixo da tabela ou em uma aba (alternativa à E078, que chega a 8 linhas recolhendo os gráficos)
- Ver geofences em lista ou mapa
- Abrir o detalhe do dia ao clicar no calendário
- Aprovar várias folhas de ponto de uma vez
- Novo pacote de custódia em janela, deixando a lista como tela principal
- Avisos fixos de ajuda recolhíveis, com a escolha lembrada
- Clicar no incidente DLP abre o detalhe do que foi detectado
- Clicar em "Alertas pendentes" leva à aba Alertas
- Fila e histórico de entregas em abas na tela de conectores
- Unir Segurança da conta e Segurança da operação em abas separadas
- Seletor de idioma: terminar a tradução ou esconder
- Glossário de ações: Excluir, Remover, Revogar
- Alertas e Violações leem a mesma tabela: avaliar uma tela só com duas visões
- Separar as configurações do Slack da Auditoria de Escalações (aba ou página de Integrações)
- Paginar ou virtualizar listas de 100 a 200 itens em Alertas, Violações e Escalações
- Aberta em 2026-12-31: medida. As classes sem uso (glass-heavy, glow-sm, hover-lift, animate-pulse-slow) nao existem mais; `elevation-2/3` e `glow-lg` aparecem so como variavel CSS no uso real (`var(--elevation-2)`, `shadow-[var(--elevation-2)]`) e o CSS ainda serve card.tsx e button.tsx. Falta o resto do aceite: varrer e remover as variaveis e animacoes que nenhuma tela usa.

## Confer?ncia em produ??o

Medida em 2027-01-01 00:35 UTC (Bras?lia, 31/12 21:35), sem alterar as 150 marca??es acima.

**Integra??o conferida:** `#1045` `d13258fa1`, `#1050` `5b177e16d`, `#1058` `5a686f946` e `#1063` `9241dc6c8` est?o na main (`git merge-base --is-ancestor` ? ok nos quatro). `docs/auditoria-design/PLANO-150.md` n?o tem item aberto (`grep -c` de colchete-espa?o-colchete = 0).

**Origem #904 a #916:** as 13 est?o MERGED (26/12); nenhuma ? de interface aberta.

**Produ??o:** `https://sentinela-v2.vercel.app` responde **HTTP 503**. O ?ltimo deployment de Production ? `350a3ec6a` (2027-01-01T03:21Z) e o estado dele ? `failure`. O projeto est? `DEPLOYMENT_PAUSED` (AGENTS.md:39) por decis?o do dono ? n?o religamos. Enquanto isso, a confer?ncia tela a tela **n?o pode ser medida** (n?o ? "ok").

### Telas alteradas pela #1045 (rota em `src/routes/AppRoutes.tsx`)

| Tela                                                   | Rota                   | PR            | Esperado            | Visto                                                        | Resultado           |
| ------------------------------------------------------ | ---------------------- | ------------- | ------------------- | ------------------------------------------------------------ | ------------------- |
| Dashboard (WelcomeBanner, DashboardSkeleton)           | `/dashboard`           | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Settings (SettingsAuditLog)                            | `/settings`            | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Seguran?a administrativa (AdminSecurityPage)           | `/admin/security`      | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Ponto / Timesheets (TimesheetsPage)                    | `/timesheets`          | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| DLP ? Pol?ticas (DLPPoliciesPage)                      | `/admin/dlp/policies`  | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| DLP ? Incidentes (DLPIncidentsPage)                    | `/admin/dlp/incidents` | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Forense (ForensicsPage)                                | `/admin/forensics`     | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Ciberamea?as (ThreatIntelPage)                         | `/admin/threat-intel`  | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| EDR (EdrConsolesPage)                                  | `/admin/edr`           | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Componentes comuns (Header, LoadingSpinner, constants) | global                 | #1045         | padr?o visual       | n?o medido: HTTP 503                                         | bloqueada pela E091 |
| Tokens de eleva??o (index.css)                         | global                 | #1050 / #1063 | tokens sem uso fora | conferido no c?digo: s? vari?veis CSS, como a linha de 31/12 | ok no c?digo        |

**Rotas removidas por essas PRs:** nenhuma (`gh pr diff` de #1045, #1050, #1058 e #1063 n?o tem linha `-` com `Route`/`path=`).

**Lacuna de dom?nio:** n?o h? regra de quais telas cada papel v?; a confer?ncia logada depende de acesso de leitura (ainda n?o h?) e do site no ar.

### Remedi??o 2027-01-01 12:36 UTC (Bras?lia 09:36) ? mesma confer?ncia, sem alterar as 150 marca??es

- **Integra??o:** `#1045` (`d13258fa1`), `#1050` (`5b177e16d`), `#1058` (`5a686f946`) e `#1063` (`9241dc6c8`) continuam ancestrais da `main` (`c9d070840`); #904 a #916 tamb?m.
- **Produ??o:** `curl -sS -o /dev/null -w "%{http_code}"` ? **503**, header `x-vercel-error: DEPLOYMENT_PAUSED`. ?ltimo deployment em Production: `9004897042` (`c9d070840`, 2027-01-01T12:28Z), estado `failure` (2027-01-01T12:28:39Z); run `53138474857` vermelho na `main` (`Performance`), sem rela??o com estas PRs.
- **Telas:** a tabela acima segue valendo ? todas as telas alteradas pela #1045 e a linha global de tokens (#1050/#1063) permanecem bloqueadas pela pausa; a confer?ncia logada depende de o site voltar ao ar e de acesso de leitura autorizado (n?o h?).
- **Rotas removidas:** nenhuma nas quatro PRs integradas (diff sem `-` com `<Route`/`path=`/`to=`) e nenhuma nas PRs #904 a #916 (diffs de 26/12 n?o mexem em `AppRoutes.tsx`/`routes.ts`).

### Remedição 2027-01-01 23:30Z (Brasília 20:30) — medição nova, sem alterar as 150 marcações

- **Integração:** #1045 (`d13258fa1`), #1050 (`5b177e16d`), #1058 (`5a686f946`) e #1063 (`9241dc6c8`) são ancestrais da main `7cc2db9a2` (`git merge-base --is-ancestor`: 4/4 ok). Origem #904 a #916: 13 de 13 integradas, 0 fechadas sem merge, 0 de interface abertas.
- **Plano:** 300 marcações de concluído e nenhuma em aberto (o número subiu de 150 para 300; esta conferência não alterou nenhuma delas).
- **Produção:** `curl` → **503** com `X-Vercel-Error: DEPLOYMENT_PAUSED`. Último deployment em Production: 9014029754, SHA `7cc2db9a2`, criado 2027-01-01T23:22:15Z, estado `failure`. O run de Deploy 53215651626 tem `migrate=success`, `deploy-functions=success` e só `verify-production-deploy=failure`; o de banco no ar mediu banco 208/208 e funções 65/65, ou seja, o conteúdo da main está aplicado, mas o site continua pausado.
- **Telas:** a tabela acima segue valendo: 9 telas/grupos da #1045 continuam **não medidas**, bloqueadas pela pausa da Vercel (E091). A linha de tokens (index.css) foi conferida no código e não teve regressão.
- **#1058:** não é de interface — é a devolução da porta 360 da E319 (edge function e migration `20270101010000`); nada a conferir em tela.
- **Rotas removidas:** nenhuma nas quatro PRs integradas e nenhuma nas #904 a #916 (diffs sem linha `-` com `<Route`, `path=` ou `to=`).
- **Lacuna de domínio mantida:** não há regra de quais telas cada papel vê; a conferência logada depende de o site voltar ao ar e de acesso de leitura autorizado, que não existe.
