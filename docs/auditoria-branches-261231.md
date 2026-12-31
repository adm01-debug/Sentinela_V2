# Auditoria de branches remotas — 31/12/2026

Retrato de 31/12/2026 às 11:44 UTC (08:44 em Brasília), contra a `main` em
`a8f31f5f68581f36dc0321c3b296c82c1f461f66` (árvore `9fd731e86b8a7511f285ffd527102ccf1e9bd08b`).

**Resultado: 0 branches excluídas.** Além da `main`, o remoto tem 2 branches, e as duas receberam commit nas
24 horas anteriores. Pela regra da auditoria, branch com commit nas últimas 24h é ATIVA e não é tocada.

## Inventário

| Branch                                       | SHA da ponta                               | Último commit (UTC) | Autor                 | À frente / atrás | PR             |
| -------------------------------------------- | ------------------------------------------ | ------------------- | --------------------- | ---------------- | -------------- |
| `contexto`                                   | `f3bda5db3156b6ee08720a56507faf34e3e2f2a0` | 31/12 11:16         | `github-actions[bot]` | 3 / 15792        | nenhuma        |
| `copilot/chore-plano150-e150-fechada-010100` | `2708ccf9c3c0e003b61f5eeb5dc291289684bf8b` | 31/12 11:22         | `adm01-debug`         | 1 / 0            | #1070 (aberta) |

Única branch protegida: `main`. Única PR aberta: #1070.

## Veredito

| Branch                                       | Veredito | Prova                                                                                                                                 |
| -------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `contexto`                                   | ATIVA    | Commit há menos de 1h. `git merge-tree --write-tree` sai com 128 (`refusing to merge unrelated histories`); não há ancestral comum.   |
| `copilot/chore-plano150-e150-fechada-010100` | ATIVA    | Commit há menos de 1h. `git merge-tree` sai com 0 e árvore `e7baa73613079725482d9f92c4465ed946a979cf`, diferente da árvore da `main`. |

### `contexto`

- É gerada pelo workflow `.github/workflows/contexto.yml` (`CONTEXTO_BRANCH: contexto`, linha 39), que publica
  nela a cada 30 minutos. A linha 6 do mesmo arquivo proíbe abrir PR dela ou mergeá-la na `main`.
- Resíduo, comparado arquivo a arquivo com `git diff --name-status --no-renames`: 164 arquivos em
  `docs/contexto/` (52 só nela, 108 diferentes, 4 só na `main`) e 1 fora, `docs/garimpo/INVENTARIO.md`.
- O arquivo de fora não é trabalho pendente: fora de `docs/contexto/`, a branch é idêntica à `main` em
  `5a686f9` (0 arquivos diferentes). A diferença é só a `main` ter andado depois.
- Passadas as 24h sem commit, continuaria sendo MANTIDA: é branch de bot e está em uso pelos agentes. O SHA
  acima muda a cada publicação.

### `copilot/chore-plano150-e150-fechada-010100`

- Resíduo: 1 linha em `docs/auditoria-design/PLANO-150.md:229`, de `- [ ] E150` para `- [x] E150`.
- Classificação: PENDENTE. Na `main` a linha 229 ainda está `[ ]`, então excluir a branch perderia a mudança.
- A PR #1070 está sem conflito e com os checks em `success`. Ela pertence a outra sessão, então a auditoria não
  a mergeou nem portou o conteúdo. Mergeada a #1070, o GitHub apaga a branch sozinho
  (`delete_branch_on_merge=true`).

## Branch desta auditoria

`claude/chore-auditoria-branches-261231-0845` existe só para trazer este arquivo e é apagada no merge da
própria PR.

## Como repetir

```bash
git fetch --all --prune
git rev-list --count origin/main..origin/<branch>
git merge-tree --write-tree origin/main origin/<branch>
git rev-parse 'origin/main^{tree}'
```

Contagem 0, ou `merge-tree` com saída 0 e árvore igual à da `main`, prova que a branch está incorporada.

## Achado fora do escopo

O site de produção (`https://sentinela-v2.vercel.app`) respondeu 503 às 11:44 UTC, e o job
`verify-production-deploy` da `main` em `a8f31f5` falhou. Nada foi alterado.
