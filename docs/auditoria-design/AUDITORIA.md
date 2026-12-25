# Auditoria de design — Sentinela V2

Feita em 23/12/2026 sobre o commit `c04958b3`, o mesmo que estava em produção (`https://sentinela-v2.vercel.app` respondeu 200 e o CSS publicado é idêntico ao medido). O plano de correção está em [PLANO-150.md](PLANO-150.md); o padrão decidido, em [PADRAO-ALVO.md](PADRAO-ALVO.md); o pedido original, em [BRIEFING.md](BRIEFING.md).

**Sumário:** 1 Resumo para o dono · 2 O que importa neste sistema · 3 Inventário e linha de base · 4 Espaços vazios e quebras · 5 Percurso das tarefas · 6 Achados por tela · 7 Cobertura · 8 Heurísticas de Nielsen · 9 Fora de escopo · 10 Não verificado · 11 Como foi medido · 12 Anexo com todos os achados

## 1. Resumo para o dono

O Sentinela tem uma base boa: uma biblioteca só de componentes, uma só de ícones, menu e identidade coerentes, e quase nada estoura no computador. O que atrapalha quem usa é outra coisa:

1. **A tela mostra pouco do que importa.** Em notebook, só 2 das 34 telas com lista longa mostram 8 linhas ou mais sem rolar; em 14 não aparece nenhuma. Cartões e gráficos ocupam o lugar da lista.
2. **O sistema cala quando algo falha.** Simulando queda do servidor, 52 das 101 telas com dados mostram "0" ou "nenhum registro" em vez de avisar. Num sistema de segurança, "nenhum incidente" quando a consulta falhou é a pior resposta possível.
3. **O celular é difícil de usar.** 22 das 113 telas saem pela lateral, 85% dos botões são menores que o dedo e o menu só abre a partir do Dashboard.
4. **Há defeitos que impedem trabalho.** Seis campos apagam o que a pessoa digita, entre eles todo o cadastro de funcionário e o "esqueci minha senha". Este último foi confirmado em produção.

### Nota por dimensão

A nota é o percentual medido dividido por 10; quando há mais de um número, a média deles. Não é opinião: repetindo a medição depois das etapas, ela sobe.

| Dimensão | Nota | O número que sustenta |
|---|---:|---|
| Tamanho e proporção | **3,0** | 55% dos textos renderizados estão nos tamanhos do padrão; 6% das listas longas mostram 8 linhas ou mais em 1366×768 |
| Espaços vazios | **7,8** | 86% das telas sem buraco grande em 1366 px; 71% em 1920 px |
| Quebras de design | **6,2** | 62% das telas sem estouro no pior caso (celular com conteúdo longo); em 1366 px com dados normais são 99% |
| Fontes | **3,5** | 1 das 3 famílias baixadas é usada (33%); 4 dos 11 pesos baixados são usados (36%) |
| Cor e contraste | **7,7** | 89% das cores usam token; 64% dos pares texto/fundo passam no contraste mínimo (37 de 58) |
| Espaço, raio, sombra e movimento | **7,5** | espaço 97%, raio 80%, sombra 80%, animação 42% dentro da escala |
| Componentes | **6,4** | 94% dos botões usam o componente; 60% dos títulos de página usam o cabeçalho padrão; 39% dos títulos de card usam o tamanho do componente |
| Estados e retorno | **5,2** | 46% das telas avisam quando a carga falha; 59% mostram esqueleto ao carregar |
| Navegação | **3,7** | 1% dos filtros, buscas e abas ficam no endereço (1 de 86); 9% das janelas devolvem o foco; 100% fecham no Esc |
| Acessibilidade | **3,1** | 5% das telas sem erro de contraste; 58% sem botão sem nome |
| Celular | **3,2** | 81% das telas cabem na largura; 15% dos controles têm 44 px; 1% dos campos tem letra de 16 px |
| Textos | **4,5** | 47% dos itens do menu têm o mesmo nome da tela; 8% das migalhas; 81% dos rótulos em caixa de frase |
| **Média** | **5,2** | |

### Os 10 piores problemas

| # | Problema | Onde | Etapa |
|---|---|---|---|
| 1 | O campo apaga o que se digita: não dá para cadastrar funcionário nem pedir nova senha. Testado no navegador; "esqueci a senha" repetido em produção | `/employees/new`, `/forgot-password`, `/admin/focus-time` | E001 |
| 2 | Falha de carga aparece como "nenhum registro" ou zero em 52 telas, entre elas Incidentes DLP, Alertas, Funcionários e Ponto | 52 telas | E108, E099, E109, E110, E111, E112, E113, E114, E115, E119 |
| 3 | Um clique no nome do dispositivo o desvincula do funcionário na hora, sem perguntar. Testado no navegador | `/employees` | E036 |
| 4 | A lista de trabalho fica fora da primeira tela: 0 linhas visíveis em Funcionários, Atividades, Assiduidade e mais 11 telas | 14 telas | E051, E070, E074, E078 |
| 5 | No celular o menu só existe no Dashboard; em qualquer outra tela há só "Voltar". Testado no navegador | todas, menos `/dashboard` | E120 |
| 6 | Configurações cai em "Algo deu errado" com rede lenta, e uma falha dessas some com o menu inteiro | `/settings` | E003, E098 |
| 7 | Letra pequena e apagada: corpo de 13 px, 510 textos de 10 e 11 px, 107 telas com contraste abaixo do mínimo | todo o sistema | E038, E039, E040, E046 |
| 8 | Excluir, desvincular e desativar sem confirmação em várias telas | Dispositivos, Departamentos, SSO, Escalas, Telemetria | E104, E117, E118, E105 |
| 9 | Português misturado com inglês e sem acento: 553 textos sem acento, filtros de Alertas e Atividades em inglês, "low" e "pending" crus | 60+ telas | E133, E132, E134, E135, E136 |
| 10 | Buscou, filtrou, abriu um item e voltou: o filtro sumiu. Nenhuma das 32 buscas e 11 abas fica no endereço | listas e painéis | E127, E128 |

### O que o usuário vai perceber depois

- Abre a lista e já vê os registros, sem rolar.
- Lê sem forçar a vista, no claro e no escuro.
- Sabe a diferença entre "não há nada" e "não consegui carregar", com um botão para tentar de novo.
- Não apaga nem desvincula nada por engano.
- Usa no celular sem a tela dançar para o lado, com o menu sempre à mão.
- Lê tudo em português, com o mesmo nome para a mesma coisa.
- Nada muda de lugar: quem já sabe usar continua sabendo.

## 2. O que importa neste sistema

Lido no código (rotas, menu, perfis). **Hipótese** = o código não comprova: não há telemetria de uso, então a escolha das tarefas mais frequentes vem do menu, dos atalhos e do Dashboard.

### Para que o sistema serve

O Sentinela acompanha o trabalho em computadores e celulares da empresa. Um programa instalado em cada máquina envia o que está sendo usado; o painel transforma isso em:

- **presença e jornada**: ponto digital, folhas, assiduidade, escalas;
- **produtividade**: atividades, aplicativos, tendências, relatórios;
- **segurança**: violações, alertas, capturas de tela, gravações, vazamento de dados (DLP), cercas geográficas;
- **conformidade (LGPD)**: aceite diário da política com foto e localização, contestação de violações, pedidos do titular, auditoria.

### Perfis reais de acesso

| Perfil no negócio | Papel gravado | O que o código libera | Evidência |
|---|---|---|---|
| Administrador | `admin` / `Admin` | tudo, inclusive as telas `/admin/*` | `src/guards/index.tsx:49`; `supabase/migrations/20261122020000_fix_tenant_rpcs_and_permission_seed.sql:70` |
| Gestor (o código também chama de "Supervisor") | `Manager` | telas comuns + cercas geográficas, gravações de sessão e transferências de arquivos; permissões de painel, funcionários, equipes, relatórios, violações e cercas, sem excluir | `src/guards/index.tsx:88`; `src/providers/AuthProvider.tsx:20`; mesma migration `:71` |
| Analista | `Analyst` | permissões de ver, exportar e analisar; no painel é tratado como usuário comum, porque não está na lista de papéis elevados | mesma migration `:72`; `src/providers/AuthProvider.tsx:20` |
| Funcionário | `user` / `User` | telas comuns; permissão só de ver painel, funcionários, equipes e violações | mesma migration `:73` |

Pontos que mudam a leitura:

- **Analista de segurança não existe como papel.** O `Analyst` é descrito como "Visualização de relatórios e analytics" (`supabase/migrations/20251231125719_770fd8a5-d0d1-4bf9-bb04-8af6db89ebe9.sql:118`). Tarefas de segurança (DLP, regras, UEBA) só abrem para o Administrador.
- **"Supervisor" é só o nome de uma guarda** (`SupervisorGuard`), não um papel gravado.
- **O convite só oferece Usuário e Administrador** (`src/pages/InviteUserPage.tsx:32-33`): Gestor e Analista não podem ser escolhidos ali.

#### O que cada perfil vê no menu

**Todos veem o mesmo menu inteiro: 89 itens em 9 seções.** O `src/components/AppSidebar.tsx` não consulta papel nem permissão.

| Seção (linha) | Itens | Abre para o Funcionário e o Analista? |
|---|---|---|
| Principal (`:95`) | 5 | sim, todos |
| Ponto e horas (`:107`) | 5 | sim, todos |
| Segurança (`:118`) | 6 | 4 sim; Gravações e Transferências não |
| Análises (`:130`) | 10 | 9 sim; Relatórios Agendados não |
| Dispositivos (`:148`) | 3 | 1 sim; as 2 telas de cercas não |
| Organização (`:157`) | 6 | sim (Equipes depende de `teams.view`) |
| Administração (`:169`) | 44 | só Compliance e Exportação; Papéis abre para o Analista |
| Integrações (`:239`) | 3 | sim, todos |
| Configurações (`:248`) | 7 | 6 sim; Onboarding do Agente não |

O Gestor abre a mais: Gravações, Transferências e as 2 telas de cercas. Quem clica num item sem acesso volta ao Dashboard **sem nenhuma explicação** (E121, `src/guards/index.tsx`).

### Onde é usado

| Lugar | O que o código indica | Evidência |
|---|---|---|
| Notebook 1366 px | uso principal (hipótese): menu fixo de 252 px, que recolhe para 60 px | `src/components/AppSidebar.tsx:326`; `src/layouts/MainLayout.tsx:42` |
| Monitor grande | conteúdo para de crescer em 1600 px; há um modo de apresentação para telão no Dashboard | `src/layouts/MainLayout.tsx:80`; `src/pages/DashboardPage.tsx:27` |
| Celular | pensado de verdade: barra inferior com 5 destinos, menu em gaveta, puxar para atualizar em Violações, aplicativo instalável | `src/components/layout/BottomNav.tsx:32`; `src/layouts/MainLayout.tsx:60`; `public/manifest.json:8` |

- Quebras de layout usadas em `src/pages` e `src/components`: `sm` 261, `md` 194, `lg` 182, `xl` 21 — quase nada foi ajustado para telas acima de 1280 px.
- O aceite diário pede câmera e localização (`src/components/PolicyAcknowledgmentDialog.tsx:117` e `:159`): no computador sem câmera, a pessoa pode ficar presa (hipótese).
- A barra inferior não tem Ponto Digital nem Alertas, que são as tarefas mais prováveis no celular (hipótese).

### Tarefas mais frequentes por perfil

#### Administrador

1. **Ver a situação do dia e abrir um alerta** (ADM-1): `/dashboard` → clicar em um alerta recente (ou no sino) → `/alerts/:id` → Reconhecer
2. **Tratar uma violação** (ADM-2): `/violations` → Resolver na linha → janela com as notas → Marcar como Resolvida → `/violations`
3. **Cadastrar um funcionário** (ADM-3): `/employees` → Adicionar Funcionário → `/employees/new` → Salvar Funcionário → `/employees`
4. **Instalar o agente em um computador** (ADM-4): `/agents/onboarding` → gerar chave → baixar → instalar → confirmar conexão
5. **Convidar um usuário ou conferir o papel dele** (ADM-5): `/admin/users` → Convidar → `/admin/users/invite` → enviar; ou menu da linha → `/admin/users/:id`
6. **Criar ou desligar uma regra de violação** (ADM-6): `/admin/violation-rules` → nova regra, ligar/desligar ou excluir → mesma tela
7. **Revisar os incidentes de vazamento (DLP)** (ADM-7): `/admin/dlp/incidents` → ler → (sem ação na linha)
8. **Atender um pedido LGPD** (ADM-8): `/admin/dsar` → Triar → escrever a resposta → Marcar como atendido → mesma tela

#### Gestor

1. **Ver quem está trabalhando agora** (GES-1): `/monitoring` → clicar na pessoa → painel lateral
2. **Reconhecer alertas** (GES-2): `/alerts` → Reconhecer (ou Reconhecer Todos) → mesma tela
3. **Analisar uma violação com a foto e registrar ciência** (GES-3): `/violations` → ver página completa → `/violations/:id` → Reconhecer violação → Confirmar ciência
4. **Ver a jornada de um funcionário** (GES-4): `/employees` → nome → `/employees/:id` → aba da jornada → escolher o dia
5. **Aprovar folhas de ponto** (GES-5): `/timesheets` → Gerar Semanal ou Mensal → Aprovar
6. **Ver as capturas de tela de alguém** (GES-6): `/screenshots` → filtrar por funcionário ou data → `/screenshots/:id`
7. **Gerar um relatório** (GES-7): `/reports` → `/reports/custom` → Novo Relatório → gerar

#### Analista

1. **Acompanhar a produtividade** (ANA-1): `/analytics` → `/analytics/productivity` → período → PDF
2. **Ver aplicativos usados** (ANA-2): `/analytics/applications` → ler o ranking
3. **Investigar atividades de um período** (ANA-3): `/activities` → pessoa e período → `/activities/:id`
4. **Exportar dados** (ANA-4): `/export` → tipo, formato e datas → Exportar
5. **Violações por filtro com PDF** (ANA-5): `/violations` → filtros → Exportar PDF

#### Funcionário (colaborador)

1. **Entrar e confirmar a política do dia** (FUN-1): `/auth` → Entrar → tela de aceite → foto e localização → `/dashboard`
2. **Bater o ponto** (FUN-2): `/dashboard` → menu → `/time-clock` → achar o próprio nome → Entrada / Saída
3. **Ver e contestar uma violação** (FUN-3): `/violations` → `/violations/:id` → Contestar violação → enviar
4. **Conferir calendário e escala** (FUN-4): `/calendar` → mudar o mês; `/work-schedules` → consultar a escala
5. **Atualizar perfil e senha** (FUN-5): `/settings/profile` → Salvar; `/settings/security` → Alterar senha
6. **Ver pontos e ranking** (FUN-6): `/gamification` → ler o ranking

### Como produtos maduros resolvem tamanho e densidade

Referência de proporção, não de cópia. Páginas consultadas em 23/12/2026.

| Produto | O que faz | O que serve aqui |
|---|---|---|
| Teramind (monitoramento de funcionários) | A interface "Dense" é o padrão e a pessoa pode alternar para "Regular" ([fonte](https://knowledge.teramind.co/en/articles/11868478-main-interface)) | Tela de monitoramento nasce compacta: linha de 40 px, não de 72 |
| ActivTrak (produtividade) | Tabela por pessoa com as métricas lado a lado e colunas ordenáveis ([fonte](https://support.activtrak.com/hc/en-us/articles/41744944236571)) | A lista de pessoas é a tela; gráfico é apoio |
| Atlassian Design System | Mínimo de 12 px, título até 2× o corpo, evitar caixa alta, linha de 60 a 80 caracteres ([fonte](https://atlassian.design/foundations/typography/applying-typography)) | Corpo 14 e título 22 (1,6×); nada abaixo de 12 |
| IBM Carbon | Alturas de linha de tabela de 24, 32, 40, 48 e 64 px ([fonte](https://carbondesignsystem.com/components/data-table/style)) | 40 px é a altura média de mercado |
| AWS Cloudscape | Modo compacto para telas com muitos dados, igual em toda a aplicação ([fonte](https://cloudscape.design/foundation/visual-foundation/content-density/)) | Uma densidade só, não uma por tela |

## 3. Inventário e linha de base

Contagens por script em `src/`, fora testes. Medidas de tela feitas no navegador, com 113 telas abertas.

**Tecnologia:** Vite 8, React 19, TypeScript, Tailwind 4, componentes shadcn sobre Radix, gráficos recharts, ícones lucide, avisos sonner e toast do Radix. Tokens em `src/index.css` (`:root`, `.dark` e `@theme`). Fontes por `@import` do Google Fonts em `src/index.css:1`. 121 rotas, 232 componentes em `src/components`.

### Linha de base

É o número que vai medir o progresso.

| Dimensão | Hoje dentro do padrão | Alvo |
|---|---|---:|
| Tamanho de texto por classe da escala | 2.022 de 2.236 (90%) | 100% |
| Texto renderizado nos tamanhos 12, 14, 16, 18, 22 e 28 | 55% | 98% |
| Peso de fonte | 813 de 817 (100%) | 100% |
| Cor por token | 3.544 de 3.993 (89%) | 100% |
| Espaço na escala | 4.668 de 4.821 (97%) | 100% |
| Raio na escala | 482 de 605 (80%) | 100% |
| Sombra na escala | 48 de 60 (80%) | 100% |
| Animação de 150 a 250 ms | 16 de 38 (42%) | 100% |
| Camada com nome | 0 de 31 (0%) | 100% |
| Pares de token com contraste mínimo | claro 15 de 29; escuro 22 de 29 | 29 de 29 |
| Telas sem estouro, 375 px, dados normais | 91 de 113 (81%) | 100% |
| Telas sem estouro, 375 px, conteúdo extremo | 70 de 113 (62%) | 100% |
| Telas sem estouro, 1366 px, normal / extremo | 112 / 108 de 113 | 113 |
| Telas sem estouro, 1920 px, normal / extremo | 113 / 112 de 113 | 113 |
| Listas longas com 8 linhas à vista em 1366×768 | 2 de 34 (6%) | 34 |
| Telas que avisam falha de carga | 46 de 101 (46%) | 100% |
| Buscas, abas e filtros no endereço | 1 de 86 (1%) | 100% |

### 3.1 Escala e proporção

- **Título ÷ corpo:** corpo renderizado de 13 px e título de 22 px, razão 1,7 na maioria. 101 títulos têm 22 px e 8 têm 28 px. O título aparece em 14 alturas diferentes (de y=40 a y=587).
- **Título de card:** nasce com 22 px, igual ao da página (`src/components/ui/card.tsx:72`). 380 usos: 231 corrigem à mão e 68 ficam no padrão.
- **Texto ≥ 30 px em tela de trabalho:** 3 casos: 48 px em `/analytics/productivity`, 48 px e 36 px em `/admin/security`.
- **Botões:** alturas renderizadas mais comuns 40 (747), 36 (742), 32 (500), 12 (357, interruptores e afins) e 24 (208). **Campos:** 40 (204), 32 (26), 36 (3), 48 (2).
- **Ícones:** 16 px em 2.464 usos; 488 ícones com 12 px ou menos, 394 deles com 12.
- **Linha de tabela:** 16 alturas diferentes, de 39 a 113 px. A mediana de linhas à vista em 1366×768 é 2.
- **Card e página:** card com 16 px por seletor que vence qualquer ajuste (`src/components/ui/card.tsx`); página com 16 ou 20 px do layout, mais 24 px que várias telas somam por conta própria.
- **Menu lateral:** 252 px aberto, 60 px recolhido. **Janelas:** 45 larguras escritas à mão.

#### Os 30 maiores textos do sistema

| # | Tamanho | Texto | Tela | Classe da tela | Onde está |
|---|---|---|---|---|---|
| 1 | 160 px | 404 | 404 | vitrine | `src/pages/NotFoundPage.tsx:31` |
| 2 | 48 px | 0 | `/analytics/productivity` | trabalho | `src/components/productivity/ProductivityScoreCard.tsx:58` |
| 3 | 48 px | 50 | `/admin/security` | trabalho | `src/components/security/SecurityScoreCard.tsx:108` |
| 4 | 48 px | Monitore sua equipe com | `/auth` | vitrine | `src/pages/Auth.tsx:227` |
| 5 | 48 px | inteligência e segurança | `/auth` | vitrine | `src/pages/Auth.tsx:229` |
| 6 | 36 px | 100 | `/admin/security` | trabalho | `src/components/security/SecurityPostureCard.tsx:67` |
| 7 | 28 px | 37 % | `/analytics/productivity` | trabalho | `src/pages/AnalyticsProductivityPage.tsx:292` |
| 8 | 28 px | 24 | `/analytics/productivity` | trabalho | `src/pages/AnalyticsProductivityPage.tsx:292` |
| 9 | 28 px | 24 | `/violations` | trabalho | `src/pages/ViolationsPage.tsx:319` |
| 10 | 28 px | 2 | `/admin/departments/:id` | trabalho | `src/pages/DepartmentDetailPage.tsx:27` |
| 11 | 28 px | 24 | `/geofencing/alerts` | trabalho | `src/pages/GeofenceViolationsPage.tsx:86` |
| 12 | 28 px | 9 / 11 | `/compliance` | trabalho | `src/pages/CompliancePage.tsx:104` |
| 13 | 28 px | 0 | `/ai/recommendations` | trabalho | `src/pages/SmartRecommendationsPage.tsx:72` |
| 14 | 28 px | 0 | `/ai-analysis` | trabalho | `src/pages/AIAnalysisPage.tsx:75` |
| 15 | 28 px | Ponto Digital | `/time-clock` | trabalho | `src/pages/TimeClockPage.tsx:262` |
| 16 | 28 px | Folhas de Ponto | `/timesheets` | trabalho | `src/pages/TimesheetsPage.tsx:135` |
| 17 | 28 px | Projetos & Tarefas | `/projects` | trabalho | `src/pages/ProjectsPage.tsx:282` |
| 18 | 28 px | FinOps e residência de dados | `/admin/finops` | trabalho | `src/pages/admin/FinopsPage.tsx:123` |
| 19 | 28 px | Sincronização de Fontes | `/admin/fontes-sincronizacao` | trabalho | `src/pages/FontesSincronizacaoPage.tsx:216` |
| 20 | 28 px | 18 | `/admin/compliance-frameworks` | trabalho | `src/pages/admin/ComplianceFrameworksPage.tsx:178` |
| 21 | 28 px | 6 | `/admin/compliance-frameworks` | trabalho | `src/pages/admin/ComplianceFrameworksPage.tsx:187` |
| 22 | 28 px | 12 | `/admin/compliance-frameworks` | trabalho | `src/pages/admin/ComplianceFrameworksPage.tsx:198` |
| 23 | 28 px | 4 | `/admin/ueba` | trabalho | `src/pages/admin/ueba/UEBADashboardPage.tsx:110` |
| 24 | 28 px | 1 | `/admin/ueba` | trabalho | `src/pages/admin/ueba/UEBADashboardPage.tsx:110` |
| 25 | 28 px | 3 | `/admin/ueba` | trabalho | `src/pages/admin/ueba/UEBADashboardPage.tsx:110` |
| 26 | 28 px | 2 | `/admin/ueba` | trabalho | `src/pages/admin/ueba/UEBADashboardPage.tsx:110` |
| 27 | 28 px | Monitoramento de Edge Functions | `/admin/edge-functions` | trabalho | `src/pages/admin/EdgeFunctionDashboard.tsx:65` |
| 28 | 28 px | 24 | `/admin/dispute-metrics` | trabalho | `src/pages/admin/DisputeMetricsPage.tsx:256` |
| 29 | 28 px | Transferências de Arquivos | `/admin/file-transfers` | trabalho | `src/pages/admin/FileTransfersPage.tsx:190` |
| 30 | 28 px | Gravações de Sessão | `/admin/session-recordings` | trabalho | `src/pages/admin/SessionRecordingsPage.tsx:80` |

#### Título, razão título ÷ corpo e primeira dobra por tela (1366×768)

"Corpo" é o tamanho de texto mais usado na tela. "1ª linha" é a distância do topo até o primeiro registro da tabela; o que está acima dela é cabeçalho, título, cards, gráficos e filtros.

| Tela | Título | Título ÷ corpo | 1ª linha | Linhas à vista | Altura da linha | Botões primários |
|---|---|---|---|---|---|---|
| `/help` | 22 px, y 103 | 1,7 | — | — | — | 0 |
| `/dashboard` | 22 px, y 587 | 1,8 | — | — | — | 2 |
| `/employees` | 22 px, y 103 | 1,7 | 724 px | 0 de 24 | 72 px | 1 |
| `/employees/new` | 22 px, y 143 | 1,7 | — | — | — | 1 |
| `/employees/:id` | 22 px, y 143 | 1,7 | — | — | — | 0 |
| `/activities/timeline` | 22 px, y 132 | 1,7 | — | — | — | 0 |
| `/activities/:id` | 22 px, y 132 | 1,4 | — | — | — | 0 |
| `/activities` | 22 px, y 103 | 1,7 | 1152 px | 0 de 12 | 55 px | 0 |
| `/analytics/applications` | 22 px, y 127 | 1,0 | — | — | — | 0 |
| `/analytics/productivity` | 22 px, y 127 | 1,7 | — | — | — | 1 |
| `/analytics` | 22 px, y 108 | 1,8 | — | — | — | 0 |
| `/reports/:id` | 22 px, y 143 | 1,4 | — | — | — | 1 |
| `/reports` | 22 px, y 103 | 1,8 | — | — | — | 2 |
| `/analytics/trends` | 22 px, y 127 | 1,4 | — | — | — | 0 |
| `/reports/scheduled` | 22 px, y 103 | 1,7 | — | — | — | 1 |
| `/reports/custom` | 22 px, y 127 | 1,8 | — | — | — | 1 |
| `/monitoring` | 22 px, y 103 | 1,8 | — | — | — | 0 |
| `/alerts` | 22 px, y 103 | 1,8 | — | — | — | 6 |
| `/settings` | 22 px, y 103 | 1,7 | — | — | — | 0 |
| `/violations` | 22 px, y 127 | 1,8 | — | — | — | 0 |
| `/settings/notifications` | 22 px, y 127 | 1,7 | — | — | — | 1 |
| `/settings/profile` | 22 px, y 127 | 1,7 | — | — | — | 1 |
| `/settings/api` | 22 px, y 103 | 1,7 | — | — | — | 1 |
| `/settings/integrations` | 22 px, y 127 | 1,7 | — | — | — | 0 |
| `/admin/teams` | 22 px, y 143 | 1,8 | — | — | — | 1 |
| `/admin/users` | 22 px, y 106 | 1,4 | — | — | — | 1 |
| `/admin/departments/:id` | 22 px, y 167 | 1,7 | — | — | — | 0 |
| `/admin/teams/:id` | 22 px, y 143 | 1,7 | — | — | — | 1 |
| `/reports/metrics` | 22 px, y 103 | 1,7 | — | — | — | 1 |
| `/admin/users/invite` | 22 px, y 143 | 1,7 | — | — | — | 1 |
| `/admin/audit` | 22 px, y 103 | 1,8 | — | — | — | 0 |
| `/alerts/:id` | 22 px, y 143 | 1,7 | — | — | — | 0 |
| `/screenshots` | 22 px, y 132 | 1,7 | — | — | — | 1 |
| `/admin/users/:id` | 22 px, y 103 | 1,7 | — | — | — | 0 |
| `/violations/:id` | 22 px, y 231 | 1,7 | — | — | — | 2 |
| `/integrations/webhooks` | 22 px, y 103 | 1,7 | — | — | — | 1 |
| `/screenshots/:id` | sem título principal | — | — | — | — | 1 |
| `/settings/security` | 22 px, y 103 | 1,7 | 1125 px | 0 de 25 | 55 px | 3 |
| `/integrations/whatsapp` | 22 px, y 103 | 1,7 | — | — | — | 2 |
| `/geofencing` | 22 px, y 103 | 1,8 | — | — | — | 1 |
| `/settings/billing` | 22 px, y 127 | 1,7 | 823 px | 0 de 10 | 52 px | 1 |
| `/geofencing/alerts` | 22 px, y 127 | 1,7 | 526 px | 3 de 24 | 73 px | 0 |
| `/export` | 22 px, y 103 | 1,7 | — | — | — | 1 |
| `/admin/roles` | 22 px, y 167 | 1,8 | — | — | — | 1 |
| `/compliance` | 22 px, y 103 | 1,8 | — | — | — | 1 |
| `/admin/departments` | 22 px, y 132 | 1,7 | — | — | — | 1 |
| `/admin/security` | 22 px, y 127 | 1,7 | — | — | — | 0 |
| `/devices` | 22 px, y 103 | 1,8 | — | — | — | 0 |
| `/integrations` | 22 px, y 103 | 1,7 | — | — | — | 0 |
| `/calendar` | 22 px, y 135 | 1,8 | — | — | — | 0 |
| `/work-schedules` | 22 px, y 103 | 1,8 | — | — | — | 1 |
| `/ai/recommendations` | 22 px, y 127 | 1,7 | — | — | — | 0 |
| `/internet-access` | 22 px, y 103 | 1,8 | — | — | — | 1 |
| `/ai-analysis` | 22 px, y 127 | 1,7 | — | — | — | 1 |
| `/ai/trends` | 22 px, y 127 | 1,7 | — | — | — | 0 |
| `/time-clock` | 28 px, y 103 | 2,3 | — | — | — | 12 |
| `/gamification` | 22 px, y 103 | 1,7 | — | — | — | 1 |
| `/timesheets` | 28 px, y 103 | 2,2 | 409 px | 6 de 24 | 55 px | 1 |
| `/attendance` | 22 px, y 103 | 1,7 | 730 px | 0 de 23 | 53 px | 0 |
| `/projects` | 28 px, y 103 | 2,3 | — | — | — | 1 |
| `/admin/telemetria` | 22 px, y 127 | 1,7 | 1180 px | 0 de 2 | 46 px | 0 |
| `/hours-tracking` | 22 px, y 103 | 1,4 | — | — | — | 0 |
| `/admin/dlp/incidents` | 22 px, y 127 | 1,8 | 316 px | 8 de 24 | 55 px | 0 |
| `/admin/dlp/policies` | 22 px, y 127 | 1,7 | 509 px | 4 de 24 | 61 px | 1 |
| `/admin/retention` | 22 px, y 143 | 1,7 | 483 px | 3 de 6 | 84 px | 0 |
| `/admin/dlp/keywords` | 22 px, y 143 | 1,7 | 502 px | 3 de 24 | 73 px | 1 |
| `/admin/finops` | 28 px, y 127 | 2,2 | 406 px | 5 de 44 | 69 px | 1 |
| `/admin/sso` | 22 px, y 167 | 1,7 | — | — | — | 1 |
| `/admin/focus-time` | 22 px, y 127 | 1,7 | 506 px | 4 de 24 | 55 px | 0 |
| `/admin/process-mining` | 22 px, y 167 | 1,7 | 1512 px | 0 de 24 | 52 px | 1 |
| `/admin/forensics` | 22 px, y 127 | 1,8 | 719 px | 0 de 24 | 84 px | 1 |
| `/admin/siem` | 22 px, y 143 | 1,8 | 597 px | 2 de 72 | 84 px | 1 |
| `/admin/benchmarking` | 22 px, y 167 | 1,7 | 637 px | 2 de 48 | 56 px | 1 |
| `/admin/fontes-sincronizacao` | 28 px, y 127 | 2,2 | 602 px | 2 de 18 | 69 px | 0 |
| `/admin/feature-flags` | 22 px, y 143 | 1,7 | 692 px | 1 de 24 | 69 px | 1 |
| `/admin/keystrokes` | 22 px, y 143 | 1,7 | 740 px | 0 de 1 | 67 px | 0 |
| `/admin/dlp/redactions` | 22 px, y 143 | 1,7 | 541 px | 4 de 24 | 55 px | 0 |
| `/admin/plan-requests` | 22 px, y 143 | 1,7 | 332 px | 3 de 5 | 113 px | 0 |
| `/admin/dlp/fingerprints` | 22 px, y 143 | 1,8 | 608 px | 2 de 24 | 69 px | 1 |
| `/admin/compliance-frameworks` | 22 px, y 167 | 1,7 | 599 px | 1 de 1 | 71 px | 0 |
| `/admin/mobile-monitoring` | 22 px, y 143 | 1,8 | 1432 px | 0 de 24 | 84 px | 0 |
| `/admin/dsar` | 22 px, y 167 | 1,7 | 482 px | 4 de 6 | 70 px | 0 |
| `/admin/disaster-recovery` | 22 px, y 127 | 1,7 | 316 px | 8 de 68 | 55 px | 2 |
| `/admin/ueba` | 22 px, y 103 | 1,8 | — | — | — | 0 |
| `/admin/screen-capture-privacy` | 22 px, y 143 | 1,7 | — | — | — | 1 |
| `/admin/edge-functions` | 28 px, y 135 | 2,3 | 815 px | 0 de 24 | 55 px | 0 |
| `/admin/policy-exemptions` | 22 px, y 143 | 1,7 | 524 px | 3 de 24 | 73 px | 1 |
| `/agents/onboarding` | 22 px, y 175 | 1,7 | — | — | — | 1 |
| `/admin/mitre` | 22 px, y 143 | 1,8 | 777 px | 0 de 42 | 86 px | 1 |
| `/admin/live-view-report` | 22 px, y 175 | 1,8 | 591 px | 2 de 26 | 70 px | 1 |
| `/admin/app-config` | 22 px, y 143 | 1,7 | — | — | — | 1 |
| `/admin/message-templates` | 22 px, y 143 | 1,8 | 422 px | 4 de 24 | 73 px | 1 |
| `/admin/rate-limits` | 22 px, y 143 | 1,8 | 472 px | 1 de 49 | 73 px | 1 |
| `/admin/monitoring-policies` | 22 px, y 143 | 1,8 | 486 px | 4 de 24 | 69 px | 1 |
| `/admin/violation-rules` | 22 px, y 143 | 1,8 | 486 px | 3 de 24 | 84 px | 1 |
| `/admin/ueba/settings` | 22 px, y 103 | 1,8 | — | — | — | 1 |
| `/admin/ueba/:employeeId` | 22 px, y 103 | 1,7 | — | — | — | 0 |
| `/organization/chart` | 22 px, y 127 | 1,7 | — | — | — | 0 |
| `/docs/api` | 22 px, y 127 | 1,7 | — | — | — | 0 |
| `/admin/ice-diagnostics` | 22 px, y 175 | 1,7 | — | — | — | 1 |
| `/admin/dispute-escalation-audit` | 22 px, y 175 | 1,7 | 2212 px | 0 de 25 | 39 px | 3 |
| `/admin/dispute-metrics` | 22 px, y 175 | 1,4 | — | — | — | 0 |
| `/admin/file-transfers` | 28 px, y 135 | 2,2 | 910 px | 0 de 11 | 55 px | 0 |
| `/agents/:agentId/live` | 22 px, y 175 | 1,7 | — | — | — | 1 |
| `/admin/acknowledgment-report` | 22 px, y 175 | 1,7 | 1937 px | 0 de 24 | 55 px | 2 |
| `/admin/session-recordings` | 28 px, y 135 | 2,3 | — | — | — | 0 |
| `/admin/integrations-health` | 22 px, y 175 | 1,7 | 1652 px | 0 de 24 | 39 px | 2 |
| 404 | sem título principal | — | — | — | — | 1 |
| `/verify-report` | 22 px, y 80 | 1,7 | — | — | — | 1 |
| `/monitoring-policies` | 22 px, y 40 | 1,7 | — | — | — | 0 |
| `/auth` | 22 px, y 92 | 1,7 | — | — | — | 1 |
| `/forgot-password` | sem título principal | — | — | — | — | 1 |
| `/reset-password` | sem título principal | — | — | — | — | 0 |

### 3.2 Espaços vazios

Detalhe por tela na seção 4. Em 1366 px, 16 telas têm um buraco de 40% ou mais da área útil; em 1920 px, 33. Sem dados cadastrados, 11 telas ficam com 60% ou mais em branco. Os piores: `/ai/trends` (69% e 79%), `/activities/timeline` (63% e 74%), `/admin/ice-diagnostics` (63% e 74%), `/reports` (61% e 71%), `/admin/teams/:id` (59% e 72%).

### 3.3 Quebras

Detalhe por tela na seção 4. Cards da mesma fileira com altura desigual: `/admin/finops` (231 px). Texto cortado com dados normais: `/admin/session-recordings` (8), `/admin/live-view-report` (4), `/dashboard` (1); com conteúdo extremo, 24 telas. Imagens distorcidas: nenhuma encontrada.

### 3.4 Fontes

3 famílias baixadas (Geist, Plus Jakarta Sans, JetBrains Mono), 11 pesos; em uso só a Geist, com 4 pesos. Sem reserva além de `sans-serif` (`src/index.css:151` e `:1247`). `font-display: swap` presente. `font-mono` tem 89 usos e cai na fonte de código do sistema.

### 3.5 a 3.8 Texto, cor, espaço e forma

| Item | Valores distintos | Usos | O que mais aparece | Onde concentra |
|---|---:|---:|---|---|
| Tamanho por classe | 9 | 2.050 | `text-sm` 835, `text-xs` 768, `text-2xl` 224, `text-base` 111 | `admin/MobileMonitoringPage` 39, `admin/SIEMPage` 33 |
| Tamanho entre colchetes | 9 | 94 | `text-[10px]` 78, `text-[11px]` 7 | `SecurityPostureCard` 9, `ScreenCapturesCard` 8, `Header` 7 |
| Tamanho em gráfico e PDF | 6 | 92 | 11 px 25, 12 px 24, 9 px 19 | `TelemetryCharts` 6, `utils/*Pdf.ts` 18 |
| Peso | 5 | 817 | 500: 470, 700: 194, 600: 131 | `MonitoringPage` 17, `ViolationsPage` 15 |
| Altura de linha avulsa | 5 | 26 | `leading-none` 13 | `SecurityPostureCard` 4 |
| Espaço entre letras | 6 | 50 | `tracking-tight` 24 | `ViolationTimelineDialog` 5 |
| Cor de paleta crua | 131 | 294 | verdes 89, âmbar e laranja 98, vermelhos 53 | `dashboard/heatmaps` 35, `PasswordResetApprovalPanel` 33, `AIAnalysisPage` 21 |
| Hexadecimal | 23 | 37 | `#3b82f6` | `useGeofencingPage` 8, `ui/chart` 5 |
| `hsl()`/`rgba()` literal | 10 | 48 | paleta de gráfico repetida | 5 gráficos base, 6 cada |
| Branco e preto diretos | 20 | 70 | `text-white` 35 | `Auth` 16, `ui/Lightbox` 14 |
| Espaço (escala) | — | 4.810 | 8 px 1.695, 16 px 865, 4 px 629, 12 px 584 | — |
| Espaço entre colchetes | 5 | 11 | `gap-[2px]` 6 | `dashboard/heatmaps` 6 |
| Raio | 16 | 605 | `rounded-lg` 209, `full` 142, `md` 114, `rounded` 65 | `ui/LoadingStates` 21 |
| Sombra | 13 | 60 | `md` 19, `lg` 14, `sm` 13 | `ui/button` 10, `ui/card` 8 |
| Camada (z-index) | 7 | 31 | `z-50` 18, `z-[100]` 3, `z-[9999]` 1 | — |
| Opacidade | 12 | 122 | `50` 54 | `ui/calendar` 8 |
| Duração | 5 | 38 | 300 ms 14, 200 ms 13, 500 ms 6 | `StatCard` 5, `ui/progress` 5 |

**Contraste** (calculado par a par): no claro, texto verde 3,21:1, âmbar 2,14:1 e azul 2,85:1 sobre o card, quando o mínimo é 4,5:1. A borda de campo tem 1,37:1 no claro e 1,23:1 no escuro; o mínimo é 3:1.

**CSS morto:** 58 classes, 14 animações e 61 variáveis de `src/index.css` sem uso, cerca de 676 das 1.283 linhas.

### 3.9 Layout

Quebras usadas: `sm` 264, `md` 198, `lg` 182, `xl` 21. Largura máxima do conteúdo 1.600 px (`src/layouts/MainLayout.tsx`). `max-w-*`: 41 valores em 143 usos. Larguras entre colchetes: 75 usos.

### 3.10 Componentes

17 nomes de componente existem mais de uma vez: StatCard (5), EmptyState (3), DashboardSkeleton (3), Skeleton, PageHeader, SearchInput, Breadcrumb, Toaster e outros. Botão HTML cru em 39 pontos contra 631 do componente; tabela crua em 5; área de texto em 3; lista em 2. `PageHeader` em 70 pontos e 47 títulos montados à mão. 3 componentes sem uso. `style` inline em 72 pontos.

### 3.11 Ícones

Uma biblioteca só (lucide, 288 importações). Espessura 2 em quase tudo; `1.5` em 4 usos. 234 ícones de botão levam `mr-2` por cima do espaço que o botão já dá.

### 3.12 Estados

Por componente, na seção 7. Por tela: falha de carga simulada em 101 telas com dados → 46 avisam, 52 ficam mudas, 2 ficam em esqueleto e 1 girando para sempre. Rede lenta em 113 telas → 67 mostram esqueleto, 22 só um giro e 24 nada (parte delas não carrega dados).

### 3.13 Acessibilidade

Verificador axe em 113 telas, tema claro:

| Regra | Telas | Casos |
|---|---:|---:|
| Contraste insuficiente | 107 (escuro: 108) | 427 (escuro: 1.081) |
| Nome lido diferente do texto visível | 107 | — |
| Duas regiões de navegação com o mesmo nome | 107 | — |
| Título fora de ordem | 97 | — |
| Botão sem nome | 48 | 1.383 |
| Campo sem rótulo | 7 | 39 |
| Área principal ausente | 6 | — |
| Alvo menor que 24 px | 2 | 190 |
| Imagem sem descrição | 1 | 24 |

`div` clicável em 10 pontos. Foco visível nas 26 paradas de Tab testadas. `prefers-reduced-motion` é respeitado.

### 3.14 Textos

553 textos sem acento (788 palavras); 53 linhas em inglês nas telas e 14 mensagens de erro em inglês; 34 pontos mostram o código cru do banco; 509 de 2.715 rótulos em Caixa De Título; 36 linhas com ponto decimal; 34 avisos com o título "Erro" e mais nada. Dois nomes para a mesma coisa: Funcionário 159 × Colaborador 80, Dispositivo 112 × Aparelho 35, Email 59 × E-mail 27. 47 de 89 itens do menu e 87 de 95 migalhas têm nome diferente do título da tela.

## 4. Espaços vazios e quebras

Medido no navegador. "Passa N px" = o conteúdo sai pela lateral. "Vazio" = o maior retângulo sem nada, em % da área útil da tela; acima de 40% merece atenção. "Extremo" = nome de 80 caracteres, valor de 9 dígitos e centenas de registros.

| Tela | 375 | 375 extremo | 1366 | 1366 extremo | 1920 | 1920 extremo | Vazio 1366 | Vazio 1920 | Vazio sem dados 1366 |
|---|---|---|---|---|---|---|---|---|---|
| `/help` | ok | ok | ok | ok | ok | ok | 9% | 21% | 9% |
| `/dashboard` | passa 130 px; 3 texto(s) cortado(s) | passa 130 px; 8 texto(s) cortado(s) | 1 texto(s) cortado(s) | 7 texto(s) cortado(s) | ok | 2 texto(s) cortado(s) | 11% | 9% | 11% |
| `/employees` | ok | passa 782 px; 8 texto(s) cortado(s); 6 vazando do card | ok | passa 47 px; 8 texto(s) cortado(s); 1 vazando do card | ok | 8 texto(s) cortado(s) | 9% | 9% | 10% |
| `/employees/new` | ok | ok | ok | ok | ok | ok | 24% | 44% | 24% |
| `/employees/:id` | passa 254 px; 2 vazando do card | passa 410 px; 4 vazando do card | ok | ok | ok | ok | 20% | 42% | 79% |
| `/activities/timeline` | passa 212 px | passa 212 px; 5 vazando do card | ok | ok | ok | ok | 63% | 74% | 59% |
| `/activities/:id` | ok | ok | ok | ok | ok | ok | 53% | 67% | 79% |
| `/activities` | ok | ok | ok | ok | ok | ok | 11% | 9% | 11% |
| `/analytics/applications` | ok | ok | ok | ok | ok | ok | 21% | 23% | 21% |
| `/analytics/productivity` | ok | passa 307 px; 1 texto(s) cortado(s) | ok | 1 texto(s) cortado(s) | ok | ok | 13% | 16% | 10% |
| `/analytics` | ok | ok | ok | ok | ok | ok | 12% | 35% | 23% |
| `/reports/:id` | ok | passa 291 px | ok | passa 271 px | ok | passa 82 px | 53% | 67% | 79% |
| `/reports` | ok | 8 texto(s) cortado(s) | ok | ok | ok | ok | 61% | 71% | 13% |
| `/analytics/trends` | ok | passa 97 px; 1 vazando do card | ok | ok | ok | ok | 16% | 20% | 13% |
| `/reports/scheduled` | ok | passa 52 px; 8 texto(s) cortado(s) | ok | ok | ok | ok | 28% | 44% | 23% |
| `/reports/custom` | ok | ok | ok | ok | ok | ok | 47% | 62% | 59% |
| `/monitoring` | ok | passa 418 px; 8 texto(s) cortado(s) | ok | passa 199 px; 8 texto(s) cortado(s); 6 vazando do card | ok | 8 texto(s) cortado(s) | 7% | 8% | 7% |
| `/alerts` | ok | passa 456 px; 6 vazando do card | ok | ok | ok | ok | 29% | 40% | 73% |
| `/settings` | ok | ok | ok | ok | ok | ok | 34% | 55% | 50% |
| `/violations` | 8 texto(s) cortado(s) | 1 texto(s) cortado(s) | ok | ok | ok | ok | 7% | 7% | 13% |
| `/settings/notifications` | ok | ok | ok | ok | ok | ok | 21% | 28% | 21% |
| `/settings/profile` | ok | ok | ok | ok | ok | ok | 22% | 44% | 22% |
| `/settings/api` | 8 texto(s) cortado(s) | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | ok | 18% | 39% | 40% |
| `/settings/integrations` | ok | ok | ok | ok | ok | ok | 40% | 58% | 40% |
| `/admin/teams` | ok | passa 130 px; 8 texto(s) cortado(s) | ok | 7 texto(s) cortado(s) | ok | 2 texto(s) cortado(s) | 15% | 23% | 11% |
| `/admin/users` | passa 38 px | passa 192 px; 6 vazando do card | ok | ok | ok | ok | 41% | 57% | 41% |
| `/admin/departments/:id` | ok | ok | ok | ok | ok | ok | 43% | 60% | 79% |
| `/admin/teams/:id` | 2 texto(s) cortado(s) | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 59% | 72% | 63% |
| `/reports/metrics` | ok | ok | ok | ok | ok | ok | 20% | 44% | 20% |
| `/admin/users/invite` | ok | ok | ok | ok | ok | ok | 23% | 46% | 23% |
| `/admin/audit` | passa 155 px; 2 texto(s) cortado(s) | passa 179 px; 8 texto(s) cortado(s) | ok | ok | ok | ok | 11% | 9% | 46% |
| `/alerts/:id` | ok | passa 477 px | ok | ok | ok | ok | 56% | 69% | 79% |
| `/screenshots` | ok | ok | ok | ok | ok | ok | 11% | 9% | 46% |
| `/admin/users/:id` | ok | passa 6 px; 2 vazando do card | ok | ok | ok | ok | 33% | 53% | 33% |
| `/violations/:id` | ok | passa 193 px | ok | 4 vazando do card | ok | ok | 34% | 35% | 56% |
| `/integrations/webhooks` | passa 66 px | passa 66 px | ok | 8 texto(s) cortado(s) | ok | ok | 29% | 48% | 63% |
| `/screenshots/:id` | ok | ok | ok | ok | ok | ok | 56% | 69% | 79% |
| `/settings/security` | ok | ok | ok | ok | ok | ok | 14% | 11% | 14% |
| `/integrations/whatsapp` | passa 32 px | passa 32 px | ok | ok | ok | ok | 8% | 24% | 8% |
| `/geofencing` | passa 247 px | passa 247 px | ok | ok | ok | ok | 7% | 8% | 43% |
| `/settings/billing` | ok | ok | ok | ok | ok | ok | 10% | 7% | 10% |
| `/geofencing/alerts` | ok | ok | ok | ok | ok | ok | 10% | 10% | 23% |
| `/export` | ok | ok | ok | ok | ok | ok | 33% | 53% | 33% |
| `/admin/roles` | ok | passa 130 px; 8 texto(s) cortado(s) | ok | 7 texto(s) cortado(s) | ok | 2 texto(s) cortado(s) | 31% | 42% | 11% |
| `/compliance` | ok | ok | ok | ok | ok | ok | 21% | 27% | 24% |
| `/admin/departments` | ok | ok | ok | ok | ok | ok | 43% | 60% | 53% |
| `/admin/security` | ok | passa 377 px | ok | ok | ok | ok | 10% | 11% | 10% |
| `/devices` | passa 80 px | passa 989 px; 6 vazando do card | ok | passa 254 px | ok | ok | 13% | 20% | 13% |
| `/integrations` | ok | ok | ok | ok | ok | ok | 43% | 60% | 43% |
| `/calendar` | ok | 8 texto(s) cortado(s) | ok | ok | ok | ok | 19% | 25% | 19% |
| `/work-schedules` | ok | ok | ok | ok | ok | ok | 11% | 10% | 33% |
| `/ai/recommendations` | ok | ok | ok | ok | ok | ok | 43% | 60% | 43% |
| `/internet-access` | ok | passa 247 px; 6 vazando do card | ok | ok | ok | ok | 11% | 9% | 36% |
| `/ai-analysis` | ok | ok | ok | ok | ok | ok | 13% | 39% | 13% |
| `/ai/trends` | ok | ok | ok | ok | ok | ok | 69% | 79% | 69% |
| `/time-clock` | ok | passa 381 px | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 7% | 32% | 26% |
| `/gamification` | passa 107 px; 4 vazando do card | passa 201 px; 6 vazando do card | passa 10 px; 2 vazando do card | ok | ok | ok | 12% | 10% | 12% |
| `/timesheets` | passa 78 px | passa 78 px | ok | ok | ok | ok | 7% | 7% | 36% |
| `/attendance` | ok | ok | ok | ok | ok | ok | 12% | 10% | 12% |
| `/projects` | ok | passa 397 px | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 38% | 46% | 53% |
| `/admin/telemetria` | passa 240 px | passa 240 px; 3 vazando do card | ok | ok | ok | ok | 10% | 13% | 30% |
| `/hours-tracking` | ok | ok | ok | ok | ok | ok | 11% | 25% | 11% |
| `/admin/dlp/incidents` | ok | ok | ok | ok | ok | ok | 10% | 7% | 56% |
| `/admin/dlp/policies` | ok | ok | ok | ok | ok | ok | 10% | 12% | 40% |
| `/admin/retention` | ok | ok | ok | ok | ok | ok | 10% | 16% | 10% |
| `/admin/dlp/keywords` | ok | ok | ok | ok | ok | ok | 9% | 8% | 14% |
| `/admin/finops` | passa 137 px; 1 vazando do card | passa 163 px; 1 texto(s) cortado(s); 1 vazando do card | ok; cards desiguais (231 px) | ok | ok | ok | 10% | 9% | 17% |
| `/admin/sso` | passa 148 px; 8 texto(s) cortado(s) | passa 178 px; 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 24% | 22% | 30% |
| `/admin/focus-time` | ok | ok | ok | ok | ok | ok | 10% | 7% | 14% |
| `/admin/process-mining` | ok | passa 235 px; 6 vazando do card | ok | ok | ok | ok | 18% | 38% | 12% |
| `/admin/forensics` | ok | ok | ok | ok | ok | ok | 10% | 7% | 10% |
| `/admin/siem` | passa 203 px | passa 596 px; 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 9% | 6% | 12% |
| `/admin/benchmarking` | ok | ok | ok | ok | ok | ok | 12% | 10% | 12% |
| `/admin/fontes-sincronizacao` | passa 71 px | passa 72 px | ok | passa 47 px | ok | ok | 10% | 7% | 13% |
| `/admin/feature-flags` | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 10% | 8% | 14% |
| `/admin/keystrokes` | ok | passa 180 px; 4 texto(s) cortado(s) | ok | 5 texto(s) cortado(s) | ok | 5 texto(s) cortado(s) | 9% | 25% | 10% |
| `/admin/dlp/redactions` | ok | ok | ok | ok | ok | ok | 9% | 9% | 13% |
| `/admin/plan-requests` | ok | ok | ok | ok | ok | ok | 10% | 16% | 40% |
| `/admin/dlp/fingerprints` | ok | ok | ok | ok | ok | ok | 9% | 7% | 11% |
| `/admin/compliance-frameworks` | ok | passa 254 px; 6 vazando do card | ok | ok | ok | ok | 12% | 32% | 12% |
| `/admin/mobile-monitoring` | botão ou rótulo quebra linha | botão ou rótulo quebra linha | botão ou rótulo quebra linha | botão ou rótulo quebra linha | ok | botão ou rótulo quebra linha | 9% | 0% | 23% |
| `/admin/dsar` | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 12% | 16% | 33% |
| `/admin/disaster-recovery` | ok | passa 13195 px | ok | 1 texto(s) cortado(s) | ok | 1 texto(s) cortado(s) | 10% | 9% | 17% |
| `/admin/ueba` | ok | ok | ok | ok | ok | ok | 8% | 25% | 27% |
| `/admin/screen-capture-privacy` | ok | ok | ok | ok | ok | ok | 13% | 35% | 13% |
| `/admin/edge-functions` | ok | ok | ok | ok | ok | ok | 10% | 7% | 10% |
| `/admin/policy-exemptions` | ok | ok | ok | ok | ok | ok | 9% | 9% | 13% |
| `/agents/onboarding` | ok | ok | ok | ok | ok | ok | 23% | 44% | 23% |
| `/admin/mitre` | ok | passa 115 px; 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 9% | 7% | 13% |
| `/admin/live-view-report` | 4 texto(s) cortado(s) | 8 texto(s) cortado(s) | 4 texto(s) cortado(s) | 8 texto(s) cortado(s) | 4 texto(s) cortado(s) | 8 texto(s) cortado(s) | 15% | 11% | 15% |
| `/admin/app-config` | passa 31 px | passa 670 px | ok | ok | ok | ok | 9% | 9% | 9% |
| `/admin/message-templates` | ok | ok | ok | ok | ok | ok | 9% | 11% | 20% |
| `/admin/rate-limits` | ok | ok | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 9% | 7% | 14% |
| `/admin/monitoring-policies` | ok | ok | ok | ok | ok | ok | 9% | 7% | 26% |
| `/admin/violation-rules` | ok | ok | ok | ok | ok | ok | 9% | 7% | 26% |
| `/admin/ueba/settings` | ok | ok | ok | ok | ok | ok | 11% | 9% | 56% |
| `/admin/ueba/:employeeId` | ok | ok | ok | ok | ok | ok | 10% | 28% | 26% |
| `/organization/chart` | passa 17 px | passa 17 px | ok | ok | ok | ok | 26% | 48% | 59% |
| `/docs/api` | passa 47 px; 1 texto(s) cortado(s) | passa 47 px; 1 texto(s) cortado(s) | ok | ok | ok | ok | 10% | 16% | 10% |
| `/admin/ice-diagnostics` | ok | ok | ok | ok | ok | ok | 63% | 74% | 63% |
| `/admin/dispute-escalation-audit` | passa 107 px | passa 675 px; 1 texto(s) cortado(s) | ok | 3 texto(s) cortado(s) | 1 texto(s) cortado(s) | 4 texto(s) cortado(s) | 12% | 8% | 12% |
| `/admin/dispute-metrics` | 5 texto(s) cortado(s) | 5 texto(s) cortado(s) | ok | ok | ok | ok | 25% | 26% | 12% |
| `/admin/file-transfers` | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 10% | 7% | 10% |
| `/agents/:agentId/live` | ok | ok | ok | ok | ok | ok | 13% | 12% | 13% |
| `/admin/acknowledgment-report` | ok | 6 vazando do card | ok | ok | ok | ok | 16% | 14% | 16% |
| `/admin/session-recordings` | passa 5 px; 8 texto(s) cortado(s) | passa 375 px; 8 texto(s) cortado(s) | 8 texto(s) cortado(s) | 8 texto(s) cortado(s) | ok | 8 texto(s) cortado(s) | 10% | 15% | 13% |
| `/admin/integrations-health` | passa 87 px; 6 texto(s) cortado(s) | passa 675 px; 6 texto(s) cortado(s) | ok | 1 texto(s) cortado(s) | ok | 1 texto(s) cortado(s) | 15% | 12% | 15% |
| 404 | ok | ok | ok | ok | ok | ok | 37% | 41% | 37% |
| `/verify-report` | ok | ok | ok | ok | ok | ok | 26% | 33% | 26% |
| `/monitoring-policies` | ok | ok | ok | ok | ok | ok | 23% | 31% | 23% |
| `/auth` | ok | ok | ok | ok | ok | ok | 17% | 23% | 17% |
| `/forgot-password` | ok | ok | ok | ok | ok | ok | 33% | 39% | 33% |
| `/reset-password` | ok | ok | ok | ok | ok | ok | 37% | 42% | 37% |

## 5. Percurso das tarefas

Cada passo respondido como quem usa. Cada **não** traz a causa e a etapa que corrige (ou "backlog"/"proposta").

Em cada passo, as 4 perguntas:

1. **Sabe o que fazer?** A pessoa entende o que fazer nesta tela.
2. **Vê onde clicar?** Acha o controle sem procurar.
3. **Entende o controle?** O rótulo diz o que vai acontecer.
4. **Vê que deu certo?** Depois de agir, há retorno.

### ADM-1 — Ver a situação do dia e abrir um alerta

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/dashboard` | alertas pendentes | abrir o alerta recente | sim | sim | sim | sim (abre o detalhe, `src/pages/dashboard/DashboardCards.tsx:56`) |
| sino do topo | qual foi o aviso | clicar no aviso | sim | sim | **não** — leva à lista inteira, não ao aviso clicado (backlog, `src/components/Header.tsx:316`) | **não** — o aviso some e a lista não o destaca |
| `/alerts/:id` | quem e o quê | Reconhecer | sim | sim | sim | **não** — o botão continua na tela (E100, `src/hooks/useAlerts.ts:54`) |

### ADM-2 — Tratar uma violação

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/violations` | violações abertas | Resolver | **não** — cartões e gráficos ocupam a primeira tela (proposta, `src/pages/ViolationsPage.tsx:493`) | **não** — dois ícones de ver, um sem nome (E124, `src/pages/ViolationsPage.tsx:638`) | **não** — severidade em inglês (E134, `src/pages/ViolationsPage.tsx:613`) | sim (abre a janela) |
| janela Resolver | de quem é a violação | Marcar como resolvida | **não** — não diz qual violação (E101, `src/pages/ViolationsPage.tsx:754`) | sim | **não** — Descartar no lugar do Cancelar (E101, `src/pages/ViolationsPage.tsx:774`) | sim (mensagem genérica "Violação atualizada!", `src/hooks/useViolationsPage.ts:100`) |

### ADM-3 — Cadastrar um funcionário

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/employees` | a pessoa já existe? | Adicionar Funcionário | **não** — ao carregar, a tabela diz que não há ninguém (E102, `src/components/employees/EmployeeTable.tsx:289`) | sim (botão primário no topo) | sim, no botão; o crachá do dispositivo engana (E036) | sim |
| `/employees/new` | campos obrigatórios | Salvar Funcionário | **não** — os 4 obrigatórios não estão marcados (backlog, `src/pages/EmployeeCreatePage.tsx:83`) | sim | sim | sim (aviso e volta para a lista) |

### ADM-4 — Instalar o agente em um computador

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/agents/onboarding` passo 1 | o que preencher | Gerar chave e avançar | sim (4 passos numerados) | sim | **não** — Agent Key, RLS (backlog, `src/pages/AgentOnboardingPage.tsx:164`) | sim |
| passos 2 e 3 | o instalador | Baixar e instalar | sim | sim | **não** — modo stealth (backlog, `src/pages/AgentOnboardingPage.tsx:298`) | sim |
| passo 4 | conectou? | aguardar a conexão | sim | sim | sim | sim (mostra a conexão); falta caminho para Dispositivos — hipótese |

### ADM-5 — Convidar um usuário ou conferir o papel dele

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/admin/users` | papel de cada um | Convidar | **não** — ao carregar diz que não há usuários (E109, `src/pages/UsersPage.tsx:34`) | sim | **não** — papel aparece como "user" (backlog, `src/pages/UsersPage.tsx:126`) | sim |
| `/admin/users/invite` | e-mail e papel | enviar convite | sim | sim | sim | sim (aviso fixo na tela), mas com o papel sem tradução (backlog) |
| `/admin/users/:id` | trocar o papel | não existe nesta tela | **não** — é só leitura (backlog, `src/pages/UsersPage.tsx:146`) | **não** — não há controle | **não** — o menu prometia "Gerenciar permissões" (backlog, `src/pages/UsersPage.tsx:146`) | não se aplica |

### ADM-6 — Criar ou desligar uma regra de violação

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/admin/violation-rules` | regras ativas | criar, ligar ou desligar | sim | **não** — três ações só com ícone (backlog, `src/pages/admin/ViolationRulesPage.tsx:291`) | **não** — excluir usa o triângulo de alerta (backlog, `src/pages/admin/ViolationRulesPage.tsx:291`) | sim (avisos em `src/hooks/useViolationRulesPage.ts:119-158`) |

### ADM-7 — Revisar os incidentes de vazamento (DLP)

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/admin/dlp/incidents` | incidentes graves | ler a linha (não há ação) | **não** — a linha não leva a lugar nenhum (hipótese: falta o próximo passo) | não se aplica | **não** — Classifier, Matches (backlog, `src/pages/admin/DLPIncidentsPage.tsx:102`) | **não** — falha de carga aparece como "nenhum incidente" (E114, `src/pages/admin/DLPIncidentsPage.tsx:61`) |

### ADM-8 — Atender um pedido LGPD

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/admin/dsar` | o que vence primeiro | Triar → Marcar como atendido | sim (fila por prazo, vencidos em vermelho) | sim | sim | sim ("Pedido atualizado", `src/hooks/useDsarRequests.ts:240`) |

### GES-1 — Ver quem está trabalhando agora

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/monitoring` | quem está online ou parado | abrir a pessoa | **não** — as pessoas ficam abaixo da primeira tela (proposta, `src/pages/MonitoringPage.tsx:215`) | sim (cartões) | **não** — Auto-refresh (backlog, `src/pages/MonitoringPage.tsx:104`) | sim (abre o painel lateral) |
| painel lateral | o que ela está fazendo | ir ao perfil | **não** — não há próximo passo (backlog, `src/pages/MonitoringPage.tsx:271`) | **não** — nenhum botão | não se aplica | não se aplica |

### GES-2 — Reconhecer alertas

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/alerts` | pendentes e graves | Reconhecer | em parte: gráficos antes da lista | sim | **não** — botão "Acknowledge" (E133, `src/components/AlertList.tsx:54`) | **não** — nenhum aviso de sucesso (E100, `src/hooks/useAlerts.ts:65`) |
| `/alerts`, Reconhecer Todos | quantos serão afetados | Reconhecer Todos | sim | sim | **não** — o número pode ser menor que o total afetado (E100, `src/pages/AlertsPage.tsx:65`) | **não** — sem confirmação nem aviso (E100, `src/pages/AlertsPage.tsx:65`) |

### GES-3 — Analisar uma violação com a foto e registrar ciência

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/violations/:id` | quem, o quê, a imagem | Reconhecer violação | sim | **não** — ações no fim, depois da imagem (E073, `src/pages/ViolationDetailPage.tsx:226`) | **não** — status e tipo em inglês (E134, `src/pages/ViolationDetailPage.tsx:113`) | sim ("Status atualizado", `src/hooks/useSecurityViolations.ts:274`) |

### GES-4 — Ver a jornada de um funcionário

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/employees` | a pessoa | clicar no nome | **não** — lista em y≈720 px (proposta, `src/pages/EmployeesPage.tsx:140`) | sim | **não** — clicar no dispositivo desvincula (E036, `src/components/employees/EmployeeTable.tsx:186`) | sim |
| `/employees/:id` | o dia da pessoa | escolher aba e data | sim | sim | **não** — Infrações, Timeline (E144, `src/pages/EmployeeDetailPage.tsx:123`) | sim |

### GES-5 — Aprovar folhas de ponto

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/timesheets` | folhas pendentes | Aprovar | sim | sim | **não** — Gerar Semanal não diz qual semana (backlog, `src/pages/TimesheetsPage.tsx:140`) | sim ("Folha de ponto aprovada!", `src/pages/TimesheetsPage.tsx:114`) |

### GES-6 — Ver as capturas de tela de alguém

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/screenshots` | capturas da pessoa | filtrar e abrir | sim | **não** — não há como voltar a "todos" (E077, `src/pages/ScreenshotsPage.tsx:92`) | sim | sim |
| `/screenshots/:id` | a imagem grande | ampliar ou baixar | sim | sim | sim | sim |

### GES-7 — Gerar um relatório

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/reports` | relatórios prontos | gerar ou baixar | sim | sim | sim | sim |
| `/reports/custom` | o relatório que acabou de criar | Novo Relatório | sim | sim | **não** — a lista mostra o código do tipo, não o nome dado (backlog, `src/pages/CustomReportsPage.tsx:57`) | em parte: aviso "Relatório gerado!", mas sem link para abrir (backlog) |

### ANA-1 — Acompanhar a produtividade

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/analytics/productivity` | quem subiu ou caiu | trocar aba e período; baixar PDF | sim | sim | sim | sim (`src/pages/AnalyticsProductivityPage.tsx:216`) |

### ANA-2 — Ver aplicativos usados

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/analytics/applications` | aplicativos mais usados | ler o ranking (não há filtro) | **não** — não diz o período; sem dados, só quadros em branco (backlog, `src/pages/AnalyticsApplicationsPage.tsx:27`) | não se aplica (não há controle) | não se aplica | não se aplica (só leitura) |

### ANA-3 — Investigar atividades de um período

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/activities` | atividades da pessoa | filtrar por pessoa e data | em parte: tabela depois de gráficos (`src/pages/ActivitiesPage.tsx:69-93`) | sim | **não** — filtros e tabela em inglês (E132, `src/components/ActivityFilters.tsx:24`) | em parte: a tabela muda, mas não mostra de quem é a linha |

### ANA-4 — Exportar dados

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/export` | tipo e período | Exportar | sim | sim | sim | sim ("Exportando..." no botão e aviso com o nome do arquivo, `src/pages/DataExportPage.tsx:87`) |

### ANA-5 — Violações por filtro com PDF

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/violations` | violações do filtro | Exportar PDF | **não** — filtros abaixo dos gráficos (proposta, `src/pages/ViolationsPage.tsx:493`) | sim | **não** — filtro em português, etiqueta em inglês (E134, `src/pages/ViolationsPage.tsx:613`) | sim |

### FUN-1 — Entrar e confirmar a política do dia

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/auth` | e-mail e senha | Entrar | sim | sim | sim | sim |
| tela de aceite (`PolicyGate`) | por que não entrei | Iniciar Captura | **não** — "Acesso Bloqueado" parece erro (E067, `src/components/PolicyGate.tsx:104`) | sim | sim | sim |
| janela da câmera | minha imagem | Capturar Foto | **não** — botão desabilitado sem motivo (E067, `src/components/PolicyAcknowledgmentDialog.tsx:418`) | sim | sim | sim (aviso e entrada liberada) |

### FUN-2 — Bater o ponto

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| celular: chegar em `/time-clock` | o Ponto Digital | abrir pelo menu | sim | **não** — menu só existe no Dashboard (E120, `src/components/Header.tsx:146`) | sim | sim |
| `/time-clock` | o próprio nome | Entrada / Saída | **não** — a tela lista todos, sem destacar a própria pessoa (proposta: Meu ponto) | **não** — botões iguais para cada funcionário (`src/pages/TimeClockPage.tsx:408`) | sim | **não** — "Clock-in realizado", sem nome nem hora (E103, `src/pages/TimeClockPage.tsx:175`) |

### FUN-3 — Ver e contestar uma violação

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/violations` | as minhas | abrir a minha | **não** — não há filtro "minhas" (proposta) | **não** — dois ícones de ver (E124, `src/pages/ViolationsPage.tsx:638`) | **não** — severidade em inglês (E134, `src/pages/ViolationsPage.tsx:613`) | sim |
| `/violations/:id` | o motivo e a imagem | Contestar violação | sim | **não** — ação no fim da página (E073, `src/pages/ViolationDetailPage.tsx:226`) | em parte: Reconhecer e Contestar têm o mesmo destaque | sim ("Contestação registrada", `src/components/violations/ViolationDisputeDialog.tsx:100`) |

### FUN-4 — Conferir calendário e escala

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/calendar` | minhas presenças | mudar o mês | sim | em parte: setas de 28 px sem nome (`src/pages/CalendarPage.tsx:137`) | **não** — mostra o status mais comum do dia, não o da pessoa (`src/pages/CalendarPage.tsx:173`) | sim |
| `/work-schedules` | meu horário | consultar | **não** — a tela é de gestão (Nova Escala, Atribuir), `src/pages/WorkSchedulesPage.tsx:114` | sim | sim | não verificado |

### FUN-5 — Atualizar perfil e senha

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/settings/profile` | meus dados | Salvar | sim | sim | em parte: e-mail desabilitado sem explicação (`src/pages/ProfileSettingsPage.tsx:65`) | sim |
| `/settings/security` | trocar senha | Alterar senha | sim | sim | sim | sim (`src/components/security/ChangePasswordForm.tsx:110`) |

### FUN-6 — Ver pontos e ranking

| Tela | Procura primeiro | Ação principal | 1. Sabe o que fazer? | 2. Vê onde clicar? | 3. Entende o controle? | 4. Vê que deu certo? |
|---|---|---|---|---|---|---|
| `/gamification` | minha posição | ler o ranking | **não** — a própria posição não é destacada (`src/pages/GamificationPage.tsx:247`) | não se aplica | sim | não se aplica |

### Resumo do percurso

- 26 tarefas, 45 passos, **55 respostas "não"** em 180 perguntas (contando as que não se aplicam).
- Tarefas com mais "não": ADM-2 (5), ADM-5 (5), GES-1 (4), GES-2 (4), FUN-2 (4), FUN-3 (4).
- Tarefas sem nenhum "não": ADM-8, ANA-1, ANA-4, FUN-5.
- Padrão dominante: o sistema costuma avisar quando dá erro, mas nem sempre quando dá certo, e mistura inglês justamente nos botões e etiquetas de ação.

## 6. Achados por tela

116 telas abertas uma a uma, comparando print e código. Nota de 0 a 10 da tela hoje, dada por quem auditou. "Etapas" traz só as específicas da tela; as globais (letra, contraste, menu, tabela, botões) valem para todas.

### Entrada, ajuda e Dashboard

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/auth` | pública · vitrine | 7 | Painel escuro da marca e o título do formulário | O formulário de entrada | ok; alvos de 16 e 19px | ok | ok, 23% vazio no painel da marca | ok; axe sem main | carregando:sim(spinner sem texto); vazio:não se aplica; erro:sim (lista no topo); sucesso:sim (redireciona) | E065 | 5 |
| `/forgot-password` | pública · vitrine | 5 | O título e o botão Enviar instruções | O campo de e-mail | link longo passa da margem do cartão | campo a 40px da borda, sobra embaixo | ok, 39% vazio (cartão centralizado) | contraste do link 4,38 | carregando:sim(texto no botão); vazio:não se aplica; erro:sim (toast genérico); sucesso:só toast | E001, E066 | 5 |
| `/reset-password` | pública · vitrine | 5 | O aviso "Link invalido" em 22px | A saída: Solicitar novo link | ok | ok; textos sem acento | ok | ok; axe sem h1 | carregando:sim(spinner); vazio:não se aplica; erro:sim (link inválido, senhas diferentes); sucesso:sim (cartão próprio); form e sucesso não vistos | E065, E066, E138 | 4 |
| `/verify-report` | pública · vitrine | 5 | Escudo e título centralizados | O campo ID do relatório | exemplo da assinatura cortado | cerca de 305px mortos embaixo | 617px mortos embaixo | ok; axe sem main | carregando:sim(spinner com texto); vazio:sim (não encontrado, orienta); erro:sim; sucesso:sim (não visto) | — | 4 |
| `/monitoring-policies` | pública · vitrine | 7 | O título e os cartões por assunto | O texto da política | ok | linhas de cerca de 110 caracteres em 13px | ok, coluna central | ok; axe sem main | conteúdo fixo: não precisa de estados | E144 | 2 |
| 404 | pública · vitrine | 5 | O número 404 em 160px | A mensagem e a saída | ok | 404 nove vezes maior que a mensagem | ok | ok; axe sem h1 | conteúdo fixo: não precisa de estados | E041, E045, E046, E061, E064, E065, E150 | 10 |
| `/dashboard` | painel · trabalho | 4 | "Comece em 4 passos" (381px de altura) | Os quatro indicadores do dia | estoura 130px; gráficos saem do card | h1 em y=587, indicadores em y=714 | indicadores no fim da dobra; quadros de baixo vazios | notificações em blocos claros | carregando:sim(skeleton, sem os 4 passos: a tela salta cerca de 400px); vazio:sim (orienta em parte); erro:só gráficos, departamento e segurança; sucesso:não (tarefas) | E008, E009, E010, E011, E012, E042, E050, E057, E066, E067, E069, E085, E087, E108, E121, E134, E138, E144 | 18 |
| `/help` | catálogo · trabalho | 6 | Quatro cartões de links | Os links por assunto | ok | atalho a cerca de 1000px da tecla | atalho a cerca de 1500px da tecla | ok; contraste só do menu | conteúdo fixo: não precisa de estados | E138, E144 | 2 |
| `/docs/api` | catálogo · trabalho | 5 | Quatro títulos de 22px iguais ao da página | Integração disponível hoje | estoura 47px; copiar cobre o código | margem de 44px contra 20px das outras | 282px de margem lateral | ok; aviso em âmbar fixo | conteúdo fixo; cópia sem tratar falha | E066, E122, E125, E144 | 4 |
| `/agents/onboarding` | formulário · trabalho | 5 | As 4 etapas e o título do passo em 22px | O campo Nome da chave | etapas em 3 linhas com pontos soltos | h1 em y=175; margem dobrada | 44% vazio embaixo | ok | carregando:sim(spinner no botão); vazio:não se aplica; erro:só ao gerar a chave; sucesso:sim (toast); passos 2 a 4 não vistos | E122, E144 | 6 |
| `/export` | formulário · trabalho | 5 | A barra roxa do botão em largura total | Escolher o tipo e o período | ok, campos de data apertados | campos de 1040px; 33% vazio | campos de 1560px; 53% vazio | ícone de calendário quase invisível | carregando:sim(spinner com texto); vazio:não se aplica; erro:sim (toast); sucesso:sim (toast com o arquivo) | E125 | 5 |
| `/dev/chart-simulation` — NÃO VERIFICADO VISUALMENTE | painel · trabalho | 7 | Só código: três gráficos de violações | Os gráficos | não visto | não visto | não visto | não visto | sem estados; rota só existe no ambiente de desenvolvimento | — | 0 |
| `/dev/verify-simulator` — NÃO VERIFICADO VISUALMENTE | painel · trabalho | 7 | Só código: configuração e resultado | O resultado por categoria | não visto | não visto | não visto | não visto | carregando:sim(spinner e barra); vazio:não; erro:sim (lista de falhas); só no ambiente de desenvolvimento | — | 0 |
| `/dev/live-view-simulator` — NÃO VERIFICADO VISUALMENTE | painel · trabalho | 7 | Só código: um cartão com o resultado | As falhas por categoria | não visto | não visto | não visto | não visto | carregando:sim(botão desabilitado); vazio:não; erro:sim (lista de falhas); só no ambiente de desenvolvimento | — | 0 |

### Pessoas e organização

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/employees` | lista · trabalho | 4 | cartões e dois gráficos | a lista de funcionários | tabela rola de lado; lista longe do topo | 0 linhas da tabela visíveis | 4 linhas visíveis; gráficos largos | ok | carregando:sim(skeleton só nos cartões); vazio:sim (botão morto); erro:não; sucesso:sim (duplicado) | E018, E035, E036, E042, E070, E102, E106, E109, E117, E120, E127, E144 | 5 |
| `/employees/:id` | detalhe · trabalho | 4 | nome repetido duas vezes | nome, status e histórico recente | botões fora da tela; abas sobrepostas | dois títulos iguais; duas exclusões | abas param em 1080px; 418px livres | ok | carregando:sim(skeleton); vazio:sim (texto solto); erro:não; sucesso:sim (duplicado) | E004, E005, E011, E046, E066, E085, E088, E106, E117, E127, E135, E138, E144, E145 | 8 |
| `/employees/new` | formulário · trabalho | 6 | bloco centralizado com dois cards | campos obrigatórios e Salvar | ok | começa 89px à direita do breadcrumb | 378px vazios de cada lado | ok | carregando:sim(botão); vazio:não se aplica; erro:sim (sob o campo); sucesso:sim | E001 | 5 |
| `/admin/users` | lista · trabalho | 5 | selos de papel em cor primária | nome e papel de cada usuário | papel e menu saem da tela com nome longo | 6 linhas visíveis; linha de 75px | 1128px vazios entre nome e papel | ok | carregando:não; vazio:sim (não orienta); erro:não; sucesso:sim | E006, E109, E121, E122, E127, E135 | 4 |
| `/admin/users/:id` | detalhe · trabalho | 5 | nome e e-mail em dobro | papel e empresas do usuário | nome longo estoura o card | títulos dos cards desalinhados 8px | 548px livres embaixo | ok | carregando:sim(skeleton); vazio:não; erro:sim; sucesso:não se aplica | E006, E122, E135, E138 | 7 |
| `/admin/users/invite` | formulário · trabalho | 5 | campos muito largos | e-mail e papel do convidado | ok | campos de 1040px | campos de ~1590px | ok | carregando:sim(botão); vazio:não se aplica; erro:sim (longe do campo); sucesso:sim (não limpa) | E122, E138 | 5 |
| `/admin/roles` | configuração · trabalho | 4 | lista de códigos de permissão | quais papéis existem e quantos usam | recuo duplo estreita o card | 160px vazios em cards; Excluir cai de linha | um card sozinho na 2ª fileira | ok | carregando:sim(skeleton); vazio:sim (não orienta); erro:não; sucesso:sim | E109, E117, E121, E122, E125, E135, E138, E144 | 3 |
| `/admin/teams` | lista · trabalho | 6 | gráfico de 278px | nomes das equipes e membros | gráfico empurra a lista para 555px | 1ª equipe só em 588px | 235px livres; cards largos | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim; sucesso:sim | E034, E042, E122, E127 | 3 |
| `/admin/teams/:id` | detalhe · trabalho | 7 | título e botão Adicionar membro | quem são os membros | dica da busca cortada | ok | 719px livres com 1 membro | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim (sem tentar de novo); sucesso:sim | E122, E127 | 3 |
| `/admin/departments` | lista · trabalho | 4 | nomes de 22px iguais ao título | lista de departamentos | recuo duplo estreita os cards | começa 24px mais para dentro | 60% de vazio com 6 itens | ok | carregando:não; vazio:sim (não orienta); erro:não; sucesso:não | E109, E117, E122, E127 | 3 |
| `/admin/departments/:id` | detalhe · trabalho | 4 | três números de 28px | nome e situação do departamento | cards altos em pilha | números maiores que o título | largo e vazio abaixo | ok | carregando:sim(skeleton); vazio:sim (texto solto); erro:não; sucesso:não se aplica | E066, E122 | 4 |
| `/organization/chart` | painel · trabalho | 4 | departamentos sem a empresa no topo | a empresa e seus departamentos | zoom + cortado; árvore cortada | empresa fora da vista; 100px vazios | um ramo cortado à direita | ok | carregando:sim(spinner); vazio:sim (não orienta); erro:não; sucesso:não se aplica | E109, E122, E127, E144 | 4 |
| `/gamification` | painel · trabalho | 4 | barras laranja e rosca colorida | quem lidera o ranking | botão Medalha cortado; passa 107px | legenda vaza; 1 linha do ranking | ok; botões longe do nome | ok | carregando:sim(skeleton); vazio:sim (não orienta); erro:não; sucesso:sim | E007, E018, E048, E066, E109, E117, E127, E144 | 8 |

### Monitoramento e capturas

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/activities` | lista · trabalho | 3 | cartão "Applications" em branco, com título do tamanho do título da página | a tabela de atividades | calendário cortado e tabela só em y=2027 | 0 linhas visíveis; 1ª em y=1152; calendário cortado | calendário cabe; tabela ainda abaixo da dobra | células vazias dos mapas quase brancas | carregando:sim(skeleton, só na tabela); vazio:parcial (só o gráfico); erro:só no painel de anomalias; sucesso:não verificado (exportar) | E013, E017, E037, E066, E074, E110, E132, E138 | 9 |
| `/activities/:id` | detalhe · trabalho | 5 | dois títulos de cartão do tamanho do título da página | aplicativo, horário e duração | ok; ícones encolhem com texto longo | 53% da área útil vazia | dois cartões curtos e tela vazia | ok | carregando:sim(skeleton); vazio:sim(não orienta); erro:não; sucesso:não se aplica | E097, E110 | 3 |
| `/activities/timeline` | lista · trabalho | 4 | a data em 22 px dentro do cartão | a sequência de atividades do dia | campo de data 212 px fora da tela | ok; itens espaçados demais | ok; muito vazio com 1 item | ok | carregando:sim(skeleton); vazio:sim(não orienta); erro:não; sucesso:não se aplica | E020, E097, E110, E125 | 4 |
| `/monitoring` | painel · trabalho | 4 | painel técnico de OCR e gráficos | quem está ativo agora | 5º KPI sozinho; painel lateral de 400 px | 1º funcionário fora da tela (y≈913) | cartão de captura quase todo vazio | ok | carregando:sim(skeleton + spinner); vazio:sim(orienta errado com filtro); erro:não; sucesso:não se aplica | E048, E050, E065, E066, E075, E097, E110, E125 | 14 |
| `/screenshots` | lista · trabalho | 4 | a grade de miniaturas sem legenda | de quem é e de quando é cada captura | 4 colunas de ≈62 px | data sozinha na 2ª linha de filtros | data ocupa uma linha inteira | ok | carregando:sim(skeleton 16:9, galeria quadrada); vazio:sim(não orienta); erro:sim; sucesso:não se aplica | E077, E097 | 5 |
| `/screenshots/:id` | detalhe · trabalho | 4 | o botão roxo "Baixar" | a imagem capturada | ok; metade da tela vazia | 56% da área útil vazia (imagem do simulador não carrega) | idem | ok | carregando:sim(skeleton); vazio:sim(não orienta); erro:não; sucesso:não se aplica | E097, E110 | 5 |
| `/devices` | lista · trabalho | 3 | os dois gráficos de rosca | a lista de aparelhos e a situação de cada um | versão e menu 80 px fora da tela | ≈1 aparelho visível; lista em y≈646 | ok | ícone do cartão Mobile quase invisível | carregando:sim(skeleton); vazio:sim(orienta errado com filtro); erro:não; sucesso:sim(toast) | E016, E022, E048, E076, E097, E104, E110, E135 | 10 |
| `/agents/:agentId/live` | painel · trabalho | 4 | retângulo preto de 571 px | o botão "Iniciar sessão" e a situação do consentimento | etiquetas em 2 linhas e agente cortado | "Iniciar sessão" fora da tela | ok, vídeo ainda maior | aviso legível (4,5 ou mais) | carregando:sim(etiqueta de situação); vazio:não; erro:sim(toast); sucesso:sim(toast) | E015, E122, E144 | 5 |
| `/internet-access` | lista · trabalho | 5 | os números dos 5 cartões | as regras e o que cada uma bloqueia | ok com nome curto; 5º KPI sozinho | 5 regras visíveis de 24 | ok | ok | carregando:sim(skeleton com 4 de 5 cartões); vazio:sim(orienta, sem ação); erro:não; sucesso:sim(toast vago) | E066, E097, E110, E125 | 8 |
| `/admin/session-recordings` | painel · trabalho | 4 | título de 28 px e a barra gigante de custo | o vídeo e a lista de sessões | cartões passam 5 px da borda | etiqueta de situação cortada; ≈250 px vazios nos eventos | ok; barra de custo enorme | ok | carregando:sim(skeleton); vazio:sim(orienta); erro:não; sucesso:não se aplica | E023, E110, E122, E144, E145 | 5 |
| `/admin/file-transfers` | lista · trabalho | 4 | os títulos e gráficos de 343 px | as transferências bloqueadas e sinalizadas | 9 blocos antes da tabela (y=2040) | 0 linhas visíveis; 1ª em y=910 | 3 linhas visíveis | ok; amarelo legível | carregando:sim(skeleton); vazio:sim(orienta); erro:não; sucesso:não se aplica | E093, E110, E122, E144, E145 | 3 |
| `/admin/live-view-report` | lista · trabalho | 5 | o botão roxo "PDF" | quem assistiu a quem, quando e com que consentimento | tabela em y=1094 com rolagem lateral | 2 linhas visíveis de 70 px | 8 linhas visíveis | ok | carregando:sim(texto "Carregando…"); vazio:sim(não orienta); erro:não; sucesso:sim(toast) | E110, E122, E125 | 5 |
| `/admin/mobile-monitoring` | painel · trabalho | 3 | o mapa de ≈585 px | a lista de aparelhos e as ações | 8 KPIs empilhados e tabela em y=1884 | 0 linhas visíveis; 1ª em y=1432 | mapa ≈875 px, mais da metade da tela | mapa continua claro | carregando:sim(spinner); vazio:sim(orienta); erro:sim(sem tentar de novo); sucesso:sim(toast) | E066, E122, E143, E144 | 9 |

### Alertas, violações e conformidade

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/alerts` | lista · trabalho | 4 | Os dois gráficos coloridos (260px) | A lista de alertas pendentes | Gráficos empilhados antes da lista; sem quebra no conteúdo normal | 2 alertas inteiros; bloco de gráficos 260px | Linhas largas com texto só à esquerda | ok | carregando:sim(skeleton); vazio:não; erro:não; sucesso:não | E048, E066, E071, E085, E099, E100, E124, E126, E128, E133, E134, E145 | 6 |
| `/alerts/:id` | detalhe · trabalho | 5 | Três textos de 22px iguais (título e 2 cards) | O que aconteceu, com quem e quando | Legível; etiqueta em inglês | 56% da tela vazia | 69% da tela vazia | ok | carregando:sim(skeleton); vazio:sim("não encontrado", não orienta); erro:não(cai em não encontrado); sucesso:não | E100, E134 | 4 |
| `/violations` | lista · trabalho | 3 | Números de KPI (28px) e gráficos | A lista de violações abertas | Título em 3 linhas e Exportar PDF cortado | 0 violações inteiras; legenda e gráfico vazam do card | Gráfico por funcionário continua vazando | Gráfico vaza igual; cores ok | carregando:sim(skeleton); vazio:sim(não diferencia filtro); erro:sim(DataError); sucesso:sim(toast) | E018, E019, E020, E048, E066, E072, E085, E101, E120, E124, E125, E126, E128, E134, E135, E136, E144 | 9 |
| `/violations/:id` | detalhe · trabalho | 4 | Captura de tela e o vazio à direita | Resumo da violação e a decisão | Cabeçalho do card em 3 linhas; etiqueta encosta em Ações | 34% vazio (coluna de 394px sem conteúdo) | 583px vazios à direita | Etiqueta roxa fora do token | carregando:sim(skeleton); vazio:sim("não encontrada", não orienta); erro:não(cai em não encontrada); sucesso:sim(toast) | E065, E066, E073, E085, E123, E126, E134, E144 | 6 |
| `/admin/violation-rules` | lista · trabalho | 5 | Título da página e título do card (22px os dois) | A tabela de regras | 4 KPIs empilhados; 1ª linha em y=1016 | 3 linhas (alvo 8), linha de 84px | Tabela folgada | ok | carregando:sim(spinner); vazio:sim(orienta em texto, sem botão); erro:não; sucesso:sim(toast) | E091, E111, E122, E126, E128, E136, E144 | 3 |
| `/admin/policy-exemptions` | lista · trabalho | 6 | Dois títulos de 22px | Quem está isento e até quando | KPIs empilhados; tabela rola de lado | 3 linhas (alvo 8), 1ª linha em y=524 | Tabela folgada | ok | carregando:sim(skeleton); vazio:sim(orienta); erro:sim(tentar de novo); sucesso:sim(toast) | E091, E122, E128, E137 | 2 |
| `/admin/monitoring-policies` | lista · trabalho | 5 | Dois títulos de 22px | A tabela de políticas | KPIs empilhados; tabela rola de lado | 4 linhas (alvo 8), linha de 69px | Tabela folgada | ok | carregando:sim(spinner); vazio:sim(orienta em texto, sem botão); erro:não; sucesso:sim(toast) | E091, E111, E122, E126, E128, E136, E144 | 4 |
| `/admin/acknowledgment-report` | painel · trabalho | 4 | Botão PDF e Solicitar aceite (0) desabilitado | Taxa de ciência por funcionário | Descrição em 7 linhas; botão encosta na borda | Nenhuma linha do ranking na 1ª tela | Mesma ordem, muito espaço nos campos | ok | carregando:sim(skeleton); vazio:sim(não orienta); erro:parcial(só pendências); sucesso:sim(toast do pedido) | E111, E122, E128, E137, E144, E145 | 4 |
| `/admin/dispute-metrics` | painel · trabalho | 4 | Cinco etiquetas vermelhas "SLA violado" | % dentro do prazo e pendentes vencidas | Etiqueta em 2 linhas encostada no texto | Nenhum indicador na 1ª tela; eixo Y cortado | Eixo Y continua cortado | Roxo do gráfico pouco legível | carregando:sim(skeleton); vazio:não(eixos em branco); erro:não(tela em branco); sucesso:não | E037, E048, E111, E122, E125, E128, E134, E145 | 6 |
| `/admin/dispute-escalation-audit` | painel · trabalho | 3 | Formulário Slack quebrado e colunas vazias | Se a escalação está rodando e o que ela escalou | Ações do topo estouram 107px | Botão Adicionar fora do card; 4 cards quase vazios | Item Slack com texto em coluna de 100px | ok | carregando:sim(skeleton e spinner); vazio:sim(orienta); erro:não; sucesso:sim(toast) | E020, E048, E111, E122, E125, E126, E128, E134 | 5 |
| `/compliance` | painel · trabalho | 5 | 9/11 em 28px verde e botão Aceitar Políticas | O que falta para ficar conforme | Funciona; histórico longo antes dos itens | 1º item em y≈1.350 | 27% vazio; histórico em 1/3 da largura | ok | carregando:sim(skeleton); vazio:sim(formulário); erro:parcial(só pedidos do titular); sucesso:sim(toast) | E046, E048, E111 | 7 |
| `/admin/compliance-frameworks` | painel · trabalho | 3 | Abas impressas sobre o título da norma | Quais controles obrigatórios faltam | 9 linhas de abas por cima do conteúdo | 2ª linha de abas sobre o card; 1ª linha em y=599 | Ainda sobrepõe; 32% vazio | Sobreposição igual | carregando:sim(spinner); vazio:sim(orienta com termo técnico); erro:sim(tentar de novo); sucesso:sim(toast) | E020, E021, E046, E066, E122, E126, E128, E137 | 4 |
| `/admin/dsar` | lista · trabalho | 6 | Barras coloridas dos 4 KPIs | Pedidos que vencem primeiro | Tabela corta Pedido; Prazo só rolando | 4 linhas (alvo 8), 1ª linha em y=482 | 6 linhas, todas visíveis | ok | carregando:sim(skeleton); vazio:sim(não orienta); erro:sim(sem tentar de novo); sucesso:sim(toast) | E011, E091, E122, E128 | 2 |

### Ponto, jornada e projetos

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/time-clock` | painel · trabalho | 6 | 12 botões roxos e vermelhos | Quem está trabalhando agora | ok; 4 indicadores empilhados e título em 2 linhas | ok; 12 cartões na primeira tela | sobra 322 px abaixo à esquerda | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:não; sucesso:sim | E025, E046, E062, E086, E103, E106, E112, E120, E141 | 4 |
| `/timesheets` | lista · trabalho | 5 | Título de 28 px | Folhas pendentes de aprovação | página passa 78 px; botões cortados; 0 linhas | 6 linhas (primeira em 409 px) | ok; 11 linhas | ok | carregando:sim(skeleton só na tabela); vazio:sim (não orienta); erro:não; sucesso:sim | E020, E062, E068, E103, E106, E112, E141 | 7 |
| `/attendance` | lista · trabalho | 4 | Gráficos | Quem faltou ou atrasou | primeira linha só em 1918 px | 0 linhas (primeira em 730 px) | 6 linhas | ok | carregando:sim(skeleton só na tabela); vazio:sim (não orienta); erro:não; sucesso:não se aplica | E046, E048, E078, E112, E125, E141 | 7 |
| `/hours-tracking` | painel · trabalho | 5 | Ícones de 32 px e títulos de 22 px | Total de horas do período | rótulos do eixo se sobrepõem | ok; ranking começa em 603 px | sobra 253 px abaixo à esquerda | ok | carregando:sim(skeleton só no gráfico); vazio:sim (não orienta); erro:não; sucesso:não se aplica | E048, E066, E112, E141 | 9 |
| `/work-schedules` | lista · trabalho | 6 | Indicadores com ícone | Escalas e horas extras pendentes | ok | primeiro cartão só em 414 px | ok | ok | carregando:sim(skeleton com margem diferente da tela); vazio:sim (não orienta); erro:não; sucesso:sim | E062, E066, E103, E106, E112, E118, E125, E145 | 8 |
| `/projects` | lista · trabalho | 4 | Área vazia à direita | Tarefas do projeto | ok; cabeçalho apertado | buraco de 744×408 px (38%) | buraco de 1104×720 px (46%) | ok | carregando:sim(skeleton); vazio:sim (não orienta); erro:não; sucesso:sim | E020, E025, E046, E062, E079, E106, E112, E118, E135 | 7 |
| `/calendar` | painel · trabalho | 4 | Cores das células | Faltas do mês | textos dos dias uns por cima dos outros | margem de 52 px contra 20 das outras | margem de 98 px; sobra 249 px abaixo | texto dos estados com contraste 2,5 a 2,9:1 | carregando:sim(skeleton); vazio:sim; erro:não; sucesso:não se aplica | E014, E024, E046, E066, E112, E135 | 3 |
| `/geofencing` | lista · trabalho | 6 | Cartões das áreas | Áreas e quem está dentro | página passa 247 px por causa das abas | ok | ok | ok | carregando:sim(skeleton com margem diferente); vazio:sim (não orienta); erro:não; sucesso:sim | E004, E042, E062, E066, E112, E118, E121, E135, E138, E144 | 8 |
| `/geofencing/alerts` | lista · trabalho | 4 | Números de 28 px, maiores que o título | Ocorrências recentes | primeira linha em 962 px | 3 linhas (primeira em 526 px); campo Período torto | 7 linhas; campo Período torto | ok | carregando:sim; vazio:sim (não orienta); erro:não; sucesso:não verificado | E080, E112, E125, E141, E144 | 6 |
| `/admin/focus-time` | lista · trabalho | 4 | Selos vermelhos em quase todas as linhas | Quem tem mais foco no dia | primeira linha em 807 px | 4 linhas (primeira em 506 px); dois campos vazios | ok; 10 linhas | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim; sucesso:sim | E001, E081, E122, E141, E143, E144, E145 | 6 |

### Análises, relatórios e IA

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/analytics` | painel · trabalho | 6 | os quatro indicadores | produtividade do período e a curva | indicadores um por linha; gráfico começa em y≈600 | ok; ícone de Usuários ativos invisível | sobram 349 px abaixo do gráfico (altura fixa) | ok; mesmo ícone invisível | carregando:sim(spinner), mas indicadores em 0; vazio:sim (orienta); erro:sim com tentar de novo; sucesso:n/a | E016, E042, E116, E141 | 5 |
| `/analytics/productivity` | painel · trabalho | 4 | um 0 vermelho de 48 px no meio da tela | score da equipe e ranking | 4.998 px de altura; margens de 40 px | 4,2 telas; 1º número só em y≈505 | cartões esticados com metade vazia | ok | carregando:sim(skeleton+spinner); vazio:parcial; erro:não (skeleton eterno em 2 cartões); sucesso:sim no PDF | E011, E028, E062, E082, E092, E105, E113, E116, E125, E144 | 4 |
| `/analytics/applications` | painel · trabalho | 2 | três cartões em branco | aplicativos mais usados | cartões em branco empilhados | cartões de 256 px em branco | cartões em branco maiores | ok | carregando:não; vazio:não; erro:não; sucesso:n/a | E017, E048, E092, E125 | 5 |
| `/analytics/trends` | painel · trabalho | 4 | títulos dos cartões (22 px, iguais ao da página) | a curva mensal | previsão espremida em 6 linhas | um cartão em 1/3 da largura; mês cortado no eixo | mesmo vão, mais largo | ok; linhas em roxos quase iguais | carregando:não; vazio:não; erro:não; sucesso:n/a | E017, E037, E048, E092, E125 | 4 |
| `/reports` | lista · trabalho | 6 | o botão Novo relatório | os relatórios mais recentes e o que está sendo gerado | ok; lista longa (4.646 px) | 8 itens visíveis; vão de 61% no meio; botões 40 × 36 | vão maior entre nome e selo | ok | carregando:sim(spinner); vazio:sim (orienta); erro:sim sem tentar de novo; sucesso:sim | E062, E083, E105, E113 | 3 |
| `/reports/:id` | detalhe · trabalho | 3 | o botão Baixar | o conteúdo do relatório | ok | ok; 378 px livres com conteúdo curto | 690 px livres com conteúdo curto | conteúdo ilegível (contraste 1,69) | carregando:sim(skeleton); vazio:não; erro:não (diz que não existe); sucesso:não | E027, E113, E135 | 3 |
| `/reports/custom` | lista · trabalho | 4 | os selos de score vermelhos | os relatórios gerados | botão encosta no título; score em 2 linhas | 7 itens visíveis; tipo repetido; margem de 44 px | vão de 47% no meio | ok | carregando:sim(skeleton); vazio:sim (não orienta); erro:não; sucesso:sim | E062, E092, E113, E135 | 6 |
| `/reports/metrics` | configuração · trabalho | 2 | um spinner que nunca para | o resultado do indicador | ok; formulário empilhado | campos 40 × botões 36; textos sem acento | 407 px livres | ok | carregando:sim(spinner eterno); vazio:existe no código e nunca aparece; erro:não; sucesso:não | E026, E062, E138, E144 | 3 |
| `/reports/scheduled` | lista · trabalho | 5 | os quatro indicadores centralizados | os agendamentos e o próximo envio | botão Executar cobre a data de envio | 5 itens visíveis; selos de 10 px; lupa da busca some | vão grande entre texto e botões | ok | carregando:sim(skeleton, fora do layout); vazio:sim (orienta); erro:não; sucesso:sim (sem acento) | E113, E138 | 8 |
| `/ai-analysis` | painel · trabalho | 5 | os números de 28 px | as análises e os riscos | título em 2 linhas; indicadores um por linha | ok; margem de 44 px | 425 px livres | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:só nos painéis; sucesso:sim (sem acento) | E062, E066, E092, E113, E125, E141 | 7 |
| `/ai/recommendations` | lista · trabalho | 6 | o aviso de erro (simulador sem a função) | as recomendações de maior prioridade | ok; margens de 40 px | ok; margem de 44 px | ok | ok | carregando:sim(skeleton), mas indicadores em 0; vazio:sim (orienta); erro:sim sem tentar de novo; sucesso:n/a | E062, E092, E116, E122, E125, E141 | 4 |
| `/ai/trends` | painel · trabalho | 6 | o aviso de erro (simulador sem a função) | a variação prevista por indicador | botões passam 13 px da margem | ok; margem de 44 px | ok | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim sem tentar de novo; sucesso:n/a | E017, E062, E066, E092, E122, E145 | 6 |
| `/admin/benchmarking` | painel · trabalho | 5 | o cartão de filtros | a tabela por setor | tabela rola para o lado; 1ª linha em y=1.194 | 2 linhas visíveis; 1ª em y=637 | 7 linhas visíveis | ok | carregando:sim(texto), indicadores em 0; vazio:sim (orienta); erro:só na 1ª tabela; sucesso:texto cinza | E092, E096, E113, E116, E122, E125, E141, E144, E145 | 5 |
| `/admin/process-mining` | painel · trabalho | 4 | a lista vermelha de riscos | o funil e o valor devolvido | funil só em y=2.415 | nenhuma linha do funil visível; 1ª em y=1.512 | nenhuma linha visível | ok | carregando:não no funil (diz Sem incidente); vazio:sim (orienta); erro:sim no funil, não em Caminhos; sucesso:texto cinza | E066, E092, E113, E116, E122, E125, E144, E145 | 7 |

### Segurança e DLP

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/admin/dlp/policies` | lista · trabalho | 4 | card de classificadores e título de 22 px | políticas e se estão ligadas | título em 2 linhas; coluna Ativa fora da vista | 4 linhas; classificadores tomam 173 px | ok (9 linhas); margem maior que as outras telas | ok | carregando:sim(spinner); vazio:sim (orienta); erro:não; sucesso:criar sim, ligar/desligar não | E046, E085, E089, E090, E114, E122, E125, E134 | 6 |
| `/admin/dlp/incidents` | lista · trabalho | 5 | título "Últimos 100 incidentes" | incidentes graves mais recentes | 3 de 7 colunas; severidade e ação escondidas | ok (8 linhas exatas) | ok (13 linhas) | ok; etiquetas de cor com pouco contraste | carregando:sim(spinner); vazio:sim (não orienta); erro:não (mostra vazio); sucesso:não se aplica | E085, E090, E114, E122, E125, E134, E135 | 9 |
| `/admin/dlp/redactions` | lista · trabalho | 5 | 4 cards de número | eventos de ocultação do período | 4 cards empilhados; 1ª linha a 1.094 px | 4 linhas; cards, ajuda e filtros antes | ok (9 linhas) | ok | carregando:sim(spinner); vazio:sim (orienta em parte); erro:sim; sucesso:não se aplica | E051, E090, E122, E141 | 7 |
| `/admin/dlp/keywords` | lista · trabalho | 5 | "Nova palavra" e título de 22 px | lista de palavras ativas | tabela com interruptor cortado; ações fora da vista | 3 linhas de 73 px | 7 linhas | ok | carregando:sim(spinner); vazio:sim (orienta); erro:sim; sucesso:sim | E060, E090, E122, E136, E141 | 5 |
| `/admin/dlp/fingerprints` | lista · trabalho | 4 | aviso "O conteúdo nunca sai do navegador" | documentos protegidos | cards empilhados; 1ª linha a 1.059 px | 2 linhas; aviso e cards tomam 205 px | 7 linhas | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim; sucesso:sim | E051, E085, E090, E122, E125, E136, E141 | 10 |
| `/admin/keystrokes` | lista · trabalho | 4 | bloco de filtros | teclas registradas | filtros empilhados; 1ª linha a 1.480 px | nenhuma linha inteira; filtros tomam 234 px | só 1 linha de dados no simulador; sobra embaixo | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim (cita nome de tabela); sucesso:não se aplica | E031, E090, E122, E145 | 4 |
| `/admin/siem` | lista · trabalho | 3 | aviso sobre o dispatcher do ADR-008 | conectores com falha | fila e entregas passam 203 px da tela | 2 conectores visíveis; linhas de 84 px | 6 linhas; textos de 10 px | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim (cita nomes de tabela); sucesso:sim | E029, E046, E051, E060, E090, E122, E141, E145 | 7 |
| `/admin/mitre` | lista · trabalho | 3 | aviso, cards e faixa de etiquetas roxas | incidentes ainda sem classificação | cards empilhados; 1ª linha a 1.490 px | nenhuma linha visível (1ª a 777 px) | 4 linhas | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim; sucesso:sim | E060, E090, E122, E125, E136, E141 | 9 |
| `/admin/ueba` | painel · trabalho | 5 | número verde "Risco baixo" de 28 px | funcionários em risco crítico | ok; título em 2 linhas, cards empilhados | vazio de 220 px embaixo do gráfico | 25% da altura vazia embaixo | ok | carregando:sim(skeleton, com números em 0); vazio:sim (orienta); erro:não (mostra zeros); sucesso:sim (em inglês) | E046, E048, E066, E085, E090, E114, E122, E125, E141 | 7 |
| `/admin/ueba/settings` | configuração · trabalho | 4 | Shadow Mode | pesos dos fatores e o botão Salvar | campo e interruptor empilhados; página longa | botão Salvar fora da vista | nome e peso a cerca de 1.300 px um do outro | ok | carregando:sim(texto); vazio:não; erro:não; sucesso:sim | E046, E090, E114, E122 | 6 |
| `/admin/ueba/:employeeId` | detalhe · trabalho | 4 | gráfico de linha | quem é a pessoa e a nota de risco | título em 2 linhas, descrição em 3 | sem nome do funcionário; nota de 14 px | 28% da altura vazia embaixo | ok | carregando:sim(texto); vazio:sim (não orienta); erro:não; sucesso:não se aplica | E046, E048, E066, E090, E122, E145 | 5 |
| `/admin/forensics` | lista · trabalho | 4 | formulário "Novo pacote" | pacotes que não conferem | tabela com 3 de 7 colunas; margem dupla | nenhum pacote visível (1ª linha a 719 px) | 5 linhas; margem maior | ok; botão desabilitado apagado | carregando:sim(skeleton); vazio:sim (orienta); erro:sim (sem tentar novamente); sucesso:sim | E090, E122, E136 | 6 |
| `/admin/security` | painel · trabalho | 4 | número 50 em 48 px | alertas pendentes e proteções desligadas | 9 abas só com ícone, última cortada | três títulos de 22 px; vazio em Atividade | ok; margem extra em relação às outras telas | ok | carregando:parcial (nota 75 falsa); vazio:sim; erro:parcial (alertas não avisam); sucesso:sim | E001, E031, E065, E066, E090, E122, E136 | 5 |
| `/admin/audit` | lista · trabalho | 4 | etiquetas vermelhas | o que aconteceu, quem e quando | abas passam 155 px; linhas se sobrepõem no extremo | 5 eventos; duas barras de rolagem | caixa fixa de 600 px, vazio embaixo | ok | carregando:sim(retângulo que apaga a tela); vazio:sim (não orienta); erro:sim; sucesso:não se aplica | E004, E030, E046, E084, E122, E125 | 6 |

### Configurações e integrações

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/settings` | configuração · trabalho | 2 | "Algo deu errado" na maioria das medições | as políticas ativas | quebra: só "Algo deu errado" | abre quando há cache; 5 de 24 políticas | quebra: só "Algo deu errado" | quebra: só "Algo deu errado" | carregando:sim(skeleton que derruba a tela); vazio:sim (não orienta); erro:não; sucesso:não nas políticas | E003, E004, E066 | 5 |
| `/settings/profile` | formulário · trabalho | 6 | título da página e do cartão com o mesmo tamanho | os dados da pessoa | ok, margem dupla de 24 px | campos com 992 px de largura | campos com mais de 1.500 px | ok | carregando:não; vazio:não; erro:sim (mensagem genérica "Erro"); sucesso:sim | E095 | 3 |
| `/settings/security` | configuração · trabalho | 5 | três botões roxos cheios | alterar a senha | tabela rola de lado; cartões aninhados estreitam | cartão dentro de cartão; tabela de IPs em y≈1.600 | campos com cerca de 1.560 px | ok | carregando:sim(skeleton e spinner nos IPs); vazio:sim (orienta); erro:sim nas sessões, não nos IPs; sucesso:sim, menos ao encerrar sessão | E125, E138 | 5 |
| `/settings/notifications` | formulário · trabalho | 5 | chaves roxas na ponta direita | quais alertas chegam por e-mail | ok, margem dupla de 24 px | chave a 900 px do nome | chave a mais de 1.400 px do nome | ok | carregando:sim(skeleton sem título); vazio:não; erro:não (mostra padrão pronto para salvar); sucesso:sim ("Salvo!") | E095, E115 | 5 |
| `/settings/integrations` | catálogo · trabalho | 5 | selo roxo "Configurado" | a integração que falta configurar | ok, margem dupla de 24 px | 40% da tela livre abaixo de 4 cartões | metade da tela livre | ok | carregando:sim(skeleton); vazio:sim; erro:não; sucesso:não se aplica | E095, E115, E125 | 1 |
| `/settings/billing` | configuração · trabalho | 4 | selo "Recomendado" sobre o nome do plano | o plano atual | nome coberto e tabela rola de lado | nome "Professional" coberto; cartão 16 px desalinhado | selo encosta no fim de "Professional" | ok, mesma sobreposição | carregando:sim(texto); vazio:sim (orienta); erro:não; sucesso:sim (sem acento) | E095, E125, E135 | 6 |
| `/settings/api` | lista · trabalho | 4 | códigos \u00e7 no subtítulo | as chaves ativas e de quem são | quebra: nome da chave some | 5 chaves visíveis; códigos \u00xx | códigos \u00xx no subtítulo | ok, mesmos códigos | carregando:sim(skeleton); vazio:sim (orienta); erro:não (mostra vazio); sucesso:sim | E032, E033, E115, E125, E145 | 4 |
| `/integrations` | catálogo · trabalho | 6 | selo roxo "Ativo (24)" | a integração que falta configurar | ok | 43% da tela livre abaixo de 4 cartões | metade da tela livre | ok | carregando:sim(skeleton no selo); vazio:sim; erro:não; sucesso:não se aplica | E115 | 2 |
| `/integrations/webhooks` | lista · trabalho | 3 | selo e chave roxos repetidos | webhook com falha | quebra: nome some, botões sobrepostos e cortados | 4 de 24 visíveis | ok, 125 px por item | ok | carregando:sim(skeleton sem título); vazio:sim (orienta); erro:não (mostra vazio); sucesso:sim | E020, E115 | 6 |
| `/integrations/whatsapp` | configuração · trabalho | 5 | números zerados centralizados | se a integração está ativa | aba Mensagens cortada; números empilhados | cartão só com selo; formulário em y≈470 | campos com até 1.600 px | ok | carregando:sim(skeleton sem título); vazio:sim (orienta nos templates); erro:não; sucesso:sim | E004, E115, E125, E135 | 6 |
| `/admin/sso` | configuração · trabalho | 5 | botão "Novo provedor" no meio da página | provedores ativos | aba "Grupos → papéis" fora da tela | 2 cartões inteiros visíveis | ok, 4 cartões inteiros | ok | carregando:sim(spinner); vazio:sim (orienta); erro:sim; sucesso:sim | E004, E066, E095, E105, E122, E125 | 6 |
| `/admin/app-config` | configuração · trabalho | 4 | quatro cartões que repetem o formulário | o modo de manutenção | botão Descartar cortado | formulário começa em y=514 | amostra de cor longe do código | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim (sem tentar de novo); sucesso:sim (sem acento) | E122, E143 | 5 |
| `/admin/feature-flags` | lista · trabalho | 5 | avisos e números antes da lista | a lista de flags | tabela começa em y=1215 e rola de lado | só 1 linha visível | 5 linhas visíveis | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:sim com tentar de novo; sucesso:sim | E094, E122 | 4 |
| `/admin/plan-requests` | lista · trabalho | 4 | número "5 aguardando contato" igual ao título | quem pediu e qual plano | ações só rolando a tabela de lado | "Recusar" cortado; 3 linhas visíveis | ok, 5 linhas | ok | carregando:sim(spinner com texto); vazio:sim (orienta); erro:sim (sem tentar de novo); sucesso:sim (sem acento) | E122, E135 | 6 |

### Operação técnica

| Tela | Tipo | Nota | Salta aos olhos | Deveria saltar | 375 | 1366 | 1920 | Escuro | Estados | Etapas | No backlog |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/admin/telemetria` | painel · trabalho | 4 | Os dois blocos de gráficos coloridos | A query mais lenta e o filtro de período | Botões passam 240px da tela | 0 linhas visíveis; 1ª em y=1180 | Conteúdo preso em 1280px, 218px livres por lado | ok | carregando:sim(skeleton); vazio:sim (orienta em parte); erro:não; sucesso:sim(toast) | E020, E048, E105, E119, E122 | 10 |
| `/admin/fontes-sincronizacao` | lista · trabalho | 5 | Cards das 3 fontes e título de 28px | A fonte que falhou e a lista de empresas | Aba Histórico fora da tela (71px) | 2 linhas; 1ª em y=602 | 6 linhas; ok | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:parcial, histórico não; sucesso:não se aplica | E029, E066, E119, E122, E144 | 4 |
| `/admin/finops` | painel · trabalho | 5 | Tabela de regiões | O custo total do mês | Gráfico e ranking cortados (137px) | Custo abaixo da tabela de regiões | Vazio ao lado do gráfico (diferença de 231px) | ok | carregando:sim(skeleton); vazio:sim (orienta); erro:parcial, regiões e empresas não; sucesso:sim(toast) | E017, E029, E105, E119, E122, E125, E143, E145 | 4 |
| `/admin/disaster-recovery` | painel · trabalho | 5 | Tabela de serviços e dois botões cheios | O serviço vencido ou fora da meta | ok; tabelas rolam dentro do card | 8 linhas; ok | 13 linhas; ok | ok | carregando:sim(skeleton); vazio:sim (manda usar tabela do banco); erro:parcial; sucesso:parcial | E066, E119, E122, E125 | 5 |
| `/admin/rate-limits` | configuração · trabalho | 5 | Botão Novo limite e títulos de card de 22px | O limite de cada endpoint | KPIs empilhados; 1ª linha em y=908 | 1 linha visível; 1ª em y=472 | 6 linhas; ok | ok | carregando:sim(spinner); vazio:sim (orienta); erro:parcial, só nos registros; sucesso:sim(toast) | E119, E122, E143 | 7 |
| `/admin/edge-functions` | painel · trabalho | 3 | Dois gráficos de 345px com o mesmo dado | A função com erro ou lenta | Padding dobrado; 1ª linha em y=1542 | 0 linhas; 1ª em y=815 | 4 linhas visíveis | Linhas de grade muito claras no gráfico | carregando:sim(spinner em tela cheia); vazio:não; erro:não; sucesso:não se aplica | E017, E048, E066, E119, E122, E125, E145 | 4 |
| `/admin/ice-diagnostics` | painel · trabalho | 4 | Título e um card sem conteúdo | O resultado do teste de cada servidor | Card vazio; 54% da tela livre | 63% da tela livre sem mensagem | 74% da tela livre sem mensagem | ok | carregando:sim(spinner); vazio:não; erro:só toast em inglês; sucesso:sim | E122, E125 | 1 |
| `/admin/integrations-health` | painel · trabalho | 4 | Selos verdes e 25 caixinhas de número | O canal com problema | Cards Slack passam 87px da tela | Vaga aberta na grade; 4044px de altura | Card de Uptime quase todo vazio ao lado do MTTR | ok | carregando:sim(skeleton); vazio:sim (orienta em parte); erro:não; sucesso:sim(toast) | E029, E119, E122, E143 | 6 |
| `/admin/message-templates` | lista · trabalho | 6 | Botão Novo modelo | Os modelos e o canal de cada um | Coluna de ações fora da tela, com rolagem | 4 linhas; 1ª em y=422 | 9 linhas; ok | ok | carregando:sim(spinner); vazio:sim (orienta); erro:sim(com tentar novamente); sucesso:sim(toast) | E122, E143 | 5 |
| `/admin/retention` | configuração · trabalho | 6 | Selos vermelhos Sem política | O prazo de cada tipo de dado | Ação Definir some para fora da tabela | 3 de 6 linhas; 1ª em y=483 | ok; 6 linhas | ok | carregando:sim(spinner); vazio:não se aplica; erro:sim(com tentar novamente); sucesso:sim(toast) | E122, E137, E143 | 2 |
| `/admin/screen-capture-privacy` | configuração · trabalho | 6 | Os 3 cards de estado | Se a proteção está ligada e o interruptor | ok | ok; cabe na tela | 35% vazio; interruptor longe do rótulo | ok | carregando:sim(spinner); vazio:não se aplica; erro:não; sucesso:sim(toast sem acento) | E066, E119, E122, E143 | 3 |

## 7. Cobertura

### Rotas

**116 de 116 telas auditadas**, mais 5 redirecionamentos que não têm tela própria. A ficha de cada uma está na seção 6; aqui, o que foi feito.

| Rota | Arquivo | Auditada | Print em 375, 1366 e 1920 | Conteúdo extremo e vazio |
|---|---|---|---|---|
| `/auth` | `src/pages/Auth.tsx` | sim | sim | sim |
| `/forgot-password` | `src/pages/ForgotPasswordPage.tsx` | sim | sim | sim |
| `/reset-password` | `src/pages/ResetPasswordPage.tsx` | sim | sim | sim |
| `/verify-report` | `src/pages/VerifyReportPage.tsx` | sim | sim | sim |
| `/monitoring-policies` | `src/pages/MonitoringPoliciesPage.tsx` | sim | sim | sim |
| 404 | `src/pages/NotFoundPage.tsx` | sim | sim | sim |
| `/dashboard` | `src/pages/DashboardPage.tsx` | sim | sim | sim |
| `/help` | `src/pages/HelpPage.tsx` | sim | sim | sim |
| `/docs/api` | `src/pages/ApiDocsPage.tsx` | sim | sim | sim |
| `/agents/onboarding` | `src/pages/AgentOnboardingPage.tsx` | sim | sim | sim |
| `/export` | `src/pages/DataExportPage.tsx` | sim | sim | sim |
| `/dev/chart-simulation` | `src/pages/dev/ChartSimulationPage.tsx` | sim | NÃO VERIFICADO VISUALMENTE (só código) | não |
| `/dev/verify-simulator` | `src/pages/dev/VerifyReportSimulatorPage.tsx` | sim | NÃO VERIFICADO VISUALMENTE (só código) | não |
| `/dev/live-view-simulator` | `src/pages/dev/LiveViewSimulatorPage.tsx` | sim | NÃO VERIFICADO VISUALMENTE (só código) | não |
| `/employees` | `src/pages/EmployeesPage.tsx` | sim | sim | sim |
| `/employees/:id` | `src/pages/EmployeeDetailPage.tsx` | sim | sim | sim |
| `/employees/new` | `src/pages/EmployeeCreatePage.tsx` | sim | sim | sim |
| `/admin/users` | `src/pages/UsersPage.tsx` | sim | sim | sim |
| `/admin/users/:id` | `src/pages/UserDetailPage.tsx` | sim | sim | sim |
| `/admin/users/invite` | `src/pages/InviteUserPage.tsx` | sim | sim | sim |
| `/admin/roles` | `src/pages/RolesPage.tsx` | sim | sim | sim |
| `/admin/teams` | `src/pages/TeamsPage.tsx` | sim | sim | sim |
| `/admin/teams/:id` | `src/pages/TeamDetailPage.tsx` | sim | sim | sim |
| `/admin/departments` | `src/pages/DepartmentsPage.tsx` | sim | sim | sim |
| `/admin/departments/:id` | `src/pages/DepartmentDetailPage.tsx` | sim | sim | sim |
| `/organization/chart` | `src/pages/OrgChartPage.tsx` | sim | sim | sim |
| `/gamification` | `src/pages/GamificationPage.tsx` | sim | sim | sim |
| `/activities` | `src/pages/ActivitiesPage.tsx` | sim | sim | sim |
| `/activities/:id` | `src/pages/ActivityDetailPage.tsx` | sim | sim | sim |
| `/activities/timeline` | `src/pages/ActivityTimelinePage.tsx` | sim | sim | sim |
| `/monitoring` | `src/pages/MonitoringPage.tsx` | sim | sim | sim |
| `/screenshots` | `src/pages/ScreenshotsPage.tsx` | sim | sim | sim |
| `/screenshots/:id` | `src/pages/ScreenshotDetailPage.tsx` | sim | sim | sim |
| `/devices` | `src/pages/DevicesPage.tsx` | sim | sim | sim |
| `/agents/:agentId/live` | `src/pages/LiveViewPage.tsx` | sim | sim | sim |
| `/internet-access` | `src/pages/InternetAccessPage.tsx` | sim | sim | sim |
| `/admin/session-recordings` | `src/pages/admin/SessionRecordingsPage.tsx` | sim | sim | sim |
| `/admin/file-transfers` | `src/pages/admin/FileTransfersPage.tsx` | sim | sim | sim |
| `/admin/live-view-report` | `src/pages/admin/LiveViewReportPage.tsx` | sim | sim | sim |
| `/admin/mobile-monitoring` | `src/pages/admin/MobileMonitoringPage.tsx` | sim | sim | sim |
| `/alerts` | `src/pages/AlertsPage.tsx` | sim | sim | sim |
| `/alerts/:id` | `src/pages/AlertDetailPage.tsx` | sim | sim | sim |
| `/violations` | `src/pages/ViolationsPage.tsx` | sim | sim | sim |
| `/violations/:id` | `src/pages/ViolationDetailPage.tsx` | sim | sim | sim |
| `/admin/violation-rules` | `src/pages/admin/ViolationRulesPage.tsx` | sim | sim | sim |
| `/admin/policy-exemptions` | `src/pages/admin/PolicyExemptionsPage.tsx` | sim | sim | sim |
| `/admin/monitoring-policies` | `src/pages/admin/MonitoringPoliciesPage.tsx` | sim | sim | sim |
| `/admin/acknowledgment-report` | `src/pages/admin/AcknowledgmentReportPage.tsx` | sim | sim | sim |
| `/admin/dispute-metrics` | `src/pages/admin/DisputeMetricsPage.tsx` | sim | sim | sim |
| `/admin/dispute-escalation-audit` | `src/pages/admin/DisputeEscalationAuditPage.tsx` | sim | sim | sim |
| `/compliance` | `src/pages/CompliancePage.tsx` | sim | sim | sim |
| `/admin/compliance-frameworks` | `src/pages/admin/ComplianceFrameworksPage.tsx` | sim | sim | sim |
| `/admin/dsar` | `src/pages/admin/DsarRequestsPage.tsx` | sim | sim | sim |
| `/time-clock` | `src/pages/TimeClockPage.tsx` | sim | sim | sim |
| `/timesheets` | `src/pages/TimesheetsPage.tsx` | sim | sim | sim |
| `/attendance` | `src/pages/AttendancePage.tsx` | sim | sim | sim |
| `/hours-tracking` | `src/pages/HoursTrackingPage.tsx` | sim | sim | sim |
| `/work-schedules` | `src/pages/WorkSchedulesPage.tsx` | sim | sim | sim |
| `/projects` | `src/pages/ProjectsPage.tsx` | sim | sim | sim |
| `/calendar` | `src/pages/CalendarPage.tsx` | sim | sim | sim |
| `/geofencing` | `src/pages/GeofencingPage.tsx` | sim | sim | sim |
| `/geofencing/alerts` | `src/pages/GeofenceViolationsPage.tsx` | sim | sim | sim |
| `/admin/focus-time` | `src/pages/admin/FocusTimePage.tsx` | sim | sim | sim |
| `/analytics` | `src/pages/AnalyticsPage.tsx` | sim | sim | sim |
| `/analytics/productivity` | `src/pages/AnalyticsProductivityPage.tsx` | sim | sim | sim |
| `/analytics/applications` | `src/pages/AnalyticsApplicationsPage.tsx` | sim | sim | sim |
| `/analytics/trends` | `src/pages/AnalyticsTrendsPage.tsx` | sim | sim | sim |
| `/reports` | `src/pages/ReportsPage.tsx` | sim | sim | sim |
| `/reports/:id` | `src/pages/ReportDetailPage.tsx` | sim | sim | sim |
| `/reports/custom` | `src/pages/CustomReportsPage.tsx` | sim | sim | sim |
| `/reports/metrics` | `src/pages/CustomMetricsPage.tsx` | sim | sim | sim |
| `/reports/scheduled` | `src/pages/ScheduledReportsPage.tsx` | sim | sim | sim |
| `/ai-analysis` | `src/pages/AIAnalysisPage.tsx` | sim | sim | sim |
| `/ai/recommendations` | `src/pages/SmartRecommendationsPage.tsx` | sim | sim | sim |
| `/ai/trends` | `src/pages/TrendForecastPage.tsx` | sim | sim | sim |
| `/admin/benchmarking` | `src/pages/admin/BenchmarkingPage.tsx` | sim | sim | sim |
| `/admin/process-mining` | `src/pages/admin/ProcessMiningPage.tsx` | sim | sim | sim |
| `/admin/dlp/policies` | `src/pages/admin/DLPPoliciesPage.tsx` | sim | sim | sim |
| `/admin/dlp/incidents` | `src/pages/admin/DLPIncidentsPage.tsx` | sim | sim | sim |
| `/admin/dlp/redactions` | `src/pages/admin/DLPRedactionLogPage.tsx` | sim | sim | sim |
| `/admin/dlp/keywords` | `src/pages/admin/SensitiveKeywordsPage.tsx` | sim | sim | sim |
| `/admin/dlp/fingerprints` | `src/pages/admin/DlpFingerprintsPage.tsx` | sim | sim | sim |
| `/admin/keystrokes` | `src/pages/admin/KeystrokeDetailsPage.tsx` | sim | sim | sim |
| `/admin/siem` | `src/pages/admin/SIEMPage.tsx` | sim | sim | sim |
| `/admin/mitre` | `src/pages/admin/MitreMappingPage.tsx` | sim | sim | sim |
| `/admin/ueba` | `src/pages/admin/ueba/UEBADashboardPage.tsx` | sim | sim | sim |
| `/admin/ueba/settings` | `src/pages/admin/ueba/UEBASettingsPage.tsx` | sim | sim | sim |
| `/admin/ueba/:employeeId` | `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx` | sim | sim | sim |
| `/admin/forensics` | `src/pages/admin/ForensicsPage.tsx` | sim | sim | sim |
| `/admin/security` | `src/pages/AdminSecurityPage.tsx` | sim | sim | sim |
| `/admin/audit` | `src/pages/AuditLogPage.tsx` | sim | sim | sim |
| `/settings` | `src/pages/Settings.tsx` | sim | sim | sim |
| `/settings/profile` | `src/pages/ProfileSettingsPage.tsx` | sim | sim | sim |
| `/settings/security` | `src/pages/SecuritySettingsPage.tsx` | sim | sim | sim |
| `/settings/notifications` | `src/pages/NotificationSettingsPage.tsx` | sim | sim | sim |
| `/settings/integrations` | `src/pages/IntegrationSettingsPage.tsx` | sim | sim | sim |
| `/settings/billing` | `src/pages/BillingSettingsPage.tsx` | sim | sim | sim |
| `/settings/api` | `src/pages/ApiKeysPage.tsx` | sim | sim | sim |
| `/integrations` | `src/pages/IntegrationsPage.tsx` | sim | sim | sim |
| `/integrations/webhooks` | `src/pages/WebhooksPage.tsx` | sim | sim | sim |
| `/integrations/whatsapp` | `src/pages/WhatsAppIntegrationPage.tsx` | sim | sim | sim |
| `/admin/sso` | `src/pages/admin/SsoSettingsPage.tsx` | sim | sim | sim |
| `/admin/app-config` | `src/pages/admin/AppConfigPage.tsx` | sim | sim | sim |
| `/admin/feature-flags` | `src/pages/admin/FeatureFlagsPage.tsx` | sim | sim | sim |
| `/admin/plan-requests` | `src/pages/admin/PlanRequestsPage.tsx` | sim | sim | sim |
| `/admin/telemetria` | `src/pages/AdminTelemetriaPage.tsx` | sim | sim | sim |
| `/admin/fontes-sincronizacao` | `src/pages/FontesSincronizacaoPage.tsx` | sim | sim | sim |
| `/admin/finops` | `src/pages/admin/FinopsPage.tsx` | sim | sim | sim |
| `/admin/disaster-recovery` | `src/pages/admin/DisasterRecoveryPage.tsx` | sim | sim | sim |
| `/admin/rate-limits` | `src/pages/admin/RateLimitDashboardPage.tsx` | sim | sim | sim |
| `/admin/edge-functions` | `src/pages/admin/EdgeFunctionDashboard.tsx` | sim | sim | sim |
| `/admin/ice-diagnostics` | `src/pages/admin/IceDiagnosticsPage.tsx` | sim | sim | sim |
| `/admin/integrations-health` | `src/pages/admin/IntegrationsHealthPage.tsx` | sim | sim | sim |
| `/admin/message-templates` | `src/pages/admin/MessageTemplatesPage.tsx` | sim | sim | sim |
| `/admin/retention` | `src/pages/admin/RetentionPoliciesPage.tsx` | sim | sim | sim |
| `/admin/screen-capture-privacy` | `src/pages/admin/ScreenCapturePrivacyPage.tsx` | sim | sim | sim |

### Componentes compartilhados

**233 de 233 auditados** (tudo em `src/components` mais o layout principal). "Usos" = arquivos que importam.

| Componente | Auditado | Usos | O que foi visto |
|---|---|---|---|
| `src/components/AIInsightsPanel.tsx` | sim | 1 | carrega só com giro; ícones com margem extra nos botões |
| `src/components/ActivityChart.tsx` | sim | 1 | dica de gráfico própria; usar ChartTooltip |
| `src/components/ActivityFilters.tsx` | sim | 1 | textos em inglês (Employee, Start Date, Last 7 days) |
| `src/components/ActivityTable.tsx` | sim | 1 | cabeçalhos em inglês; duração alinhada à esquerda |
| `src/components/ActivityTimeline.tsx` | sim | 1 | frases sem acento; diz "colaborador" |
| `src/components/AddApplicationDialog.tsx` | sim | 1 | janela sem rolagem em tela baixa |
| `src/components/AlertFilters.tsx` | sim | 1 | filtros em inglês (All Severities, Acknowledged) |
| `src/components/AlertList.tsx` | sim | 1 | botão, etiqueta e data em inglês; severidade crua |
| `src/components/AlertSettingsPanel.tsx` | sim | 1 | X de remover e-mail feito à mão, sem foco e pequeno |
| `src/components/AnomalyDetectionPanel.tsx` | sim | 1 | data sem pt-BR; carrega só com giro |
| `src/components/AppSidebar.tsx` | sim | 3 | textos menores que 12 px; dois botões crus |
| `src/components/ApplicationBreakdown.tsx` | sim | 1 | título "Applications" em inglês e 22 px |
| `src/components/ApplicationRuleRow.tsx` | sim | 1 | botões de ícone sem nome (G15); texto grande demais |
| `src/components/BehaviorPatternsPanel.tsx` | sim | 1 | carrega só com giro; ícones com margem extra |
| `src/components/BlockedIPsPanel.tsx` | sim | 1 | busca montada à mão; título em 22 px |
| `src/components/BurnoutCard.tsx` | sim | 1 | ok |
| `src/components/Cards/StatsCard.tsx` | sim | 0 | duplicata do StatCard, sem uso; apagar |
| `src/components/CommandPalette.tsx` | sim | 1 | ok |
| `src/components/DashboardCustomizer.tsx` | sim | 1 | painel de 400 px não cabe no celular de 375 |
| `src/components/DashboardSkeleton.tsx` | sim | 1 | duplicata parcial; esqueletos de página sem uso |
| `src/components/DateRangePicker.tsx` | sim | 1 | ícone com margem extra no botão |
| `src/components/EditApplicationDialog.tsx` | sim | 1 | janela sem rolagem em tela baixa |
| `src/components/EmployeeEditDialog.tsx` | sim | 1 | duas colunas fixas no celular; sem rolagem |
| `src/components/EmployeeHeader.tsx` | sim | 1 | corta no celular; status cru; exclusão por confirm() |
| `src/components/EmployeeViolationsRanking.tsx` | sim | 1 | cores fora do tema; título em 22 px |
| `src/components/EmptyState.tsx` | sim | 15 | duplicata de EmptyStates.tsx; migrar e apagar |
| `src/components/EmptyStates.tsx` | sim | 20 | é o que fica; variações Offline, Table e ComingSoon sem uso |
| `src/components/Header.tsx` | sim | 3 | textos de 10 px; ações do topo já em G01 |
| `src/components/HealthMonitor.tsx` | sim | 1 | ok (sem interface) |
| `src/components/KeyboardShortcutsDialog.tsx` | sim | 1 | textos menores que 12 px |
| `src/components/KeyboardShortcutsProvider.tsx` | sim | 1 | ok (sem interface) |
| `src/components/KeystrokeActivityCard.tsx` | sim | 1 | número sem pt-BR; cor fora do tema; título 22 px |
| `src/components/LanguageSwitcher.tsx` | sim | 1 | ok |
| `src/components/LiveViewCard.tsx` | sim | 1 | botão de ampliar só aparece no hover; "Live View" em inglês |
| `src/components/MFAEnroll.tsx` | sim | 2 | ícones com margem extra; título em 22 px |
| `src/components/MFASettings.tsx` | sim | 2 | ícones com margem extra; título em 22 px |
| `src/components/MFAVerify.tsx` | sim | 1 | ícones com margem extra; título em 22 px |
| `src/components/MobileDevicesMap.tsx` | sim | 1 | "localizacao" sem acento |
| `src/components/MonitoringNotice.tsx` | sim | 2 | cores fora do tema, claras demais; aviso cobre menu do celular |
| `src/components/NetworkStatusBanner.tsx` | sim | 1 | ok; repete ConnectionStatus de PWAInstallPrompt, sem uso |
| `src/components/OcrTelemetriaCard.tsx` | sim | 1 | barra de progresso ignora a altura pedida |
| `src/components/PWAInstallPrompt.tsx` | sim | 1 | aviso cobre o menu inferior no celular |
| `src/components/PageHeader.tsx` | sim | 1 | reexport do PageHeader canônico; apagar |
| `src/components/PageTransition.tsx` | sim | 8 | ok |
| `src/components/PolicyAcknowledgmentDialog.tsx` | sim | 2 | ok |
| `src/components/PolicyGate.tsx` | sim | 1 | giro de carregamento próprio; cores fora do tema |
| `src/components/PolicyToggle.tsx` | sim | 1 | ok |
| `src/components/ProductivityCard.tsx` | sim | 1 | cores fora do tema; barra ignora altura; título 22 px |
| `src/components/SavedFiltersBar.tsx` | sim | 1 | rótulo sem vínculo com o campo; ícones com margem |
| `src/components/ScreenCapturesCard.tsx` | sim | 1 | textos de 10 px, cores fora do tema, ação só no hover |
| `src/components/ScrollToTop.tsx` | sim | 1 | ok (sem interface) |
| `src/components/ScrollToTopButton.tsx` | sim | 1 | animação de 300 ms; no mais ok |
| `src/components/ServiceWorkerUpdateNotice.tsx` | sim | 1 | sem acento; botão cru; cobre menu do celular |
| `src/components/SettingsAuditLog.tsx` | sim | 1 | linha clicável em botão cru sem foco visível |
| `src/components/Skeleton.tsx` | sim | 19 | duplicata de ui/skeleton.tsx; migrar e apagar |
| `src/components/StatCard.tsx` | sim | 5 | é o que fica; arredonda decimal, anima 1.200 ms, parece clicável |
| `src/components/ViolationActionsTimeline.tsx` | sim | 1 | ícones com margem extra nos botões |
| `src/components/ViolationCommentsPanel.tsx` | sim | 1 | cores fora do tema |
| `src/components/ViolationsByEmployeeChart.tsx` | sim | 1 | dica de gráfico e cores próprias; eixo pequeno |
| `src/components/ViolationsBySeverityChart.tsx` | sim | 1 | dica de gráfico própria |
| `src/components/ViolationsByTypeChart.tsx` | sim | 1 | dica de gráfico própria |
| `src/components/ViolationsDrilldownDialog.tsx` | sim | 3 | cabeçalho fixo não gruda; diz "colaborador" |
| `src/components/ViolationsTrendChart.tsx` | sim | 1 | dica de gráfico própria |
| `src/components/VirtualList.tsx` | sim | 1 | sem função de lista ou tabela para leitor de tela |
| `src/components/VirtualizedTable.tsx` | sim | 1 | tabela feita de div; linha clicável sem teclado |
| `src/components/WelcomeBanner.tsx` | sim | 1 | ok |
| `src/components/admin/ChaosCoverageCard.tsx` | sim | 1 | título do cartão em 22 px (G03) |
| `src/components/admin/SlackDlqCard.tsx` | sim | 2 | descarta mensagem por confirm(); severidade crua |
| `src/components/admin/SlackFallbackHistoryCard.tsx` | sim | 2 | título do cartão em 22 px (G03) |
| `src/components/admin/SlackFallbackSettingsCard.tsx` | sim | 2 | X de remover feito à mão, sem foco visível |
| `src/components/admin/SlackIntegrationsCard.tsx` | sim | 2 | "Limite" aparece vazio; remove por confirm() |
| `src/components/admin/SlackUptimeHistoryCard.tsx` | sim | 2 | eixos menores que 12 px; dica própria |
| `src/components/admin/SlackWebhookMttrCard.tsx` | sim | 2 | tabela crua; números à esquerda |
| `src/components/admin/telemetry/TelemetryCharts.tsx` | sim | 1 | eixos menores que 12 px; dica própria |
| `src/components/analytics/ProductivityComparison.tsx` | sim | 1 | diz "colaborador" |
| `src/components/audit/AuditTrailPanel.tsx` | sim | 1 | tabela, busca e botão feitos à mão |
| `src/components/auth/PasswordResetApprovalPanel.tsx` | sim | 2 | 14 linhas com cores fora do tema; busca à mão |
| `src/components/auth/PasswordResetRequestForm.tsx` | sim | 2 | cores fora do tema; ícones com margem extra |
| `src/components/auth/PasswordStrengthChecker.tsx` | sim | 3 | 10 linhas com cores fora do tema |
| `src/components/auth/SsoLoginButton.tsx` | sim | 1 | ícone com margem extra no botão |
| `src/components/charts/BaseAreaChart.tsx` | sim | 1 | sequência de cores própria, fora do tema |
| `src/components/charts/BaseBarChart.tsx` | sim | 1 | primeira cor é vermelha; sequência própria |
| `src/components/charts/BaseDonutChart.tsx` | sim | 1 | primeira cor é vermelha; sequência própria |
| `src/components/charts/BaseHeatmap.tsx` | sim | 1 | sem uso; cores fixas; apagar |
| `src/components/charts/BaseLineChart.tsx` | sim | 1 | sequência de cores própria, fora do tema |
| `src/components/charts/BasePieChart.tsx` | sim | 1 | sem uso; apagar |
| `src/components/charts/BaseRadarChart.tsx` | sim | 1 | sem uso; apagar |
| `src/components/charts/BaseScatterChart.tsx` | sim | 1 | sem uso; apagar |
| `src/components/charts/ChartEmptyState.tsx` | sim | 9 | ok; vazio próprio de gráfico |
| `src/components/charts/ChartTooltip.tsx` | sim | 10 | ok; é o que fica |
| `src/components/charts/Sparkline.tsx` | sim | 3 | ok; é o que fica |
| `src/components/compliance/DeleteSubjectDataDialog.tsx` | sim | 1 | avisos sem acento em ação irreversível |
| `src/components/compliance/MyDsarRequestsCard.tsx` | sim | 1 | texto menor que 12 px; ícones com margem extra |
| `src/components/dashboard/AIInsights.tsx` | sim | 1 | diz "colaboradores" |
| `src/components/dashboard/DashboardOperationalWidgets.tsx` | sim | 1 | não passa a ação do X das notificações |
| `src/components/dashboard/DashboardSkeleton.tsx` | sim | 0 | duplicata, só usada em teste; apagar |
| `src/components/dashboard/NotificationsWidget.tsx` | sim | 1 | X não faz nada e não tem nome |
| `src/components/dashboard/PresentationMode.tsx` | sim | 1 | camada z-[100] fora da escala |
| `src/components/dashboard/QuickTasksWidget.tsx` | sim | 1 | excluir tarefa só aparece no hover |
| `src/components/dashboard/SecurityPostureCard.tsx` | sim | 1 | "Reda??es" e "S? alerta" na tela; textos de 10 px |
| `src/components/dashboard/SystemStatusWidget.tsx` | sim | 1 | cores fora do tema; título em 22 px |
| `src/components/dashboard/TopApplicationsCard.tsx` | sim | 1 | ok |
| `src/components/dashboard/UpcomingEventsWidget.tsx` | sim | 1 | ícone de mapa para prazo em dias; título 22 px |
| `src/components/dashboard/chart/ChartControls.tsx` | sim | 1 | ok |
| `src/components/dashboard/chart/ChartLegend.tsx` | sim | 1 | ok |
| `src/components/dashboard/chart/ChartTypeSwitcher.tsx` | sim | 2 | ok |
| `src/components/dashboard/chart/ChartWrapper.tsx` | sim | 1 | giro de carregamento próprio, sem texto acessível |
| `src/components/dashboard/heatmaps.tsx` | sim | 1 | escala de cores fora do tema; textos de 10 px |
| `src/components/disputes/DisputeSlaAlertsCard.tsx` | sim | 1 | ok |
| `src/components/disputes/SlaAlertsBadge.tsx` | sim | 1 | texto menor que 12 px |
| `src/components/employees/DeviceAssignDialog.tsx` | sim | 2 | largura própria (425 px); sem rolagem |
| `src/components/employees/EmployeeFilters.tsx` | sim | 2 | busca montada à mão, lupa escondida |
| `src/components/employees/EmployeeFormDialog.tsx` | sim | 2 | duas colunas fixas no celular; sem rolagem |
| `src/components/employees/EmployeeStatsCards.tsx` | sim | 2 | duplicata do StatCard |
| `src/components/employees/EmployeeStatsPanel.tsx` | sim | 1 | média de horas arredondada pelo StatCard |
| `src/components/employees/EmployeeTable.tsx` | sim | 2 | depende de VirtualizedTable sem teclado |
| `src/components/employees/EmployeeViolationsTab.tsx` | sim | 1 | diz "colaborador" |
| `src/components/employees/ForensicTimelineTab.tsx` | sim | 1 | textos menores que 12 px; diz "colaborador" |
| `src/components/exports/XlsxExportButton.tsx` | sim | 5 | vão de 16 px entre ícone e texto |
| `src/components/file-transfers/FileTransferCharts.tsx` | sim | 1 | dica de gráfico própria; diz "colaborador" |
| `src/components/file-transfers/FileTransferTable.tsx` | sim | 1 | tamanho alinhado à esquerda |
| `src/components/forms/index.tsx` | sim | 0 | sem uso; duplica ui/form.tsx; apagar |
| `src/components/gamification/EmployeeGamificationPanel.tsx` | sim | 1 | ok |
| `src/components/geofence/GeofenceDashboard.tsx` | sim | 1 | diz "colaborador" |
| `src/components/geofence/GeofenceEventsPanel.tsx` | sim | 1 | ok |
| `src/components/geofence/GeofenceOccupancyMap.tsx` | sim | 1 | frases sem acento |
| `src/components/geofence/GeofencePositionCheck.tsx` | sim | 1 | cor fora do tema; ícones com margem extra |
| `src/components/geofence/PolygonUpload.tsx` | sim | 1 | área de texto crua; janela sem rolagem |
| `src/components/layout/BottomNav.tsx` | sim | 2 | classe safe-area-bottom não existe; texto de 10 px |
| `src/components/layout/Breadcrumbs.tsx` | sim | 2 | diz "Colaboradores"; trechos em inglês (G13) |
| `src/components/layout/PageHeader.tsx` | sim | 70 | é o que fica; font-bold e entrada de 500 ms |
| `src/components/layout/PageLayout.tsx` | sim | 13 | título próprio md:text-3xl e padding somado (G09) |
| `src/components/layout/RouteErrorBoundary.tsx` | sim | 1 | ok |
| `src/components/map/OsmMap.tsx` | sim | 3 | "localizacao" sem acento; textos e cores fora do padrão |
| `src/components/navigation/BackButton.tsx` | sim | 1 | dica do atalho em 10 px |
| `src/components/onboarding/OnboardingChecklist.tsx` | sim | 1 | diz "colaboradores"; título em 22 px |
| `src/components/productivity/AppCategoryManager.tsx` | sim | 1 | título do cartão em 22 px (G03) |
| `src/components/productivity/ProductivityCategoryDonut.tsx` | sim | 1 | título do cartão em 22 px (G03) |
| `src/components/productivity/ProductivityScoreCard.tsx` | sim | 1 | barra de progresso ignora a altura pedida |
| `src/components/productivity/WeeklyInsightsCard.tsx` | sim | 1 | texto menor que 12 px |
| `src/components/productivity/WeeklyRankingCard.tsx` | sim | 1 | barra ignora altura; texto menor que 12 px |
| `src/components/productivity/WeeklyTrendCard.tsx` | sim | 1 | ok |
| `src/components/recordings/RecordingEventTimeline.tsx` | sim | 1 | ok |
| `src/components/recordings/RecordingPlayer.tsx` | sim | 1 | ok |
| `src/components/recordings/RecordingSessionList.tsx` | sim | 1 | ok |
| `src/components/recordings/RecordingStorageCostCard.tsx` | sim | 2 | dica de gráfico própria; título em 22 px |
| `src/components/reports/ReportRunsPanel.tsx` | sim | 1 | altura de botão forçada (h-9); título em 22 px |
| `src/components/security/ChangePasswordForm.tsx` | sim | 1 | ícones com margem extra; título em 22 px |
| `src/components/security/ColorBlindModePanel.tsx` | sim | 1 | textos sem acento |
| `src/components/security/GeoBlockingManager.tsx` | sim | 1 | largura da lista inválida no Tailwind 4; busca à mão |
| `src/components/security/IPWhitelistManager.tsx` | sim | 1 | cabeçalho fixo não gruda; borda de erro à mão |
| `src/components/security/KnownDevicesPanel.tsx` | sim | 1 | ícones com margem extra nos botões |
| `src/components/security/MFAPhoneEnroll.tsx` | sim | 1 | ícones com margem extra nos botões |
| `src/components/security/MFAStatusTab.tsx` | sim | 1 | ícone com margem extra no botão |
| `src/components/security/NotificationSettings.tsx` | sim | 1 | ícone com margem extra no botão |
| `src/components/security/ReauthDialog.tsx` | sim | 1 | giro com margem extra; usar loading do Button |
| `src/components/security/SecurityAlertsTab.tsx` | sim | 1 | diz "colaborador" |
| `src/components/security/SecurityBadge.tsx` | sim | 1 | ok |
| `src/components/security/SecurityPostureCard.tsx` | sim | 1 | nome igual ao do Dashboard; cores fora do tema |
| `src/components/security/SecurityScoreCard.tsx` | sim | 1 | cartão de número próprio; barra ignora altura |
| `src/components/security/SessionDevicesPanel.tsx` | sim | 1 | frases sem acento |
| `src/components/security/SessionHistoryTab.tsx` | sim | 1 | ok |
| `src/components/security/SessionTimeoutWarning.tsx` | sim | 1 | ok |
| `src/components/security/UnifiedMFAPanel.tsx` | sim | 1 | ícone com margem extra no botão |
| `src/components/security/UnifiedSecurityPanel.tsx` | sim | 1 | nove abas apertadas em uma linha |
| `src/components/security/WebAuthnSettings.tsx` | sim | 1 | vermelho de exclusão repetido à mão |
| `src/components/settings/BrowserPushCard.tsx` | sim | 2 | ícones com margem extra; título em 22 px |
| `src/components/skeletons/SettingsSkeleton.tsx` | sim | 1 | desenha menu duplo e derruba Configurações ao carregar |
| `src/components/skeletons/SkeletonPageLayout.tsx` | sim | 1 | repete menu e cabeçalho do layout; apagar |
| `src/components/timeline/DailyJourneyTimeline.tsx` | sim | 3 | texto menor que 12 px; título em 22 px |
| `src/components/timeline/ScreenshotViewerDialog.tsx` | sim | 1 | ok |
| `src/components/timeline/TeamComparisonCard.tsx` | sim | 1 | diz "colaborador" |
| `src/components/ueba/RiskScoreBadge.tsx` | sim | 2 | dica "Risk:" em inglês |
| `src/components/ui/DataState.tsx` | sim | 1 | DataEmpty é a quarta versão do estado vazio |
| `src/components/ui/DatePicker.tsx` | sim | 2 | repete ui/calendar.tsx em vez de usá-lo |
| `src/components/ui/EmptyState.tsx` | sim | 2 | duplicata de EmptyStates.tsx; migrar e apagar |
| `src/components/ui/ErrorFallback.tsx` | sim | 1 | sem uso e sem acento; apagar |
| `src/components/ui/Feedback.tsx` | sim | 1 | cores fora do tema; quase tudo sem uso |
| `src/components/ui/Headers.tsx` | sim | 1 | repete PageHeader, Breadcrumb, CardHeader e Divider; apagar |
| `src/components/ui/ImageGallery.tsx` | sim | 2 | colunas fixas no celular |
| `src/components/ui/Lightbox.tsx` | sim | 2 | botões sem nome e dois X de fechar |
| `src/components/ui/LoadingSpinner.tsx` | sim | 5 | é o que fica; tela de marca em font-black itálico |
| `src/components/ui/LoadingStates.tsx` | sim | 2 | quase tudo sem uso; só Spinner importado |
| `src/components/ui/PullToRefresh.tsx` | sim | 1 | ok |
| `src/components/ui/RichTextEditor.tsx` | sim | 1 | pede link por prompt(); textos sem acento |
| `src/components/ui/SearchInput.tsx` | sim | 6 | é o que fica; lupa escondida atrás do campo |
| `src/components/ui/SkipLinks.tsx` | sim | 1 | ok |
| `src/components/ui/StaleDataIndicator.tsx` | sim | 1 | ok |
| `src/components/ui/StatCard.tsx` | sim | 1 | adaptador obsoleto do StatCard; apagar |
| `src/components/ui/StatusBadge.tsx` | sim | 1 | texto de 10 px; só o ponto é usado |
| `src/components/ui/TrendIndicators.tsx` | sim | 1 | texto de 10 px; mini gráfico repetido sem uso |
| `src/components/ui/alert-dialog.tsx` | sim | 34 | sem variante vermelha, altura máxima nem rolagem |
| `src/components/ui/alert.tsx` | sim | 22 | "Dismiss" em inglês |
| `src/components/ui/avatar.tsx` | sim | 14 | text-2xs não existe no tema |
| `src/components/ui/badge.tsx` | sim | 159 | text-2xs não existe; hover sem ser clicável |
| `src/components/ui/breadcrumb.tsx` | sim | 2 | rótulos em inglês para leitor de tela |
| `src/components/ui/button.tsx` | sim | 199 | 6 variantes sem uso; alturas fora do padrão; margem extra |
| `src/components/ui/calendar.tsx` | sim | 3 | ok; DatePicker deveria usá-lo |
| `src/components/ui/card.tsx` | sim | 194 | padding por seletor ignora o p-* do conteúdo |
| `src/components/ui/chart.tsx` | sim | 2 | bolinha de cor some; repete ChartTooltip |
| `src/components/ui/checkbox.tsx` | sim | 8 | caixa de 16 px sem área de toque ampliada |
| `src/components/ui/collapsible.tsx` | sim | 3 | ok |
| `src/components/ui/command.tsx` | sim | 3 | ok |
| `src/components/ui/dialog.tsx` | sim | 64 | sem altura máxima nem rolagem; "Close" em inglês |
| `src/components/ui/dropdown-menu.tsx` | sim | 12 | ok |
| `src/components/ui/error-boundary.tsx` | sim | 1 | ok |
| `src/components/ui/form.tsx` | sim | 2 | marca erro, mas os campos não ficam vermelhos |
| `src/components/ui/input.tsx` | sim | 104 | apaga o digitado sem value; variantes sem uso |
| `src/components/ui/label.tsx` | sim | 88 | ok |
| `src/components/ui/pagination.tsx` | sim | 2 | em inglês; links sem teclado; um só uso |
| `src/components/ui/popover.tsx` | sim | 6 | ok |
| `src/components/ui/progress.tsx` | sim | 15 | ignora altura e não informa o valor |
| `src/components/ui/scroll-area.tsx` | sim | 16 | ok |
| `src/components/ui/select.tsx` | sim | 83 | sem estado de erro; foco também no clique |
| `src/components/ui/separator.tsx` | sim | 7 | ok; é o que fica |
| `src/components/ui/sheet.tsx` | sim | 4 | sem rolagem; abre em 500 ms; "Close" em inglês |
| `src/components/ui/skeleton.tsx` | sim | 81 | ok; é o que fica |
| `src/components/ui/slider.tsx` | sim | 2 | ok |
| `src/components/ui/sonner.tsx` | sim | 2 | é o que fica; ignora o tema do app |
| `src/components/ui/switch.tsx` | sim | 34 | ok |
| `src/components/ui/table.tsx` | sim | 47 | linhas altas; cabeçalho não gruda; sem coluna numérica |
| `src/components/ui/tabs.tsx` | sim | 19 | não rola; rótulos se sobrepõem no celular |
| `src/components/ui/textarea.tsx` | sim | 30 | sem estado de erro |
| `src/components/ui/toast.tsx` | sim | 3 | segunda fila de avisos; X escondido e sem nome |
| `src/components/ui/toaster.tsx` | sim | 2 | segunda fila de avisos; migrar para sonner |
| `src/components/ui/toggle.tsx` | sim | 1 | sem uso; apagar |
| `src/components/ui/tooltip.tsx` | sim | 9 | sem Portal: pode ser cortado por área com rolagem |
| `src/components/versions/EntityVersionsPanel.tsx` | sim | 1 | frases sem acento; título em 22 px |
| `src/components/violations/ViolationAcknowledgeDialog.tsx` | sim | 1 | ícone com margem extra no botão |
| `src/components/violations/ViolationDetailDialog.tsx` | sim | 1 | status e tipo crus; diz "colaborador" |
| `src/components/violations/ViolationDisputeDialog.tsx` | sim | 2 | texto menor que 12 px |
| `src/components/violations/ViolationTimelineDialog.tsx` | sim | 2 | status cru; diz "colaborador"; cartão próprio |
| `src/layouts/MainLayout.tsx` | sim | 2 | ok; recolher menu anima 300 ms |

### Estados que faltam por componente

| Componente | Falta |
|---|---|
| Button | loading com asChild; disabled com asChild; largura estável durante loading |
| Input | erro (aria-invalid); focus-visible nos botões internos; mensagem de status ligada por aria |
| Textarea | erro (aria-invalid) |
| SelectTrigger | erro (aria-invalid); focus-visible (usa focus) |
| Tabs | rolagem no celular |
| Dialog | focus-visible no X; rolagem; fechar em pt-BR |
| Sheet | focus-visible no X; rolagem; fechar em pt-BR |
| AlertDialog | ação destrutiva; carregando na ação; rolagem |
| Pagination | disabled real; foco pelo teclado; carregando |
| Table | cabeçalho fixo; linha clicável com foco |
| VirtualizedTable | focus-visible na linha; teclado |
| Progress | valor anunciado (aria-valuenow) |
| Badge removível | nome do botão; focus-visible |
| Toast | X visível sem hover; nome do X |
| StatCard | onClick real para o hover que já existe |
| SearchInput | lupa visível |
| Lightbox | nome dos botões |

## 8. As 10 heurísticas de Nielsen

| Heurística | Situação | Prova | Etapas |
|---|---|---|---|
| 1. Mostrar o que está acontecendo | Fraca | 52 de 101 telas mudas quando a carga falha; reconhecer alerta não dá retorno | E108, E114, E100 |
| 2. Falar a língua de quem usa | Fraca | inglês em Alertas e Atividades; códigos do banco em 34 pontos | E132, E133, E134, E135 |
| 3. Controle e liberdade | Média | Esc fecha 22 de 22 janelas; no celular não há menu fora do Dashboard; Resolver violação não tem Cancelar | E120, E101 |
| 4. Consistência | Média | 17 componentes repetidos; "medium" é azul num lugar e amarelo em outro | E052, E057, E085 |
| 5. Prevenir erro | Fraca | desvincular, remover e desativar em um clique | E036, E104, E117 |
| 6. Reconhecer em vez de lembrar | Média | 47 de 89 itens do menu com nome diferente da tela; botões só com ícone sem nome | E125, E126 |
| 7. Eficiência | Fraca | lista fora da primeira tela em 14 casos; filtro some ao voltar; Ctrl+K funciona | E051, E127, E128 |
| 8. Só o essencial | Média | gráficos antes da lista; título de card do tamanho do título da página | E049, E072 |
| 9. Ajudar a sair do erro | Fraca | aviso só com "Erro"; aviso em dobro ao salvar; uma falha some com o menu | E106, E098 |
| 10. Ajuda | Boa | Central de ajuda, atalhos e passo a passo de instalação existem; faltam acentos | E138 |

## 9. Fora de escopo

81 problemas de regra, dado ou servidor vistos no caminho. Não viraram etapa. Lidos no código; nenhum foi reproduzido em produção.

| Problema | Onde |
|---|---|
| useMetrics engole a falha de cada indicador: só grava no log e a tela mostra 'sem dados' | `src/hooks/useMetrics.ts:34` |
| PDF de produtividade soma todo aplicativo como produtivo e envia improdutivo = 0 | `src/pages/AnalyticsProductivityPage.tsx:197` |
| Barra de progresso de Uso de aplicações usa horas como se fossem porcentagem | `src/pages/AnalyticsApplicationsPage.tsx:72` |
| 'Limpar' dos filtros salvos chama onApplyFilter({}) e a página não zera os filtros | `src/components/SavedFiltersBar.tsx:158` |
| 'Nenhum padrão identificado' aparece junto com 'Analisando…' por faltar !isLoading | `src/components/BehaviorPatternsPanel.tsx:93` |
| Amplitude entre setores pode sair negativa se a consulta não vier ordenada | `src/pages/admin/BenchmarkingPage.tsx:81` |
| Dois cálculos diferentes de score na mesma tela (Tendência semanal × Score de Produtividade) | `src/components/productivity/ProductivityScoreCard.tsx:33` |
| Apagar componentes sem uso (9 arquivos) | `src/components/Cards/StatsCard.tsx:48` |
| Canal realtime com nome fixo quebra se o cabeçalho montar duas vezes | `src/services/notificationService.ts:29` |
| Notificações salva valores padrão por cima da configuração quando a leitura falha | `src/pages/NotificationSettingsPage.tsx:16` |
| Situação de "Chaves de API" e "Integrações" é sempre "Configurado", sem consultar nada | `src/pages/IntegrationSettingsPage.tsx:21` |
| Selo "Ativo (N)" conta todos os registros do tipo, inclusive os desligados | `src/pages/IntegrationsPage.tsx:52` |
| Feature flags não têm efeito em nenhuma tela, segundo o próprio aviso | `src/pages/admin/FeatureFlagsPage.tsx:172` |
| Ajustes globais (manutenção, MFA, limite) não são lidos por nenhuma tela, segundo o próprio aviso | `src/pages/admin/AppConfigPage.tsx:77` |
| Mensagem de erro técnica do servidor vai direto para o usuário | `src/lib/queryClient.ts:258` |
| Gráfico "Requisições por Minuto" desenha a duração em ms (duration_ms), não a contagem | `src/pages/admin/EdgeFunctionDashboard.tsx:127` |
| Tema padrão da empresa (#1890ff/#52c41a) não é o da marca (indigo/roxo) | `src/hooks/useAppConfig.ts:57` |
| Componentes sem uso em produção: Cards/StatsCard + hooks/useCountUp e BasePie/BaseRadar/BaseScatter/BaseHeatmap (só index e testes) | `src/components/charts/index.ts:11` |
| Card "Applications" em inglês na tela de Atividades | `src/components/ApplicationBreakdown.tsx:13` |
| Prazo do pedido LGPD ("2 dia(s)") aparece com ícone de mapa (campo location reaproveitado) | `src/components/dashboard/UpcomingEventsWidget.tsx:33` |
| constants SEVERITY_COLORS só é usado em teste | `src/constants/index.ts:36` |
| Mini gráfico do indicador Alertas usa a série de minutos de atividade, não a de alertas | `src/pages/DashboardPage.tsx:141` |
| Saudação diz "N funcionários ativos agora" pelo cadastro, enquanto "Ativos Agora" conta quem está online (12 contra 0 na mesma tela) | `src/components/WelcomeBanner.tsx:21` |
| Insight "Alta ativação: X% online agora" também usa o cadastro, não a presença online | `src/components/dashboard/AIInsights.tsx:43` |
| Insight cita "média de mercado (78%)", número fixo no código sem fonte | `src/components/dashboard/AIInsights.tsx:60` |
| Queda de alertas aparece com seta para cima e "Aumento de": a direção da seta segue bom/ruim, não o sinal | `src/components/StatCard.tsx:180` |
| Tamanho escolhido em Personalizar é salvo, mas o Dashboard só lê a visibilidade | `src/pages/DashboardPage.tsx:90` |
| Tarefas rápidas copia a lista inicial para o estado local e não acompanha mudança do banco | `src/components/dashboard/QuickTasksWidget.tsx:12` |
| Instalação oferece macOS e Linux, mas o AGENTS.md diz que o agente é só Windows | `src/pages/AgentOnboardingPage.tsx:258` |
| Filtro de status dos Alertas não filtra: a consulta ignora filters.acknowledged | `src/hooks/useAlerts.ts:9` |
| Reconhecer Todos atualiza todas as violações não lidas do banco, não só as listadas | `src/hooks/useAlerts.ts:62` |
| Convite só oferece Usuário e Administrador; Gestor e Analista existem no banco e não podem ser convidados | `src/pages/InviteUserPage.tsx:32` |
| Papel Analyst não está na lista de papéis elevados: no painel ele é tratado como usuário comum | `src/providers/AuthProvider.tsx:20` |
| Ler um aviso no sino já conta como alerta reconhecido: os dois usam o mesmo campo read da violação | `src/hooks/useAlerts.ts:17` |
| Folha de ponto tem o status Rejeitado, mas nenhuma tela permite rejeitar | `src/pages/TimesheetsPage.tsx:19` |
| Monitoramento em tempo real mostra todo mundo Offline e produtividade 0% por valor fixo no código | `src/hooks/useMonitoringPage.ts:47` |
| Produtividade 0 fixa para todos os funcionários, zerando o gráfico por departamento | `src/hooks/useMonitoringPage.ts:56` |
| Link "Abrir trecho da sessão" passa ?session=, mas a tela de gravações ignora o parâmetro | `src/components/file-transfers/FileTransferTable.tsx:166` |
| Linha do tempo envia o id do funcionário no campo employee_name, o que pode zerar o filtro | `src/pages/ActivityTimelinePage.tsx:39` |
| Calendário de 12 meses lê a data em UTC e pode mostrar o dia anterior na dica | `src/components/dashboard/heatmaps.tsx:285` |
| Relatório de visualização remota: data sem fuso vira o dia anterior no Brasil; o período começa um dia antes e exclui o último dia escolhido | `src/pages/admin/LiveViewReportPage.tsx:27` |
| Mapas de calor de Atividades ignoram os filtros da tela | `src/pages/ActivitiesPage.tsx:33` |
| Linha da tabela de atividades não abre o detalhe; /activities/:id só é alcançada pela busca | `src/hooks/useCommandSearch.ts:25` |
| "Volume por canal" conta eventos, não volume | `src/components/file-transfers/FileTransferCharts.tsx:61` |
| Salvar a privacidade após falha de carga pode gravar o padrão (5 min, desligado) por cima da política real | `src/pages/admin/ScreenCapturePrivacyPage.tsx:24` |
| Cor da pizza de severidade segue a posição na lista, não a severidade | `src/components/admin/telemetry/TelemetryCharts.tsx:161` |
| Retenção diz "não aplicada por job" para 4 tipos, mas o comentário do hook (linhas 14-18) cita o data-retention-enforcer | `src/pages/admin/RetentionPoliciesPage.tsx:239` |
| Sem nenhum serviço cadastrado o selo de DR mostra 0/0 como aprovado | `src/pages/admin/DisasterRecoveryPage.tsx:116` |
| Custo de gravações em R$ e custo da página em US$ na mesma tela | `src/pages/admin/FinopsPage.tsx:332` |
| Uptime conta 100% quando não houve nenhum envio | `src/components/admin/SlackUptimeHistoryCard.tsx:95` |
| Jornada do dia mostra a data do dia anterior: data "aaaa-mm-dd" lida como UTC e exibida no fuso local | `src/components/timeline/DailyJourneyTimeline.tsx:49` |
| Contagem de membros das equipes depende de member_count, que o hook nunca calcula: aparece sempre 0 e o gráfico fica vazio (confirmar no banco) | `src/hooks/useTeams.ts:19` |
| Contagem de funcionários por departamento lê employee_count, coluna que não existe segundo comentário do próprio código: sempre 0 | `src/pages/DepartmentsPage.tsx:72` |
| Busca de usuários procura só no nome, embora a lista mostre o e-mail | `src/pages/UsersPage.tsx:38` |
| Organograma põe todas as equipes em "Sem departamento", porque a equipe não tem vínculo lido com departamento | `src/pages/OrgChartPage.tsx:154` |
| Menu do departamento oferece "Editar", mas abre uma ficha só de leitura (updateDepartment não é usado na tela) | `src/pages/DepartmentsPage.tsx:82` |
| Ranking por semana/mês parte dos 20 maiores do acumulado: quem pontuou só no período pode não aparecer | `src/hooks/useGamificationPage.ts:41` |
| Conceder pontos com valor inválido ou acima de 1000 não mostra motivo; o limite só existe no atributo do campo | `src/pages/GamificationPage.tsx:367` |
| Data da presença aparece um dia antes por causa do fuso | `src/pages/AttendancePage.tsx:311` |
| Período da folha aparece um dia antes por causa do fuso | `src/pages/TimesheetsPage.tsx:203` |
| Meta fixa de 8h comparada com a soma de horas de todos os funcionários | `src/pages/HoursTrackingPage.tsx:52` |
| Cor, área restrita e obrigatória existem no formulário de geofence mas o diálogo não oferece | `src/hooks/useGeofencingPage.ts:33` |
| Entrada pode gravar registro duplicado com dois cliques; falta proteção no banco | `src/pages/TimeClockPage.tsx:405` |
| Input ignora defaultValue; qualquer tela que use essa propriedade mostra o campo vazio | `src/components/ui/input.tsx:65` |
| "Dispositivos Ativos" conta só dispositivos com violação | `src/pages/GeofenceViolationsPage.tsx:93` |
| Interruptor "Shadow Mode" não grava nada: fica só na tela e o Salvar não o envia | `src/pages/admin/ueba/UEBASettingsPage.tsx:95` |
| Cards por nível do UEBA contam só os 10 funcionários da lista, não todos | `src/pages/admin/ueba/UEBADashboardPage.tsx:101` |
| Filtro por tipo na auditoria não exclui a outra origem: escolher "Login" ainda traz as 100 alterações de configuração | `src/pages/AuditLogPage.tsx:63` |
| Busca por tipo na auditoria diferencia maiúsculas de minúsculas | `src/pages/AuditLogPage.tsx:85` |
| "Políticas ativas" lista também as desligadas | `src/pages/admin/DLPPoliciesPage.tsx:344` |
| Etiqueta vermelha para todo evento de segurança, inclusive login normal | `src/pages/AuditLogPage.tsx:186` |
| Fingerprints: a comparação automática no agente ainda não usa os documentos cadastrados (o próprio aviso diz) | `src/pages/admin/DlpFingerprintsPage.tsx:115` |
| Reconferir um pacote desabilita o botão de todos os outros | `src/pages/admin/ForensicsPage.tsx:303` |
| Falha ao ler alertas em Segurança vira "0 pendentes" e sobe a nota | `src/components/security/UnifiedSecurityPanel.tsx:147` |
| Salvar do UEBA grava um fator por vez; falha no meio deixa a configuração pela metade | `src/pages/admin/ueba/UEBASettingsPage.tsx:46` |
| 52 chaves do dicionário sem uso | `src/i18n/locales/pt.json: 175 chaves` |
| DATE_FORMATS.DISPLAY em formato americano só é usado por teste | `src/constants/index.ts:23` |
| acknowledgedAt não é preenchido pelo hook; confirmar se a linha Reconhecido em do detalhe chega a aparecer | `src/pages/AlertDetailPage.tsx:69` |
| Fragmento sem key dentro do map da fila de pedidos do titular | `src/pages/admin/DsarRequestsPage.tsx:188` |
| KPI Na fila, Vencidos e Vencem em 3 dias são calculados sobre a lista já filtrada e mudam conforme o filtro | `src/hooks/useDsarRequests.ts:200` |
| Sem execuções registradas a taxa de sucesso exibe 100% | `src/pages/admin/DisputeEscalationAuditPage.tsx:140` |

O `AGENTS.md` diz que o endereço de produção responde 503 desde 13/12; em 23/12 respondeu 200 com o commit auditado. O arquivo não foi alterado porque o pedido limita as mudanças a esta pasta.

## 10. Não verificado

- **Telas logadas em produção.** Não havia credencial de teste e nenhuma senha foi pedida. As telas públicas foram abertas em produção; as logadas, em cópia local do mesmo commit com dados simulados. Um dado real muito diferente do simulado pode mostrar problema que não aparece aqui.
- **As 3 rotas `/dev/*`** só existem em desenvolvimento: lidas no código, NÃO VERIFICADO VISUALMENTE.
- **O que cada perfil enxerga** depende das regras do banco, que não foram consultadas. Não se sabe se há Gestor e Analista em produção.
- **Frequência real de uso, aparelho e resolução:** não há telemetria. O peso das tarefas é hipótese.
- **Interação** foi testada em 26 paradas de Tab, 22 janelas, 32 buscas, 43 filtros e 11 abas. Ficaram sem teste `/admin/dispute-escalation-audit` e `/admin/session-recordings` (tempo esgotado), abas internas de Escalas e Cercas, passos 2 a 4 da instalação do agente e reprodução de vídeo.
- **`/admin/roles` e `/admin/teams`** com conteúdo extremo e sem dados: o simulador redirecionou ao Dashboard.
- **iPhone e Android reais:** o celular foi simulado em 375×812. O zoom do iPhone em campo abaixo de 16 px é comportamento conhecido do Safari, não testado em aparelho.
- **Metas de "8 linhas à vista"** são soma de alturas medidas; o resultado só se confirma com nova captura depois de cada etapa. Em algumas telas (Assiduidade, Transferências, Atividades) compactar não basta: seria preciso pôr a lista antes dos gráficos, o que está em Propostas.
- Os achados marcados NÃO VERIFICADO VISUALMENTE no anexo saíram da leitura do código.

## 11. Como foi medido

- Cópia local do commit de produção com servidor simulado: 113 telas × 375×812, 1366×768 e 1920×1080, com dados normais, extremos e sem dados, no tema claro, mais o escuro em 1366. Nenhuma tela quebrou por causa do simulador na rodada final.
- Cada tela foi medida por script (tamanhos, alturas, estouro, vazio, alvos, contraste e axe) e olhada em print por um auditor.
- Falha de servidor e rede lenta foram simuladas em todas as telas.
- As 150 etapas passaram por uma segunda leitura, feita para derrubá-las: linha citada, contagem, mudança proposta e aceite que falha hoje.

## 12. Anexo — os 561 achados com evidência

"Destino" é a etapa do plano que resolve o achado. A primeira evidência de cada um está aqui; as demais, na etapa.

### ANALISE

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| ANALISE-01 Desligar o "carregando" eterno do resultado de Métricas | O cartão Resultado gira sem parar já ao abrir, em 100% dos prints (normal, vazio, escuro e 375): setIsLoading(true) é chamado e não existe nenhum setIsLoading(false) no hook, então a tabela da linha 277 nunca aparece. | `src/hooks/useMetrics.ts:14` | 3 | sim | E026 |
| ANALISE-02 Deixar legível o conteúdo do relatório no tema escuro | No escuro o texto do relatório sai #364153 sobre #161A22: contraste 1,69 (mínimo 4,5). A classe prose não troca de cor com o tema. | `src/pages/ReportDetailPage.tsx:88` | 1 | sim | E027 |
| ANALISE-03 Conter texto longo de "Criado por" e "Tipo" no detalhe do relatório | Com um identificador longo sem espaço o texto sai do cartão e a página ganha rolagem lateral de 271 px a 1366 e 291 px a 375; no celular os três cartões ficam cortados na direita. | `src/pages/ReportDetailPage.tsx:60` | 2 | sim | backlog |
| ANALISE-04 Tirar o botão Executar de cima do "Enviado há…" no celular | A 375, com dado normal, o botão Executar cobre o começo de 'Enviado há…' em todos os itens com envio, e a data quebra em 5 linhas; com selo longo a página ainda estoura 52 px. | `src/pages/ScheduledReportsPage.tsx:182` | 3 | sim | backlog |
| ANALISE-05 Fazer o cabeçalho e os selos quebrarem linha no celular | A 375: em Relatórios personalizados o botão encosta no título (0 px de folga) e passa 23 px da borda dos cartões, e 'Score: 87' parte em 2 linhas; em Análise com IA o título cai em 2 linhas; em Previsão o botão Atualizar passa 13 px da margem. | `src/pages/CustomReportsPage.tsx:47` | 5 | sim | backlog |
| ANALISE-06 Parar de cortar os rótulos do gráfico de Tendências | O último mês sai cortado na direita ('2026-1') em 1366, 1920 e 375, e com valores altos o eixo vertical perde o começo do número ('000000'); o texto do gráfico rende 16 px, maior que o corpo de 13 px. | `src/pages/AnalyticsTrendsPage.tsx:61` | 4 | sim | E037 |
| ANALISE-07 Fazer as linhas de Previsões caberem no celular | A 375 com dado normal 'Horas ativas / Baseado nos últimos 30 dias' é espremido em 6 linhas; com valores de 9 dígitos a linha sai do cartão e a página estoura 97 px. | `src/pages/AnalyticsTrendsPage.tsx:81` | 2 | sim | backlog |
| ANALISE-08 Impedir que Tendência e Ranking estourem a tela no celular | A 375, com nome longo, os cartões Tendência semanal e Ranking semanal crescem 307 px além da tela e a porcentagem de cada pessoa fica fora da vista. | `src/pages/AnalyticsProductivityPage.tsx:226` | 2 | sim | E028 |
| ANALISE-09 Conter a descrição dos riscos de processo no celular | A 375 com descrição longa a lista Riscos de processo sai do cartão e a página estoura 235 px, levando o número de afetados para fora da tela. | `src/pages/admin/ProcessMiningPage.tsx:254` | 1 | sim | backlog |
| ANALISE-10 Dar cor visível ao ícone de Usuários ativos | O ícone do 3º indicador está branco sobre cartão branco: sobra um buraco de 24 px antes do rótulo, enquanto os outros 3 indicadores mostram o ícone. | `src/pages/AnalyticsPage.tsx:65` | 1 | sim | E016 |
| ANALISE-11 Trocar cores soltas por tokens nas telas de IA e de processo | 16 linhas usam verde, azul, vermelho, roxo, laranja, amarelo e âmbar direto da paleta; em Previsão toda alta sai laranja e toda queda verde, mesmo quando o indicador é produtividade. | `src/pages/AIAnalysisPage.tsx:26` | 16 | sim | E066 |
| ANALISE-12 Reorganizar o topo da Análise de produtividade e tirar repetições | A tela tem 3.030 px a 1366 (4,2 telas). Antes do 1º número há abas e duas barras de filtro que repetem o período; ele só aparece em y≈505 com 28 px, enquanto o maior texto é um '0' vermelho de 48 px em y≈870. O ranking aparece duas vezes, e Tendência e Score ficam com cerca de metade do cartão vazia. | `src/pages/AnalyticsProductivityPage.tsx:132` | 13 | sim | E082 |
| ANALISE-13 Compactar a lista de Relatórios e trazer o gerador para perto | Cada relatório ocupa 72 px com nome à esquerda e selo à direita: o buraco no meio toma 816×600 px (61% da área). O painel Execuções do gerador só começa em y=1.942 com 24 relatórios e em y=21.814 com 300, porque não há paginação. No topo, Baixar Excel tem 40 px e Novo relatório 36 px. | `src/pages/ReportsPage.tsx:49` | 7 | sim | E083 |
| ANALISE-14 Tirar o padding próprio e usar PageHeader nas telas de análise | 9 das 14 telas somam p-6 ao do layout: o conteúdo começa a 44 px da borda contra 20 px em Relatórios e Analytics, e no celular as margens são 40 px contra 16 px. 7 delas montam o título à mão, sem o componente padrão. | `src/pages/AnalyticsProductivityPage.tsx:121` | 16 | sim | E092 |
| ANALISE-15 Mostrar 8 setores sem rolar no Benchmarking | Em 1366×768 só 2 linhas da tabela cabem e a primeira começa em y=637. Comem a altura: cabeçalho com Voltar e margens (≈150 px), cartão Filtros (150 px), indicadores (77 px + 24), título e descrição da tabela (≈75 px); cada linha tem 55 px. | `src/pages/admin/BenchmarkingPage.tsx:114` | 8 | sim | E096 |
| ANALISE-16 Trazer o funil para a primeira tela na Mineração de processos | Em 1366×768 nenhuma linha do funil aparece (a primeira está em y=1.512 com 24 riscos): o cartão de riscos lista tudo, sem limite, e deixa um vão de 864 px entre o texto e o número; o cartão de filtros gasta mais 150 px. | `src/pages/admin/ProcessMiningPage.tsx:107` | 7 | sim | backlog |
| ANALISE-17 Compactar Relatórios agendados para caber 8 itens | Em 1366×768 cabem 5 agendamentos: antes da lista vão 4 indicadores centralizados de 93 px, a busca de 40 px e três vãos de 24 px, e cada item ocupa 83 px. Os selos de estado e frequência têm 10 px, menores que qualquer outro texto. | `src/pages/ScheduledReportsPage.tsx:112` | 9 | sim | backlog |
| ANALISE-18 Enxugar os itens de Relatórios personalizados e paginar | Cada item mostra o tipo duas vezes (título e selo) com 47% da área vazia no meio, e a lista não tem fim: 300 itens dão 23.761 px a 1366 e 62.875 px a 375, onde cada um ocupa cerca de 200 px. | `src/pages/CustomReportsPage.tsx:54` | 4 | sim | backlog |
| ANALISE-19 Preencher a faixa de destaque e separar as cores em Tendências | O serviço entrega 1 destaque, mas a grade reserva 3 colunas: sobram 744×168 px vazios ao lado. As duas linhas do gráfico usam roxos quase iguais (primary e accent) e o número do destaque vem sem unidade. | `src/pages/AnalyticsTrendsPage.tsx:35` | 4 | sim | backlog |
| ANALISE-20 Igualar o número dos indicadores de IA ao resto do sistema | Nas telas de IA os indicadores saem com 28 px (7 números), maiores que o título de 22 px, enquanto Analytics e Relatórios usam 22 px; Previsão usa text-xl, fora da escala. | `src/pages/AIAnalysisPage.tsx:75` | 11 | sim | backlog |
| ANALISE-21 Alinhar botões e campos da linha de indicador em Métricas | Na mesma linha os campos têm 40 px e os botões Calcular e Remover 36 px; cada linha repete um botão cheio, então com 3 indicadores há 3 ações principais. | `src/pages/CustomMetricsPage.tsx:239` | 2 | sim | backlog |
| ANALISE-22 Tirar a margem extra do ícone dentro dos botões | O Button já dá 8 px entre ícone e texto; 13 ícones somam mais 4 ou 8 px. Lado a lado em Relatórios, 'Baixar Excel' fica com 16 px de vão e 'Novo relatório' com 8 px. | `src/pages/AnalyticsProductivityPage.tsx:190` | 13 | sim | E062 |
| ANALISE-23 Dar carregando, vazio e erro às telas de Aplicações e Tendências | Aplicações lê só `data`: sem dado, na carga e no erro mostra 3 cartões com título e 256 px em branco cada (print normal, lento e de erro iguais). Tendências mostra eixos vazios e o cartão Previsões só com o título; em Produtividade três cartões fazem o mesmo. | `src/pages/AnalyticsApplicationsPage.tsx:27` | 10 | sim | backlog |
| ANALISE-24 Parar de mostrar erro como "nada encontrado" ou carga sem fim | Com o banco em erro, 5 pontos dizem que não há nada: 'Nenhum relatório agendado', 'Relatório não encontrado', 'Nenhum relatório encontrado', 'Nenhuma análise encontrada' e 'Nenhuma execução registrada' (vistos no print de erro). Nos cartões Tendência e Insights semanais o erro vira esqueleto eterno (`isLoading \|\| !data`). | `src/hooks/useScheduledReportsPage.ts:89` | 9 | sim | E113 |
| ANALISE-25 Não mostrar zero enquanto carrega ou quando faltou dado | Nos prints de carga lenta, Analytics mostra '0%', '0h', '0', Recomendações três zeros, Benchmarking '0 medidos' e Mineração 'R$ 0' e 'Sem incidente no período' antes da resposta. Em Produtividade a falta de dado vira score 0 'Baixo' em vermelho. | `src/pages/AnalyticsPage.tsx:63` | 13 | sim | E116 |
| ANALISE-26 Trocar erro técnico em inglês por aviso claro com "Tentar novamente" | O erro do servidor vai cru para a tela: 'Edge Function returned a non-2xx status code Tente novamente em alguns instantes.' (sem ponto entre as frases). Relatórios, Recomendações e Previsão não têm botão para tentar de novo; em Análise com IA há dois botões iguais por cartão. | `src/pages/ReportsPage.tsx:83` | 5 | sim | backlog |
| ANALISE-27 Distinguir "sem resultado" de "sem cadastro" e pôr botão no vazio | Em Agendados a lista já vem filtrada: buscar algo que não existe, com 24 agendamentos salvos, mostra 'Nenhum relatório agendado. Crie um agendamento…'. Em Personalizados o vazio diz só 'Nenhum relatório encontrado.' e deixa 448 px livres sem ação. | `src/pages/ScheduledReportsPage.tsx:168` | 2 | sim | backlog |
| ANALISE-28 Pedir confirmação citando o item antes de excluir | Excluir uma categoria de aplicativo e excluir um filtro salvo acontecem em 1 clique, sem pergunta. Na exclusão de execução do gerador a pergunta existe, mas não diz qual item e o botão é azul como um 'Salvar'. | `src/components/productivity/AppCategoryManager.tsx:159` | 3 | sim | E105 |
| ANALISE-29 Avisar sucesso e falha de salvar com toast | Depois de Salvar aparece uma linha cinza de 13 px no meio da tela que não some, e a falha usa o mesmo cinza do sucesso. | `src/pages/admin/BenchmarkingPage.tsx:105` | 2 | NÃO VERIFICADO VISUALMENTE | backlog |
| ANALISE-30 Corrigir o menu de exportar do gráfico, que só baixa CSV | O menu oferece PNG, SVG e PDF, mas as 3 opções baixam o mesmo arquivo CSV. | `src/pages/AnalyticsPage.tsx:77` | 3 | sim | backlog |
| ANALISE-31 Guardar filtros e abas na URL das telas de análise | Nenhuma das 14 telas usa a URL para filtro ou aba (0 ocorrências de useSearchParams): ao abrir um item e voltar, ou atualizar a página, período, funcionário, setor e aba voltam ao padrão. | `src/pages/AnalyticsPage.tsx:39` | 9 | NÃO VERIFICADO VISUALMENTE | backlog |
| ANALISE-32 Dar nome a campos, seletores, barras e botões de ícone | O verificador acusa 49 botões/seletores sem nome em Agendados, 2 em Analytics, Análise com IA, Recomendações e Benchmarking, 1 em Previsão e Mineração, e 22 barras de progresso sem nome em Produtividade; 19 rótulos não estão ligados ao campo. | `src/pages/AnalyticsPage.tsx:52` | 34 | sim | backlog |
| ANALISE-33 Pôr os acentos em Métricas e nos avisos de relatório e IA | Métricas aparece inteira sem acento ('Metricas personalizadas', 'Periodo', 'Ultimos 30 dias', 'Violacoes de seguranca', 'Calculo', 'Nada e salvo') e 7 avisos também ('Relatorio agendado!', 'Excluido!', 'Analise concluida!'). | `src/pages/CustomMetricsPage.tsx:27` | 24 | sim | backlog |
| ANALISE-34 Usar só "Funcionário" nas telas de análise | A mesma pessoa é chamada de Funcionário no menu, de Colaborador em Produtividade, Comparativo, Benchmarking e Métricas, e de Empregado em Mineração de processos: 3 nomes para a mesma coisa. | `src/pages/AnalyticsProductivityPage.tsx:166` | 11 | sim | E144 |
| ANALISE-35 Traduzir códigos do banco e termos técnicos mostrados na tela | O código mostra o campo cru: tipo do relatório em 3 telas, estado 'pending' no detalhe, tipo de aplicativo, nome da tabela em Métricas e chaves do filtro salvo. Há ainda 'reports', 'generate-report', 'a edge de envio', 'pts WoW', 'p95' e 'headcount'. | `src/pages/ReportsPage.tsx:124` | 16 | sim | backlog |
| ANALISE-36 Mostrar datas, horas e porcentagens no formato brasileiro | Porcentagem e horas saem com ponto ('18.9h', '63.0%', '-11.0 p.p.', '2.7d', '33.00') em 9 pontos; datas saem '2026-12-16' no gráfico de Analytics, na dica de Previsão e na tabela diária, e os meses como '2026-11' em Tendências. | `src/pages/AnalyticsPage.tsx:64` | 15 | sim | backlog |
| ANALISE-37 Pôr os indicadores dois por linha no celular | A 375 cada indicador ocupa a largura toda: em Analytics os 4 tomam 392 px e o gráfico só começa em y≈600, atrás do menu de baixo; em Análise com IA os 4 vão de y≈300 a 670 e os filtros ficam no fim da tela. | `src/pages/AnalyticsPage.tsx:62` | 4 | sim | E141 |

### COMP

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| COMP-01 Corrigir o campo de texto que apaga o que o usuário digita | Input força value="" quando não recebe value e o onChange de fora substitui o interno: em 6 campos com register() o texto some a cada tecla (simulado: digitar "Ana" deixa o campo vazio e guarda só "a") e em 3 campos com defaultValue o valor salvo aparece em branco. | `src/components/ui/input.tsx:118` | 9 | sim | E001 |
| COMP-02 Consertar a tela de Configurações que quebra enquanto carrega | SettingsSkeleton desenha menu e cabeçalho pela segunda vez dentro do MainLayout; o segundo Header assina de novo o canal fixo "header-notifications-rt" e a tela cai em "Algo deu errado" (visto com rede lenta em 1366). | `src/components/skeletons/SkeletonPageLayout.tsx:7` | 1 | sim | E003 |
| COMP-03 Trocar "Reda??es" e "S? alerta" pelas palavras corretas no Dashboard | 2 rótulos do card "Incidentes DLP" foram gravados com ? no lugar das letras acentuadas e aparecem assim na tela. | `src/components/dashboard/SecurityPostureCard.tsx:249` | 2 | sim | E010 |
| COMP-04 Mostrar o número exato no cartão de indicador (StatCard) | StatCard arredonda e lê só ponto como decimal: "7.5h" vira "8h", "87,5%" viraria "875%" e "1.234" viraria "1"; além disso anima 1.200 ms (alvo 150–250). | `src/components/StatCard.tsx:34` | 1 | NÃO VERIFICADO VISUALMENTE | E011 |
| COMP-05 Fazer as abas rolarem no celular em vez de se sobreporem | TabsList não rola: com grid-cols-6 em 375 px cada aba tem ~55 px e "Jornada", "Estatísticas" e "Infrações" ficam escritas umas sobre as outras; 18 listas de abas dependem de cada tela resolver. | `src/components/ui/tabs.tsx:15` | 18 | sim | E004 |
| COMP-06 Quebrar em linhas o cabeçalho do funcionário no celular | EmployeeHeader fica em uma linha só (flex sem wrap, p-6): em 375 px o selo de status e o telefone são cortados na borda e os botões Editar/Excluir ficam fora da área visível; repete ainda um segundo h1 com o nome e mostra o status cru ("active"). | `src/components/EmployeeHeader.tsx:49` | 4 | sim | E005 |
| COMP-07 Tirar os avisos flutuantes de cima do menu inferior do celular | 3 avisos fixos ficam a 12–16 px do rodapé com z-50, mesma faixa e camada do menu inferior de 64 px: cobrem as abas no celular. O menu usa a classe safe-area-bottom, que não existe no CSS (a existente é safe-area-pb). | `src/components/PWAInstallPrompt.tsx:64` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-08 Remover margem extra dos ícones dentro dos botões | Button já separa com gap-2 (8 px) e mesmo assim 214 ícones em 107 arquivos levam mr-2/mr-1/ml-2: o vão vira 16 px (ou 12). leftIcon e rightIcon do próprio Button repetem o erro com mr-1/ml-1. | `src/components/ui/button.tsx:9` | 214 | sim | E062 |
| COMP-09 Padronizar a altura dos botões em 32, 36 e 40 px | Tamanhos do Button são 28/36/40/44/48 e as telas corrigem à mão: 93 className com h-6, h-7, h-8, h-9, h-11 ou h-12; 57 desses são só h-8/h-9. | `src/components/ui/button.tsx:34` | 93 | sim | E054 |
| COMP-10 Apagar 6 variantes de botão sem uso e a sombra que não existe | success, warning, info, premium, glass e glow têm 0 usos em 646 botões (glow pisca sem parar). hover:shadow-destructive/success/warning/info só troca a cor da sombra: não há token --shadow-* com esses nomes. | `src/components/ui/button.tsx:16` | 6 | sim | backlog |
| COMP-11 Usar o estado de carregando do próprio botão | Button tem a propriedade loading, usada 1 vez; as telas montam o giro à mão com Loader2. O botão anuncia aria-live="polite" em todos os usos, e com asChild ignora loading, ícones e disabled. | `src/components/ui/button.tsx:91` | 77 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-12 Dar ao campo de texto uma altura e um tamanho de letra só | Input tem 7 variantes e 4 tamanhos com 0 usos em 257 campos; ao menos 12 usos forçam h-8 a h-12 à mão. No celular a letra é 13 px (o iPhone dá zoom abaixo de 16) e os botões de limpar/ver senha têm 16 px sem anel de foco. | `src/components/ui/input.tsx:22` | 4 | sim | E055 |
| COMP-13 Mostrar borda vermelha em campo, lista e área de texto com erro | Nenhum dos 3 controles reage a aria-invalid (0 classes aria-invalid: em src/components/ui); 1 tela pinta a borda à mão e as demais só mostram a frase de erro. Select usa focus: e não focus-visible:. | `src/components/ui/form.tsx:94` | 3 | NÃO VERIFICADO VISUALMENTE | E107 |
| COMP-14 Usar um só campo de busca, com a lupa visível | Há 2 SearchInput (ui/SearchInput.tsx com 6 usos; ui/input.tsx com 0 e texto "Search...") e 36 buscas montadas à mão. Em todas o ícone fica atrás do fundo do Input (irmão anterior, sem camada) e some. | `src/components/ui/input.tsx:169` | 38 | sim | E056 |
| COMP-15 Igualar as folgas do Card quando não há cabeçalho | Card aplica o padding por seletor de filho e vence qualquer p-* do conteúdo: 170 cartões começam direto por CardContent e ficam com 16 px em cima e 6 px embaixo (pb-1.5); os 169 que pedem pt-6/p-4 são ignorados. Se há outro elemento antes, o topo vai a 0 (StatCard). | `src/components/ui/card.tsx:27` | 170 | sim | E053 |
| COMP-16 Enxugar variantes de Card e Badge que ninguém usa | Card tem 12 variantes e 4 paddings: só "interactive" é usada (2 de 573). Badge tem 10 variantes; premium, dot e ghost sem uso. Card anima 150 ms em todos, mesmo sem ser clicável, e Badge muda de cor no hover sem ser botão. | `src/components/ui/card.tsx:18` | 13 | sim | backlog |
| COMP-17 Corrigir etiqueta pequena que não encolhe (text-2xs não existe) | Badge size="sm" e Avatar xs usam text-2xs, classe sem token: a letra fica no tamanho herdado. StatusBadge e TrendIndicators usam text-[10px]. O X de remover do Badge não tem nome e mede 16 px. | `src/components/ui/badge.tsx:22` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-18 Fazer a janela (Dialog) caber e rolar em tela baixa ou celular | DialogContent não tem altura máxima nem rolagem: 71 de 85 janelas não definem nenhuma das duas; em 375 px encosta nas duas bordas (w-full) e os botões do rodapé empilham sem espaço (só sm:space-x-2). | `src/components/ui/dialog.tsx:32` | 71 | NÃO VERIFICADO VISUALMENTE | E050 |
| COMP-19 Reduzir as larguras de janela para 4 tamanhos nomeados | DialogContent tem a propriedade size com 0 usos em 85; as telas escrevem 13 larguras diferentes (425, 500, 600 px, max-w-md até 5xl, 95vw), com e sem sm:. | `src/components/ui/dialog.tsx:38` | 45 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-20 Fazer o painel lateral (Sheet) caber no celular e rolar | As 2 telas que usam o painel fixam w-[400px], mais largo que os 375 px do celular; o sm:w-[540px] nunca vale porque o base limita a 384 px (sm:max-w-sm). O conteúdo não rola e a abertura leva 500 ms. | `src/components/ui/sheet.tsx:32` | 2 | NÃO VERIFICADO VISUALMENTE | E050 |
| COMP-21 Criar o botão vermelho pronto na confirmação de exclusão | AlertDialogAction sai sempre azul: 20 de 35 usos repetem à mão "bg-destructive text-destructive-foreground", com e sem hover, e os outros confirmam exclusão ou encerramento em azul. | `src/components/ui/alert-dialog.tsx:76` | 20 | NÃO VERIFICADO VISUALMENTE | E060 |
| COMP-22 Trocar as caixas nativas do navegador por janelas do sistema | 3 exclusões usam confirm() do navegador (funcionário, fila Slack, integração Slack) e o editor de texto pede links com prompt(): sem estilo, sem botão vermelho. | `src/components/EmployeeHeader.tsx:31` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-23 Compactar a tabela base e fixar o cabeçalho | Linha com p-4 e cabeçalho h-12 (~55 px por linha no print de /admin/focus-time) em 67 tabelas. A própria Table cria overflow-auto, então o "sticky top-0" usado em 2 lugares nunca gruda. | `src/components/ui/table.tsx:7` | 67 | sim | E051 |
| COMP-24 Alinhar números à direita com um recurso da própria tabela | Table não tem alinhamento numérico nem tabular-nums: só 71 de 373 cabeçalhos usam text-right. FileTransferTable (Tamanho) e SlackWebhookMttrCard (6 colunas) mostram números à esquerda. | `src/components/ui/table.tsx:62` | 4 | sim | E051 |
| COMP-25 Tornar a lista de funcionários uma tabela de verdade | VirtualizedTable é feita só de <div>: sem função de tabela, a linha clicável não recebe foco nem teclado e o cabeçalho fica fora da área que rola, desalinhado pela barra de rolagem. | `src/components/VirtualizedTable.tsx:64` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-26 Adotar um só componente de paginação | ui/pagination.tsx é usado em 1 janela e fala inglês; o hook usePagination tem 0 usos em telas. Links sem href não recebem foco pelo teclado e o "desativado" é só pointer-events-none. | `src/components/ui/pagination.tsx:52` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-27 Ficar com um só cartão de indicador (StatCard) | Existem 8 versões: StatCard (canônica, 5 importadores), ui/StatCard (adaptador), Cards/StatsCard (0 usos), EmployeeStatsCards e 4 locais em páginas de relatório, com número de 22 a 28 px e bordas diferentes. | `src/components/StatCard.tsx:80` | 8 | sim | E057 |
| COMP-28 Alinhar altura e tirar efeito de clique do StatCard | O cartão sobe, ganha sombra e cursor de mão no hover sem ser clicável, e não preenche a fileira: no Dashboard os 4 cartões têm alturas diferentes (~118, 94, 129 e 129 px). | `src/components/StatCard.tsx:127` | 4 | sim | E057 |
| COMP-29 Ficar com um só estado vazio (EmptyStates.tsx) | Há 4 implementações: EmptyStates.tsx (20 importadores), EmptyState.tsx (15), ui/EmptyState.tsx (2) e DataEmpty em ui/DataState.tsx (1), com ícone de 28 a 56 px e respiro de 48 a 64 px; fora os textos soltos "Nenhum…" em cartões. | `src/components/EmptyStates.tsx:195` | 17 | NÃO VERIFICADO VISUALMENTE | E063 |
| COMP-30 Ficar com um só Skeleton (ui/skeleton.tsx) | components/Skeleton.tsx (18 importadores) só acrescenta height/width em px sobre ui/skeleton.tsx (81); LoadingStates.tsx tem um terceiro (Shimmer/SkeletonCard) sem uso. | `src/components/Skeleton.tsx:15` | 18 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-31 Ficar com um só esqueleto do Dashboard | Há 3 DashboardSkeleton: pages/dashboard (o usado), components/dashboard (0 usos, só teste) e components/DashboardSkeleton.tsx, que ainda carrega ListPageSkeleton e DetailPageSkeleton sem uso e com menu duplicado. | `src/pages/dashboard/DashboardSkeleton.tsx:3` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-32 Ficar com um só cabeçalho de página (PageHeader) | O canônico (70 importadores) convive com PageHeader em ui/Headers.tsx, um reexport e o título próprio do PageLayout (13 telas, md:text-3xl). O canônico usa font-bold e entra em 500 ms. | `src/components/layout/PageHeader.tsx:23` | 4 | sim | E052 |
| COMP-33 Ficar com uma só trilha de navegação (Breadcrumbs) | Existem Breadcrumbs do layout (em todas as telas), as peças de ui/breadcrumb.tsx e outra Breadcrumb em ui/Headers.tsx, usada só no detalhe de captura: ali a tela mostra duas trilhas. | `src/components/ui/Headers.tsx:32` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-34 Apagar CardHeader, SectionHeader e Divider repetidos | ui/Headers.tsx (267 linhas) redefine CardHeader (p-4 com borda) já existente em ui/card.tsx e Divider igual a ui/separator.tsx; nenhum dos 3 tem uso. | `src/components/ui/Headers.tsx:208` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-35 Unificar o mini gráfico de tendência (Sparkline) | Há 3: charts/Sparkline.tsx (o do StatCard), uma função Sparkline em dashboard/SecurityPostureCard.tsx com traço cortado no pico (visto no print) e SparklineTrend em TrendIndicators.tsx, sem uso e com cores fixas #22c55e/#ef4444. | `src/components/charts/Sparkline.tsx:21` | 3 | sim | backlog |
| COMP-36 Dar nomes diferentes aos dois SecurityPostureCard | dashboard/SecurityPostureCard.tsx (risco e DLP) e security/SecurityPostureCard.tsx (nota da operação) têm o mesmo nome e conteúdo distinto: não são cópias, mas confundem a manutenção. | `src/components/dashboard/SecurityPostureCard.tsx:101` | 2 | sim | backlog |
| COMP-37 Usar um só sistema de aviso rápido (toast) | 2 filas ligadas ao mesmo tempo: useToast (83 arquivos, canto inferior, 1 por vez, X invisível até o hover) e sonner (35 arquivos, canto superior, tema fixo "system", ignora o tema escolhido no app). | `src/providers/AppProviders.tsx:29` | 2 | NÃO VERIFICADO VISUALMENTE | E058 |
| COMP-38 Trocar tabela, lista e área de texto cruas pelas do sistema | Fora de ui/ há 4 <table>, 2 <select> e 2 <textarea> feitos à mão, com altura, borda e foco próprios. | `src/components/admin/SlackWebhookMttrCard.tsx:139` | 8 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-39 Trocar botões feitos à mão pelo Button ou dar foco visível | 32 <button> crus em 27 arquivos; em 7 componentes compartilhados não há classe de foco e o alvo mede 12–28 px (X de remover e-mail, "Detalhes", "Atualizar" do aviso de versão). | `src/components/AlertSettingsPanel.tsx:132` | 32 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-40 Fazer a barra de progresso respeitar a altura e informar o valor | Progress aplica className no contêiner e fixa a barra em h-2.5: os 9 usos com h-1.5, h-2 ou h-3 saem todos com 10 px. O valor não chega ao Radix (sem aria-valuenow) e a barra anima 500 ms. | `src/components/ui/progress.tsx:11` | 9 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-41 Devolver a bolinha de cor à dica do gráfico de custos | chart.tsx usa bg-[--color-bg] e border-[--color-border], sintaxe do Tailwind 3: no Tailwind 4 vira CSS inválido e a cor da série some (compilado à parte). A dica também esconde valor 0 e formata número sem pt-BR. | `src/components/ui/chart.tsx:186` | 2 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-42 Usar a mesma dica (tooltip) em todos os gráficos | Há ChartTooltip (10 usos), uma cópia em ui/chart.tsx, uma local em ActivityChart e 8 gráficos compartilhados com contentStyle próprio, com fundo, raio e fonte diferentes. | `src/components/ActivityChart.tsx:8` | 13 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-43 Usar uma só sequência de cores nos gráficos | 7 gráficos base repetem DEFAULT_COLORS com hsl fixo e ordens diferentes: sem cor definida pela tela, a 1ª série é roxa na linha e vermelha na barra e na rosca. Vermelho como 1ª cor sugere alerta onde não há. | `src/components/charts/BaseLineChart.tsx:37` | 7 | NÃO VERIFICADO VISUALMENTE | E042 |
| COMP-44 Trocar cores soltas do Tailwind pelas cores do tema | 98 linhas em mais de 20 componentes compartilhados usam bg-green-600, text-blue-300, bg-blue-100 e afins fora dos tokens; MonitoringNotice usa text-blue-300 sobre fundo claro. | `src/components/auth/PasswordResetApprovalPanel.tsx:184` | 98 | NÃO VERIFICADO VISUALMENTE | E065 |
| COMP-45 Ordenar as camadas da tela com a escala já criada | index.css define 7 camadas --z-* com 0 usos; janela, menu suspenso, menu inferior e avisos fixos usam todos z-50 e outros 4 lugares pulam para z-[100] ou z-[9999]. | `src/index.css:831` | 5 | NÃO VERIFICADO VISUALMENTE | E045 |
| COMP-46 Encurtar as animações dos componentes para até 250 ms | 19 linhas de componentes usam duration-300, 500 ou 700 (alvo 150–250 ms), entre elas o cabeçalho de página e o botão de voltar ao topo. | `src/components/layout/PageHeader.tsx:23` | 19 | NÃO VERIFICADO VISUALMENTE | E061 |
| COMP-47 Usar um só indicador de carregamento giratório | Além do Loader2, 3 lugares desenham o giro com <div border-b-2>, de 24, 32 e 48 px, sem texto para leitor de tela, e LoadingSpinner traz uma tela de marca em caixa alta, itálico e font-black. | `src/components/VirtualizedTable.tsx:90` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-48 Fazer o X das notificações do Dashboard funcionar | Cada notificação do widget mostra um X que não faz nada: a tela não passa onDismiss. O botão também não tem nome e mede 24 px. | `src/components/dashboard/NotificationsWidget.tsx:11` | 1 | sim | backlog |
| COMP-49 Mostrar sempre os botões que só aparecem com o mouse | 3 componentes escondem a ação com opacity-0 até o hover: excluir tarefa, ampliar a tela ao vivo e abrir captura. No toque e no teclado o botão fica invisível. | `src/components/dashboard/QuickTasksWidget.tsx:29` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-50 Dar nome aos botões do visualizador de imagem e tirar o X duplicado | Lightbox tem 6 botões só com ícone sem nome, dois X de fechar (o próprio e o da janela) e um botão dentro de um link; as cores são branco e preto fixos. | `src/components/ui/Lightbox.tsx:31` | 6 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-51 Traduzir os textos em inglês dos componentes de atividades e alertas | Atividades e Alertas mostram "Employee", "All employees", "Start Date", "Last 7 days", "Applications", "All Severities" e "Acknowledged"; a data sai "Dec 23, 2026". Alert, Dialog, Sheet e paginação têm "Dismiss", "Close" e "Next" para leitor de tela. | `src/components/ActivityFilters.tsx:24` | 23 | sim | backlog |
| COMP-52 Colocar acento nos textos dos componentes compartilhados | Mais de 25 frases visíveis em 10 componentes estão sem acento: "Nao foi possivel", "Historico de versoes", "Nova versao", "localizacao", "irreversivel". | `src/components/compliance/DeleteSubjectDataDialog.tsx:73` | 33 | sim | backlog |
| COMP-53 Trocar "colaborador" por "funcionário" nos componentes | 30 linhas em 16 componentes dizem "colaborador", enquanto menu e títulos dizem "Funcionários": a mesma tela mostra "Colaboradores > Detalhes" na trilha e "Funcionários" no menu. | `src/components/onboarding/OnboardingChecklist.tsx:19` | 30 | sim | E144 |
| COMP-54 Subir para 12 px os textos miúdos dos componentes | 52 linhas em 20 componentes usam 8 a 11 px; os eixos de 5 gráficos usam 9 a 11 px. Os maiores casos são SecurityPostureCard e ScreenCapturesCard (menu e topo já estão em G04). | `src/components/dashboard/SecurityPostureCard.tsx:161` | 52 | sim | E046 |
| COMP-55 Empilhar os campos dos formulários em janela no celular | EmployeeFormDialog e EmployeeEditDialog usam grid-cols-2 fixo em 6 linhas: em 375 px cada campo fica com cerca de 150 px e corta e-mail e departamento. | `src/components/employees/EmployeeFormDialog.tsx:74` | 6 | NÃO VERIFICADO VISUALMENTE | backlog |
| COMP-56 Mostrar número e data no formato brasileiro | 3 pontos usam toLocaleString() sem idioma: teclas digitadas, horário da anomalia e dica do gráfico seguem o idioma do navegador (1,234 em vez de 1.234). | `src/components/KeystrokeActivityCard.tsx:95` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |

### CONFIG

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| CONFIG-01 Tirar menu e cabeçalho de dentro do carregamento de Configurações | Em 8 das 9 medições a tela mostrou só "Algo deu errado": o carregamento monta um segundo Header, que assina de novo o canal "header-notifications-rt" e o Supabase lança erro. | `src/components/skeletons/SettingsSkeleton.tsx:8` | 1 | sim | E003 |
| CONFIG-02 Trocar códigos \u00xx por acentos em Chaves de API | O subtítulo aparece como "autentica\u00e7\u00e3o" e o campo de busca como "funcion\u00e1rio"; são 9 textos com escape literal em JSX, em todas as larguras. | `src/pages/ApiKeysPage.tsx:154` | 9 | sim | E032 |
| CONFIG-03 Empilhar os botões do webhook no celular | Em 375 px o nome do webhook some por completo, o selo "Ativo" cobre o evento e os botões passam 56 px da borda (editar e excluir ficam fora). | `src/pages/WebhooksPage.tsx:201` | 1 | sim | E020 |
| CONFIG-04 Mostrar o nome da chave de API no celular | Em 375 px o nome e o funcionário ficam com cerca de 6 px (só a letra "a") porque selo, "Ao vivo" e "Detalhes" não encolhem. | `src/pages/ApiKeysPage.tsx:213` | 1 | sim | E033 |
| CONFIG-05 Descobrir o nome do plano sob o selo Recomendado | O selo cobre "Professional" em 1366 e 375 (lê-se "Profe") e o conteúdo desse cartão sobe 16 px em relação aos vizinhos, porque o selo vira o primeiro filho e recebe o padding do Card. | `src/pages/BillingSettingsPage.tsx:229` | 1 | sim | backlog |
| CONFIG-06 Fazer caber a coluna Ações em Solicitações de plano | Em 1366 px o botão "Recusar" e o título "Ações" ficam cortados na borda direita; em 375 px nenhuma ação aparece sem rolar a tabela. | `src/pages/admin/PlanRequestsPage.tsx:152` | 1 | sim | backlog |
| CONFIG-07 Deixar as abas rolarem no celular em WhatsApp e SSO | Em 375 px a faixa de abas passa 32 px da tela no WhatsApp e 148 px no SSO: "Mensagens" sai cortada e "Grupos → papéis" fica fora. | `src/pages/WhatsAppIntegrationPage.tsx:130` | 2 | sim | E004 |
| CONFIG-08 Quebrar a linha dos botões Salvar e Descartar no celular | Em 375 px o botão "Descartar rascunho" passa 31 px da borda e o aviso de alterações não salvas, que vem depois dele, fica fora da tela. | `src/pages/admin/AppConfigPage.tsx:359` | 1 | sim | backlog |
| CONFIG-09 Trocar &hellip; por reticências nos botões do WhatsApp | Três botões mostram o texto literal "Sincronizando&hellip;", "Salvando&hellip;" e "Enviando&hellip;" enquanto trabalham, porque a entidade está dentro de string JavaScript. | `src/pages/WhatsAppIntegrationPage.tsx:80` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| CONFIG-10 Permitir que as 5 abas de Configurações caibam no celular | A faixa divide 343 px em 5 colunas de cerca de 68 px, e cada aba tem ícone de 16 px, gap de 8, padding de 24 e texto que não quebra ("Notificações"). | `src/pages/Settings.tsx:87` | 1 | NÃO VERIFICADO VISUALMENTE | E004 |
| CONFIG-11 Mostrar 8 flags na primeira tela em vez de 1 | Em 1366×768 só 1 linha aparece: a tabela começa em y=692 depois de aviso (73 px), cartões de número (110), título com busca (68) e segundo aviso (122), e cada linha tem 69 px. | `src/pages/admin/FeatureFlagsPage.tsx:88` | 1 | sim | E094 |
| CONFIG-12 Reduzir a altura das linhas de Solicitações de plano | Cada linha tem 113 px por causa do campo de observação de 2 linhas, então só 3 pedidos cabem em 1366×768; o título "5 aguardando contato" tem 22 px, igual ao da página. | `src/pages/admin/PlanRequestsPage.tsx:155` | 1 | sim | backlog |
| CONFIG-13 Compactar a lista de Chaves de API | Cada chave ocupa 78 px e a primeira começa em y≈344, então só 5 aparecem em 1366×768; o filtro de situação fica a cerca de 465 px da busca, na outra ponta. | `src/pages/ApiKeysPage.tsx:179` | 1 | sim | backlog |
| CONFIG-14 Compactar o cartão de cada webhook | O cartão tem 4 linhas de texto e se repete a cada 124 px: só 4 dos 24 webhooks aparecem em 1366×768; o selo "Ativo" repete o que a chave ao lado já diz. | `src/pages/WebhooksPage.tsx:200` | 1 | sim | backlog |
| CONFIG-15 Tirar cartão dentro de cartão em Segurança | MFA e IPs têm um cartão dentro do outro com o título repetido ("IPs bloqueados" e "IPs Bloqueados"), o que gasta cerca de 90 px cada; a tabela de IPs só começa em y≈1.600 e a página tem 3.403 px. | `src/pages/SecuritySettingsPage.tsx:39` | 2 | sim | backlog |
| CONFIG-16 Dar um só botão cheio e largura de formulário a Segurança | A tela tem 3 botões roxos cheios ("Alterar senha", "Ativar 2FA", "Bloquear IP"), o de 2FA com cerca de 1.000 px de largura, e campos de senha com mais de 1.000 px (cerca de 1.560 px em 1920). | `src/components/MFASettings.tsx:265` | 3 | sim | backlog |
| CONFIG-17 Limitar a largura dos formulários de Perfil e Notificações | Campos de nome e telefone têm 992 px em 1366 e mais de 1.500 px em 1920; em Notificações a chave fica a cerca de 900 px do nome, e "Crítica/Alta/Média/Baixa" não têm título de grupo. | `src/pages/ProfileSettingsPage.tsx:47` | 2 | sim | backlog |
| CONFIG-18 Usar o mesmo cabeçalho e margem nas 5 telas de ajuste | Estas 5 telas somam 24 px de margem própria à do layout: o título cai em y=127 (167 no SSO) contra 103 nas demais, e 4 delas usam h1 feito à mão com descrição de 14 px em vez de 13. | `src/pages/ProfileSettingsPage.tsx:35` | 5 | sim | E095 |
| CONFIG-19 Subir o formulário de Configurações globais | Um aviso de 5 linhas e 4 cartões que repetem o que está no formulário ("7 MB", "Exigido") gastam cerca de 290 px; o primeiro campo começa em y=514 e "Salvar" só aparece no fim de 1.533 px. | `src/pages/admin/AppConfigPage.tsx:70` | 1 | sim | backlog |
| CONFIG-20 Encostar o seletor de cor no campo do código | O quadrado de cor tem 64 px, mas o campo do código só começa 97 px depois dele em 375 e cerca de 200 em 1366, porque o Input envolve cada campo numa caixa que divide a linha ao meio. | `src/pages/admin/AppConfigPage.tsx:317` | 2 | sim | backlog |
| CONFIG-21 Enxugar o topo da Integração WhatsApp | Cartões de número (92 px) e um cartão que só diz "WhatsApp Business / Ativo" (75 px) empurram o formulário para y≈470; em 375 px os 4 números viram 4 cartões empilhados com cerca de 420 px; há dois botões cheios. | `src/pages/WhatsAppIntegrationPage.tsx:85` | 1 | sim | backlog |
| CONFIG-22 Mostrar mais provedores por tela em SSO | Cada cartão se repete a cada 249 px e o primeiro começa em y=398: aparecem 2 inteiros de 24 em 1366×768, com a linha de botões sozinha ocupando 52 px. | `src/pages/admin/SsoSettingsPage.tsx:289` | 1 | sim | backlog |
| CONFIG-23 Compactar as políticas e dar ícone certo a cada uma | Cada política ocupa 88 px (24 políticas = 2.853 px de tela) e todas mostram o ícone de USB, porque o ícone é buscado pelos códigos 1 a 8 e o banco usa outros; o cartão final só repete a contagem. | `src/components/PolicyToggle.tsx:23` | 1 | sim | backlog |
| CONFIG-24 Mostrar erro em vez de lista vazia quando a carga falha | Com o servidor em erro, Chaves de API mostra "0" e "Crie uma chave", Webhooks mostra "Nenhum webhook configurado" e Notificações abre um formulário com valores padrão pronto para salvar; nenhuma das 6 telas lê o erro da consulta. | `src/pages/ApiKeysPage.tsx:201` | 6 | sim | E115 |
| CONFIG-25 Avisar falha de carga em Configurações, IPs e Planos | usePolicies, useApplicationRules, useAuditLog e useSubscription têm erro disponível ou lançado, mas as telas não o leem: em falha mostram lista vazia ou "Sem assinatura registrada". | `src/pages/Settings.tsx:29` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| CONFIG-26 Pedir confirmação antes de remover provedor e revogar token | Remover provedor, revogar token SCIM e remover mapeamento executam no primeiro clique, em 3 pontos, sem diálogo. | `src/pages/admin/SsoSettingsPage.tsx:297` | 3 | sim | E105 |
| CONFIG-27 Confirmar aprovação, recusa, cancelamento e fim de sessão | Aprovar e recusar pedido, cancelar a própria solicitação e encerrar um dispositivo executam no primeiro clique, em 4 pontos. | `src/pages/admin/PlanRequestsPage.tsx:186` | 4 | sim | backlog |
| CONFIG-28 Dizer qual webhook ou chave será excluído | O diálogo pergunta "Excluir webhook?" sem nome e o de chave usa o botão "Confirmar", em listas de 24 itens parecidos. | `src/pages/WebhooksPage.tsx:415` | 2 | NÃO VERIFICADO VISUALMENTE | backlog |
| CONFIG-29 Confirmar na tela a troca de política e de situação do app | Ligar ou desligar uma política e mudar um app para "Bloqueado" gravam sem nenhuma mensagem de sucesso. | `src/hooks/usePolicies.ts:48` | 2 | NÃO VERIFICADO VISUALMENTE | backlog |
| CONFIG-30 Trocar textos e blocos soltos de carga por esqueleto da tela | Planos e Solicitações mostram só "Carregando..." em texto; Webhooks, WhatsApp e Notificações trocam a tela inteira por um bloco de 384 px com margem extra, sem título. | `src/pages/BillingSettingsPage.tsx:154` | 5 | sim | backlog |
| CONFIG-31 Guardar aba e filtro no endereço da página | Abas de Configurações, WhatsApp e SSO e o filtro de Solicitações vivem só na memória: atualizar a página ou voltar cai sempre na primeira aba. | `src/pages/Settings.tsx:86` | 4 | sim | backlog |
| CONFIG-32 Dar nome às chaves e botões só com ícone | O verificador acusa 72 controles sem nome em Webhooks, 24 em Configurações, 5 em Notificações e 1 em SSO: são chaves e botões de editar, excluir e copiar. | `src/pages/WebhooksPage.tsx:236` | 9 | sim | backlog |
| CONFIG-33 Ligar o rótulo ao campo nos formulários | Os rótulos não têm htmlFor, então clicar no nome não foca o campo; o verificador acusa 2 campos sem rótulo em Perfil e o seletor de situação sem nome em Chaves de API. | `src/pages/ProfileSettingsPage.tsx:60` | 5 | sim | backlog |
| CONFIG-34 Transformar Configurar e Gerenciar em links | Os 8 botões que levam a outra tela usam onClick com navigate, sem endereço: não abrem em nova aba e os 4 de cada tela têm o mesmo texto. | `src/pages/IntegrationsPage.tsx:59` | 2 | sim | backlog |
| CONFIG-35 Acentuar os textos de Configurações globais e Segurança | Configurações globais está inteira sem acento ("Manutencao e seguranca", "Salvar configuracoes") e Segurança tem "Acoes", "Ultimo acesso", "voce nao reconhece" e "deficiencia de visao". | `src/pages/admin/AppConfigPage.tsx:66` | 3 | sim | backlog |
| CONFIG-36 Acentuar as mensagens de planos, flags e ajustes globais | Nos três hooks as mensagens saem sem acento: "Solicitacao registrada", "Nao foi possivel salvar", "Configuracoes salvas". | `src/hooks/usePlanChangeRequests.ts:102` | 12 | NÃO VERIFICADO VISUALMENTE | backlog |
| CONFIG-37 Traduzir rótulos em inglês das telas de integração | O filtro de mensagens monta "Sent/Delivered/Failed", o selo mostra o valor cru do banco, Webhooks mostra "violation.created" embora exista o rótulo em português, e há "Push Notifications", "Feature Flags", "Access Token" e papéis crus no SSO. | `src/pages/WhatsAppIntegrationPage.tsx:358` | 7 | sim | backlog |
| CONFIG-38 Usar data e hora no formato do sistema em Chaves de API | As datas saem com segundos e no idioma do navegador (toLocaleString sem "pt-BR") em 3 pontos: "23/12/2026, 09:40:57". | `src/pages/ApiKeysPage.tsx:222` | 3 | sim | backlog |
| CONFIG-39 Permitir ler o texto cortado com reticências | Descrição da flag, URLs do provedor e corpo de template/mensagem são cortados sem title; em 375 px o identificador do provedor mostra só "00000000-0000-4". | `src/pages/admin/FeatureFlagsPage.tsx:214` | 5 | sim | backlog |
| CONFIG-40 Trocar verde e âmbar fixos pelas cores do tema | Quatro pontos usam emerald-600, amber-500/600 e orange-500 direto, fora das cores success e warning do tema. | `src/pages/admin/SsoSettingsPage.tsx:332` | 4 | NÃO VERIFICADO VISUALMENTE | E066 |

### COR

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| COR-01 Trocar as 5 escalas cruas dos mapas de calor por tokens com zero neutro | As 35 classes das 5 escalas não têm variante dark: no tema escuro a célula de valor zero (bg-blue-50/bg-green-50) fica quase branca, contraste 16,0:1 e 16,7:1 com o card, e a célula cheia só 3,3:1 e 5,4:1, ou seja, a leitura se inverte; no claro o zero do calendário some (1,05:1). | `src/components/dashboard/heatmaps.tsx:17` | 35 | sim | E013 |
| COR-02 Usar tokens nos widgets Notificações e Status do sistema do Dashboard | As 21 classes fixas (bg-blue-100/text-blue-800, bg-yellow-100…, bg-green-100…) não têm dark: no tema escuro viram blocos claros, 14,3:1 (blue-100) contra o card escuro, e o horário em opacity-60 some dentro deles. | `src/components/dashboard/NotificationsWidget.tsx:18` | 21 | sim | E012 |
| COR-03 Usar tokens nos dias do Calendário para o texto aparecer no tema escuro | O texto dos dias (text-*-700 sobre bg-*-500/10, sem dark:) tem no tema escuro 2,28:1 (feriado), 2,52:1 (ausente), 2,96:1 (atrasado) e 3,02:1 (presente); o mínimo é 4,5:1. | `src/pages/CalendarPage.tsx:34` | 18 | sim | E014 |
| COR-04 Trocar as etiquetas cruas das capturas de tela por tokens | São 18 cores cruas mais 10 white/black; branco em texto de 10px sobre amber-500, green-500 e blue-500 tem 2,15:1, 2,22:1 e 3,76:1 (cor pura) nos dois temas. | `src/components/ScreenCapturesCard.tsx:415` | 18 | NÃO VERIFICADO VISUALMENTE | E065 |
| COR-05 Usar tokens no painel de aprovação de redefinição de senha | São 33 classes cruas em 14 linhas para 3 estados; os cards têm dark:, mas o selo Aprovado e o botão Aprovar (bg-green-600) não, e no claro o rótulo Pendentes (yellow-600 sobre yellow-50) tem 2,83:1 e Aprovadas 3,07:1. | `src/components/auth/PasswordResetApprovalPanel.tsx:52` | 33 | NÃO VERIFICADO VISUALMENTE | E065 |
| COR-06 Usar tokens nos tipos de análise da Análise com IA | As 21 classes não têm dark: no escuro o selo cai para 2,86:1 (purple-600), 2,96:1 (blue-600) e 3,39:1 (red-600); no claro amber-600 tem 2,95:1 e green-600 2,94:1. | `src/pages/AIAnalysisPage.tsx:26` | 21 | NÃO VERIFICADO VISUALMENTE | E066 |
| COR-07 Tornar o aviso de monitoramento legível no tema claro | As 21 classes foram feitas só para fundo escuro: no claro o título amber-300 tem 1,34:1, blue-300 1,61:1, o texto amber-400 1,59:1 e blue-400 2,34:1, ainda reduzidos por opacity-80 na linha 64. | `src/components/MonitoringNotice.tsx:40` | 21 | NÃO VERIFICADO VISUALMENTE | E015 |
| COR-08 Usar tokens nos estados do painel de comentários da violação | Quatro dos cinco estados usam branco sobre cor viva abaixo de 4,5:1 nos dois temas: Aberto 1,91:1 (yellow-500), Resolvido 2,22:1, Reconhecido 3,76:1 e Em Investigação 4,12:1. | `src/components/ViolationCommentsPanel.tsx:51` | 8 | NÃO VERIFICADO VISUALMENTE | E065 |
| COR-09 Usar tokens nas setas de tendência e na previsão | São 16 classes cruas mais dois hex: "-15%" em green-600 tem 3,22:1 no claro, orange-500 2,89:1 e green-500 2,22:1, e a mesma alta é laranja em /ai/trends e vermelha em /violations. | `src/components/ui/TrendIndicators.tsx:35` | 16 | sim | E066 |
| COR-10 Usar tokens no medidor de força e na confirmação de senha | São 20 classes cruas; o nível da senha em texto tem no claro 1,91:1 (yellow-500), 2,22:1 (green-500), 2,46:1 (emerald-500) e 2,89:1 (orange-500), e "forte" e "muito forte" diferem só por dois verdes. | `src/components/auth/PasswordStrengthChecker.tsx:151` | 20 | NÃO VERIFICADO VISUALMENTE | E065 |
| COR-11 Usar tokens em faixas de produtividade, medalhas e rankings | São 20 classes cruas em 4 arquivos; no claro yellow-500 tem 1,91:1, green-500 2,22:1, gray-400 2,60:1 e orange-500 2,89:1; no escuro gray-500 tem 3,61:1. | `src/components/ProductivityCard.tsx:60` | 20 | sim | E066 |
| COR-12 Usar tokens nos cards de resumo de Internet e de Horas | São 9 ícones com paleta crua, sem dark:, em telas cujos outros cards usam token; no escuro blue-600 tem 3,32:1 e no claro green-500 2,22:1 e orange-500 2,89:1. | `src/pages/InternetAccessPage.tsx:51` | 9 | sim | E066 |
| COR-13 Usar tokens nos avisos e ícones de estado das telas de administração | São 32 classes cruas em 10 arquivos; sem dark:, "Em andamento" em blue-600 tem 3,32:1 e o texto de erro em red-600 3,66:1 no escuro; no claro amber-500 tem 2,15:1 e amber-600 3,19:1. | `src/pages/FontesSincronizacaoPage.tsx:64` | 32 | sim | E066 |
| COR-14 Usar tokens e corrigir a animação inexistente no formulário de feedback | São 8 classes cruas (estrela yellow-400 a 1,57:1 no claro; botões bg-green-600/bg-red-600 ignoram o texto do tema) e a classe animate-scale-in não existe no CSS gerado: só há o @keyframes, sem utilitária. | `src/components/ui/Feedback.tsx:63` | 8 | NÃO VERIFICADO VISUALMENTE | E065 |
| COR-15 Trocar o verde cru restante por success | Restam 5 usos de green-500/green-600/emerald-600 sem dark:; como texto, green-500 tem 2,22:1 e green-600 3,22:1 no claro. | `src/components/KeystrokeActivityCard.tsx:101` | 5 | NÃO VERIFICADO VISUALMENTE | E066 |
| COR-16 Trocar o laranja, âmbar e vermelho crus restantes por tokens | Restam 10 usos: nível Alto em orange-500 (2,89:1 no claro), selo Alta bg-orange-500, marcadores do mapa emerald-600/amber-500 com branco (3,67:1 e 2,15:1) e o X do toast de erro em red-300/red-50/red-400/red-600. | `src/lib/uebaLevels.ts:40` | 10 | NÃO VERIFICADO VISUALMENTE | E066 |
| COR-17 Mostrar os ícones que hoje são branco sobre branco em Analytics e Dispositivos | Dois ícones usam text-accent-foreground (cor de texto para fundo roxo) direto no card: 1,00:1 no claro e 1,07:1 no escuro, ou seja, não aparecem em nenhum tema. | `src/pages/AnalyticsPage.tsx:65` | 2 | sim | E016 |
| COR-18 Trocar text-white e ring-white fora de foto e vídeo por tokens | Das 70 ocorrências de white/black, 6 estão sobre superfície do tema: 4 na barra lateral, 1 no tooltip dos gráficos (ring-white/10, invisível no claro) e 1 na borda dos marcadores do mapa. | `src/components/AppSidebar.tsx:334` | 6 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-19 Igualar o véu escuro de diálogo, confirmação e painel lateral | Os três usam bg-black/80 fixo, mas só o diálogo desfoca o fundo (backdrop-blur-sm); alert-dialog e sheet não, então há 2 aparências para a mesma função. | `src/components/ui/dialog.tsx:23` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-20 Trocar os hex de tela por token | Seis cores hex fixas ficam na tela e não mudam com o tema: #8884d8 e #82ca9d são as cores de exemplo da biblioteca de gráficos (a segunda tem 1,93:1 no claro), #f97316 2,80:1, #94a3b8 2,56:1 e o placeholder #9ca3af. | `src/pages/admin/EdgeFunctionDashboard.tsx:127` | 6 | sim | E066 |
| COR-21 Parar de enfraquecer texto com opacidade | São 8 textos com cor já suave e opacidade por cima: muted-foreground/60 tem 2,50:1 no claro e 3,21:1 no escuro, /80 3,66:1, warning/80 1,84:1, success/80 2,52:1, destructive/80 3,73:1, além de opacity-60/70 em horário e subtítulo. | `src/components/Header.tsx:305` | 8 | sim | E041 |
| COR-22 Criar a paleta única de gráficos em token e usá-la nos gráficos base | Os 8 gráficos base trazem 40 cores literais em 3 paletas (linha/área começa em azul, barra/pizza começa em vermelho, calor em azul hex) e nenhuma muda no escuro, onde o azul 243 75% 59% cai para 2,82:1 contra o card (mínimo 3:1). | `src/components/charts/BaseLineChart.tsx:38` | 41 | sim | E042 |
| COR-23 Usar a paleta única nas telas que montam a própria lista de cores | Além das 3 paletas base há mais 8 listas locais, cada uma em ordem própria; "por funcionário" usa vermelho/laranja/amarelo como simples ordem e "Por Departamento" pinta Marketing de vermelho, cor que em outras telas é erro. | `src/components/ViolationsByEmployeeChart.tsx:20` | 8 | sim | backlog |
| COR-24 Manter a cor da produtividade ao trocar Área por Barras em Analytics | A legenda é fixa em azul (hsl 243), mas o gráfico de barras é criado sem cor e assume o 1º item da sua paleta, vermelho hsl(0, 84%, 60%): legenda e barras não batem em 1 dos 3 tipos. | `src/pages/AnalyticsPage.tsx:79` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-25 Pintar a severidade da telemetria pelo nome, não pela ordem | O donut usa PIE_COLORS[i]: a cor depende da ordem em que os registros chegam; no print "low" sai amarelo e "medium" vermelho, e na área ao lado Lentas é sempre amarelo e Erros roxo. | `src/components/admin/telemetry/TelemetryCharts.tsx:118` | 1 | sim | backlog |
| COR-26 Usar um único mapa de cor de severidade em listas, detalhes e gráficos | Há 17 mapas de severidade divergentes: "medium" é azul em 6 e amarelo em 11, "low" tem 4 cores (cinza, primária, verde e azul); em /alerts, na mesma tela, o gráfico mostra Alto amarelo e Médio azul e a lista mostra high vermelho e medium amarelo. | `src/pages/AlertsPage.tsx:36` | 17 | sim | E085 |
| COR-27 Dar tooltip do tema aos 7 gráficos que mostram a caixa branca padrão | Sete <Tooltip> sem estilo usam o padrão da biblioteca (fundo #fff fixo) e o título herda a cor de texto do tema: no escuro fica texto quase branco sobre branco, 1,18:1. | `src/pages/AnalyticsApplicationsPage.tsx:90` | 7 | NÃO VERIFICADO VISUALMENTE | E017 |
| COR-28 Trocar o estilo de tooltip copiado em 20 arquivos por ChartTooltipContent | Vinte arquivos repetem contentStyle à mão com raio 8px (fora da escala 6/10/12) ou sem raio, enquanto os gráficos base já têm ChartTooltipContent; são 2 aparências de tooltip. | `src/pages/AttendancePage.tsx:202` | 38 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-29 Subir os eixos dos gráficos para 12px | Os eixos de 14 arquivos usam fontSize 9, 10 ou 11, menor que o mínimo de 12px e que os 12px dos gráficos base. | `src/components/admin/telemetry/TelemetryCharts.tsx:198` | 36 | sim | E048 |
| COR-30 Dar tamanho e cor do tema aos eixos e grades sem estilo | Eixos sem tick.fontSize herdam 16px, maiores que o corpo do texto, e 3 telas usam o cinza #666 fixo (3,04:1 no card escuro); em 2 a grade é #ccc fixo, 10,9:1 no escuro, mais forte que os dados. | `src/pages/AnalyticsTrendsPage.tsx:63` | 20 | sim | E048 |
| COR-31 Tirar o contorno branco das fatias no tema escuro | Nenhum dos 15 <Pie> define stroke, e o padrão da biblioteca é #fff: no escuro cada fatia ganha contorno branco de cerca de 17:1 contra o card, bem visível em Dashboard e Monitoramento. | `src/pages/AttendancePage.tsx:216` | 15 | sim | backlog |
| COR-32 Conter legendas e gráfico que saem do card em Violações e Gamificação | A 1366px a legenda "Por Status" passa da borda dos dois lados do card de 245px, a de níveis (9 itens sem quebra de linha) cobre o card vizinho, e o gráfico "Por Funcionário" tem 250px fixos numa caixa de 180px e invade o filtro "Todos os tipos". | `src/pages/ViolationsPage.tsx:479` | 3 | sim | E018 |
| COR-33 Dar espaço aos rótulos cortados dos eixos e do mapa anual | A 1366px "Classificação incorreta" e "Política pouco clara" perdem o começo (texto de 16px em eixo de 140px), "2026-12" perde o fim, as datas da linha do tempo se sobrepõem, e o mapa anual (53 semanas × 14px + 60px = 802px) é cortado num card de 525px com "Dez" sobre "Jan". | `src/pages/admin/DisputeMetricsPage.tsx:197` | 5 | sim | E037 |
| COR-34 Dar cor visível à 2ª fatia da pizza de Uso de Aplicações | A 2ª categoria usa hsl(var(--secondary)), cinza de fundo com 1,18:1 no claro e 1,15:1 no escuro contra o card (mínimo 3:1). | `src/pages/AnalyticsApplicationsPage.tsx:9` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-35 Unificar raios em sm 6, md 10, lg 12 e full | Há 605 classes de raio em 16 variações; 45 estão fora da escala alvo (rounded-xl 16px, rounded-2xl 20px, rounded-[2px]) e "rounded" sem sufixo (4px) aparece 65 vezes; cards usam 10, 12 e 16px. | `src/pages/Settings.tsx:111` | 101 | sim | E064 |
| COR-36 Reduzir as sombras a sm, md e lg | São 60 usos em 13 variações, com duas escalas paralelas (shadow-md/lg do Tailwind e --elevation-1..5); diálogo usa elevation-4, confirmação shadow-lg, toast elevation-3 e gráfico shadow-xl. | `src/components/ui/dialog.tsx:32` | 11 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-37 Criar escala de camadas e remover z-[100] e z-[9999] | O CSS declara 7 variáveis --z-* que nenhum arquivo usa, enquanto 31 usos trazem 7 valores soltos; aviso de rede, apresentação e toast dividem z-[100], e modal, menu e avisos fixos dividem z-50. | `src/components/NetworkStatusBanner.tsx:29` | 4 | NÃO VERIFICADO VISUALMENTE | E045 |
| COR-38 Trocar os tamanhos de letra avulsos pela escala | Há 94 tamanhos entre colchetes: 78 text-[10px], 7 text-[11px] e 1 text-[8px] abaixo de 12px; o G04 trata menu e cabeçalho, aqui ficam os outros arquivos. | `src/components/dashboard/SecurityPostureCard.tsx:161` | 78 | sim | E046 |
| COR-39 Limitar transições a 150–250ms | Das 38 durações, 22 passam de 250ms: 14 de 300ms, 6 de 500ms e 2 de 700ms; o cabeçalho de toda página desliza por 500ms e o painel lateral leva 500ms para abrir, embora o CSS já declare --duration-fast 150ms e --duration-base 250ms. | `src/components/layout/PageHeader.tsx:23` | 19 | NÃO VERIFICADO VISUALMENTE | E061 |
| COR-40 Dar texto à gravidade da notificação e do alerta de SLA recolhido | A gravidade da notificação no cabeçalho é só uma bolinha de 8px em 4 cores, sem texto nem aria-label; no menu recolhido, SLA violado, crítico e em atenção diferem só pela cor da bolinha, e o aria-label não diz qual é. | `src/components/Header.tsx:320` | 2 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-41 Dar nome acessível às células dos mapas de calor | Os dois mapas criam 168 botões (7×24) e cerca de 365 botões (um por dia) sem aria-label: a informação está só na cor e no tooltip de mouse, e cada célula é uma parada do Tab mesmo sem ação. | `src/components/dashboard/heatmaps.tsx:38` | 2 | sim | E013 |
| COR-42 Mostrar o valor certo e sem contagem nos cards de número | A contagem animada de 1200ms arredonda também o valor final (Math.round): 7,4h vira "7h" na tela enquanto o aria-label diz 7.4h, e aria-live="polite" anuncia cada passo; com movimento reduzido o valor sai certo. | `src/components/StatCard.tsx:20` | 1 | NÃO VERIFICADO VISUALMENTE | E011 |
| COR-43 Parar os pulsos infinitos em telas de trabalho | O ponto "Online" do cabeçalho pulsa sem parar em toda página, e há mais 3 pontos animate-ping (Dashboard, StatCard, StatusBadge, este repetido em cada violação aberta), além do ícone Salvar e do coração em /admin/dispute-escalation-audit que piscam. | `src/components/Header.tsx:233` | 6 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-44 Remover o efeito de levantar e crescer de quem não é clicável | Cards sem ação sobem 2px, ganham brilho e até cursor de clique (card-hover em 6 cards do painel, hover:-translate-y em lista e StatCard, scale 1.1 nas células do mapa), sinal que deveria ser só de item clicável. | `src/pages/dashboard/DashboardCharts.tsx:51` | 15 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-45 Simplificar a tela de carregamento do sistema | O carregamento usado nas rotas e guardas empilha 2 halos desfocados pulsando sem fim, zoom de 500ms, entrada de 700ms com atraso de 150ms e texto em maiúsculas a 80% de opacidade (3,66:1). | `src/components/ui/LoadingSpinner.tsx:37` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| COR-46 Apagar 58 classes e 14 animações sem uso do index.css | Cada uma das 58 classes foi procurada em todo .ts, .tsx e .css de src e no index.html, sem uso como classe: 446 linhas com seus @media, mais 141 linhas de 14 @keyframes; text-gradient está definida 2 vezes. | `src/index.css:186` | 72 | NÃO VERIFICADO VISUALMENTE | E150 |
| COR-47 Apagar 61 variáveis sem uso e as sombras que apontam para si mesmas | São 61 variáveis (89 linhas) sem uso vivo em src; --shadow-card-hover e --shadow-elevated usam var() do próprio nome, valor inválido em CSS, e --radius-md/lg têm 2 valores (8/10px no @theme, 10/12px em :root). | `src/index.css:89` | 61 | NÃO VERIFICADO VISUALMENTE | E150 |

### ENTRADA

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| ENTRADA-01 Fazer os gráficos do Dashboard caberem no card no celular | Em 375 a caixa do gráfico tem 200px e o gráfico desenha 280px: o eixo de datas sai 80px do card e cai por cima do título do card seguinte; na rosca, 120px contra 150px, a fatia cobre "Financeiro" na legenda. | `src/pages/dashboard/DashboardCharts.tsx:59` | 5 | sim | E008 |
| ENTRADA-02 Quebrar em linhas os botões do topo do Dashboard no celular | Em 375 a linha de período, Filtros, Apresentação e Personalizar mede 130px a mais que a tela: Apresentação sai cortado e Personalizar fica fora. | `src/pages/DashboardPage.tsx:165` | 3 | sim | E009 |
| ENTRADA-03 Mostrar inteiros os números do eixo vertical dos gráficos | Os gráficos puxam o eixo 20px para fora (left: -20) e sobram cerca de 40px para o número: com valor grande o rótulo vira "0000" sem os primeiros dígitos (print extremo 1366). | `src/components/charts/BaseAreaChart.tsx:67` | 3 | sim | backlog |
| ENTRADA-04 Corrigir "REDA??ES" e "S? ALERTA" no quadro de incidentes | Dois dos três contadores do quadro Incidentes DLP têm acento corrompido no próprio código e aparecem como "REDA??ES" e "S? ALERTA". | `src/components/dashboard/SecurityPostureCard.tsx:249` | 2 | sim | E010 |
| ENTRADA-05 Conter os endereços longos e o botão de copiar na tela da API | Em 375 dois endereços não quebram e passam 25px e 47px da tela; o botão de copiar fica por cima do comando e "/api/v1/employees/{id}" sai cortado sem dica. | `src/pages/ApiDocsPage.tsx:189` | 5 | sim | backlog |
| ENTRADA-06 Tirar o selo de cima dos dados do relatório verificado | Pelo código, o selo de 80px fica preso a 16px do canto direito (ocupa de 16 a 96px de altura) e o ID do relatório é alinhado à direita na mesma faixa, com texto de 8px e 10px dentro do selo. | `src/pages/VerifyReportPage.tsx:201` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-07 Avisar ao navegador que o tema é escuro nos campos nativos | O CSS não declara color-scheme em lugar nenhum: no tema escuro o ícone de calendário dos dois campos de data de /export é preto sobre fundo quase preto. | `src/index.css:666` | 3 | sim | backlog |
| ENTRADA-08 Trazer os indicadores do Dashboard para a primeira tela | Em 1366×768 o topo gasta 48px de barra + 89px de saudação + 381px de "Comece em 4 passos" + 77px de cabeçalho: o título só surge em y=587 e o número do primeiro indicador em y=714; "Comece em 4 passos" tem 22px, igual ao título, e os 4 indicadores medem 118, 94, 130 e 130px. | `src/components/onboarding/OnboardingChecklist.tsx:71` | 10 | sim | E069 |
| ENTRADA-09 Fechar os buracos dos quadros de baixo do Dashboard | Em 1366 o quadro Risco por colaborador tem cerca de 285px em branco ao lado de Incidentes DLP, Status do sistema cerca de 375px para uma linha só, e os títulos dos 4 últimos quadros têm 22px contra 14px dos demais; o 4º alerta aparece cortado porque a caixa de 240px não comporta 4 itens de 62px. | `src/pages/DashboardPage.tsx:316` | 10 | sim | E087 |
| ENTRADA-10 Arrumar o painel Personalizar do Dashboard | O painel mostra 7 emojis no lugar de ícones, a etiqueta crua do código em inglês (stats, chart, custom) em cada linha e uma alça de arrastar que não arrasta nada. | `src/components/DashboardCustomizer.tsx:32` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-11 Limitar a largura do formulário de exportação | Quatro campos e o botão ocupam 1040px em 1366 e cerca de 1560px em 1920, com 33% e 53% da área em branco embaixo; "Configurar Exportação" tem 22px, igual ao título da página, e o rótulo fica colado no campo. | `src/pages/DataExportPage.tsx:106` | 5 | sim | backlog |
| ENTRADA-12 Alinhar a tela da API à margem e aos títulos das outras telas | A página soma margem própria e o conteúdo começa a 44px da borda contra 20px das demais (282px em 1920); subtítulo de 16px é maior que o corpo de 13px e os 4 títulos de card têm 22px, iguais ao da página. | `src/pages/ApiDocsPage.tsx:73` | 6 | sim | backlog |
| ENTRADA-13 Alinhar a tela de instalação do agente e as etapas do topo | A margem dobrada empurra o conteúdo para 44 e 52px e o título para y=175 contra cerca de 103 nas outras telas; em 375 as 4 etapas quebram em 3 linhas com pontos separadores soltos, e em 1920 44% da tela fica vazia. | `src/pages/AgentOnboardingPage.tsx:126` | 5 | sim | backlog |
| ENTRADA-14 Dar destaque à mensagem da página não encontrada, não ao 404 | O "404" tem 160px (120 no celular) em peso 900 e a frase que explica o problema 18px, quase 9 vezes menor; a animação de entrada leva 500ms. | `src/pages/NotFoundPage.tsx:31` | 4 | sim | backlog |
| ENTRADA-15 Igualar as margens dos cartões de senha | O form fica entre o cartão e o conteúdo e soma margem: o campo de /forgot-password começa a 40px da borda, contra 16px do cartão de /reset-password; em 375 o link de aprovação passa da margem e chega a 13px da borda da tela, e sobram cerca de 48px embaixo. | `src/pages/ForgotPasswordPage.tsx:82` | 5 | sim | backlog |
| ENTRADA-16 Centralizar e completar a tela de verificar relatório | O conteúdo mede 463px e fica preso no topo, com cerca de 305px mortos embaixo em 1366×768 (617px em 1920×1080); não há marca nem link de saída, e em 375 o exemplo da assinatura sai cortado. | `src/pages/VerifyReportPage.tsx:102` | 4 | sim | backlog |
| ENTRADA-17 Aproximar cada atalho da tecla na Central de ajuda | A lista de atalhos ocupa a largura toda: a ação fica a cerca de 1000px da tecla em 1366 e 1500px em 1920; o cabeçalho é manual, com círculo de 48px que nenhuma outra tela interna tem. | `src/pages/HelpPage.tsx:184` | 4 | sim | backlog |
| ENTRADA-18 Tornar confortável a leitura da política de monitoramento | O texto legal corre em 13px com cerca de 110 caracteres por linha em 736px; o confortável vai até 75. | `src/pages/MonitoringPoliciesPage.tsx:86` | 2 | sim | backlog |
| ENTRADA-19 Trocar as cores fixas por cores do tema nas telas de entrada | 14 linhas usam verde, amarelo, vermelho e azul fixos; no tema escuro as notificações do Dashboard viram blocos pastel claros (azul e amarelo) com texto a 60–80% de opacidade. | `src/components/dashboard/NotificationsWidget.tsx:18` | 14 | sim | E066 |
| ENTRADA-20 Mostrar os indicadores na hora, sem contagem e entrada longas | O número do indicador conta de 0 até o valor em 1.200ms e o card entra em 400ms com atraso de até 240ms; por mais de 1 segundo a tela exibe números que não existem. | `src/components/StatCard.tsx:20` | 4 | sim | backlog |
| ENTRADA-21 Avisar quando o Dashboard não consegue carregar os números | Indicadores, alertas, atividades e aplicativos ignoram o erro da consulta: se ela falha, a tela mostra 0 em tudo, "Sem alertas ativos… Ambiente estável" em verde e "Tudo tranquilo! Sem violações". | `src/pages/DashboardPage.tsx:56` | 7 | NÃO VERIFICADO VISUALMENTE | E108 |
| ENTRADA-22 Remover o botão X sem função das notificações do Dashboard | O X de cada notificação chama onDismiss, mas o Dashboard nunca passa essa função: em 100% dos cliques nada acontece; os dois botões têm 24px e nenhum nome para leitor de tela. | `src/components/dashboard/NotificationsWidget.tsx:38` | 3 | sim | backlog |
| ENTRADA-23 Tornar visível, confirmada e avisada a exclusão de tarefa | A lixeira da tarefa só aparece com o mouse em cima (opacity-0), tem 24px e apaga do banco sem perguntar; se criar, concluir ou apagar falha, o erro vai só para o log e a tela mostra como feito. | `src/components/dashboard/QuickTasksWidget.tsx:29` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-24 Mostrar o erro junto do campo e o que está em andamento no login | Os erros do login saem numa lista acima do formulário, sem marcar o campo; ao entrar, o botão troca o texto por um círculo; o botão do Google não muda; em /forgot-password o título do aviso é só "Erro" com a mensagem crua do servidor, e o envio certo só mostra um toast. | `src/pages/Auth.tsx:301` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-25 Tratar erro e campo obrigatório na instalação do agente | No passo 4 a consulta a cada 5 segundos não lê o erro e a tela gira "Aguardando primeiro sinal…" para sempre; no passo 1 o nome obrigatório vazio só gera um toast, e recarregar volta ao passo 1. | `src/pages/AgentOnboardingPage.tsx:61` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-26 Impedir exportação com data final antes da inicial | Os 2 campos de data não se limitam: dá para pedir fim anterior ao início e o pedido segue sem aviso; o nome obrigatório ou opcional das datas também não é dito. | `src/pages/DataExportPage.tsx:116` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-27 Só dizer "Copiado" quando a cópia deu certo | Nas 2 telas o texto vai para a área de transferência sem tratar falha: em /docs/api o aviso de sucesso sai mesmo se o navegador bloquear, e na instalação do agente nada aparece. | `src/pages/ApiDocsPage.tsx:68` | 2 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-28 Guardar período e departamento do Dashboard no endereço | Período, departamento e o painel de filtros vivem só na memória (3 useState): abrir um alerta e voltar, ou recarregar, devolve para "Semana" e todos os departamentos; o período usa role="tab" sem painel e o filtro não tem rótulo. | `src/pages/DashboardPage.tsx:48` | 5 | sim | backlog |
| ENTRADA-29 Não levar para "página não encontrada" pela trilha do topo | Para rota sem nome cadastrado a trilha inventa um link por pedaço do endereço: em 2 telas deste grupo "Docs" e "Agents" apontam para /docs e /agents, que não existem e caem no 404. | `src/components/layout/Breadcrumbs.tsx:70` | 2 | sim | E122 |
| ENTRADA-30 Ligar os rótulos aos campos de exportação | Os 4 rótulos não têm htmlFor: a verificação automática acusa 2 falhas críticas (as duas listas sem nome) e clicar no rótulo não leva ao campo. | `src/pages/DataExportPage.tsx:109` | 4 | sim | backlog |
| ENTRADA-31 Dar título principal e área principal às telas públicas | As 6 telas públicas não têm main e o atalho "Pular para o conteúdo" aponta para um alvo que não existe nelas; /forgot-password, /reset-password e a página não encontrada também não têm h1. | `src/pages/Auth.tsx:227` | 8 | sim | backlog |
| ENTRADA-32 Aumentar os alvos de clique das telas de senha | "Esqueceu a senha?" e "Voltar ao login" têm 19px de altura e o olho da senha 16×16px, contra 44px recomendados no toque; a seta que envia o login da empresa não tem nome e /reset-password não deixa ver a senha digitada. | `src/pages/Auth.tsx:400` | 8 | sim | backlog |
| ENTRADA-33 Fazer o Voltar da página não encontrada sempre funcionar | Aberta direto por um link, a página não tem histórico e o clique em Voltar não faz nada; ao lado, um link envolve um botão e gera 2 paradas de teclado para uma ação. | `src/pages/NotFoundPage.tsx:47` | 3 | sim | backlog |
| ENTRADA-34 Permitir verificar o relatório com Enter | Os 2 campos não estão dentro de um form: Enter não faz nada e o botão fica apagado sem dizer que falta o ID. | `src/pages/VerifyReportPage.tsx:141` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| ENTRADA-35 Tirar os mini gráficos da navegação por teclado | Os 2 mini gráficos dos indicadores estão marcados como invisíveis para leitor de tela, mas recebem foco: a verificação automática acusa 2 falhas graves (aria-hidden-focus). | `src/components/charts/Sparkline.tsx:34` | 2 | sim | backlog |
| ENTRADA-36 Acentuar os textos da ajuda, da senha e do Dashboard | 48 linhas de texto visível estão sem acento: a Central de ajuda quase inteira ("Funcionarios", "Conta e seguranca"), a tela de nova senha ("Link invalido", "As senhas nao coincidem") e o Dashboard ("ultimos 7 dias", "admissoes"). | `src/pages/HelpPage.tsx:36` | 48 | sim | backlog |
| ENTRADA-37 Mostrar o tipo do alerta em português | Alertas Recentes e Notificações exibem o código gravado no banco (blocked_site, usb_device, after_hours) como título de cada item: 4 alertas e 2 notificações por tela. | `src/hooks/useDashboard.ts:272` | 4 | sim | E134 |
| ENTRADA-38 Trocar jargão técnico por linguagem de gestor | O gestor lê "Nenhum registro em productivity_logs", "shadow", "O baseline roda diariamente", "DSAR", "2 dia(s)" e "políticas RLS no backend" em 4 telas. | `src/pages/dashboard/DashboardCharts.tsx:91` | 9 | sim | backlog |
| ENTRADA-39 Usar sempre "Funcionário" nas telas de entrada | O menu diz Funcionários, mas 14 textos visíveis de 5 telas dizem "colaborador", às vezes no mesmo campo: rótulo "Colaborador" com exemplo "Nome do funcionário". | `src/components/onboarding/OnboardingChecklist.tsx:19` | 14 | sim | E144 |

### GLOB

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| GLOB-01 Subir o corpo do texto para 14 px e separar o título de card em 16 px | O corpo rende 13 px (835 usos de text-sm) e o título de card 14 px (111 usos de text-base): menores que o padrão e quase iguais entre si. | `src/index.css:801` | 995 | sim | E038 |
| GLOB-02 Criar tons de leitura para verde, âmbar, azul e vermelho | Como texto no tema claro, verde rende 3,21:1, âmbar 2,14:1 e azul 2,85:1 no card (mínimo 4,5:1); o vermelho cai a 4,37:1 no fundo da página e a 4,31:1 no escuro. | `src/index.css:45` | 743 | sim | E039 |
| GLOB-03 Escurecer o texto sobre botões e selos verdes, azuis e vermelhos | Branco sobre verde rende 3,21:1 e sobre azul 2,85:1 no tema claro; cinza-claro sobre vermelho rende 3,43:1 no escuro. | `src/index.css:699` | 3 | sim | E043 |
| GLOB-04 Dar contorno visível aos campos de formulário | A borda do campo tem contraste 1,37:1 no claro e 1,23:1 no escuro (mínimo 3:1 para borda de controle). | `src/index.css:724` | 2 | sim | E044 |
| GLOB-05 Clarear textos apagados e item ativo do menu lateral | No menu, o e-mail e os ícones apagados rendem 2,88:1 e o item ativo 3,34:1 no claro; no escuro 3,76:1 e 4,15:1. O axe acusa isso em 107 das 113 telas. | `src/index.css:745` | 5 | sim | E040 |
| GLOB-06 Carregar só a fonte usada e dar a ela uma reserva | O CSS baixa 3 famílias e 11 pesos (Geist, Plus Jakarta Sans, JetBrains Mono); só a Geist é usada, e sem reserva além de `sans-serif`. | `src/index.css:1` | 2 | sim | E047 |
| GLOB-07 Trocar text-xl por título de seção de 18 px | 21 textos usam `text-xl`, tamanho intermediário sem função na escala de 7 papéis. | `src/pages/NotFoundPage.tsx:38` | 21 | sim | E046 |
| GLOB-08 Baixar o título padrão do card de 22 para 16 px | `CardTitle` nasce com 22 px, igual ao título da página; 68 cards usam esse padrão e 231 corrigem à mão. | `src/components/ui/card.tsx:72` | 299 | sim | E049 |
| GLOB-09 Encostar os botões do topo na borda direita | O grupo tema, notificações e avatar para em x≈942 px numa tela de 1366: 400 px vazios à direita, em toda tela logada. | `src/components/Header.tsx:170` | 1 | sim | E002 |
| GLOB-10 Tirar o roxo do botão ao passar o mouse | Botões `outline` e `ghost` pulam de cinza para roxo cheio com texto branco no hover, a cor de destaque mais forte da tela. | `src/components/ui/button.tsx:18` | 2 | sim | E059 |
| GLOB-12 Manter o menu na tela quando uma página quebra | A barreira de erro envolve todas as rotas por fora do layout: um erro numa tela apaga menu e topo, e clicar em Voltar mantém o aviso de erro nas telas seguintes. | `src/routes/AppRoutes.tsx:144` | 1 | sim | E098 |
| GLOB-13 Devolver o foco ao botão que abriu a janela | Medido no navegador: ao fechar com Esc, 20 das 22 janelas perdem o foco, porque abrem por estado e não por `DialogTrigger`. | `src/components/ui/dialog.tsx:55` | 20 | sim | E129 |
| GLOB-14 Ficar com um só link de pular para o conteúdo e nomes únicos de navegação | Tab passa por 2 links "Pular para o conteúdo principal"; duas regiões têm o mesmo nome "Navegação principal"; e o nome lido em Notificações e Menu do usuário não contém o texto visível (107 telas no axe). | `src/components/ui/SkipLinks.tsx:18` | 4 | sim | E130 |
| GLOB-15 Fazer o título do card seguir a ordem dos títulos | `CardTitle` é sempre `h3`; como a página só tem `h1`, 97 das 113 telas pulam um nível de título (axe heading-order). | `src/components/ui/card.tsx:69` | 97 | sim | E049 |
| GLOB-16 Usar letra de 16 px nos campos no celular | Em 375 px, 235 dos 237 campos medidos têm letra de 12 ou 13 px; abaixo de 16 o iPhone dá zoom e desloca a tela. | `src/components/ui/input.tsx:22` | 235 | sim | E139 |
| GLOB-17 Dar área de toque de 44 px aos controles no celular | Em 375 px, 4.163 dos 4.897 controles medidos têm menos de 44 px em um dos lados; os 5 botões do topo têm 32 px. | `src/components/Header.tsx:137` | 4163 | sim | E142 |
| GLOB-18 Respeitar a borda inferior do iPhone na barra do celular | A barra inferior usa a classe `safe-area-bottom`, que não existe no CSS (existe `safe-area-pb`), e rótulos de 10 px. | `src/components/layout/BottomNav.tsx:32` | 2 | sim | E140 |
| GLOB-19 Barrar cor crua e tamanho avulso no lint | Nada impede novos usos: hoje há 294 cores de paleta crua, 94 tamanhos de texto entre colchetes e nenhuma regra de estilo no ESLint. | `eslint.config.js:67` | 1 | NÃO VERIFICADO VISUALMENTE | E146 |
| GLOB-20 Criar a página de referência do design system | Não existe lugar que mostre os 7 papéis de texto, cores, botões, campos, card, tabela e estados; as 3 rotas `/dev/*` são simuladores. | `src/routes/AppRoutes.tsx:154` | 1 | NÃO VERIFICADO VISUALMENTE | E148 |
| GLOB-21 Testar sozinho estouro lateral e linhas visíveis nas telas principais | Os 5 testes de ponta a ponta cobrem só telas públicas e nenhum mede largura; hoje 22 telas estouram em 375 px e 32 de 34 tabelas longas mostram menos de 8 linhas. | `e2e/not-found.spec.ts:5` | 1 | NÃO VERIFICADO VISUALMENTE | E147 |
| GLOB-23 Dizer se cada seção do menu está aberta ou fechada | As 9 seções do menu abrem e fecham sem `aria-expanded`; o rótulo tem 10 px. | `src/components/AppSidebar.tsx:374` | 9 | sim | E130 |

### MAPA

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| MAPA-01 Atualizar o alerta aberto depois de clicar em Reconhecer | O clique grava no banco, mas só a lista é recarregada (chave alerts); a tela aberta usa outra chave (alert, id) e mantém o botão Reconhecer na tela: 0 sinais de sucesso. | `src/hooks/useAlerts.ts:54` | 1 | sim | E100 |
| MAPA-02 Avisar que o alerta foi reconhecido e travar o botão enquanto grava | As 2 gravações de alerta (um e todos) terminam sem nenhuma mensagem, e nenhum dos 3 botões fica desabilitado durante o envio. | `src/hooks/useAlerts.ts:65` | 3 | sim | E100 |
| MAPA-03 Pedir confirmação antes de Reconhecer Todos os alertas | Um clique marca como lidas TODAS as violações não lidas do banco, sem confirmação e sem desfazer; a lista mostra no máximo 100, então o número do botão pode ser menor que o total afetado. | `src/pages/AlertsPage.tsx:65` | 1 | sim | E100 |
| MAPA-04 Traduzir a lista e os filtros de Alertas para português | 12 textos em inglês: Acknowledge, Acknowledged (2), Unacknowledged, All, All Severities, Severity, Low, Medium, High, Critical e a data no formato Dec 23, 2026. | `src/components/AlertList.tsx:49` | 12 | sim | E133 |
| MAPA-05 Mostrar severidade, status e tipo em português em todas as telas | Em 10 pontos de 5 telas o valor do banco vai direto para a tela (low, critical, investigating, usb_device), enquanto os filtros e gráficos ao lado dizem Baixa, Crítica, Investigando. | `src/pages/ViolationsPage.tsx:613` | 10 | sim | E134 |
| MAPA-06 Permitir abrir o alerta a partir da lista de Alertas | A lista tem 0 links para /alerts/:id; a página de detalhe existe, mas só é aberta pelo cartão do Dashboard. | `src/components/AlertList.tsx:41` | 1 | sim | E124 |
| MAPA-07 Levar o clique na notificação do sino ao item avisado | Todas as notificações do sino abrem a mesma lista (/alerts) e já são marcadas como lidas no clique; a lista não destaca qual foi clicada. | `src/components/Header.tsx:316` | 1 | sim | backlog |
| MAPA-08 Traduzir filtros e tabela de Atividades para português | 15 textos em inglês: Employee, All employees (2), Start Date, End Date, Last 7 days, Last 30 days, Time, Application, Title, Duration, Type, Unknown app, Productive e Unproductive. | `src/components/ActivityFilters.tsx:24` | 15 | sim | E132 |
| MAPA-09 Impedir que um clique no crachá do dispositivo o desvincule | O crachá com o nome do dispositivo parece informação, mas 1 clique remove o vínculo na hora, sem confirmação; o aviso só aparece ao parar o mouse em cima. | `src/components/employees/EmployeeTable.tsx:186` | 1 | sim | E036 |
| MAPA-10 Consertar o vazio de Funcionários: botão morto e aviso na hora errada | Com 0 linhas a tabela mostra sempre 'comece criando' com um botão que não faz nada; a tabela não recebe o estado de carregamento, então isso também aparece enquanto carrega e quando o filtro não acha ninguém. | `src/components/employees/EmployeeTable.tsx:289` | 3 | sim | E102 |
| MAPA-11 Dizer qual violação está sendo resolvida e oferecer Cancelar | O diálogo Resolver não mostra funcionário nem descrição, tem 0 botões Cancelar, e no lugar habitual do Cancelar está 'Descartar', que grava a violação como descartada. | `src/pages/ViolationsPage.tsx:754` | 1 | sim | E101 |
| MAPA-12 Trocar os dois ícones de ver por uma única ação na lista de Violações | Cada linha tem 2 ícones sem texto que mostram a violação (janela rápida e página completa), e o do olho não tem nome nem dica. | `src/pages/ViolationsPage.tsx:638` | 2 | sim | E124 |
| MAPA-13 Subir as ações da violação para o topo e deixar um botão primário | Os 4 botões ficam no fim do cartão, depois da imagem (y≈1110 px no notebook de 768 px); sem contestação, 2 deles são primários (Reconhecer e Contestar); há 2 botões Voltar e o mesmo título 2 vezes. | `src/pages/ViolationDetailPage.tsx:226` | 4 | sim | E073 |
| MAPA-14 Confirmar o ponto em português, com nome e horário | O botão diz Entrada/Saída, mas as 4 mensagens dizem Clock-in/Clock-out e nenhuma cita quem foi registrado; na tela há 12 ou mais botões iguais. | `src/pages/TimeClockPage.tsx:175` | 4 | sim | E103 |
| MAPA-15 Travar Entrada e Saída enquanto o ponto é gravado | Nenhum dos 2 botões de ponto usa isPending: dois cliques rápidos disparam duas gravações, e não há sinal de que o primeiro clique foi aceito. | `src/pages/TimeClockPage.tsx:395` | 2 | sim | E103 |
| MAPA-16 Dizer que período Gerar Semanal e Gerar Mensal vão criar | Os 2 botões não dizem o período (semanal = semana passada; mensal = mês atual), não perguntam antes de criar folhas para todos e não mostram 'Gerando'; Aprovar não trava durante o envio. | `src/pages/TimesheetsPage.tsx:140` | 4 | sim | backlog |
| MAPA-17 Dar saída aos filtros de Capturas: Todos e Limpar filtros | O filtro de funcionário não tem a opção Todos e a tela tem 0 botões Limpar: depois de escolher alguém, só recarregando a página para voltar à lista completa. | `src/pages/ScreenshotsPage.tsx:92` | 2 | sim | E077 |
| MAPA-18 Mostrar carregamento e erro na lista de Usuários | A tela lê só os dados: durante a carga e quando a consulta falha ela afirma 'Nenhum usuário encontrado.' (0 de 2 estados tratados). | `src/pages/UsersPage.tsx:34` | 2 | sim | E109 |
| MAPA-19 Mostrar o papel do usuário em português e sem termos de banco | O papel aparece como gravado (admin, user, Admin) em 3 telas, e o detalhe cita 4 vezes tabelas internas (user_roles, user_companies). | `src/pages/UsersPage.tsx:126` | 7 | sim | backlog |
| MAPA-20 Trocar Gerenciar permissões pelo que o item do menu realmente faz | O item 'Gerenciar permissões' abre uma tela só de leitura: 0 controles para mudar o papel da pessoa; o único link leva à matriz geral de papéis. | `src/pages/UsersPage.tsx:146` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| MAPA-21 Trazer a lista de trabalho para antes dos gráficos | Em 1366x768 a primeira pessoa do Monitoramento só aparece em y≈910 px, e a primeira linha de Violações e de Funcionários em y≈720 px, depois de cartões e gráficos; no celular os filtros de Funcionários ficam em y≈1280 px. | `src/pages/MonitoringPage.tsx:215` | 3 | sim | proposta |
| MAPA-22 Oferecer o próximo passo no painel lateral do Monitoramento | O painel da pessoa mostra números, mas tem 0 botões ou links: dali não se chega ao perfil dela. | `src/pages/MonitoringPage.tsx:271` | 1 | sim | backlog |
| MAPA-23 Corrigir rótulo da atualização automática e o vazio do Monitoramento | O interruptor diz 'Auto-refresh' e não está ligado ao texto; com filtro sem resultado a tela manda 'Adicione funcionários'. | `src/pages/MonitoringPage.tsx:104` | 2 | sim | backlog |
| MAPA-24 Avisar quando os incidentes DLP não carregam | A consulta descarta o erro (lê só data) e a tela mostra 'Nenhum incidente registrado ainda.' tanto quando não há incidentes quanto quando a busca falhou. | `src/pages/admin/DLPIncidentsPage.tsx:61` | 1 | NÃO VERIFICADO VISUALMENTE | E114 |
| MAPA-25 Traduzir cabeçalhos da tabela de Incidentes DLP | 2 colunas em inglês (Classifier e Matches) e 1 frase técnica ('via Supabase Realtime'). | `src/pages/admin/DLPIncidentsPage.tsx:102` | 3 | NÃO VERIFICADO VISUALMENTE | backlog |
| MAPA-26 Usar a lixeira no botão de excluir regra | O botão Excluir usa o triângulo de alerta, o mesmo ícone do cartão Críticas; as 3 ações da linha são só ícones, sem dica ao passar o mouse. | `src/pages/admin/ViolationRulesPage.tsx:291` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| MAPA-27 Trocar Acesso Bloqueado por um convite ao aceite diário | Uma tarefa rotineira de todo dia aparece como erro: cadeado vermelho, cartão vermelho e o título Acesso Bloqueado, antes de dizer o que fazer. | `src/components/PolicyGate.tsx:104` | 1 | NÃO VERIFICADO VISUALMENTE | E067 |
| MAPA-28 Explicar por que Capturar Foto está desabilitado no aceite | O botão fica desabilitado enquanto não há localização, sem dizer o motivo no botão; se a permissão for negada, tentar de novo é um ícone de 12 px sem texto. | `src/components/PolicyAcknowledgmentDialog.tsx:418` | 2 | NÃO VERIFICADO VISUALMENTE | E067 |
| MAPA-29 Mostrar a confirmação de envio do feedback | A mensagem 'enviado' está dentro da janela que fecha antes de ela aparecer: 0 confirmações vistas; ela surge fora de hora na próxima abertura. | `src/components/Header.tsx:200` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| MAPA-30 Manter o menu acessível no celular em todas as telas | No celular o botão do menu só existe no Dashboard; em todas as outras telas ele vira a seta voltar, e a barra de baixo cobre só 5 destinos, sem Ponto Digital nem Alertas. | `src/components/Header.tsx:146` | 1 | sim | E120 |
| MAPA-31 Explicar quando a pessoa não tem acesso à tela que clicou | O menu mostra os mesmos 89 itens para todos os perfis; quem clica num item restrito volta ao Dashboard sem nenhuma mensagem (3 guardas). | `src/guards/index.tsx:52` | 3 | NÃO VERIFICADO VISUALMENTE | E121 |
| MAPA-32 Fazer o Voltar da visualização remota retornar a Dispositivos | A tela é aberta pelo menu de Dispositivos, mas o Voltar leva à instalação de agente; além disso há Snapshot (2 textos) em inglês. | `src/pages/LiveViewPage.tsx:92` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| MAPA-33 Mostrar o relatório pelo nome e com situação em português | O cartão repete 2 vezes o código do tipo (ex.: productivity) como título e etiqueta e não abre o relatório; no detalhe a situação aparece crua (completed, pending). | `src/pages/CustomReportsPage.tsx:57` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| MAPA-34 Usar os mesmos nomes: Funcionário e Violação nas telas do dia a dia | A aba do funcionário diz 'Infrações' (o menu diz Violações) e 'Timeline'; o campo é 'Colaborador' em 4 telas cuja lista se chama Funcionários. | `src/pages/EmployeeDetailPage.tsx:123` | 8 | sim | E144 |
| MAPA-35 Trocar o jargão do assistente de instalação do agente | 4 termos técnicos no passo a passo: Agent Key (3 pontos), stealth, RLS no backend e Onboarding. | `src/pages/AgentOnboardingPage.tsx:164` | 5 | sim | backlog |
| MAPA-36 Marcar os campos obrigatórios no cadastro de funcionário | Dos 7 campos, 4 são obrigatórios (nome, e-mail, departamento e cargo) e nenhum está marcado; a pessoa só descobre depois de clicar em Salvar. | `src/pages/EmployeeCreatePage.tsx:83` | 4 | sim | backlog |
| MAPA-37 Dizer período, carregamento e falta de dados em Aplicativos | A tela lê só os dados: sem dados, carregando ou com erro ela mostra os mesmos 3 cartões em branco, e em nenhum caso informa o período somado. | `src/pages/AnalyticsApplicationsPage.tsx:27` | 3 | sim | backlog |

### MONITOR

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| MONITOR-01 Impedir que versão e menu de ações saiam da tela em Dispositivos | Em 375 com dados normais o bloco direito da linha passa 80 px da borda e o menu de ações some; com textos longos passa 254 px em 1366 e 989 px em 375. | `src/pages/DevicesPage.tsx:366` | 24 | sim | E022 |
| MONITOR-02 Mostrar a borda e a situação das sessões gravadas sem corte | Em 1366 a lista de sessões tem a borda direita e a etiqueta de situação cortadas em todos os itens; em 375 os dois cartões passam 5 px da borda (375 px com textos longos). | `src/components/recordings/RecordingSessionList.tsx:68` | 3 | sim | E023 |
| MONITOR-03 Quebrar a linha dos filtros da Linha do tempo no celular | Em 375 os filtros passam 212 px da borda, o campo de data fica fora da tela e o título quebra em 3 linhas; com duração longa a hora sai do cartão do item. | `src/pages/ActivityTimelinePage.tsx:46` | 2 | sim | E020 |
| MONITOR-04 Abrir o calendário de 12 meses já na semana atual | O calendário precisa de cerca de 774 px e o cartão tem 525 em 1366: as semanas mais recentes ficam cortadas à direita, sem indicação de rolagem, e os rótulos "Dez." e "Jan." se sobrepõem. | `src/components/dashboard/heatmaps.tsx:224` | 1 | sim | backlog |
| MONITOR-05 Manter editar e excluir visíveis em regras de nome longo | Em 375 com nome longo, o texto da regra passa 143 px e os botões de editar e excluir ficam 247 px fora da tela, em todas as linhas. | `src/pages/InternetAccessPage.tsx:83` | 1 | sim | backlog |
| MONITOR-06 Conter nomes longos nos cartões de equipe do Monitoramento | Com nomes longos os cartões de captura ao vivo e de teclas passam 199 px da borda em 1366 e 418 px em 375. | `src/pages/MonitoringPage.tsx:302` | 5 | sim | backlog |
| MONITOR-07 Devolver o ícone invisível do cartão Mobile e trocar o emoji | O ícone do cartão Mobile é branco sobre branco no tema claro (contraste 1,00) e 1,08 no escuro; o funcionário é marcado com emoji, que muda de desenho em cada sistema. | `src/pages/DevicesPage.tsx:177` | 2 | sim | E016 |
| MONITOR-08 Trocar cores soltas pelos tokens em mapas de calor, regras e cartões | São 66 cores fixas do Tailwind em 5 arquivos; no tema escuro as 500 células vazias dos mapas de calor ficam quase brancas e viram o que mais brilha na tela. | `src/components/dashboard/heatmaps.tsx:17` | 66 | sim | E066 |
| MONITOR-09 Tornar legível o aviso de Modo administrador | No tema claro o título do aviso tem contraste 1,47 e o texto 1,83 (mínimo 4,5): azul claro sobre azul claro. | `src/components/MonitoringNotice.tsx:40` | 2 | sim | E015 |
| MONITOR-10 Compactar Atividades e dar data e funcionário à tabela | Em 1366×768 nenhuma linha aparece (1ª em y=1152): gráficos ocupam 362 px, mapas de calor 263, anomalias 138; as linhas têm 55 px e "Applications" tem os mesmos 22 px do título da página. | `src/components/ActivityChart.tsx:31` | 12 | sim | E074 |
| MONITOR-11 Trazer os funcionários do Monitoramento para mais perto do topo | Em 1366 o 1º funcionário aparece em y≈913, fora da tela: antes dele vêm KPIs (94 px), painel técnico de OCR (243) e dois gráficos (259). | `src/pages/MonitoringPage.tsx:130` | 9 | sim | E075 |
| MONITOR-12 Compactar cartões, gráficos e linhas de Dispositivos | Em 1366 a lista começa em y≈646 e cada item tem 79 px, então cabe 1 dos 24 aparelhos: KPIs usam 94 px e gráficos 259, repetindo os números dos KPIs. | `src/pages/DevicesPage.tsx:155` | 7 | sim | E076 |
| MONITOR-13 Juntar as regras de internet em uma lista única e compacta | Em 1366 cada regra é um cartão solto a cada 83 px, com a 1ª em y=362: aparecem 5 de 24; os 5 KPIs gastam 94 px e "Bloqueios" e "Total Bloqueados" se confundem. | `src/pages/InternetAccessPage.tsx:50` | 5 | sim | backlog |
| MONITOR-14 Identificar as capturas e alinhar os filtros em uma linha | Nenhuma das 24 miniaturas mostra de quem é nem a hora; o campo de data ocupa sozinho uma segunda linha inteira em 1366 e 1920, e capturas 16:9 são recortadas em quadrado. | `src/components/ui/ImageGallery.tsx:61` | 4 | sim | E077 |
| MONITOR-15 Compactar Transferências para a tabela subir | Em 1366×768 nenhuma linha aparece (1ª em y=910): cabeçalho em 28 px, KPIs 70 px, filtros 88 e gráficos 343; os títulos dos cartões têm 22 px, iguais aos números dos KPIs. | `src/components/file-transfers/FileTransferCharts.tsx:75` | 8 | sim | E093 |
| MONITOR-16 Fazer o relatório de sessões remotas caber em linhas simples | Em 1366×768 aparecem 2 sessões (1ª em y=591): as linhas têm 70 px porque data, agente, duração e encerramento quebram em 2 linhas, e chegam a 144 px com textos longos. | `src/pages/admin/LiveViewReportPage.tsx:183` | 7 | sim | backlog |
| MONITOR-17 Reduzir mapa e cartões do Monitoramento de celulares | Em 1366 a tabela de aparelhos começa em y=1432: o mapa tem ≈585 px (≈875 em 1920), há 8 KPIs em dois blocos (≈80 + 185) e as linhas têm 84 px, com o identificador quebrado em 2 linhas. | `src/components/map/OsmMap.tsx:203` | 6 | sim | backlog |
| MONITOR-18 Eliminar vazios e excesso de altura em Gravações | O bloco de eventos tem altura fixa de 420 px e deixa ≈250 px em branco com 2 eventos; o filtro usa 2 de 3 colunas; o gráfico de custo desenha uma barra de 725 px para uma empresa só. | `src/components/recordings/RecordingEventTimeline.tsx:64` | 4 | sim | backlog |
| MONITOR-19 Mostrar "Iniciar sessão" sem rolar na Visualização remota | Em 1366×768 o vídeo parado ocupa 571 px e o botão "Iniciar sessão" fica em y≈907, fora da tela; sobra um retângulo preto sem nenhuma orientação e os botões colados nele. | `src/pages/LiveViewPage.tsx:111` | 2 | sim | backlog |
| MONITOR-20 Usar o cabeçalho e as margens padrão nas telas de atividade e captura | Quatro telas somam 24 px de margem própria à do sistema e montam o título à mão; em outras três só o carregamento tem essa margem, e a tela pula quando os dados chegam. | `src/pages/ActivityDetailPage.tsx:25` | 11 | sim | E097 |
| MONITOR-21 Alinhar rótulo e valor nas telas de detalhe | Em 1366 mais da metade da área útil fica vazia (53% e 56%), rótulo e valor correm na mesma linha e, com texto longo, os ícones de 16 px encolhem até sumir. | `src/pages/ActivityDetailPage.tsx:38` | 8 | sim | backlog |
| MONITOR-22 Pedir confirmação antes de remover ou desativar um dispositivo | Um clique em "Remover" apaga o dispositivo na hora, em 2 lugares, sem perguntar e sem desfazer; na lista fica logo abaixo de "Desativar". | `src/pages/DevicesPage.tsx:434` | 3 | sim | E104 |
| MONITOR-23 Avisar quando atividades e captura não carregam | Nenhuma das 4 telas trata erro de carregamento: uma falha de conexão aparece como "nenhuma atividade" ou "não encontrado", em texto solto e sem caminho de volta. | `src/pages/ActivitiesPage.tsx:27` | 4 | sim | E110 |
| MONITOR-24 Avisar quando listas de monitoramento e segurança não carregam | Em 6 telas, falha ao carregar aparece como lista vazia: "Nenhum dispositivo encontrado", "Nenhuma transferência encontrada", "Nenhuma sessão no período". | `src/hooks/useMonitoringPage.ts:35` | 9 | sim | E110 |
| MONITOR-25 Dar mensagem a gráficos e tabela sem dados | Sem dados, "Applications" vira um cartão branco de 362 px, a tabela de atividades mostra só o cabeçalho e 5 gráficos de Dispositivos e Monitoramento ficam em branco. | `src/components/ApplicationBreakdown.tsx:18` | 7 | sim | backlog |
| MONITOR-26 Separar "nada com este filtro" de "nada cadastrado" | Em 3 telas, buscar algo que não existe responde "Adicione funcionários", "Registre dispositivos" ou "Crie regras", como se o sistema estivesse vazio; nenhuma oferece limpar o filtro. | `src/pages/MonitoringPage.tsx:211` | 3 | sim | backlog |
| MONITOR-27 Guardar os filtros de atividades e capturas no endereço | As 3 telas guardam funcionário, data e busca só na memória: ao abrir uma captura e voltar, tudo recomeça; na Linha do tempo e em Capturas não há como tirar o funcionário escolhido. | `src/pages/ActivitiesPage.tsx:19` | 7 | sim | backlog |
| MONITOR-28 Guardar os filtros das listas de monitoramento no endereço | Em 6 listas os filtros só existem na memória e somem ao atualizar a página ou voltar; das 7 listas com filtro do grupo de segurança, só Transferências os guarda. | `src/hooks/useMonitoringPage.ts:30` | 6 | sim | backlog |
| MONITOR-29 Dar rótulo aos seletores que mostram só "Todos" | Em Monitoramento e Dispositivos há dois seletores lado a lado escritos "Todos", sem rótulo; o de Internet também não diz o que filtra, e o de Atividades tem rótulo sem ligação com o campo. | `src/pages/MonitoringPage.tsx:193` | 6 | sim | backlog |
| MONITOR-30 Permitir abrir o funcionário do Monitoramento pelo teclado | Os 12 funcionários, em grade ou lista, só abrem com o mouse; 23 barras de progresso não têm nome para leitor de tela e o painel lateral pede 400 px em uma tela de 375. | `src/pages/MonitoringPage.tsx:215` | 5 | sim | backlog |
| MONITOR-31 Tirar as 526 células dos mapas de calor da ordem do Tab | Cada célula dos dois mapas é um botão de 12 a 17 px, sem nome e sem ação: a verificação de acessibilidade acusa 526 e o teclado precisa passar por todas antes de chegar à tabela. | `src/components/dashboard/heatmaps.tsx:38` | 2 | sim | backlog |
| MONITOR-32 Dar título e uma só trilha ao detalhe da captura | A tela não tem nenhum título (h1), mostra duas trilhas de navegação e o botão "Baixar" é um botão dentro de um link, que recebe foco duas vezes. | `src/pages/ScreenshotDetailPage.tsx:34` | 3 | sim | backlog |
| MONITOR-33 Remover o "Voltar" repetido e o "Limpar seleção" que nunca serve | A Visualização remota tem 2 botões "Voltar", e o da direita leva sempre à instalação de agentes, mesmo vindo de Dispositivos; "Limpar seleção" fica desligado e, quando ligaria, está atrás da janela aberta. | `src/pages/LiveViewPage.tsx:92` | 2 | sim | backlog |
| MONITOR-34 Aumentar as miniaturas de Capturas no celular | Em 375 a galeria mantém 4 colunas e cada captura fica com cerca de 62 px de lado; o modo lista é só a mesma grade com 2 colunas. | `src/components/ui/ImageGallery.tsx:27` | 3 | sim | backlog |
| MONITOR-35 Acomodar as etiquetas do vídeo remoto em 375 | Em 375 as duas etiquetas em maiúsculas quebram em 2 linhas e "Agente 0000…" é cortado pela borda do vídeo. | `src/pages/LiveViewPage.tsx:114` | 3 | sim | backlog |
| MONITOR-36 Traduzir filtros, tabela e gráfico de Atividades | A tela mistura português e inglês: 5 colunas da tabela, 6 textos dos filtros, o título "Applications", "Unknown app" e "Productive/Unproductive" em todas as linhas. | `src/components/ActivityFilters.tsx:34` | 16 | sim | E132 |
| MONITOR-37 Usar um só nome em português para captura, sessão e linha do tempo | A mesma coisa tem nomes diferentes: "Screenshots", "Capturas" e "Snapshot"; "Live View" e "Visualização remota"; "Timeline" e "Linha do Tempo"; além de "Playback", "Payload", "Auto-refresh", "idle" e "Agent". | `src/pages/ActivityTimelinePage.tsx:47` | 16 | sim | backlog |
| MONITOR-38 Trocar "Colaborador" por "Funcionário" nas telas de administração | O menu e as telas principais dizem "Funcionário", mas 4 telas deste grupo dizem "Colaborador", em 9 textos visíveis. | `src/pages/admin/SessionRecordingsPage.tsx:117` | 9 | sim | E144 |
| MONITOR-39 Acentuar textos e explicar os avisos de sucesso | Há textos sem acento em 5 arquivos ("moveis", "seguranca", "violacoes", "Dominio", "Expressao regular", "ultimos") e avisos vagos como "Atualizado!", "Excluido!" e "Erro". | `src/pages/ActivitiesPage.tsx:82` | 14 | sim | backlog |
| MONITOR-40 Traduzir códigos internos mostrados como etiqueta | Etiquetas e textos exibem o código gravado no sistema: tipo de alvo (domain, url, regex), gravidade, tipo de violação, evento de auditoria, tipo de atividade, tipo de aparelho e o identificador do funcionário no gráfico. | `src/pages/InternetAccessPage.tsx:89` | 10 | sim | backlog |
| MONITOR-41 Escrever tamanhos, porcentagens e durações no formato brasileiro | Tamanhos e porcentagens usam ponto decimal ("121.2 MB", "26.5 h", "100.0%") e as durações não viram horas ("7020m 00s", "105min 46s", "16666667min"). | `src/pages/admin/SessionRecordingsPage.tsx:31` | 11 | sim | backlog |

### OPER

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| OPER-01 Quebrar os 4 botões do cabeçalho da telemetria no celular | Em 375px a linha de botões passa 240px da tela: Limpar e Atualizar ficam fora; no extremo, "1000000.0s" sai do card de KPI. | `src/pages/AdminTelemetriaPage.tsx:128` | 3 | sim | E020 |
| OPER-02 Fazer os cards da saúde de integrações caberem em 375px | Em 375px os cards Uptime, MTTR e Fallback passam 87px da tela (675px com texto longo): colunas p95/Máx., botões e o gráfico ficam cortados. | `src/components/admin/SlackWebhookMttrCard.tsx:86` | 6 | sim | E029 |
| OPER-03 Conter o gráfico de custo e a tabela ao lado em 375px | O ChartContainer com h-64 mantém aspect-video, então a largura vira 455px e empurra "Maior consumo de storage" 137px para fora do card. | `src/pages/admin/FinopsPage.tsx:366` | 2 | sim | E029 |
| OPER-04 Conter o erro longo e as abas da sincronização dentro da tela | O texto do erro da fonte não quebra (47px além da main em 1366 no extremo) e a barra de abas passa 71px em 375px, escondendo "Histórico". | `src/pages/FontesSincronizacaoPage.tsx:272` | 2 | sim | E029 |
| OPER-05 Limitar a largura do campo Serviço no registro de drill em 375px | Com um serviço de nome longo, o Select estica a coluna e a página ganha 13195px de rolagem lateral em 375px. | `src/pages/admin/DisasterRecoveryPage.tsx:295` | 1 | sim | backlog |
| OPER-06 Truncar nome de empresa e endpoint nas tabelas de limites e modelos | Com nome longo o badge de empresa quebra em 8 linhas e a linha da tabela passa de 73px para cerca de 183px; em modelos chega a cerca de 142px. | `src/pages/admin/RateLimitDashboardPage.tsx:482` | 4 | sim | backlog |
| OPER-07 Impedir que o valor "Desativado" encoste fora da caixa do WhatsApp | Em 1366 cada caixa de métrica tem cerca de 88px e o valor em 18px ("Desativado") passa a borda da caixa; o título do canal quebra em até 4 linhas ao lado do selo. | `src/pages/admin/IntegrationsHealthPage.tsx:476` | 5 | sim | backlog |
| OPER-08 Trocar cores soltas de estado pelos tokens do tema | 14 linhas usam green/amber/red/blue/emerald ou hexadecimal fixo, que não acompanham o tema (o traço #82ca9d some no claro). | `src/pages/FontesSincronizacaoPage.tsx:61` | 14 | sim | E066 |
| OPER-09 Subir os filtros e encurtar os gráficos da telemetria | A 1ª linha está em y=1180 e nenhuma linha aparece em 1366×768: KPIs 70px, tabelas problemáticas 142px, dois blocos de gráficos 277px cada, e os filtros, que também comandam os gráficos, só vêm depois deles. | `src/pages/AdminTelemetriaPage.tsx:144` | 1 | sim | backlog |
| OPER-10 Compactar o topo da sincronização para mostrar 8 linhas | A 1ª linha começa em y=602 e só 2 aparecem: cards de fonte 145px, abas 38px, cabeçalho do card com busca em linha própria 115px e linhas de 69px por causa do botão h-9 com p-4. | `src/pages/FontesSincronizacaoPage.tsx:216` | 5 | sim | backlog |
| OPER-11 Compactar os blocos de limites para caber mais linhas | A 1ª linha está em y=472 e só 1 aparece: cabeçalho 174px, 4 KPIs 107px (2 deles vazios com "Sem dados"), título e cabeçalho da tabela 116px, linhas de 73px pelos botões h-10 com p-4. | `src/pages/admin/RateLimitDashboardPage.tsx:298` | 4 | sim | backlog |
| OPER-12 Dar a primeira tela aos logs, não aos dois gráficos gigantes | A 1ª linha está em y=815 e nenhuma aparece em 1366: p-8 extra, KPIs 86px e gráficos de 345px ocupam tudo; a tela sem dados mostra dois eixos vazios de 300px. | `src/pages/admin/EdgeFunctionDashboard.tsx:63` | 4 | sim | backlog |
| OPER-13 Encurtar a saúde de integrações e igualar os cards de canal | São 4044px em 1366: a grade de 5 canais ocupa 612px e deixa um espaço de 1 card, o formulário Slack mais 410px, e o card de Uptime fica quase todo vazio ao lado da tabela MTTR em 1920. | `src/pages/admin/IntegrationsHealthPage.tsx:575` | 6 | sim | backlog |
| OPER-14 Reduzir a linha de 73px da lista de modelos de mensagem | Só 4 modelos aparecem em 1366×768: 1ª linha em y=422 e linhas de 73px, puxadas pelos botões h-10 com p-4; Switch e Badge repetem o mesmo estado. | `src/pages/admin/MessageTemplatesPage.tsx:213` | 4 | sim | backlog |
| OPER-15 Fazer os 6 tipos de dado da retenção caberem sem rolar | Só 3 das 6 linhas aparecem: 1ª linha em y=483 após 3 KPIs de 75px (um deles repete o Escopo do filtro) e 138px de título, filtro e cabeçalho; linhas de 69 a 84px. | `src/pages/admin/RetentionPoliciesPage.tsx:130` | 4 | sim | backlog |
| OPER-16 Limitar a tabela de regiões para o custo do mês subir na tela | O custo, que é a pergunta da tela, só aparece depois da tabela de regiões (linhas de 69px sem limite de altura: com 24 regiões ele passa de y=2000); h1 de 28px e títulos de card de 22px competem com o total. | `src/pages/admin/FinopsPage.tsx:123` | 5 | sim | backlog |
| OPER-17 Alinhar os formulários e deixar uma ação principal em DR | Dois botões cheios (Registrar teste e Registrar drill) na mesma tela; campos em grade de 4 e de 3 colunas não se alinham; RTO/RPO à esquerda e data com dias na mesma célula em 3 tabelas. | `src/pages/admin/DisasterRecoveryPage.tsx:263` | 7 | sim | backlog |
| OPER-18 Igualar os 3 cards e estreitar o formulário de privacidade | Só o card do meio tem a 3ª linha, os outros ficam com vazio embaixo; o formulário de 1 coluna ocupa 1600px com o interruptor a mais de 1200px do rótulo e 35% da tela vazia em 1920. | `src/pages/admin/ScreenCapturePrivacyPage.tsx:54` | 3 | sim | backlog |
| OPER-19 Mostrar erro de carga em vez de "vazio" ou "tudo bem" | Em 8 telas a falha da consulta não é tratada: a telemetria diz "Isso é bom!", os limites dizem "Nenhum limite configurado", a saúde some com os canais e a privacidade mostra "Desligado, 5 min" como se fosse o valor salvo. | `src/pages/AdminTelemetriaPage.tsx:58` | 11 | sim | E119 |
| OPER-20 Explicar a falha e o vazio no diagnóstico de servidores ICE | Se a configuração não carrega, o card "Servidores configurados" fica sem corpo, 63% da tela vazia em 1366 (74% em 1920) e o aviso é só um toast técnico em inglês que some. | `src/pages/admin/IceDiagnosticsPage.tsx:101` | 2 | sim | backlog |
| OPER-21 Pedir confirmação para apagar telemetria, região e fechar o mês | Três ações agem no primeiro clique: "Limpar +7d" apaga os registros antigos, a lixeira remove a região e "Fechar o mês" congela o período. | `src/pages/AdminTelemetriaPage.tsx:139` | 3 | sim | E105 |
| OPER-22 Trocar o confirm() do navegador pelo diálogo do sistema | Remover integração Slack e descartar mensagem da fila usam a caixa nativa do navegador (2 lugares), e o rótulo do botão é genérico. | `src/components/admin/SlackIntegrationsCard.tsx:460` | 2 | sim | backlog |
| OPER-23 Avisar quando o teste de backup é registrado | Registrar um teste de restauração não dá retorno na tela: o onSuccess só recarrega a lista, enquanto o drill mostra um texto. | `src/hooks/useDisasterRecovery.ts:139` | 1 | sim | backlog |
| OPER-24 Manter o diálogo do modelo aberto até salvar dar certo | closeDialog roda logo após mutate, sem esperar o resultado: se salvar falhar, o texto digitado se perde. | `src/pages/admin/MessageTemplatesPage.tsx:188` | 1 | sim | backlog |
| OPER-25 Manter o título da tela visível enquanto carrega | Edge Functions troca a página por um spinner em altura de tela cheia (h-screen, 768px) e Privacidade por um spinner solto: o título e a navegação somem. | `src/pages/admin/EdgeFunctionDashboard.tsx:46` | 2 | sim | backlog |
| OPER-26 Guardar filtros, busca e aba na URL | Nenhuma das 11 telas usa useSearchParams; em 5 delas o filtro, a busca, o período ou a aba se perde ao recarregar ou voltar. | `src/pages/AdminTelemetriaPage.tsx:40` | 9 | sim | backlog |
| OPER-27 Dar nome aos botões de ícone e aos seletores de filtro | O axe conta 137 controles sem nome: 73 em modelos, 52 em limites, 10 em integrações e 2 na telemetria; lápis e lixeira não dizem o que editam. | `src/pages/admin/RateLimitDashboardPage.tsx:422` | 14 | sim | backlog |
| OPER-28 Usar um só nome por tela no menu e no título | O menu diz "Edge Functions", "Diagnóstico ICE/TURN" e "Alta Disponibilidade"; os títulos dizem "Monitoramento de Edge Functions", "Diagnóstico STUN / TURN" e "Alta Disponibilidade e Failover". | `src/pages/admin/EdgeFunctionDashboard.tsx:65` | 3 | sim | E125 |
| OPER-29 Corrigir os textos sem acento em 5 telas | 80 linhas de texto da tela estão sem acento: "Retencao de dados", "Requisicoes", "Funcoes essenciais", "Nao da para desfazer", "sem usalo". | `src/pages/admin/RateLimitDashboardPage.tsx:283` | 80 | sim | E143 |
| OPER-30 Padronizar data, decimal e duração no formato brasileiro | Aparecem "4.5 h", "0.0%", "4813ms", período cru do banco e data de admissão com hora "00:00"; a tabela de funções usa o idioma do navegador. | `src/pages/admin/DisasterRecoveryPage.tsx:47` | 7 | sim | backlog |
| OPER-31 Traduzir termos técnicos e códigos do banco que vão para a tela | A tela mostra nomes internos: "dr_objectives", "blur_sensitive", "Records/Limit/Offset/Count", "Request ID", "Override", tipo do drill e severidade em inglês cru. | `src/pages/admin/DisasterRecoveryPage.tsx:133` | 18 | sim | backlog |
| OPER-32 Trocar "Colaboradores" por "Funcionários" na sincronização | A tela diz "Colaboradores" na aba, no card e nos textos enquanto o menu e o resto do sistema dizem "Funcionários". | `src/pages/FontesSincronizacaoPage.tsx:234` | 4 | sim | E144 |
| OPER-33 Tirar emojis e textos de 9 a 11px da telemetria e do uptime | 33 textos abaixo de 12px em 1366 na telemetria e 10 em integrações; a severidade usa emoji nos badges e nos filtros em vez de ícone com token. | `src/pages/admin/TelemetryComponents.tsx:30` | 19 | sim | backlog |

### PESSOAS

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| PESSOAS-01 Impedir texto sobreposto e coluna Ações cortada com mais de 50 funcionários | Acima de 50 funcionários entra a tabela virtual com 1140px de colunas fixas em ~1074px úteis a 1366: nome, e-mail, departamento e equipe se sobrepõem e a coluna Ações sai pela direita. | `src/components/VirtualizedTable.tsx:70` | 6 | sim | E035 |
| PESSOAS-02 Fazer o cabeçalho da ficha quebrar linha em vez de sair da tela | Em 375px a linha com avatar, dados e botões não quebra: status, telefone, Editar e Excluir ficam fora da tela; em 1366 com nome longo o status encosta no botão Editar. | `src/components/EmployeeHeader.tsx:49` | 4 | sim | E005 |
| PESSOAS-03 Separar os rótulos das 6 abas da ficha no celular | Seis abas em grid-cols-6 dividem ~343px em 375 (57px cada) e os rótulos se sobrepõem ("JornadaEstatísticasInfrações"). | `src/pages/EmployeeDetailPage.tsx:118` | 1 | sim | E004 |
| PESSOAS-04 Manter papel e menu do usuário dentro da tela no celular | Em 375 com nome longo o conteúdo passa 192px da tela: papel fora do card e botão de menu inalcançável; no detalhe nome e e-mail estouram o card. | `src/pages/UsersPage.tsx:111` | 4 | sim | E006 |
| PESSOAS-05 Trazer o botão de aumentar zoom do organograma para dentro da tela no celular | Em 375 a busca tem largura fixa de 256px e a barra não quebra: o botão Aumentar zoom é cortado e a página passa 17px da tela. | `src/pages/OrgChartPage.tsx:203` | 2 | sim | backlog |
| PESSOAS-06 Quebrar a legenda dos gráficos de rosca em vez de vazar do card | Com 9 níveis a legenda não quebra linha: invade o gráfico vizinho, sai pela borda direita (10px em 1366) e parte "Nível 9" em duas linhas; em 375 perde itens dos dois lados. | `src/pages/GamificationPage.tsx:218` | 2 | sim | E018 |
| PESSOAS-07 Fazer a linha do ranking caber em 375px com pontos e botões | Em 375 a página passa 107px da tela (201px no extremo): o botão Medalha é cortado, "Nível 9" quebra em 2 linhas e os totais grandes dos cartões passam da borda. | `src/pages/GamificationPage.tsx:252` | 5 | sim | E007 |
| PESSOAS-08 Trocar verdes e amarelos soltos pelos tokens de sucesso e aviso | 3 telas usam cores fixas do Tailwind (green-600, green-500, yellow-200/50/500) fora dos tokens; no tema escuro o destaque do pódio só existe por exceção manual. | `src/pages/EmployeeDetailPage.tsx:85` | 3 | sim | E066 |
| PESSOAS-09 Subir de 10px para 12px os textos da ficha do funcionário | 4 textos usam 10px (horas da jornada, selos da linha forense e dica do botão Voltar), abaixo do mínimo de 12px. | `src/components/timeline/DailyJourneyTimeline.tsx:59` | 4 | sim | E046 |
| PESSOAS-10 Mostrar 8 funcionários na primeira tela da lista em vez de nenhum | Em 1366x768 aparecem 0 linhas (4 em 1920): a 1ª começa em 724px porque antes vêm KPIs 104px, gráficos 277px, filtro 40px, cabeçalho 48px e vãos de 24px; cada linha tem ~72px. | `src/components/employees/EmployeeStatsCards.tsx:15` | 8 | sim | E070 |
| PESSOAS-11 Fixar a cor de cada status no gráfico de funcionários | A cor vem da ordem em que o status aparece nos dados: no extremo "Ativos" fica laranja e outro status fica verde; status sem tradução aparece com o nome técnico. | `src/pages/EmployeesPage.tsx:105` | 3 | sim | backlog |
| PESSOAS-12 Deixar um só título e a jornada no alto da ficha do funcionário | O nome aparece 2 vezes como título de 22px (143px e 245px) e há duas exclusões; em 1920 as abas param em 1080px enquanto os cards vão até a borda. | `src/pages/EmployeeDetailPage.tsx:71` | 7 | sim | E088 |
| PESSOAS-13 Compactar a lista de usuários para 10 linhas por tela | Cada usuário ocupa 75px (p-4 e avatar 40px): cabem 6 em 1366x768; em 1920 há 1128px vazios entre o nome e o papel e o nome (16px) é maior que o resto da tela (13px). | `src/pages/UsersPage.tsx:108` | 4 | sim | backlog |
| PESSOAS-14 Alinhar o cadastro de funcionário à esquerda e em uma coluna | O formulário é centralizado: começa 89px à direita do breadcrumb em 1366 e sobra 378px de cada lado em 1920; Telefone ocupa meia linha com a outra metade vazia e nenhum campo obrigatório é marcado. | `src/pages/EmployeeCreatePage.tsx:62` | 6 | sim | backlog |
| PESSOAS-15 Limitar a largura do convite de usuário e deixar um só Voltar | Os campos têm 1040px em 1366 e ~1590px em 1920 para um e-mail; o título do card tem 22px, igual ao da página, e há dois botões de voltar. | `src/pages/InviteUserPage.tsx:65` | 3 | sim | backlog |
| PESSOAS-16 Enxugar a ficha do usuário e tirar a repetição de nome e e-mail | Nome e e-mail aparecem 2 vezes em sequência, o avatar encosta no topo do card e os títulos de Acesso e Empresas ficam 8px desalinhados; o botão de voltar fica à direita, diferente das outras telas. | `src/pages/UserDetailPage.tsx:66` | 5 | sim | backlog |
| PESSOAS-17 Igualar os cards de papéis e abrir a edição de permissões em painel | Cards da mesma fileira têm 340px porque o Administrador lista 16 permissões: os demais ficam com 160px vazios; Excluir cai para a 2ª linha em 1366 e a edição estica o card com uma lista de 1 coluna. | `src/pages/RolesPage.tsx:134` | 6 | sim | backlog |
| PESSOAS-18 Encolher o gráfico e os cards de equipes para caber mais por tela | O gráfico ocupa 278px e a primeira equipe só aparece em 588px; o nome da equipe tem 22px, igual ao título da página, e cada card gasta uma linha inteira num botão Ver Detalhes. | `src/pages/TeamsPage.tsx:166` | 5 | sim | backlog |
| PESSOAS-19 Dar prioridade ao nome do membro na lista da equipe | No extremo em 1366 o selo do cargo ocupa ~495px sem cortar e deixa o nome com ~430px truncado; o nome tem 16px contra 13px do resto e em 375 a dica da busca aparece cortada. | `src/pages/TeamDetailPage.tsx:193` | 4 | sim | backlog |
| PESSOAS-20 Pôr Departamentos no mesmo cabeçalho e tamanho de card das outras telas | A tela tem título próprio e p-6 extra (começa 24px mais para dentro), nomes de 22px iguais ao título e, com nome longo, o ícone encolhe para ~5px e o card passa de 98px para ~215px. | `src/pages/DepartmentsPage.tsx:41` | 5 | sim | backlog |
| PESSOAS-21 Rebaixar os indicadores do departamento e alinhar a tela | Os números (28px) são maiores que o nome do departamento (22px), o título Descrição também tem 22px, e o p-6 extra empurra o conteúdo 24px; os ícones têm 32px. | `src/pages/DepartmentDetailPage.tsx:24` | 6 | sim | backlog |
| PESSOAS-22 Abrir o organograma centralizado na empresa e sem faixa vazia | Em 1366 a tela abre rolada à esquerda: a empresa (topo da árvore) fica fora da vista, há ~100px vazios sobre os departamentos e ~180px embaixo, sem indicação de que há mais à direita. | `src/pages/OrgChartPage.tsx:190` | 5 | sim | backlog |
| PESSOAS-23 Mostrar o ranking na primeira tela da Gamificação | Em 1366x768 aparece 1 linha inteira do ranking: antes vêm cartões 93px, gráficos 279px e abas 40px, e cada posição é um card separado de 65px com 12px de vão. | `src/pages/GamificationPage.tsx:238` | 6 | sim | backlog |
| PESSOAS-24 Pedir confirmação com o nome do item antes de excluir ou desvincular | Excluir departamento, desvincular dispositivo e remover conquista agem no 1º clique; excluir funcionário na ficha usa a caixa nativa do navegador e excluir papel usa um Dialog comum. | `src/pages/DepartmentsPage.tsx:89` | 5 | sim | E117 |
| PESSOAS-25 Dar função ao botão Criar funcionário e separar busca sem resultado | O estado vazio tem um botão que não faz nada, e a mesma mensagem "crie o primeiro" aparece quando o filtro não acha ninguém e enquanto a lista carrega. | `src/components/employees/EmployeeTable.tsx:289` | 3 | sim | E102 |
| PESSOAS-26 Mostrar erro com Tentar novamente em vez de lista vazia | Em 6 telas a falha de carregamento não é lida: aparece "Nenhum usuário encontrado", "Nenhuma funcao encontrada", "Nenhum departamento cadastrado" ou "Nenhuma empresa cadastrada"; em Usuários e Departamentos o mesmo texto aparece enquanto carrega. | `src/pages/UsersPage.tsx:34` | 6 | NÃO VERIFICADO VISUALMENTE | E109 |
| PESSOAS-27 Mostrar um só aviso ao criar, editar ou excluir funcionário | Cada operação dispara 2 avisos (o da página e o da própria gravação): 3 operações em /employees e a exclusão na ficha. | `src/hooks/useEmployeesPage.ts:190` | 5 | NÃO VERIFICADO VISUALMENTE | E106 |
| PESSOAS-28 Avisar quando um departamento é criado, excluído ou dá erro | Criar e excluir departamento não mostram aviso nenhum e, se a gravação falha, o diálogo fica aberto sem explicar; Criar aceita nome vazio. | `src/pages/DepartmentsPage.tsx:34` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| PESSOAS-29 Orientar quando o registro não existe e carregar no formato da ficha | Funcionário e departamento inexistentes viram uma frase solta com ~590px vazios, sem voltar; equipe não tem voltar; usuário não mostra nada; o carregamento usa p-6 e a tela pula 24px ao abrir. | `src/pages/EmployeeDetailPage.tsx:64` | 6 | sim | backlog |
| PESSOAS-30 Mostrar o erro do convite no próprio campo e limpar após enviar | E-mail inválido gera um alerta no topo, longe do campo e sem aria-invalid; depois do convite enviado os 3 campos continuam preenchidos, sugerindo reenviar. | `src/pages/InviteUserPage.tsx:51` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| PESSOAS-31 Guardar busca, filtros e abas na URL das telas de pessoas | Nenhuma das 8 telas usa useSearchParams: abrir um item e voltar, ou recarregar, perde a busca, o status, a equipe, a aba e o dia da jornada. | `src/hooks/useEmployeesPage.ts:94` | 9 | sim | E127 |
| PESSOAS-32 Fazer Voltar levar à lista de origem quando se entra por link direto | BackButton aceita fallbackPath, mas PageHeader não o repassa: abrindo a ficha por link, Voltar cai no Dashboard em 5 telas; em /admin/teams, tela de menu, o Voltar sobra. | `src/components/layout/PageHeader.tsx:27` | 7 | NÃO VERIFICADO VISUALMENTE | backlog |
| PESSOAS-33 Fazer empresa e departamentos do organograma responderem ao clique | Todos os nós são botões com realce ao passar o mouse, mas só equipe e funcionário têm destino: clicar em empresa ou departamento não faz nada; o leitor de tela ouve "department Financeiro". | `src/pages/OrgChartPage.tsx:175` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| PESSOAS-34 Ligar rótulo e campo nos diálogos e buscas de administração | 3 campos sem nome ligado: Nome do novo departamento (Label solto), nome da nova equipe (só placeholder) e busca de usuários (só placeholder). | `src/pages/DepartmentsPage.tsx:109` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| PESSOAS-35 Acentuar os textos de usuários, papéis, histórico e exclusão LGPD | Pelo menos 25 textos visíveis estão sem acento ("Nao foi possivel", "Funcoes e Permissoes", "Convidar usuario", "Historico de versoes", "acao e irreversivel"). | `src/pages/UserDetailPage.tsx:33` | 25 | sim | backlog |
| PESSOAS-36 Usar Funcionário, Violação e Papel como termos únicos | A mesma pessoa é "colaborador" em 5 lugares e "funcionário" no resto; a aba diz "Infrações" e a jornada "Violações"; o acesso é "função" em /admin/roles e "papel" no convite; há "Timeline", "Score", "Screenshots" e "badges". | `src/components/ActivityTimeline.tsx:77` | 13 | sim | E144 |
| PESSOAS-37 Traduzir status, papel, permissão e tipo de violação vindos do banco | O código imprime o valor cru em 7 pontos: status do funcionário, papel do usuário, nome e ação da permissão, módulo, tipo da violação; /admin/users/:id cita tabelas internas (user_roles, AuthProvider). | `src/components/EmployeeHeader.tsx:59` | 8 | sim | E135 |
| PESSOAS-38 Formatar datas e números no padrão brasileiro | A escala mostra 2026-12-23 em 3 pontos, a conta do usuário mostra segundos, as horas usam ponto ("2777777.8h", "0.0h") e os pontos não têm separador de milhar ("251999999748"). | `src/pages/EmployeeDetailPage.tsx:95` | 8 | sim | backlog |
| PESSOAS-39 Empilhar os campos de editar funcionário no celular | O diálogo usa 2 colunas fixas em 4 linhas: em 375 cada campo fica com ~140px, pouco para um e-mail ou nome. | `src/components/employees/EmployeeFormDialog.tsx:74` | 4 | NÃO VERIFICADO VISUALMENTE | backlog |
| PESSOAS-40 Trocar emojis das abas e lista nativa por componentes do sistema | 2 abas usam emoji e a terceira não tem ícone; o período usa 3 botões soltos com um deles em cor primária; a escolha de medalha usa a lista nativa do navegador, diferente do resto. | `src/pages/GamificationPage.tsx:233` | 4 | sim | backlog |

### PONTO

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| PONTO-01 Trocar o texto por um ponto de cor nos dias do calendário no celular | A 375 px cada dia tem cerca de 32 px de largura e o texto do estado (10 px) passa da célula: os nomes ficam escritos uns por cima dos outros em todas as semanas com registro. | `src/pages/CalendarPage.tsx:189` | 1 | sim | E024 |
| PONTO-02 Impedir que nome longo empurre a tela para o lado no celular | Sem coluna definida no celular, a grade cresce com o conteúdo: com nome longo a 375 px a página passa 381 px da largura em Ponto Digital e 397 px em Projetos. | `src/pages/TimeClockPage.tsx:344` | 3 | sim | E025 |
| PONTO-03 Cortar com reticências o nome do cliente no cartão do projeto | O nome do cliente não tem corte: a 1366 px um nome longo sai do cartão e avança cerca de 140 px sobre a coluna de tarefas. | `src/pages/ProjectsPage.tsx:387` | 1 | sim | backlog |
| PONTO-04 Fazer o cabeçalho com botões quebrar em duas linhas no celular | Título e botões ficam presos na mesma linha: a 375 px Folhas de Ponto passa 78 px da largura e corta "Gerar Mensal"; Projetos usa a mesma linha rígida. | `src/pages/TimesheetsPage.tsx:133` | 2 | sim | E020 |
| PONTO-05 Deixar as abas de Geofencing rolarem dentro da própria faixa | As 5 abas não quebram nem rolam: a 375 px a página inteira passa 247 px da largura. | `src/pages/GeofencingPage.tsx:131` | 1 | sim | E004 |
| PONTO-06 Alinhar o campo Período com os outros filtros | O rótulo "Período" fica ao lado do campo, e não acima: a 1366 px o campo aparece 24 px mais alto que Colaborador e Dispositivo. | `src/pages/GeofenceViolationsPage.tsx:148` | 1 | sim | backlog |
| PONTO-07 Mostrar o valor atual nos campos Bloco mínimo e Pausa que quebra | Os 2 campos aparecem vazios: a página usa defaultValue, que o Input ignora; sair do campo Pausa vazio dispara gravação de 0, porque vazio vira 0 e a condição aceita v >= 0. | `src/pages/admin/FocusTimePage.tsx:124` | 2 | sim | E001 |
| PONTO-08 Encurtar os dias no eixo do gráfico Horas por Dia | O formato EEE em português escreve o dia inteiro ("segunda 21/12") e o eixo usa 16 px, maior que o corpo de 13 px: a 375 px os 7 rótulos se sobrepõem. | `src/pages/HoursTrackingPage.tsx:50` | 3 | sim | backlog |
| PONTO-09 Trocar cores cruas por tokens no calendário, horas, escalas e posição | No tema escuro os estados do calendário usam tons 700 fixos e medem 2,5:1 (Ausente), 2,9:1 (Atrasado) e 2,8:1 (Presente), abaixo do mínimo de 4,5:1. | `src/pages/CalendarPage.tsx:34` | 13 | sim | E066 |
| PONTO-10 Subir para 12 px os selos e eixos que usam 10 e 11 px | Selos de estado em 10 px e eixos de gráfico em 10 e 11 px, abaixo do mínimo de 12 px, em 10 pontos de 4 telas. | `src/pages/TimeClockPage.tsx:387` | 10 | sim | E046 |
| PONTO-11 Tirar a margem extra dos ícones dentro dos botões | O Button já separa ícone e texto em 8 px (gap-2); os ícones ainda trazem mr-1 ou mr-2 e o vão chega a 12 ou 16 px. | `src/pages/TimeClockPage.tsx:398` | 12 | sim | E062 |
| PONTO-12 Fazer caber 8 folhas na primeira tela de Folhas de Ponto | A 1366×768 cabem 6 linhas: a primeira começa em 409 px (título até 182, indicadores 73, filtro 40, cabeçalho 67) e cada linha mede 55 px, chegando a cerca de 69 com o botão Aprovar. | `src/pages/TimesheetsPage.tsx:135` | 4 | sim | E068 |
| PONTO-13 Trazer a tabela de Assiduidade para a primeira tela | A 1366×768 aparecem 0 linhas: a primeira começa em 730 px porque indicadores (92 px) e gráficos (278 px) vêm antes; o KPI Horas Extra ainda sai do cartão com número grande. | `src/pages/AttendancePage.tsx:176` | 5 | sim | E078 |
| PONTO-14 Acertar tamanhos e botões do quadro de Ponto Digital | O h1 tem 28 px e o título do quadro 22 px, igual ao número dos indicadores; os 12 botões de Entrada e Saída são o controle principal e medem 28 px de altura, em roxo e vermelho cheios. | `src/pages/TimeClockPage.tsx:262` | 5 | sim | E086 |
| PONTO-15 Fazer o número mandar mais que o ícone e o título em Horas | Ícones dos indicadores têm 32 px e o número 22 px; os 3 títulos de cartão têm 22 px, iguais ao título da página; a busca do ranking ocupa uma linha dentro do cabeçalho. | `src/pages/HoursTrackingPage.tsx:110` | 8 | sim | backlog |
| PONTO-16 Juntar busca e abas em uma linha e baixar os indicadores de Escalas | O primeiro cartão de escala só começa em 414 px a 1366×768: os indicadores medem 92 px, com ícone em cima do número, e busca e abas ocupam duas linhas separadas (cerca de 64 px a mais). | `src/pages/WorkSchedulesPage.tsx:132` | 3 | sim | backlog |
| PONTO-17 Acabar com o buraco ao lado da lista de projetos | Sem projeto escolhido, a área de tarefas fica vazia abaixo de um aviso: buraco de 744×408 px a 1366 (38% da tela) e 1104×720 px a 1920 (46%). | `src/pages/ProjectsPage.tsx:75` | 4 | sim | E079 |
| PONTO-18 Alinhar o Calendário à mesma margem das outras telas | O conteúdo começa a 52 px da borda e as outras telas a 20 px; os números dos indicadores usam text-xl e os blocos são separados por 16 px em vez de 24. | `src/pages/CalendarPage.tsx:94` | 3 | sim | backlog |
| PONTO-19 Acertar tamanhos e o ponto de cor em Geofencing | O total mensal do painel usa 48 px, mais que o dobro do título da página (22 px); o ponto de cor da área não tem proteção e vira um risco com nome longo. | `src/components/geofence/GeofenceDashboard.tsx:88` | 3 | sim | backlog |
| PONTO-20 Passar de 3 para 8 ocorrências visíveis em Alertas de Geofence | A 1366×768 cabem 3 linhas: a primeira começa em 526 px (indicadores 86 px, cartão de filtros 121 px, 24 px de margem extra) e cada linha mede 73 px por causa do botão de 40 px; com texto longo vai a 200 px. | `src/pages/GeofenceViolationsPage.tsx:65` | 7 | sim | E080 |
| PONTO-21 Passar de 4 para 8 pessoas visíveis em Tempo de Foco | A 1366×768 cabem 4 linhas: a primeira começa em 506 px (margem extra 24, filtros 62, indicadores 77, cabeçalho do cartão cerca de 75 com título de 22 px) e cada linha mede 55 px; números alinhados à esquerda e quase toda interrupção em selo vermelho cheio. | `src/pages/admin/FocusTimePage.tsx:78` | 5 | sim | E081 |
| PONTO-22 Avisar quando os dados de ponto, folhas e projetos não carregarem | As 5 telas só tratam carregamento: se a consulta falha, a lista vazia padrão é mostrada como se fosse o resultado, com 0 mensagens de erro. | `src/pages/TimeClockPage.tsx:111` | 5 | NÃO VERIFICADO VISUALMENTE | E112 |
| PONTO-23 Avisar quando escalas, calendário e geofences não carregarem | Os 5 carregamentos (escalas, calendário, áreas, violações e painel) ignoram o erro e caem em lista vazia ou número em branco. | `src/hooks/useWorkSchedulesPage.ts:140` | 5 | NÃO VERIFICADO VISUALMENTE | E112 |
| PONTO-24 Não mostrar zero nos indicadores enquanto carrega | Só a tabela ou o gráfico tem esqueleto; os 14 indicadores das 3 telas exibem 0 até a consulta terminar. | `src/pages/TimesheetsPage.tsx:150` | 14 | NÃO VERIFICADO VISUALMENTE | backlog |
| PONTO-25 Mostrar um único aviso, em português, quando uma gravação falhar | O aviso geral de erro dispara em toda gravação: onde a tela já tem aviso próprio (Entrada, Saída, gerar folhas) saem 2 avisos para a mesma falha; em Aprovar folha e mudar tarefa sai só o geral, com o texto técnico devolvido pelo banco. | `src/lib/queryClient.ts:256` | 5 | NÃO VERIFICADO VISUALMENTE | E106 |
| PONTO-26 Travar o botão enquanto Entrada, Saída e Aprovar são gravados | Os 5 botões de gravação não olham isPending: continuam ativos durante o envio e aceitam um segundo clique. | `src/pages/TimeClockPage.tsx:395` | 5 | NÃO VERIFICADO VISUALMENTE | E103 |
| PONTO-27 Confirmar a remoção de escala e nomear o item em cada exclusão | Remover a escala de uma pessoa acontece em 1 clique, sem confirmação; 2 diálogos de Projetos não dizem qual item será excluído e 2 botões Excluir (escala e geofence) usam o roxo comum. | `src/pages/WorkSchedulesPage.tsx:310` | 5 | NÃO VERIFICADO VISUALMENTE | E118 |
| PONTO-28 Dizer que a tabela de Assiduidade para em 100 registros | A lista corta em 100 registros sem aviso nem "ver mais"; os indicadores acima contam todos. | `src/pages/AttendancePage.tsx:305` | 1 | sim | backlog |
| PONTO-29 Explicar o próximo passo quando a lista está vazia | Em 11 pontos o vazio é só uma frase ("Sem dados", "Nenhum registro encontrado"), sem dizer o motivo nem oferecer ação; em Alertas o vazio vira um cartão de cerca de 400 px sem "Limpar filtros". | `src/pages/TimesheetsPage.tsx:196` | 11 | sim | backlog |
| PONTO-30 Mostrar os blocos do dia onde a pessoa clicou | O detalhe abre abaixo da tabela, fora da tela com 24 pessoas, a linha clicada não fica marcada e, enquanto carrega, o texto diz "Nenhum bloco". | `src/pages/admin/FocusTimePage.tsx:211` | 1 | NÃO VERIFICADO VISUALMENTE | backlog |
| PONTO-31 Guardar busca e filtros no endereço em ponto, folhas e projetos | Busca, período, estado e projeto aberto vivem só na memória das 5 telas: recarregar ou voltar perde tudo. | `src/pages/TimesheetsPage.tsx:25` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| PONTO-32 Guardar aba, mês, dia e filtros no endereço nas outras telas | Aba de Escalas e Geofencing, mês do Calendário, dia do Tempo de Foco e filtros de Alertas somem ao recarregar: 5 telas sem nada no endereço. | `src/hooks/useWorkSchedulesPage.ts:156` | 5 | NÃO VERIFICADO VISUALMENTE | backlog |
| PONTO-33 Dar teclado e efeito real aos cartões e linhas clicáveis | Cartão de geofence e linha de Tempo de Foco só respondem ao mouse; o clique no cartão apenas desenha um contorno, e os dias do calendário mudam de cor ao passar o mouse sem fazer nada. | `src/pages/GeofencingPage.tsx:196` | 3 | sim | backlog |
| PONTO-34 Ligar cada rótulo ao seu campo nos formulários e filtros | São 39 rótulos sem ligação com o campo (15 em Projetos, 10 em Escalas, 8 em Geofencing, 3 em Alertas, 3 em Tempo de Foco) e o filtro de estado das folhas não tem nome. | `src/pages/WorkSchedulesPage.tsx:367` | 40 | NÃO VERIFICADO VISUALMENTE | backlog |
| PONTO-35 Tornar o estado da pessoa legível por leitor de tela no Ponto | O ponto de estado leva aria-label em um div sem função: a verificação automática acusa 12 casos na primeira tela, e o nome do estado já está escrito no selo ao lado. | `src/pages/TimeClockPage.tsx:371` | 12 | sim | backlog |
| PONTO-36 Traduzir os estados que aparecem em inglês na tela | O calendário não conhece early_departure e half_day e imprime o código do banco; Projetos mostra active, high etc. direto do banco e a posição da geofence mostra o tipo do evento. | `src/pages/CalendarPage.tsx:41` | 5 | sim | E135 |
| PONTO-37 Trocar clock-in, timesheets e tracking por português | Os 4 avisos do Ponto dizem Clock-in ou Clock-out enquanto o botão diz Entrada e Saída; a descrição das folhas diz Timesheets e o título de Horas diz Tracking; "Gerar Semanal" não informa que é a semana passada. | `src/pages/TimeClockPage.tsx:175` | 8 | sim | backlog |
| PONTO-38 Colocar os acentos em Tempo de Foco e no mapa do time | Há textos sem acento em 2 arquivos: "Bloco minimo", "Proporcao", "Interrupcoes", "Nao foi possivel", "Onde esta o time agora", "Ocupacao por area". | `src/pages/admin/FocusTimePage.tsx:70` | 19 | NÃO VERIFICADO VISUALMENTE | backlog |
| PONTO-39 Usar Funcionário no lugar de Colaborador | Alertas (3 textos), Tempo de Foco (2) e o painel de Geofencing (1) dizem Colaborador; o resto do sistema diz Funcionário. Em Alertas há ainda as colunas "Ação" e "Ações" lado a lado e "Exportar" que na verdade baixa um PDF. | `src/pages/GeofenceViolationsPage.tsx:124` | 6 | sim | E144 |
| PONTO-40 Mostrar datas, horas e percentuais no formato brasileiro | Escalas mostra hora com segundos ("09:00:00") e datas no formato do banco (aaaa-mm-dd) em 5 pontos; Alertas usa ano com 2 dígitos; Tempo de Foco escreve 58.7% com ponto; escala sem dias vira uma bolha cinza vazia. | `src/pages/WorkSchedulesPage.tsx:228` | 9 | sim | backlog |
| PONTO-41 Colocar os indicadores em duas colunas no celular | Nas 6 telas os indicadores empilham em 1 coluna a 375 px: a primeira linha da tabela só aparece em 1918 px (Assiduidade), 962 (Alertas), 807 (Tempo de Foco) e 798 (Folhas). | `src/pages/TimeClockPage.tsx:267` | 6 | sim | E141 |

### SEGUR

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| SEGUR-01 Conter "Fila de eventos" e "Histórico de entregas" na tela do celular | Em 375 px os dois cards passam 203 px da borda direita (596 px com texto longo), porque a grade não define a coluna base. | `src/pages/admin/SIEMPage.tsx:430` | 2 | sim | E029 |
| SEGUR-02 Fazer as abas da auditoria rolarem dentro da tela no celular | Em 375 px a barra de 4 abas passa 155 px da tela (179 px com números maiores) e "Alterações de cadastro" fica fora da vista. | `src/pages/AuditLogPage.tsx:130` | 1 | sim | E004 |
| SEGUR-03 Parar de sobrepor as linhas do histórico de auditoria no celular | Cada linha tem altura fixa de 80 px; em 375 px com texto longo o conteúdo passa de 90 px e a etiqueta de uma linha cobre o texto da anterior. | `src/pages/AuditLogPage.tsx:92` | 3 | sim | E030 |
| SEGUR-04 Impedir que texto longo empurre os cards para fora do celular | Com nome longo em 375 px, os 4 cards da digitação passam 180 px da tela e os 2 cards da visão geral de segurança passam 377 px; os interruptores de MFA e de IP somem. | `src/pages/admin/KeystrokeDetailsPage.tsx:183` | 6 | sim | E031 |
| SEGUR-05 Cortar o nome longo da tática dentro do card "Cobertura por tática" | Em 375 px a etiqueta com nome longo passa 115 px do card e o texto some na borda da tela. | `src/pages/admin/MitreMappingPage.tsx:182` | 1 | sim | backlog |
| SEGUR-06 Limitar a altura da lista de classificadores nas políticas DLP | A lista não tem limite: com 300 classificadores de nome longo a tabela de políticas começa a 7.068 px do topo e nenhuma política aparece em 1366×768. | `src/pages/admin/DLPPoliciesPage.tsx:326` | 1 | sim | backlog |
| SEGUR-07 Cortar nomes longos nas tabelas de segurança em vez de empilhar 9 linhas | Com nome de 80 letras em 1366×768 a linha vira 9 linhas de texto: sobram 2 linhas visíveis em incidentes, 1 no log e 0 em conectores, e as colunas da direita saem do card. | `src/pages/admin/DLPIncidentsPage.tsx:114` | 9 | sim | backlog |
| SEGUR-08 Separar nome e nota na lista de maior risco | Com nome de 80 letras em 1366 px a etiqueta "78 Crítico" encosta no nome (cerca de 2 px de folga), pois o nome não encolhe. | `src/pages/admin/ueba/UEBADashboardPage.tsx:142` | 1 | sim | backlog |
| SEGUR-09 Trocar laranja, verde e âmbar soltos pelas cores do sistema | 12 usos de cor fora dos tokens: o nível "Alto" usa laranja próprio (e #f97316 no gráfico) e a postura usa verde e âmbar próprios, diferentes do verde e do âmbar do card ao lado. | `src/lib/uebaLevels.ts:40` | 12 | sim | E066 |
| SEGUR-10 Subir para 12 px os textos de 10 e 11 px das telas de segurança | 12 trechos com 10 ou 11 px; em conectores são 120 textos abaixo de 12 px numa só tela, e nos gráficos do UEBA os eixos. | `src/pages/admin/DLPPoliciesPage.tsx:330` | 12 | sim | E046 |
| SEGUR-11 Usar o mesmo cabeçalho e a mesma margem nas 14 telas de segurança | 7 telas montam o título à mão (com ícone, peso 600 ou 700) e 4 somam margem própria: o conteúdo começa a 44 px em políticas, incidentes e custódia e a 20 px nas outras; 6 telas do menu gastam 40 px com "Voltar" acima do título. | `src/pages/admin/DLPPoliciesPage.tsx:185` | 17 | sim | E090 |
| SEGUR-12 Dar destaque à lista e não ao título repetido em Incidentes DLP | O título do card tem 22 px, igual ao título da página, e a lista cabe exatas 8 linhas porque há dois títulos e duas descrições antes dela (1ª linha a 316 px). | `src/pages/admin/DLPIncidentsPage.tsx:83` | 3 | sim | backlog |
| SEGUR-13 Mostrar 8 políticas sem rolar em Políticas DLP | Em 1366×768 aparecem 4 linhas: o card de classificadores ocupa 173 px antes da tabela e os dois títulos de card têm 22 px, igual ao título da página; no celular o título quebra em 2 linhas ao lado do botão. | `src/pages/admin/DLPPoliciesPage.tsx:186` | 5 | sim | E089 |
| SEGUR-14 Mostrar 8 eventos sem rolar no log do DLP | Em 1366×768 aparecem 4 linhas (1ª a 541 px): os cards de número tomam 82 px, o título com texto de ajuda e os filtros com rótulo em cima outros 150 px antes do cabeçalho da tabela. | `src/pages/admin/DLPRedactionLogPage.tsx:69` | 6 | sim | backlog |
| SEGUR-15 Mostrar 8 palavras sem rolar e tirar o status repetido | Aparecem 3 linhas em 1366×768: cada linha tem 73 px por causa dos botões de 40 px com 16 px de folga, o título da lista tem 22 px e o status aparece duas vezes (interruptor e etiqueta). | `src/pages/admin/SensitiveKeywordsPage.tsx:87` | 7 | sim | backlog |
| SEGUR-16 Mostrar 8 documentos sem rolar em Fingerprints | Só 2 linhas visíveis (1ª a 608 px): o aviso ocupa 91 px, os 3 cards com linha extra de texto 114 px, e cada linha 69 px. | `src/pages/admin/DlpFingerprintsPage.tsx:110` | 8 | sim | backlog |
| SEGUR-17 Pôr a lista de teclas na primeira tela em Detalhe de Digitação | Nenhuma linha aparece inteira em 1366×768 (1ª a 740 px): os filtros em 2 fileiras com título e descrição ocupam 234 px e os 4 cards 108 px; o cartão "Dispositivos" usa ícone de relógio. | `src/pages/admin/KeystrokeDetailsPage.tsx:86` | 8 | sim | backlog |
| SEGUR-18 Mostrar os conectores sem rolar e baixar a altura das linhas | Só 2 conectores visíveis (1ª linha a 597 px): aviso 91 px, cards 124 px e linhas de 84 px porque eventos, nome e situação quebram; a busca de 220 px corta a própria dica; "Na fila" usa ícone de carregando parado. | `src/pages/admin/SIEMPage.tsx:171` | 10 | sim | backlog |
| SEGUR-19 Pôr as classificações MITRE na primeira tela | Nenhuma linha inteira em 1366×768 (1ª a 777 px): aviso 91 px, cards 114 px e cobertura por tática 150 px vêm antes; as linhas têm 86 px e a busca corta a própria dica. | `src/pages/admin/MitreMappingPage.tsx:110` | 10 | sim | backlog |
| SEGUR-20 Compactar o formulário para os pacotes aparecerem na primeira tela | Nenhum pacote visível em 1366×768 (1ª linha a 719 px): o formulário de 5 campos ocupa 3 fileiras e 315 px, e os títulos dos cards têm 22 px, igual ao título da página. | `src/pages/admin/ForensicsPage.tsx:163` | 7 | sim | backlog |
| SEGUR-21 Fazer o risco crítico e a lista mandarem na tela do UEBA | Os 4 números têm 28 px (o título tem 22) e o primeiro é "Risco baixo"; o gráfico ao lado repete os mesmos 4 números e deixa cerca de 220 px em branco embaixo dele em 1366. | `src/pages/admin/ueba/UEBADashboardPage.tsx:99` | 6 | sim | backlog |
| SEGUR-22 Mostrar de quem é o perfil e dar destaque à nota de risco | O título é sempre "Perfil de Risco", sem o nome do funcionário, e a nota, o dado principal, tem 14 px; no celular o cabeçalho espreme o título em 2 linhas e a descrição em 3. | `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx:35` | 4 | sim | backlog |
| SEGUR-23 Deixar "Salvar" sempre à mão e aproximar peso e nome do fator | O botão Salvar fica no fim de uma página de 2.622 px, 1.882 px abaixo da 1ª tela, sem aviso de mudança pendente; em 1920 px o nome do fator e o peso ficam a cerca de 1.300 px um do outro. | `src/pages/admin/ueba/UEBASettingsPage.tsx:68` | 4 | sim | backlog |
| SEGUR-24 Baixar as notas gigantes e juntar os títulos repetidos de Segurança | A nota tem 48 px e a segunda nota 36 px (teto da tela de trabalho: 28); há três títulos de 22 px dizendo quase o mesmo, a descrição é maior que o corpo (16 px) e "Atividade recente" reserva 200 px para um único evento. | `src/components/security/SecurityScoreCard.tsx:80` | 10 | sim | backlog |
| SEGUR-25 Usar a altura da tela na lista de auditoria e baixar as linhas | A lista é uma caixa fixa de 600 px com linhas de 80 px: em 1366×768 cabem 5 eventos e há duas barras de rolagem; em 1920 sobra vazio embaixo da caixa enquanto a lista ainda corta linhas. | `src/pages/AuditLogPage.tsx:92` | 6 | sim | E084 |
| SEGUR-26 Alinhar à direita as colunas de número das tabelas de segurança | 5 colunas numéricas (trechos, tentativas, HTTP, latência e regiões) estão à esquerda, sem algarismos de mesma largura; em incidentes já estão à direita. | `src/pages/admin/DlpFingerprintsPage.tsx:217` | 8 | sim | E051 |
| SEGUR-27 Mostrar erro de carga em vez de "nenhum registro" | 4 telas ignoram a falha da consulta: com o servidor em erro, Incidentes DLP mostra "Nenhum incidente registrado ainda" e o UEBA mostra zero em tudo. | `src/pages/admin/DLPIncidentsPage.tsx:61` | 10 | sim | E114 |
| SEGUR-28 Não mostrar zero nem nota falsa enquanto os números carregam | 8 telas mostram 0 nos cards durante a carga (em Conectores e UEBA, também quando a consulta falha); em Segurança aparece nota 75 e "0 pendentes" em verde antes de os dados chegarem. | `src/pages/admin/DLPRedactionLogPage.tsx:73` | 8 | sim | backlog |
| SEGUR-29 Orientar o próximo passo quando a lista está vazia | Sem fatores, Configurações UEBA mostra só o botão Salvar e 56% da tela em branco; Incidentes, Auditoria e Políticas mostram uma frase solta, sem ação. | `src/pages/admin/ueba/UEBASettingsPage.tsx:105` | 4 | sim | backlog |
| SEGUR-30 Manter título e filtros na tela durante a carga da auditoria | Ao abrir ou trocar o filtro, a tela de auditoria inteira some e vira um retângulo cinza de 384 px; em Configurações UEBA e no perfil a carga é só o texto "Carregando". | `src/pages/AuditLogPage.tsx:96` | 3 | sim | backlog |
| SEGUR-31 Confirmar na tela quando uma política DLP é ligada ou desligada | Ligar/desligar uma política de vazamento só avisa quando dá erro; no sucesso não há mensagem, e nada impede dois cliques seguidos. | `src/pages/admin/DLPPoliciesPage.tsx:123` | 1 | sim | backlog |
| SEGUR-32 Deixar vermelho o botão que apaga e citar o item na pergunta | Em Palavras e Conectores o botão "Remover" da confirmação é roxo como o de salvar; em MITRE a pergunta não diz qual classificação será removida. Fingerprints já faz certo. | `src/pages/admin/SensitiveKeywordsPage.tsx:279` | 3 | sim | E060 |
| SEGUR-33 Guardar aba e filtros das telas de segurança no endereço | Nenhuma das 8 telas com filtro ou aba usa a URL: recarregar, voltar ou mandar o link perde tudo o que foi escolhido (0 usos de useSearchParams). | `src/pages/AuditLogPage.tsx:29` | 19 | sim | backlog |
| SEGUR-34 Dar nome a botões, interruptores e buscas das telas de segurança | Botões só com ícone sem nome em Palavras (2) e Custódia (2, com ícone de 12 px); interruptores sem nome em Políticas e UEBA; 7 buscas sem rótulo; 5 rótulos soltos do campo. | `src/pages/admin/SensitiveKeywordsPage.tsx:120` | 21 | sim | backlog |
| SEGUR-35 Mostrar o nome das 9 abas de Segurança no celular | Em 375 px as 9 abas são só ícones; "Alertas" e "Push" têm o mesmo sino e a última aba fica cortada na borda. | `src/components/security/UnifiedSecurityPanel.tsx:91` | 9 | sim | backlog |
| SEGUR-36 Usar o mesmo nome no menu e no título das telas de DLP e UEBA | 5 telas têm um nome no menu e outro no título: "Politicas DLP" x "DLP — Políticas", "Fingerprints DLP" x "Fingerprints de Documentos", "Analise de Comportamento (UEBA)" x "UEBA — Análise Comportamental". | `src/components/AppSidebar.tsx:201` | 5 | sim | E125 |
| SEGUR-37 Pôr os cards de número lado a lado no celular | Em 375 px os 3 ou 4 cards ficam empilhados e tomam de 260 a 490 px; a 1ª linha da lista só aparece entre 822 e 1.490 px de altura. | `src/pages/admin/DLPRedactionLogPage.tsx:69` | 6 | sim | E141 |
| SEGUR-38 Pôr acentos nos textos das telas de segurança | Títulos, avisos e mensagens sem acento: "Palavras Sensiveis", "Custodia da Prova", "Seguranca", "Nao foi possivel", "Critica", "Violacao de politica". | `src/pages/admin/SensitiveKeywordsPage.tsx:77` | 52 | sim | backlog |
| SEGUR-39 Traduzir os valores em inglês que vêm direto do banco | Severidade (low, critical), origem (clipboard, screenshot), tipo de evento (failed_login) e categoria de fator aparecem crus; o UEBA ainda avisa "Risk scores recalculated", "Unknown" e "low data". | `src/pages/admin/DLPPoliciesPage.tsx:320` | 27 | sim | backlog |
| SEGUR-40 Trocar "Redigir" por "Ocultar" nas telas de DLP | "Redact" foi traduzido como "redigir", que em português é escrever: a ação que tampa o dado sensível aparece como "Redigido", "Redigidos" e "Log de redações". | `src/pages/admin/DLPPoliciesPage.tsx:51` | 10 | sim | backlog |
| SEGUR-41 Tirar termos internos dos textos de ajuda das telas de segurança | 12 textos citam peças internas: "Supabase Realtime", "append-only", "US-F3-02 do roadmap", "ADR-008", "seed de mitre_techniques", "chain_seq", "Half-Space Trees", nomes de tabela na mensagem de erro. | `src/pages/admin/DLPIncidentsPage.tsx:84` | 14 | sim | backlog |
| SEGUR-42 Usar dia/mês/ano nas datas do perfil de risco e das listas | O gráfico do perfil mostra mês/dia (12/08 é 8 de dezembro) e as listas de teclas, fila e entregas omitem o ano. | `src/pages/admin/ueba/EmployeeRiskProfilePage.tsx:25` | 4 | sim | E145 |

### TEXTO

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| TEXTO-01 Acentuar os textos de violações, DLP, forense e monitoramento | 112 textos visíveis sem acento em 16 arquivos de segurança. | `src/hooks/useViolationsPage.ts:26` | 112 | sim | E136 |
| TEXTO-02 Acentuar os textos de conformidade, retenção e LGPD | 127 textos visíveis sem acento em 9 arquivos de conformidade e LGPD. | `src/hooks/useDeleteSubjectData.ts:97` | 127 | NÃO VERIFICADO VISUALMENTE | E137 |
| TEXTO-03 Acentuar os textos das telas técnicas de administração | 143 textos visíveis sem acento em 11 arquivos de administração (configurações globais, limites, mensagens, foco, FinOps). | `src/pages/admin/AppConfigPage.tsx:66` | 143 | NÃO VERIFICADO VISUALMENTE | E143 |
| TEXTO-04 Acentuar os textos de conta, papéis, convite, senha e ajuda | 82 textos visíveis sem acento em 9 arquivos de conta e acesso. | `src/pages/ResetPasswordPage.tsx:159` | 82 | NÃO VERIFICADO VISUALMENTE | E138 |
| TEXTO-05 Acentuar os textos de dashboard, métricas, relatórios e geofencing | 79 textos visíveis sem acento em 22 arquivos de operação (dashboard, métricas, relatórios, mapas, funcionário). | `src/pages/ActivitiesPage.tsx:82` | 79 | sim | E138 |
| TEXTO-06 Traduzir filtros, tabela e gráfico da tela Atividades | 14 linhas de texto em inglês na tela Atividades: 6 no filtro, 7 na tabela e 1 no cartão. | `src/components/ActivityFilters.tsx:34` | 14 | sim | E132 |
| TEXTO-07 Traduzir filtros, selo e botão da lista de Alertas | 11 linhas de texto em inglês na lista de alertas, inclusive o botão principal "Acknowledge". | `src/components/AlertFilters.tsx:17` | 11 | sim | E133 |
| TEXTO-08 Traduzir os textos padrão dos componentes base (Close, Previous, Next) | 12 linhas de texto em inglês nos componentes base, lidas por leitor de tela em toda janela e painel. | `src/components/ui/pagination.tsx:52` | 12 | NÃO VERIFICADO VISUALMENTE | E131 |
| TEXTO-09 Traduzir a visualização ao vivo e as telas de risco (UEBA) | 16 linhas com texto em inglês na visualização ao vivo e nas telas de risco comportamental. | `src/pages/admin/ueba/UEBADashboardPage.tsx:40` | 16 | sim | backlog |
| TEXTO-10 Traduzir as mensagens de erro em inglês dos hooks e do utilitário | 14 mensagens de erro em inglês, incluindo o texto padrão do utilitário getErrorMessage. | `src/utils/error.ts:10` | 14 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-11 Corrigir botões da tela Equipes que mostram a chave do dicionário | As chaves common.create e common.saving são usadas em 3 botões, sem texto reserva, e não existem no dicionário. | `src/pages/TeamsPage.tsx:282` | 3 | NÃO VERIFICADO VISUALMENTE | E034 |
| TEXTO-12 Traduzir a severidade que sai crua do banco (low, high, critical) | 12 pontos em 10 arquivos mostram a severidade como está no banco, em inglês. | `src/components/AlertList.tsx:43` | 12 | sim | E134 |
| TEXTO-13 Traduzir status, prioridade, tipo e plano que saem crus do banco | 22 pontos em 14 arquivos mostram status, prioridade, tipo ou plano com o valor do banco. | `src/components/EmployeeHeader.tsx:59` | 22 | sim | E135 |
| TEXTO-14 Traduzir os tipos de evento da Auditoria (settings.update, login) | A lista de auditoria monta o tipo com o código do banco em 5 pontos e o mostra no selo de cada linha. | `src/pages/AuditLogPage.tsx:71` | 3 | sim | backlog |
| TEXTO-15 Criar um mapa único de rótulos de severidade | 12 arquivos definem o próprio mapa de severidade, com grafias que variam entre Crítica, Crítico, Critica e CRÍTICO. | `src/components/employees/EmployeeViolationsTab.tsx:13` | 12 | sim | E085 |
| TEXTO-16 Trocar Colaborador por Funcionário em toda a interface | Convivem 80 textos com Colaborador (39 arquivos) e 159 com Funcionário (61 arquivos) para a mesma pessoa. | `src/components/layout/Breadcrumbs.tsx:22` | 80 | sim | E144 |
| TEXTO-17 Usar Violação no lugar de Infração na ficha do funcionário | A ficha usa "Infrações" em 5 textos, enquanto o resto do sistema usa "Violação" em 153. | `src/pages/EmployeeDetailPage.tsx:123` | 5 | sim | backlog |
| TEXTO-18 Trocar Aparelho por Dispositivo no monitoramento mobile | 35 textos em 6 arquivos dizem Aparelho; 112 em 41 arquivos dizem Dispositivo. | `src/pages/admin/MobileMonitoringPage.tsx:368` | 35 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-19 Usar Papel no lugar de Função e Role na gestão de acesso | O mesmo conceito tem 4 nomes: Papel (22 textos), Função (20), Role (7) e Perfil (7). | `src/hooks/useGranularPermissions.ts:174` | 10 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-20 Trocar Screenshot por Captura de tela | 24 textos em 14 arquivos dizem Screenshot e 51 em 26 arquivos dizem Captura. | `src/pages/ScreenshotsPage.tsx:62` | 24 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-21 Escolher um só nome para área monitorada, cerca e geofence | 13 linhas dizem Geofence ou Cerca e outras dizem Área monitorada para o mesmo recurso. | `src/components/AppSidebar.tsx:152` | 13 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-22 Escrever E-mail com hífen em toda a interface | 59 textos em 25 arquivos dizem Email e 27 em 16 arquivos dizem E-mail. | `src/pages/ForgotPasswordPage.tsx:85` | 59 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-23 Usar Aplicativo no lugar de Aplicação e App | Três nomes para programa usado: Aplicativo (27 textos), Aplicação (22) e App (25). | `src/pages/AnalyticsApplicationsPage.tsx:31` | 47 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-24 Traduzir estrangeirismos com termo comum em português | 16 linhas usam Clock-in, Tracking, Timeline, Reset, Onboarding, Matches ou Classifier. | `src/pages/TimeClockPage.tsx:175` | 16 | sim | backlog |
| TEXTO-25 Escrever o menu lateral só com a primeira maiúscula | 44 dos 89 rótulos do menu usam Caixa De Título; no sistema todo são 19% dos 2.715 rótulos curtos. | `src/components/AppSidebar.tsx:207` | 44 | sim | backlog |
| TEXTO-26 Padronizar títulos de cartão, janela e página em caixa de frase | 165 títulos (106 de cartão, 36 de janela e 23 h1) usam Caixa De Título e a maioria do sistema usa frase. | `src/pages/ViolationsPage.tsx:233` | 165 | sim | backlog |
| TEXTO-27 Padronizar botões e rótulos de campo em caixa de frase | 66 botões e rótulos usam Caixa De Título, e 74 textos iguais estão escritos de 2 ou mais formas (Salvar Alterações/alterações). | `src/pages/EmployeeCreatePage.tsx:91` | 66 | sim | backlog |
| TEXTO-28 Mostrar datas no formato brasileiro em Alertas e Perfil de Risco | 2 pontos usam formato americano: "Dec 23, 2026 09:40" em Alertas e "12/22 18:15" no gráfico de risco. | `src/components/AlertList.tsx:49` | 2 | sim | E145 |
| TEXTO-29 Formatar as datas de escala que aparecem como 2026-12-23 | 6 linhas mostram a data da escala no formato do banco (2026-12-23) na ficha e em Horários. | `src/pages/EmployeeDetailPage.tsx:95` | 6 | sim | E145 |
| TEXTO-30 Fixar pt-BR nas datas e números que seguem o idioma do navegador | 7 chamadas de toLocaleString sem idioma mudam o formato conforme o navegador da pessoa. | `src/pages/ApiKeysPage.tsx:222` | 7 | NÃO VERIFICADO VISUALMENTE | E145 |
| TEXTO-31 Trocar ponto por vírgula nos decimais das telas | 36 linhas em 17 arquivos mostram decimal com ponto, como 87.5% e 1.2 GB. | `src/pages/admin/FocusTimePage.tsx:160` | 36 | NÃO VERIFICADO VISUALMENTE | E145 |
| TEXTO-32 Trocar ponto por vírgula nos PDFs e no contador animado | 7 linhas geram decimal com ponto nos 2 PDFs, no tamanho de arquivo e no contador, que separa milhar com vírgula. | `src/utils/disputeMetricsPdf.ts:62` | 7 | NÃO VERIFICADO VISUALMENTE | E145 |
| TEXTO-33 Usar os formatadores de src/lib/utils em vez de cópias por tela | 18 funções locais repetem data, tamanho e duração; os helpers prontos de src/lib/utils não são importados por nenhuma tela. | `src/pages/admin/MitreMappingPage.tsx:70` | 18 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-34 Trocar o título "Erro" por uma frase que diga o que falhou | 34 avisos têm só a palavra "Erro" como título. | `src/hooks/useInternetAccessPage.ts:103` | 34 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-35 Parar de mostrar o erro técnico dentro das telas | 20 blocos de tela imprimem error.message do banco ou da rede direto para a pessoa. | `src/components/AIInsightsPanel.tsx:63` | 20 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-36 Traduzir o erro técnico nos avisos dos hooks | 114 avisos usam error.message como descrição, sem tradução. | `src/hooks/useGeofencingPage.ts:158` | 114 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-37 Traduzir o erro técnico nos avisos das telas e componentes | 27 avisos usam error.message como descrição, sem tradução. | `src/pages/TimeClockPage.tsx:178` | 27 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-38 Evitar aviso de erro em dobro ao salvar | O tratador global mostra um aviso em toda gravação que falha, e 185 das 234 gravações já mostram o próprio. | `src/lib/queryClient.ts:258` | 185 | NÃO VERIFICADO VISUALMENTE | E106 |
| TEXTO-39 Padronizar o começo das mensagens de falha | Quatro inícios convivem: "Erro ao" (205), "Não foi possível" (60), "Nao foi possivel" (35) e "Falha" (27); 347 de 353 não orientam no próprio texto. | `src/hooks/useApplicationRules.ts:48` | 267 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-40 Criar uma lista única de nomes para menu, migalha, título e busca | Dos 89 itens de menu com título conhecido, 47 têm nome diferente do título da tela (36 mesmo ignorando acento e maiúscula); há 4 listas de nomes separadas. | `src/components/AppSidebar.tsx:201` | 47 | sim | E125 |
| TEXTO-41 Tirar o link das migalhas que levam a página inexistente | 58 telas têm migalha clicável para 7 endereços sem rota, como /admin, /admin/dlp e /ai. | `src/components/layout/Breadcrumbs.tsx:74` | 58 | sim | E122 |
| TEXTO-42 Remover o plural entre parênteses das contagens | 59 textos em 40 arquivos usam "(s)", como "registro(s)" e "palavra(s) sensível(is)". | `src/components/ScreenCapturesCard.tsx:627` | 59 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-43 Mostrar campo vazio sempre com travessão | Três marcas de vazio: travessão (79 usos), hífen (35) e N/A (13). | `src/pages/DevicesPage.tsx:479` | 48 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-44 Trocar jargão de programador por linguagem de gestor | 41 textos em 19 arquivos citam Supabase, RLS, pg_cron, migration, chunk ou edge function. | `src/pages/admin/DLPIncidentsPage.tsx:84` | 41 | sim | backlog |
| TEXTO-45 Trocar emojis de títulos e avisos por ícones do sistema | 18 linhas usam emoji ou símbolo como ícone, que muda de desenho em cada aparelho. | `src/pages/GamificationPage.tsx:233` | 18 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-46 Padronizar avisos de sucesso sem exclamação e com o que foi feito | 55 avisos terminam com "!" e 100 não; 6 dizem só "Atualizado!", "Excluido!" ou "Sucesso". | `src/hooks/useInternetAccessPage.ts:139` | 55 | NÃO VERIFICADO VISUALMENTE | backlog |
| TEXTO-47 Criar trava automática contra texto sem acento e em inglês | Nenhuma verificação da pasta scripts/ci olha texto visível; foi assim que 553 textos sem acento entraram. | `src/hooks/useDeleteSubjectData.ts:100` | 1 | NÃO VERIFICADO VISUALMENTE | E149 |

### VIOLACAO

| Achado | O que está errado | Evidência | Casos | Visto na tela | Destino |
|---|---|---|---|---|---|
| VIOLACAO-01 Conter o gráfico Por Funcionário dentro do card | O gráfico tem altura fixa de 250px dentro de uma caixa de 180px: vaza 32px abaixo do card (termina em y=585, eixo em y≈617) e cobre o filtro "Todos os tipos", em 1366, 1920, 375 e escuro. | `src/pages/ViolationsPage.tsx:496` | 2 | sim | E018 |
| VIOLACAO-02 Quebrar a legenda do gráfico Por Status dentro do card | A legenda em linha única (3 itens) mede cerca de 280px num card de 244px: sai cerca de 20px para cada lado em 1366, encosta no card vizinho e, com números maiores, tem o último valor cortado. | `src/pages/ViolationsPage.tsx:479` | 1 | sim | E018 |
| VIOLACAO-03 Manter os botões da violação visíveis com descrição longa | Com descrição longa o texto passa 17px da borda do card e os botões Abrir, Ver e Resolver somem para fora da tela em 1366 (espaço livre à direita = 0): o truncate não funciona porque o pai não tem min-w-0. | `src/pages/ViolationsPage.tsx:599` | 1 | sim | E019 |
| VIOLACAO-04 Empilhar título e ações do topo no celular | Em 375px: Violações espreme o h1 em 3 linhas e corta "Exportar PDF"; Auditoria de Escalações estoura 107px e corta o terceiro botão; Normas estoura 2px e corta a borda de "Remedir". | `src/pages/ViolationsPage.tsx:231` | 4 | sim | E020 |
| VIOLACAO-05 Dar altura livre à barra de abas das normas | A lista de abas quebra em 2 linhas (9 em 375px) mas tem altura fixa de 40px: a segunda linha cai sobre o título da norma em 1366 e 1920, e no celular as abas ficam impressas por cima do aviso de pendência e do texto. | `src/pages/admin/ComplianceFrameworksPage.tsx:222` | 1 | sim | E021 |
| VIOLACAO-06 Reorganizar o formulário e o item de Integrações Slack em meia coluna | O card tem 492px mas o formulário pede 5 colunas: Nome fica com 36px, Webhook com 58px e o botão Adicionar sai do card, coberto pelo card vizinho (só 21px visíveis). Na lista, os seletores ficam por cima das etiquetas de estado e o motivo da pausa quebra em 9 linhas. | `src/components/admin/SlackIntegrationsCard.tsx:265` | 3 | sim | backlog |
| VIOLACAO-07 Mostrar os rótulos dos gráficos de contestação inteiros | No gráfico Categorias os nomes "Política pouco clara" e "Classificação incorreta" saem cortados à esquerda (aparece "sificação incorreta") em 1366 e 1920; na Timeline as datas ISO de 10 caracteres se sobrepõem; todos os eixos usam a fonte padrão de 16px. | `src/pages/admin/DisputeMetricsPage.tsx:162` | 5 | sim | E037 |
| VIOLACAO-08 Quebrar textos longos sem espaço nos alertas e na violação | Em 375px com nome longo sem espaço a página estoura 456px em Alertas, 477px no detalhe do alerta (o h1 sai da tela) e 193px no detalhe da violação (Dispositivo e Localização); em 1366 esses dois campos também saem do card. | `src/components/AlertList.tsx:37` | 5 | sim | backlog |
| VIOLACAO-09 Empilhar cabeçalhos e linhas de aceite e SLA no celular | Em 375px o texto de "Pendências de aceite" quebra em 7 linhas de 86px porque divide a linha com o botão, que passa 8px da margem do card; com nome longo "150 assinaram · 0 pendentes" sai do card; em Métricas a etiqueta "SLA violado" quebra em 2 linhas e encosta no texto. | `src/pages/admin/AcknowledgmentReportPage.tsx:163` | 4 | sim | backlog |
| VIOLACAO-10 Trocar cores soltas por tokens em violações e normas | São 24 usos de cor fora do token: etiqueta "Em Investigação" em roxo vivo, "Aberto" amarelo com texto branco, 5 cores fixas no gráfico por funcionário, troféus do ranking e percentuais em emerald/amber. | `src/components/ViolationCommentsPanel.tsx:51` | 24 | sim | E066 |
| VIOLACAO-11 Subir para 12px os textos de 10px em conformidade | Seis textos usam 10px: "7 de 11 medidos no banco", as etiquetas "garantia da plataforma", "não verificável pelo app", "núcleo" e o estado dos pedidos no histórico; os eixos do gráfico por categoria também usam 10. | `src/pages/CompliancePage.tsx:108` | 6 | sim | E046 |
| VIOLACAO-12 Compactar os gráficos para a lista de alertas aparecer na 1ª tela | Em 1366×768 só 2 alertas inteiros aparecem: os dois gráficos ocupam 260px (y 181–440), os filtros 40px e o 1º alerta começa em y=528; cada alerta gasta 118px (102 do card + 16 de intervalo), sem borda nem sombra. | `src/pages/AlertsPage.tsx:78` | 5 | sim | E071 |
| VIOLACAO-13 Trazer a lista de violações para a 1ª tela | Em 1366×768 nenhuma violação aparece inteira: cabeçalho até y=180, KPIs 114px (208–322), gráficos 239px (346–585), filtros 40px (609–649), "Selecionar todas" 37px (673–710) e a 1ª linha só em y=723, com 89px cada. Os números de KPI (28px) são maiores que o título (22px), o conteúdo fica 24px mais para dentro que nas outras telas (p-6 próprio), o subtítulo tem 16px, o h1 não usa PageHeader e "Baixar Excel" (40px) desalinha de "Exportar PDF" (36px). | `src/pages/ViolationsPage.tsx:230` | 11 | sim | E072 |
| VIOLACAO-14 Ocupar a coluna vazia e subir as ações do detalhe da violação | A grade reserva 1/3 para uma coluna que não existe: 394px vazios à direita em 1366 e 583px em 1920 (34% da tela). As ações Reconhecer, Resolver e Contestar só aparecem em y≈1113, abaixo da captura de até 420px; o título "Detalhes da Violação" aparece duas vezes e há 24px de padding a mais. | `src/pages/ViolationDetailPage.tsx:73` | 6 | sim | E073 |
| VIOLACAO-15 Reequilibrar os cards do detalhe do alerta | "Detalhes" e "Histórico" têm 22px, iguais ao título da página; o texto da esquerda tem 16px e o da direita 13px; 56% da tela fica vazia em 1366 (69% em 1920); com nome longo o ícone de pessoa encolhe para cerca de 6px. | `src/pages/AlertDetailPage.tsx:57` | 6 | sim | backlog |
| VIOLACAO-16 Compactar KPIs, cabeçalho e linhas das tabelas de administração | Em 1366×768 aparecem 3 regras, 3 isenções, 4 políticas e 4 pedidos (alvo 8). Antes da 1ª linha: Voltar+título+descrição ~90px, KPIs 78px (101 em Pedidos), título do card em 22px + descrição 45–60px, filtros 40px e cabeçalho 48px; a 1ª linha cai em y=486, 524, 486 e 482. A linha mede 84, 73, 69 e 70px por p-4, texto em 2 linhas e etiquetas que quebram; no extremo Isenções chega a 200px (motivo em 9 linhas). | `src/pages/admin/ViolationRulesPage.tsx:119` | 14 | sim | E091 |
| VIOLACAO-17 Enxugar o relatório de ciência para o ranking aparecer antes | A tabela "Ranking por funcionário" só começa em y=1937: antes dela vêm filtros 125px, KPIs 77px, Pendências vazia com 175px e a lista de 18 políticas com ~56px cada (mais de 1.000px). O número 0 de "Aguardando ciência" sai em laranja e há dois botões primários (PDF e Solicitar aceite desabilitado). | `src/pages/admin/AcknowledgmentReportPage.tsx:95` | 8 | sim | backlog |
| VIOLACAO-18 Subir o período e alinhar os indicadores de contestação | Os alertas ocupam 404px (y 253–657) e o filtro de período mais 124px, então os indicadores só aparecem em y=830, fora da 1ª tela. Rótulos em maiúsculas quebram em 2 linhas e desalinham os números (centros em y 887, 909, 903 e 887), que têm 28px contra 22 do título; dois campos de data ocupam 976px. | `src/pages/admin/DisputeMetricsPage.tsx:93` | 6 | sim | backlog |
| VIOLACAO-19 Fechar os vazios e aproximar a tabela de escalações do topo | A página tem 4.048px e a tabela que dá nome à tela fica no fim, em y≈3.990. Quatro cards ficam com 60 a 80% de área vazia por esticar até a altura do vizinho (altura/conteúdo aproximados: Fila 790/210px, Uptime 1.200/250px, Histórico 650/165px, Taxa de Erro 300/100px); há três botões primários e os títulos Slack têm 22px contra 13px dos cards de cima. | `src/pages/admin/DisputeEscalationAuditPage.tsx:332` | 12 | sim | backlog |
| VIOLACAO-20 Encurtar o histórico e alinhar os cards de conformidade | O histórico de pedidos do titular lista tudo (18 linhas, ~410px; no extremo a página passa de 2.447 para 12.518px) e empurra os 11 itens de conformidade para y≈1.350. O número 9/11 em 28px é maior que o título; nos cards de Conformidade e Termo o conteúdo fica com 16px em cima e 8px embaixo. | `src/pages/CompliancePage.tsx:94` | 6 | sim | backlog |
| VIOLACAO-21 Reduzir KPIs e equilibrar as colunas da tabela de normas | Os KPIs têm 28px (título 22px) e 114px de altura; a 1ª linha da tabela só aparece em y=599. "Requisito" fica com ~100px e quebra em 2 linhas em 1366 (linha de 367px no extremo) enquanto "Evidência" pode ocupar até 380px; "Não atendido" quebra dentro da etiqueta e a página usa p-6 próprio. | `src/pages/admin/ComplianceFrameworksPage.tsx:148` | 10 | sim | backlog |
| VIOLACAO-22 Mostrar vazio e erro na lista de alertas | Sem alertas a tela mostra só os filtros e 73% da área em branco; se a consulta falha o resultado é o mesmo, porque a página lê apenas data e isLoading e a lista não trata tamanho 0. | `src/pages/AlertsPage.tsx:18` | 2 | sim | E099 |
| VIOLACAO-23 Diferenciar erro de vazio nas telas de regras, relatórios e SLA | Seis telas e os 6 cards Slack não leem isError. Se a consulta falha: Regras diz "Nenhuma regra cadastrada", Ciência diz "Nenhuma violação no período", Escalações diz "Nenhuma escalação registrada" e Métricas não mostra nada abaixo do período. | `src/pages/admin/ViolationRulesPage.tsx:204` | 12 | sim | E111 |
| VIOLACAO-24 Separar erro de "não encontrado" nos detalhes | No alerta e na violação, falha de rede mostra a mesma frase de registro inexistente, sem botão de tentar de novo; no alerta a frase fica solta, sem título, sem Voltar e sem card. | `src/pages/AlertDetailPage.tsx:27` | 4 | sim | backlog |
| VIOLACAO-25 Confirmar e avisar ao reconhecer alertas | "Reconhecer Todos (n)" age no primeiro clique sobre todos os alertas pendentes, sem confirmação; nenhuma das duas ações mostra aviso de sucesso ou erro, nem trava o botão durante o envio. | `src/pages/AlertsPage.tsx:65` | 5 | sim | E100 |
| VIOLACAO-26 Pedir confirmação com AlertDialog nas ações sem volta | Cinco padrões para a mesma situação: confirm() do navegador em 2 cards Slack, Dialog comum em Regras e Políticas, e nenhuma confirmação para Recusar pedido do titular, Cancelar pedido e Excluir comentário. A confirmação de Isenções não usa cor destrutiva. | `src/components/admin/SlackIntegrationsCard.tsx:460` | 8 | sim | backlog |
| VIOLACAO-27 Explicar o vazio com filtro e guardar a seleção até o lote terminar | Com busca ou filtro sem resultado a tela diz "Nenhuma violação de segurança registrada no período... Tudo sob controle!", embora existam 24; no lote, a seleção e as notas são apagadas antes da resposta, então uma falha obriga a refazer tudo. | `src/pages/ViolationsPage.tsx:554` | 2 | sim | backlog |
| VIOLACAO-28 Ligar ou retirar o menu Ações morto dos comentários | Os 6 itens do menu "Ações" do painel de comentários (Reconhecer, Investigar, Escalar, Resolver, Dispensar, Reabrir) não têm onClick: o menu fecha e nada acontece, sem aviso. As mesmas ações já funcionam em "Registrar ação", no card logo abaixo. | `src/components/ViolationCommentsPanel.tsx:111` | 6 | sim | E123 |
| VIOLACAO-29 Retirar o botão Ver painel que aponta para a própria tela | O botão "Ver painel" do card de alertas de SLA leva a /admin/dispute-metrics, a única tela em que o card é usado: clicar não faz nada. | `src/components/disputes/DisputeSlaAlertsCard.tsx:40` | 1 | sim | backlog |
| VIOLACAO-30 Guardar filtros, busca e aba no endereço | Nenhuma das 10 telas com filtro usa useSearchParams: severidade, status, tipo, busca, período, empresa e aba da norma ficam só na memória. | `src/pages/AlertsPage.tsx:17` | 10 | sim | E128 |
| VIOLACAO-31 Deixar um só Voltar no detalhe da violação | Há dois botões "Voltar" empilhados: um da página (navigate(-1)) e outro do PageHeader; juntos gastam cerca de 50px antes do título. | `src/pages/ViolationDetailPage.tsx:74` | 1 | sim | backlog |
| VIOLACAO-32 Abrir o detalhe a partir da linha da lista | Em Alertas nenhum item leva ao detalhe (/alerts/:id só é aberto pelo Dashboard). Em Violações há dois ícones para ver a mesma coisa (página e janela), e o do olho não tem nome nem dica. | `src/components/AlertList.tsx:41` | 2 | sim | E124 |
| VIOLACAO-33 Dar nome acessível a seletores e botões só de ícone | O verificador axe aponta controles sem nome: 27 em Violações (24 olhos + 3 seletores), 11 em Escalações, 2 em Alertas, 1 no detalhe da violação e 1 em Normas; a busca de Políticas só tem placeholder e o seletor "Aplicação" não está ligado ao rótulo. Os ícones de Regras não têm dica e Excluir usa o triângulo de alerta em vez da lixeira. | `src/components/AlertFilters.tsx:38` | 19 | sim | E126 |
| VIOLACAO-34 Dizer no botão que excluir dados leva a Funcionários | O único botão do topo, "Excluir dados de um titular", com lixeira, apenas navega para a lista de Funcionários, sem explicar o próximo passo; ele tem mais destaque que o título da página, que é "Compliance" em inglês. | `src/pages/CompliancePage.tsx:82` | 1 | sim | backlog |
| VIOLACAO-35 Traduzir a tela de alertas | Os filtros mostram "All Severities, Low, Medium, High, Critical, All, Unacknowledged, Acknowledged"; o botão de cada linha é "Acknowledge" e a data sai como "Dec 23, 2026 09:40". | `src/components/AlertFilters.tsx:17` | 11 | sim | E133 |
| VIOLACAO-36 Mostrar severidade, status e categoria em português | O código imprime o valor do banco sem traduzir em 12 pontos: severidade (low, high), status (open, investigating), tipo, categoria de contestação (policy_unclear), motivo do envio e as colunas do Excel. A janela de detalhes deixa o Tipo em branco quando não reconhece o valor. | `src/components/AlertList.tsx:43` | 14 | sim | E134 |
| VIOLACAO-37 Acentuar os textos de regras, políticas, normas e violações | Regras, Políticas e Normas estão inteiras sem acento ("Regras de violacao", "Politicas de monitoramento", "Situacao", "Acao", "Nao atendido"), além de trechos em Ciência, Violações e dos avisos dos hooks ("Isencao registrada", "Acesso Nao Autorizado"). | `src/pages/admin/ViolationRulesPage.tsx:50` | 82 | sim | backlog |
| VIOLACAO-38 Usar Funcionário no lugar de Colaborador | O menu e a maioria das telas dizem Funcionário, mas 15 textos (e 3 avisos de hook) dizem Colaborador: Violações usa os dois na mesma tela, Ciência usa Colaborador em 7 lugares, e o detalhe, Regras e Políticas também. | `src/pages/ViolationsPage.tsx:304` | 18 | sim | E144 |
| VIOLACAO-39 Padronizar números, durações e datas em pt-BR | Percentuais com ponto e casa inútil (100.0%), horas "308.6h" e "1.7h", latência "4813ms", captura "a cada 300s", prazo "2 dia(s)", data ISO "2026-12-23T12:40:57.315Z" na evidência vencida e "—h"/"—ms" quando não há valor. | `src/pages/admin/AcknowledgmentReportPage.tsx:346` | 17 | sim | backlog |
| VIOLACAO-40 Trocar termos técnicos e em inglês por linguagem do dia a dia | Textos visíveis citam "on-time", "Compliance 72h", "Backlog", "Timeline", "Uptime", "MTTR", "digest", "DLQ", "Fallback", "Chaos Engineering", "p95", "pg_cron", "escalate-dispute-sla", "policy gate", "chave:" e nomes de tabela na evidência ("em policy_acknowledgments"). | `src/pages/admin/DisputeMetricsPage.tsx:128` | 24 | sim | backlog |
