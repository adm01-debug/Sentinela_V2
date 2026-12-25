# PADRÃO-ALVO — Sentinela V2

Decidido em 23/12/2026 a partir do que já predomina no código (commit `c04958b3`, conferido em 24/12 na `main` `a51e2e5b`), para chegar à consistência com a menor mudança possível. As etapas que aplicam cada regra estão em [PLANO-150.md](PLANO-150.md); as medições que justificam, em [AUDITORIA.md](AUDITORIA.md).

- **Parte A — regra comum:** escala, espaço, proporção e comportamento. Serve para os outros sistemas da empresa.
- **Parte B — próprio do Sentinela:** cores e identidade. Os matizes não mudam; só entram tons de leitura que faltavam.
- **Parte C — tabela "valor atual → token"**, para trocar por busca.

Duas camadas de token, no arquivo que já existe (`src/index.css`): **primitivo** (número, em `:root` e `.dark`) → **semântico** (nome de uso, em `@theme`, que vira classe do Tailwind). Camada de componente só onde já existe: menu lateral (`--sidebar-*`).

---

## Parte A — Regra comum

### A1. Tela aprovada

Nenhum dos três defeitos — espaço vazio, quebra, elemento fora de proporção — em 375, 1366 e 1920 px, com conteúdo extremo (nome de 80 caracteres, valor de 9 dígitos, lista vazia, com 1 item e com centenas).

### A2. Texto — 7 papéis

| Papel              | Classe                      | Tamanho / linha | Peso                             | Tracking | Onde                                                                   |
| ------------------ | --------------------------- | --------------- | -------------------------------- | -------- | ---------------------------------------------------------------------- |
| Legenda            | `text-xs`                   | 12 / 16         | 400 ou 500                       | 0        | data, unidade, ajuda, rótulo de gráfico, badge                         |
| Corpo              | `text-sm`                   | 14 / 20         | 400; 500 em rótulo, botão e nome | 0        | tabela, formulário, menu, parágrafo                                    |
| Título de card     | `text-base`                 | 16 / 24         | 600                              | 0        | título de card e de modal; texto de campo no celular; corpo de vitrine |
| Título de seção    | `text-lg`                   | 18 / 26         | 600                              | 0        | bloco que agrupa vários cards                                          |
| Título de página   | `text-2xl`                  | 22 / 28         | 600                              | −0,01em  | um por tela                                                            |
| Número de destaque | `text-2xl` + `tabular-nums` | 22 / 28         | 700                              | −0,01em  | card de indicador                                                      |
| Número único       | `text-3xl` + `tabular-nums` | 28 / 34         | 700                              | −0,01em  | só quando a tela tem **um** número principal (nota, saldo)             |

- **Por que 22 e não 24 no título:** já é o tamanho de 105 dos 113 títulos de página medidos e está dentro da faixa 20–24. Mudar não traria ganho.
- **Por que o corpo sobe de 13 para 14:** hoje `--text-sm` vale 0,8125rem (13 px). É uma linha em `src/index.css` e alcança as 865 ocorrências de `text-sm`.
- **Por que `text-base` sobe de 14 para 16:** sem isso, corpo e título de card ficariam do mesmo tamanho. É também o mínimo do campo no celular.
- `text-xl` (21 usos) sai: fica entre 18 e 22 sem função própria. Vira `text-lg`.
- `text-4xl` (36) e `text-5xl` (48) só em vitrine. Tela de trabalho para em 28.
- Nada abaixo de 12 px, nem em eixo de gráfico. PDF gerado fica fora desta regra.
- Tamanho não cresce com a largura da tela: sem `md:text-3xl` em tela de trabalho.
- Peso: 400, 500, 600 e 700. `font-black` não existe no padrão.
- Altura de linha dos títulos de 16 e 18 px: 1,5 e 1,44, acima da faixa de 1,1 a 1,3 pedida. É exceção consciente: o mesmo tamanho de letra também serve a texto corrido e a campo no celular.
- Linha de leitura entre 50 e 75 caracteres (`max-w-prose` em texto corrido).

### A3. Trabalho × vitrine

| Classe                                  | Rotas                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Vitrine** (corpo 16, títulos maiores) | `/auth`, `/forgot-password`, `/reset-password`, `/verify-report`, `/monitoring-policies`, página 404 |
| **Trabalho** (corpo 14, teto 28)        | todas as demais                                                                                      |

### A4. Espaço

Grade de 4 px. Escala: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64** (classes `1 2 3 4 6 8 12 16`). `0.5` e `1.5` só dentro de badge, ícone e item de menu.

| Lugar                                                  | Valor                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Página (dado pelo `MainLayout`; a tela não soma outro) | 16 no celular, 20 a partir de `sm` — exceção registrada: já é o valor do layout e não muda |
| Entre seções da página                                 | 24 (`space-y-6`)                                                                           |
| Entre cards da mesma grade                             | 16 (`gap-4`)                                                                               |
| Dentro do card                                         | 16 (`p-4`); modal 24 (`p-6`)                                                               |
| Título do card → conteúdo                              | 12                                                                                         |
| Entre campos                                           | 16; rótulo → campo 8                                                                       |
| Ícone → texto                                          | 8 (`gap-2`, nunca `mr-2` no ícone)                                                         |

### A5. Largura e vazio

- Conteúdo ocupa a largura do `MainLayout` (máximo 1600 px) em todas as telas.
- Formulário de uma coluna: `max-w-2xl` (672 px), alinhado à esquerda com o título.
- Modal: `max-w-lg` (512) até 6 campos; `max-w-2xl` (672) acima disso ou com código; altura máxima 85% da tela, com rolagem dentro.
- Card e modal têm o tamanho do conteúdo. Área sem função sai; respiro da escala fica.
- Lista vazia: ícone até 48 px, uma frase e **o que fazer em seguida** (botão quando houver ação).

### A6. Forma

| Token          | Valor            | Uso                            |
| -------------- | ---------------- | ------------------------------ |
| `rounded-sm`   | 6                | badge, checkbox, item de menu  |
| `rounded-md`   | 10               | botão, campo, card             |
| `rounded-lg`   | 12               | modal, painel lateral, popover |
| `rounded-full` | —                | avatar, bolinha, contador      |
| `shadow-sm`    | —                | card                           |
| `shadow-md`    | —                | popover, menu, dica            |
| `shadow-lg`    | —                | modal e painel lateral         |
| `border`       | 1 px, `--border` | divisória e card               |
| `border-input` | 1 px, `--input`  | campo e botão de contorno      |

Camadas (z-index): `z-sticky` 30 · `z-nav` 40 · `z-dropdown` 50 (reservado) · `z-modal` 60 · `z-popover` 70 (menu, lista de escolha e calendário, para abrirem por cima da janela) · `z-toast` 80 · `z-tooltip` 90. Substituem `z-30/40/50/[100]/[9999]`; `z-10` fica só para uso local e `z-20` vira `z-10`.

### A7. Controles

| Altura | Classe                    | Uso                                         |
| ------ | ------------------------- | ------------------------------------------- |
| 32     | `h-8` / `size="xs"`       | ação dentro da linha da tabela              |
| 36     | `h-9` / `size="sm"`       | filtro, cabeçalho de página, barra de ações |
| 40     | `h-10` / `size="default"` | formulário e modal                          |
| 44     | `min-h-11` no toque       | qualquer alvo abaixo de 768 px              |

- Botão e campo na mesma linha têm a mesma altura.
- Botão com ícone usa `size="icon-sm"` (32) ou `size="icon"` (40), sempre com `aria-label`.
- Hierarquia: primário (cheio) → secundário (`outline`) → terciário (`ghost`) → destrutivo. **Um primário por tela.**
- Passar o mouse em `outline` e `ghost` usa `bg-muted`, sem trocar de cor.
- Ícone: 16 ao lado de texto, 20 em título, até 24 solto, até 48 em lista vazia. Espessura 2 (padrão do Lucide).
- Foco visível sempre: anel de 2 px na cor `--ring`.
- Campo no celular com texto de 16 px (evita o zoom do iPhone).

### A8. Tabela

- Linha de **40 px** (`h-10`, `py-2`), cabeçalho de 40 px fixo na rolagem.
- Em 1366×768: primeiro dado visível sem rolar e **ao menos 8 linhas**.
- Para caber: cards de indicador em uma faixa única de até 72 px; filtros em uma linha; gráfico depois da tabela ou recolhido quando a tarefa é achar um registro.
- Texto à esquerda; número à direita com `tabular-nums`; ação na última coluna.
- Uma linha por registro: dado secundário trunca com `title`, não quebra.
- Uma paginação só: componente `ui/pagination`.

### A9. Formulário

Rótulo sempre visível e ligado ao campo (`htmlFor`/`id`); placeholder não é rótulo. Obrigatório com `*`. Erro abaixo do campo, dizendo como corrigir. Máscara pt-BR em CNPJ, CPF, CEP, telefone e moeda.

### A10. Retorno ao usuário

- Toda busca tem três estados: **carregando** (skeleton no formato do conteúdo), **vazio** (o que fazer) e **erro** (o que houve + "Tentar novamente"). Erro nunca aparece como "0" ou "nenhum registro".
- Toda ação confirma sucesso ou falha por aviso (Sonner).
- Ação destrutiva abre `AlertDialog` citando o item pelo nome.
- Estado nunca só por cor: cor + ícone ou texto.

### A11. Navegação

- Mesmo nome no menu, no breadcrumb e no título.
- Breadcrumb a partir do 2º nível, em português.
- Aba, filtro e busca ficam na URL; voltar devolve a lista como estava.
- Modal fecha no Esc e devolve o foco ao botão que abriu.

### A12. Movimento

150 ms (cor, opacidade) e 200 ms (posição, abertura), curva `cubic-bezier(0.4, 0, 0.2, 1)`. Sem animação infinita em tela de trabalho, exceto o giro de "carregando". `prefers-reduced-motion` já é respeitado em `src/index.css` e continua.

### A13. Texto e formato

- Português com acento, só a primeira letra maiúscula, verbo no botão.
- `23/12/2026 14:05` · `R$ 1.234,56` · `87,5%` · `1.234` · `2 h 30 min`.
- Valor do banco nunca aparece cru (`blocked_site` → "Site bloqueado").

| Conceito                    | Termo único           | Não usar                               |
| --------------------------- | --------------------- | -------------------------------------- |
| Pessoa monitorada           | Funcionário           | Colaborador, empregado                 |
| Pessoa que entra no sistema | Usuário               | —                                      |
| Regra desrespeitada         | Violação              | Infração                               |
| Vazamento de dado detectado | Incidente (só em DLP) | —                                      |
| Aviso do sistema            | Alerta                | Notificação (só para o canal de envio) |
| Computador ou celular       | Dispositivo           | Máquina, equipamento                   |
| Programa instalado          | Agente                | —                                      |
| Cerca no mapa               | Cerca geográfica      | Geofence                               |
| Apagar registro             | Excluir               | Remover, deletar, apagar               |
| Gravar formulário           | Salvar                | Gravar, atualizar                      |
| Tirar de um grupo           | Remover               | Excluir                                |

### A14. Fonte

Uma família: **Geist**, pesos 400, 500, 600 e 700, com reserva `ui-sans-serif, system-ui, sans-serif`. Código e hash usam `font-mono` do sistema. Plus Jakarta Sans e JetBrains Mono saem do carregamento: nenhum estilo as usa.

---

## Parte B — Próprio do Sentinela

### B1. Cores que não mudam

Primária índigo `243 75% 59%`, roxo de apoio `262 83% 58%`, verde `152 69% 38%`, âmbar `38 92% 50%`, azul `199 89% 48%`, vermelho `0 72% 51%`, menu escuro `220 30% 10%`. Uma cor de ação primária: índigo.

### B2. Tons de leitura (novos)

Verde, âmbar e azul foram feitos para preencher, não para escrever: como texto no tema claro, reprovam em contraste. Entram tons **do mesmo matiz e saturação**, só para texto e ícone. O contraste abaixo é o pior caso entre fundo da página, card e a própria cor a 10%.

| Token                | Claro         | Contraste | Escuro        | Contraste |
| -------------------- | ------------- | --------- | ------------- | --------- |
| `--success-text`     | `152 69% 29%` | 4,63      | `152 69% 48%` | 7,19      |
| `--warning-text`     | `38 92% 31%`  | 4,67      | `38 92% 58%`  | 7,63      |
| `--info-text`        | `199 89% 35%` | 4,52      | `199 89% 58%` | 6,48      |
| `--destructive-text` | `0 72% 47%`   | 4,65      | `0 72% 63%`   | 4,58      |
| `--primary-text`     | `243 75% 59%` | 5,33      | `243 75% 71%` | 4,56      |

Aplicação sem trocar classe nas telas: o Tailwind 4 lê `--text-color-*` antes de `--color-*` para as classes `text-*` (testado com a versão 4.3.5 do repositório). Basta declarar em `@theme`:

```css
--text-color-success: hsl(var(--success-text));
--text-color-warning: hsl(var(--warning-text));
--text-color-info: hsl(var(--info-text));
--text-color-destructive: hsl(var(--destructive-text));
--text-color-primary: hsl(var(--primary-text));
```

`bg-success`, `border-success` e os gráficos continuam com a cor atual.

### B3. Correções de par (mesma regra que o âmbar já segue: texto escuro sobre cor clara)

| Token                               | De            | Para          | Contraste                    |
| ----------------------------------- | ------------- | ------------- | ---------------------------- |
| `--success-foreground` (claro)      | `0 0% 100%`   | `152 69% 7%`  | 3,21 → 5,43                  |
| `--info-foreground` (claro)         | `0 0% 100%`   | `199 89% 10%` | 2,85 → 5,79                  |
| `--destructive-foreground` (escuro) | `220 14% 93%` | `222 22% 8%`  | 3,43 → 4,61                  |
| `--input` (claro)                   | `220 13% 87%` | `220 13% 55%` | 1,37 → 3,60 no card          |
| `--input` (escuro)                  | `222 16% 18%` | `222 12% 42%` | 1,23 → 3,03 no card          |
| `--sidebar-muted` (claro)           | `220 15% 40%` | `220 15% 57%` | 2,88 → 5,30 no fundo do menu |
| `--sidebar-muted` (escuro)          | `220 12% 45%` | `220 12% 55%` | 3,78 → 5,40 no fundo do menu |
| `--sidebar-primary` (claro)         | `243 75% 65%` | `243 75% 73%` | 3,34 → 4,68 no item ativo    |
| `--sidebar-primary` (escuro)        | `243 75% 68%` | `243 75% 70%` | 4,18 → 4,61 no item ativo    |
| `--sidebar-group-label` (escuro)    | `220 12% 50%` | `220 12% 55%` | 4,50 → 5,40                  |

### B4. Significado das cores

| Significado                        | Token         | Ícone que acompanha         |
| ---------------------------------- | ------------- | --------------------------- |
| Crítico, falha, bloqueado, excluir | `destructive` | `AlertTriangle` / `XCircle` |
| Atenção, pendente, severidade alta | `warning`     | `AlertCircle` / `Clock`     |
| Informativo, severidade média      | `info`        | `Info`                      |
| Certo, ativo, online, resolvido    | `success`     | `CheckCircle`               |
| Neutro, inativo, severidade baixa  | `muted`       | `Circle` / `MinusCircle`    |

Severidade usa **sempre** esta ordem em todas as telas, gráficos e badges: crítica `destructive` · alta `warning` · média `info` · baixa `muted`.

### B5. Gráficos

Uma paleta em token, para série sem significado próprio: `--chart-1` índigo (`--primary`), `--chart-2` azul (`--info`), `--chart-3` verde (`--success`), `--chart-4` âmbar (`--warning`), `--chart-5` roxo (`--accent`), `--chart-6` cinza (`--muted-foreground`). Vermelho fica reservado para crítico. Eixo, legenda e dica com 12 px.

---

## Parte C — Tabela "valor atual → token"

Contagem de 23/12, no commit `c04958b3`; a `main` de 24/12 soma cerca de 4% a mais, com os mesmos valores. "Manter" = já é o padrão. A troca é por busca, na etapa indicada pela onda 2, 3 ou 4 do plano.

### C1. Texto

| Valor atual                          | Usos | Vira                                                         |
| ------------------------------------ | ---: | ------------------------------------------------------------ |
| text-sm = 13 px                      |  835 | `text-sm` = 14 px (muda só o token)                          |
| text-xs = 12 px                      |  768 | manter                                                       |
| text-2xl = 22 px                     |  224 | manter                                                       |
| text-base = 14 px                    |  111 | `text-base` = 16 px (muda só o token)                        |
| text-lg = 16 px                      |   49 | `text-lg` = 18 px (muda só o token)                          |
| text-3xl = 28 px                     |   35 | manter só em número único; indicador em fileira → `text-2xl` |
| text-xl = 18 px                      |   21 | `text-lg`; na página 404, `text-2xl`                         |
| text-4xl e text-5xl                  |    7 | só vitrine; em tela de trabalho → `text-3xl`                 |
| text-[10px], text-[11px], text-[8px] |   86 | `text-xs`                                                    |
| text-[13px], text-[0.8rem]           |    4 | `text-sm`                                                    |
| `text-[15px]`                        |    1 | `text-base`                                                  |
| text-[6rem] (relatório verificado)   |    1 | `text-5xl`                                                   |
| text-[120px] e text-[160px] (404)    |    2 | manter (vitrine)                                             |
| fontSize 7 a 11 em gráfico           |   68 | 12                                                           |
| CardTitle sem tamanho = 22 px        |   68 | 16 px (muda só o componente)                                 |

### C2. Cor

| Valor atual                          | Usos | Vira                     |
| ------------------------------------ | ---: | ------------------------ |
| `green-*`, `emerald-*` (paleta crua) |   89 | `success`                |
| `red-*`                              |   53 | `destructive`            |
| `amber-*`, `yellow-*`, `orange-*`    |   98 | `warning`                |
| `blue-*`, `sky-*`                    |   30 | `info`                   |
| `purple-*`                           |   16 | `accent`                 |
| `gray-*`, `slate-*`                  |    8 | muted / muted-foreground |

### C3. Espaço e altura

| Valor atual                        | Usos | Vira                                                     |
| ---------------------------------- | ---: | -------------------------------------------------------- |
| gap-2.5, p-2.5                     |   32 | `2` (8 px) ou `3` (12 px)                                |
| valor 5 (20 px)                    |   20 | `4` ou `6`                                               |
| valor 10 (40 px)                   |   55 | manter em recuo de ícone de campo; no resto, `8` ou `12` |
| p-6 no topo da página              |    — | remover: o layout já dá a margem                         |
| botão h-7                          |   32 | `h-8`                                                    |
| botão e campo h-10                 |   77 | `h-9` (36 px); `h-10` só em formulário e tela de login   |
| botão h-11 e h-12                  |   65 | `h-10`                                                   |
| linha de tabela de 39 a 113 px     |   40 | 40 px (`px-3 py-2`)                                      |
| ícone h-3 e h-3.5 ao lado de texto |  237 | `h-4 w-4` (16 px)                                        |
| mr-2 em ícone de botão             |  234 | remover: o botão já tem `gap-2`                          |

### C4. Raio

| Valor atual         | Usos | Vira                                                                    |
| ------------------- | ---: | ----------------------------------------------------------------------- |
| `rounded-lg`        |  209 | rounded-md em card, lista, campo e botão; rounded-lg só em modal/painel |
| `rounded-full`      |  142 | rounded-full (manter)                                                   |
| `rounded-md`        |  114 | rounded-md (manter)                                                     |
| `rounded`           |   65 | `rounded-sm`                                                            |
| `rounded-xl`        |   37 | rounded-md em card; rounded-lg em modal/painel; manter em Auth          |
| `rounded-sm`        |   15 | rounded-sm (manter)                                                     |
| `rounded-2xl`       |    6 | rounded-lg; manter em Auth/404                                          |
| `rounded-r-md`      |    3 | rounded-r-md (manter)                                                   |
| `rounded-l-md`      |    3 | rounded-l-md (manter)                                                   |
| `rounded-t`         |    2 | `rounded-t-sm`                                                          |
| `rounded-l-none`    |    2 | manter (grupo de botões)                                                |
| `rounded-r-none`    |    1 | manter (grupo de botões)                                                |
| `rounded-none`      |    2 | manter                                                                  |
| `rounded-[2px]`     |    2 | `rounded-sm`                                                            |
| `rounded-t-xl`      |    1 | `rounded-t-lg`                                                          |
| `rounded-[inherit]` |    1 | manter                                                                  |

### C5. Sombra

| Valor atual                                       | Usos | Vira                                                                     |
| ------------------------------------------------- | ---: | ------------------------------------------------------------------------ |
| `shadow-md`                                       |   19 | shadow-md em popover/menu; shadow-sm em card                             |
| `shadow-lg`                                       |   14 | shadow-lg em modal/painel/toast; shadow-md em popover; shadow-sm em card |
| `shadow-sm`                                       |   13 | shadow-sm (manter)                                                       |
| `shadow-[var(--elevation-2)]`                     |    3 | `shadow-sm`                                                              |
| `shadow-[var(--elevation-3)]`                     |    1 | `shadow-md`                                                              |
| `shadow-elevation-3`                              |    1 | shadow-lg (toast)                                                        |
| `shadow-elevation-4`                              |    1 | shadow-lg (modal)                                                        |
| `shadow-xl`                                       |    1 | shadow-md (tooltip de gráfico)                                           |
| `shadow-2xl`                                      |    1 | remover (tela de carregamento)                                           |
| `shadow-glow`                                     |    2 | remover                                                                  |
| `shadow-glow-lg`                                  |    1 | remover                                                                  |
| `shadow-none`                                     |    2 | shadow-none (manter)                                                     |
| `hover:shadow-{success,info,warning,destructive}` |    4 | remover (tinge a sombra do botão)                                        |

### C6. Camada

| Valor atual | Usos | Vira                                                                                                      |
| ----------- | ---: | --------------------------------------------------------------------------------------------------------- |
| `z-50`      |   18 | `z-nav` (barra inferior e menu lateral), `z-modal` (janela e véu), `z-popover` (menu, lista e calendário) |
| `z-10`      |    4 | `z-10` (manter, uso local)                                                                                |
| `z-20`      |    2 | `z-10` (uso local)                                                                                        |
| `z-30`      |    1 | `z-sticky` (cabeçalho)                                                                                    |
| `z-40`      |    2 | `z-nav`                                                                                                   |
| `z-[100]`   |    3 | `z-toast` (aviso) e `z-modal` (apresentação)                                                              |
| `z-[9999]`  |    1 | `z-tooltip`                                                                                               |

### C7. Opacidade

| Valor atual                                  | Usos | Vira                                                               |
| -------------------------------------------- | ---: | ------------------------------------------------------------------ |
| `text-muted-foreground/60`                   |    2 | `text-muted-foreground`                                            |
| `text-muted-foreground/80`                   |    1 | `text-muted-foreground`                                            |
| text-muted-foreground/50 (ícone)             |    3 | `text-muted-foreground`                                            |
| text-muted-foreground/40 e /30 (ícone vazio) |    2 | text-muted-foreground opacity-50 (só ícone decorativo)             |
| text-foreground/50 (fechar toast)            |    1 | `text-muted-foreground`                                            |
| text-foreground/80 e /90                     |    2 | `text-foreground`                                                  |
| `hover:text-primary/80`                      |    3 | `hover:text-primary-hover`                                         |
| `text-destructive/80`                        |    2 | `text-destructive`                                                 |
| text-warning/70 e /80                        |    2 | `text-warning`                                                     |
| `text-success/80`                            |    1 | `text-success`                                                     |
| text-white/60, /70 e /90 (Auth)              |    4 | manter (painel de marca)                                           |
| `opacity-50`                                 |   54 | manter em desabilitado e ícone de vazio                            |
| `opacity-100`                                |   23 | manter                                                             |
| `opacity-0`                                  |   10 | manter                                                             |
| `opacity-70`                                 |   10 | text-muted-foreground quando for texto; manter em ícone            |
| `opacity-60`                                 |    7 | text-muted-foreground quando for texto; opacity-50 em desabilitado |
| `opacity-75`                                 |    4 | remover junto do animate-ping; texto → text-muted-foreground       |
| `opacity-80`                                 |    4 | text-muted-foreground em texto; remover no resto                   |
| `opacity-30`                                 |    4 | `opacity-50`                                                       |
| `opacity-40`                                 |    2 | `opacity-50`                                                       |
| `opacity-90`                                 |    2 | `opacity-100`                                                      |
| opacity-10 e opacity-[0.08]                  |    2 | manter (textura decorativa)                                        |

### C8. Movimento

| Valor atual                                      | Usos | Vira                      |
| ------------------------------------------------ | ---: | ------------------------- |
| `duration-150`                                   |    3 | duration-150 (manter)     |
| `duration-200`                                   |   13 | duration-200 (manter)     |
| `duration-300`                                   |   14 | `duration-200`            |
| `duration-500`                                   |    6 | `duration-200`            |
| `duration-700`                                   |    2 | remover                   |
| framer 0.15–0.25s                                |    3 | manter                    |
| framer 0.4s (WelcomeBanner)                      |    1 | `0.2s`                    |
| framer 0.5s (NotFound)                           |    1 | `0.25s`                   |
| framer 8s/10s infinito (Auth)                    |    2 | manter (vitrine) ou parar |
| useCountUp 1200ms (StatCard)                     |    1 | remover                   |
| ease-[cubic-bezier(0.4,0,0.2,1)] / [0.4,0,0.2,1] |    4 | `ease-standard`           |
| `ease-out`                                       |    4 | `ease-standard`           |
| ease-in-out / easeInOut                          |    3 | `ease-standard`           |

Cores em hexadecimal (37) e `hsl()`/`rgba()` literais (48) dentro de gráficos → tokens `--chart-1` a `--chart-6` (B5). `text-white` e fundos `white`/`black` com opacidade (70) ficam só sobre foto, vídeo e no painel de marca do login.
