# Dependência de Bitrix24 no Sentinela V2

**Data:** 21/12/2026
**Escopo:** repositório (`main` = `a6dcabcb9` e todas as refs remotas/locais), banco de produção
(`jgnmwvzephsozsqmcpzb`), 59 edge functions deployadas, secrets do Supabase, secrets/variables do GitHub,
variáveis do Vercel e documentação do ecossistema.
**Pergunta:** o Sentinela depende do Bitrix24 em qualquer ponto? Precisamos substituir algo antes de desligar
o Bitrix no ecossistema?

## Resultado: nenhuma dependência

O Sentinela V2 **não usa, não chama e não armazena nada do Bitrix24**. Não há o que substituir neste sistema:
a integração com o ecossistema já é feita por espelhos somente-leitura dos sistemas próprios
(ver `docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md`).

## Evidência por superfície

| Superfície                                                                  | Verificação                                     | Resultado                                                       |
| --------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Código em `main`                                                            | `git grep -il 'bitrix\|bx24'` no repo inteiro   | 0 arquivos                                                      |
| Todas as refs remotas                                                       | `git grep` em cada `origin/*`                   | 0 arquivos                                                      |
| Todas as branches locais                                                    | `git grep` em cada `refs/heads/*`               | 0 arquivos                                                      |
| Histórico                                                                   | `git log -S bitrix --all`                       | nenhum commit                                                   |
| Banco — colunas, relations, funções, policies, views, triggers, comentários | varredura em `pg_catalog` filtrando `%bitrix%`  | 0 objetos                                                       |
| Banco — conteúdo de todas as tabelas `public`                               | `x::text ILIKE '%bitrix%'` tabela por tabela    | único achado: `contatos_empresa_espelho` (2 linhas, ver abaixo) |
| Banco — `cron.job`                                                          | 12 jobs ativos                                  | nenhum relacionado a Bitrix                                     |
| Edge functions deployadas                                                   | 59 funções ACTIVE vs 59 slugs no repo           | 1:1, nenhuma menção a Bitrix                                    |
| Secrets do Supabase                                                         | 15 chaves                                       | nenhuma de Bitrix                                               |
| Secrets/variables do GitHub                                                 | 11 itens                                        | nenhum de Bitrix                                                |
| Variáveis do Vercel (`sentinela-v2`)                                        | todas as chaves                                 | nenhuma de Bitrix                                               |
| Hosts externos chamados pelas edges                                         | extração de URLs em `supabase/functions/**`     | nenhum host de Bitrix                                           |
| Documentação do ecossistema                                                 | varredura em `_docs/ECOSSISTEMA-COORDENACAO/**` | Bitrix aparece só como legado de **outros** sistemas            |

## Único achado com a palavra "bitrix": dado comercial, não dependência

`contatos_empresa_espelho` tem 2 linhas entre 21.521 cujo nome de contato contém "Bitrix":

- `Bitrix24 Team <noreply@bitrix24.com>`
- `CRMThink - Bitrix24`

São **contatos de cliente/lead espelhados do Singu** (`companies`/`contacts`), ou seja, dado comercial
legítimo que qualquer sistema de CRM teria. Não há chamada, credencial, webhook ou automação apontando para
o Bitrix. Nada a migrar.

## O que o Sentinela consome do ecossistema (e de onde)

| Fonte                   | Objeto lido                                      | Espelho no Sentinela                           |
| ----------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Singu V2                | `companies`, `contacts`                          | `empresas_espelho`, `contatos_empresa_espelho` |
| Departamento Pessoal V3 | `vw_colaboradores_completo`                      | `colaboradores_espelho`                        |
| Promo Gifts V4          | `v_products_complete`, `product_print_positions` | `produtos_espelho`, `produto_tecnicas_espelho` |

A escrita é exclusiva da edge `sync-fonte-externa` com `service_role`; as tabelas de espelho têm RLS
somente-leitura para autenticados. Nenhuma dessas fontes é o Bitrix.

## Guarda de regressão

`src/test/sem-bitrix24.test.ts` varre `src/`, `supabase/functions/` e `docs/` e falha se aparecer
`bitrix` ou `bx24` fora deste documento e do próprio teste. Nova integração com Bitrix quebra o CI.

## Pendências que nascem desta auditoria (fora do escopo Bitrix)

1. `MEDICOES-3.md` M067 — integração Sentinela ↔ Departamento Pessoal (sistemas próprios, não Bitrix):
   - **Paginação:** ~~a cópia do Singu precisa de paginação e o DP lê sem paginar~~ **Resolvido em
     21/12/2026.** O Singu já lia por `lerPaginado` (500 por página); o DP fazia `select("*")` direto em
     `vw_colaboradores_completo`, que o Supabase corta em 1.000 linhas sem erro (do 1.001º colaborador em
     diante o espelho ficaria incompleto em silêncio). Corrigido na #837, ordenando por `id` (único — por
     `nome_completo`, repetido, o `gt` da página seguinte pularia nomes empatados) e travado por
     `supabase/functions/sync-fonte-externa/contract_test.ts`.
   - **Chave de administrador → `colaboradores-api` (RB-006):** **bloqueado do lado do DP.** A edge
     `colaboradores-api` está publicada em `frjbfeamybqsejlvmqbl`, mas responde
     `HTTP 500 {"erro":"sem_segredo"}`: `DP_COLABORADORES_API_SECRETS` não está configurado no projeto do DP,
     e o Sentinela também não tem `DP_COLABORADORES_API_SECRET`. Pedido registrado no mural para o chat do DP
     provisionar um segredo por consumidor. Só depois disso a leitura assinada substitui `DP_SERVICE_KEY`
     (hoje com acesso total ao banco do DP, não só ao recorte público de nome/e-mail corporativo/cargo/
     departamento/status).
2. ~~Não foi comparado o código-fonte deployado nas 59 funções com a `main` byte a byte.~~ **Resolvido em
   21/12/2026:** o `.github/workflows/deploy.yml` publica **todas** as funções de `supabase/functions` a cada
   push na `main`, e a Management API mostra as 59 funções com `updated_at` idêntico (21/12 10:49, o deploy do
   merge `75e548a6b`) — nenhuma função ficou para trás. Paridade de versão garantida pelo pipeline, não por
   comparação manual de bytes.
