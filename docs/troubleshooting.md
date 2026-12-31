# Troubleshooting

Falhas reais do Sentinela_V2 e o diagnostico de cada uma. Nao ha app para
celular: ignore qualquer guia que fale em mobile.

## Deploy (CI)

Os sintomas abaixo estao documentados em `.github/workflows/deploy.yml` com a
data e o run number onde aconteceram.

### `migrate` vermelho — "Confirmation required ... Nothing was changed"

O CLI abortou por falta de `--yes` em runner nao interativo. O comando correto
ja esta no workflow:
`supabase db push --remote --include-all --yes`. Aconteceu
no deploy de 261122 (run 45052256730).

### `migrate` vermelho — "Failed to resolve latest Supabase CLI release: rate limit exceeded"

O `setup-cli` estava com `version: latest` e resolve a release pela API do
GitHub, que rate-limita o runner. Fixado em `3.2.0`. Se voltar a acontecer
depois de um bump, o rate limit do GitHub e o suspeito.

### Deploy aborta com 502 do Cloudflare

`api.supabase.com` devolve 502 intermitente. Todo comando que fala com essa API
deve passar por `scripts/lib/supabase-retry.sh`. Um 502 transitorio sem retry
abortava o pipeline antes de publicar as functions.

### `deploy-functions` publicou mas a producao continua no codigo antigo

Ja aconteceu: o job so aplicava migrations e uma correcao de edge function
mergeada na `main` ficava no GitHub. Hoje `deploy-functions` publica **todas**
as functions. Se a producao divergir, confira se o job rodou no commit.

### Producao com codigo novo e banco antigo

Causa historica: `migrate` e `deploy-functions` rodavam **em paralelo** (run
46804295439). A function subiu antes da migration que ela dependia. Hoje
`deploy-functions` tem `needs: [migrate]`.

### `verify-production-deploy` vermelho

Nao ha deployment de `Production` na Vercel para o `sha` do commit depois de
~6 minutos. Causas comuns: a integracao Vercel <-> GitHub falhou, ou o build da
Vercel quebrou. **Rajada de merges nao e falha** — o deployment do commit
anterior vira `inactive`, o que e esperado.

### Pipeline inteiro parece saudavel mas nada foi publicado

Aconteceu em 261126 (run 45895830189): `verify=success` com `migrate=failure` e
`deploy-functions=failure`, porque os tres jobs rodavam em paralelo. Hoje
`verify` tem `needs: [migrate, deploy-functions]` e nao consegue mais fechar
verde escondendo deploy quebrado.

## Testes

### `TypeError: it is not a function` no Vitest

Uma variavel local chamada `it`, `test`, `describe` ou `expect` **sombreia a
funcao global** do Vitest. O erro aponta a primeira chamada `it(...)` do bloco,
nao a declaracao — o que torna o diagnostico enganoso. Renomeie a variavel
(ex.: `itBundle`).

### `lint-ratchet` acusa erros "novos" em arquivo que voce so editou

O baseline (`scripts/ci/eslint-baseline.json`) indexa por **sha256 do arquivo**.
Editar qualquer arquivo listado invalida as supressoes antigas e a divida
antiga volta como "nova". **Corrija o problema de verdade** no arquivo — nao
atualize o baseline.

### `format-ratchet` vermelho

Rode o Prettier **do repo** (`npx prettier --write <arquivo>`); o `.prettierrc`
na raiz define o estilo. Prettier chamado sem config usa aspas duplas e
reformata o arquivo inteiro.

### E2E falhando so no CI

O job instala **so chromium** (`--with-deps chromium`) e roda
`--project=chromium`. Rodar `--project=webkit` ou `firefox` localmente passa,
mas o CI nao os executa.

## Banco

### Tabela existe no repo mas o front recebe erro de relacao inexistente

A migration nao foi aplicada em producao. Confira:

```sql
select version from supabase_migrations.schema_migrations
order by version desc limit 10;
```

### Usuario nao ve dado que deveria ver

Quase sempre e **RLS**, nao bug de tela. Teste com o JWT do usuario:

```sql
select auth.uid();
```

Se a policy filtra por tenant/empresa, um `auth.uid()` sem perfil associado
devolve zero linhas sem erro.

## Agente desktop

### Captura nao sobe

Se a politica de privacidade esta ligada e o `jpeg-js` nao carregou, o agente
**bloqueia** a captura de proposito — mandar a tela crua e o que a politica
existe para impedir. Procure no log:

```
jpeg-js indisponivel: captura bloqueada pela politica privacy-first
```

### OCR marcado como nao verificado (`dlp_unverified=true`)

Significado: o OCR nao rodou ou falhou nesta captura. Causas, em ordem:

1. `tesseract.js` nao instalado -> motor `null`, agente segue sem OCR
2. imagem acima de `CONFIG.OCR_MAX_IMAGE_MP` (default 4MP)
3. excecao do Tesseract (wasm sem memoria)

O motivo exato vai para o log (`OCR indisponivel nesta captura: <motivo>`) e
`ocr_ms` no payload fica `null`.

### macOS: "o app esta danificado e nao pode ser aberto"

O `.dmg` do CI nao e assinado nem notarizado (depende da conta Apple Developer,
pendencia declarada no `docs/ROADMAP_Q1_2026.md`). O Gatekeeper bloqueia o
binario por atributo de quarentena. Remova o atributo **depois** de arrastar o
app para `Applications`:

```
xattr -dr com.apple.quarantine /Applications/Sentinela\ Agent.app
```

Se o macOS ainda recusar, abra em Ajustes do Sistema -> Privacidade e Seguranca
e clique em "Abrir mesmo assim". As permissoes de Gravacao de Tela e
Acessibilidade continuam obrigatorias: sem elas o agente sobe e nao captura.

### Linux: `.AppImage` nao executa

Falta o bit de execucao ou o FUSE:

```
chmod +x sentinela-agent-*.AppImage
./sentinela-agent-*.AppImage --appimage-extract-and-run
```

O segundo comando contorna a ausencia de `libfuse2`, comum em Ubuntu 22.04+.
Se o agente subir sem capturar em Wayland, rode a sessao X11: o
`screenshot-desktop` usa X11 e Wayland exige portal, ainda nao coberto.

### Linux: `.deb` com dependencia faltando

`sudo apt install -f` depois do `dpkg -i`. Se o `iohook` nao carregar, o agente
segue sem contagem de teclado — nao perde captura nem idle detection. O aviso no
log e `iohook not available, keystroke counting disabled:`.

### Agente nao atualiza

`CONFIG.UPDATE_URL` aponta para `https://releases.sentinela.app/agent`. Se a
release nao foi publicada, `release.yml` e o primeiro lugar a olhar.

## Frontend

### Rota interna devolve 404 ao recarregar a pagina

O SPA fallback e `vercel.json` -> `rewrites: /(.*) -> /index.html`. Se esse
arquivo sumir, toda rota que nao seja `/` da 404 no hard refresh.

### Idioma errado depois do login

As 6 locales precisam ter a mesma estrutura de `pt-BR`. O teste
`src/test/i18n.test.ts` falha listando a chave faltante — rode-o antes de
suspeitar da UI.
