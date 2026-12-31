# Onda 2: Acesso e privacidade (parte 1 de 3)

Entra quem deve, cada controle age de fato e o pedido do titular é atendido. Etapas E038 a E066. Só começa com a onda 1 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E038 --> E040
  E040 --> E041
  E041 --> E042
  E006 --> E043
  E043 --> E044
  E018 --> E045
  E045 --> E046
  E040 --> E047
  E046 --> E047
  E046 --> E048
  E048 --> E049
  E018 --> E050
  E006 --> E051
  E006 --> E052
  E053 --> E054
  E054 --> E055
  E056 --> E057
  E056 --> E058
  E056 --> E060
  E060 --> E061
  E006 --> E065
  E042 --> E066
  E044 --> E066
  E047 --> E066
  E049 --> E066
  E050 --> E066
  E051 --> E066
  E052 --> E066
  E055 --> E066
  E057 --> E066
  E058 --> E066
  E061 --> E066
  E065 --> E066
  livres["Sem dependência entre si: E039, E059, E062, E063, E064"] --> E066
```

### E038 — Fazer o convite de usuário concluir e gravar o papel que o banco reconhece

- **Rastreio:** RD-0015b, RD-0015
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com E043, E044, E045, E046
- **Objetivo de negócio:** O dono dá acesso a um funcionário pela tela e a pessoa entra de fato.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O gatilho `handle_new_user` já grava o papel 'user'. Em seguida `admin-invite-user/index.ts:122` insere de novo, bate no UNIQUE(`user_id`, role) e apaga o login depois do e-mail enviado. Convite de administrador grava 'Admin' (`src/pages/InviteUserPage.tsx:33`, `inviteRules.ts:49`), grafia que as regras do banco não usam. Lido no código; ⚠ confirmar no ar.
- **Escopo, fazer:**
  1. Trocar o insert do papel por upsert em (`user_id`, role) com ignoreDuplicates.
  2. `inviteRules.ts`: papelNormalizado devolve sempre 'admin' minúsculo; InviteUserPage envia 'admin'.
  3. Fazer o stub do teste imitar o gatilho e cobrir convite de 'user' e de 'admin'.
  4. Depois de publicada, convidar um e-mail de teste do dono e conferir papel e empresa.
- **Escopo, NÃO fazer:** Não mudar o gatilho `handle_new_user` nem criar papel novo; a base fica em E040.
- **Arquivos/objetos:** `supabase/functions/admin-invite-user/index.ts`, `supabase/functions/admin-invite-user/inviteRules.ts`, `supabase/functions/admin-invite-user/behavior_test.ts`, `supabase/functions/admin-invite-user/inviteRules_test.ts`, `src/pages/InviteUserPage.tsx`
- **Checklist de conclusão:**
  - [ ] `deno test` de `behavior_test.ts` com gatilho simulado → convite 'user' devolve 200 e não chama deleteUser
  - [ ] `deno test` de `inviteRules_test.ts`: papelNormalizado('Admin') → 'admin'
  - [ ] `rg -n 'value: "Admin"' src/pages/InviteUserPage.tsx` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: POST admin-invite-user com role 'user' → 200, e o login novo existe com 1 linha em `user_companies`
  - [ ] Inventário atualizado: RD-0015b → resolvido (E038)
  - [ ] Inventário atualizado: RD-0015 → parcial, fecha em E040
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter e republicar a edge anterior; apagar o login de teste.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E039 — Conferir e ajustar a permissão de leitura das bases espelho

- **Rastreio:** LB-2186
- **Onda / ordem:** Onda 2 · depois de E037 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** As bases vindas de outros sistemas ficam restritas a quem trabalha com elas.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D13 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Cinco tabelas espelho trazem dados de outros sistemas e aparecem em uma única tela administrativa (FontesSincronizacaoPage, via `src/hooks/useFontesEspelho.ts`). O guia `SINCRONIZACAO_FONTES_EXTERNAS.md` descreve a regra de leitura atual, que precisa acompanhar a decisão sobre papéis.
- **Escopo, fazer:**
  1. Migration que ajusta a política de leitura de `empresas_espelho`, `contatos_empresa_espelho` e `colaboradores_espelho` para administrador.
  2. Decidir com a mesma resposta do dono os catálogos `produtos_espelho` e `produto_tecnicas_espelho` (sugestão: igual).
  3. Teste em scripts/sql-tests por papel e correção do guia.
  4. Abrir a PR com o rollback no corpo e mergear só com o sim do dono.
- **Escopo, NÃO fazer:** Não mudar a rotina de sincronização nem apagar linhas das bases.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_espelhos_leitura_por_papel.sql` (novo), `scripts/sql-tests/espelhos-leitura.sql` (novo), `docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md`, `src/test/fontes-sincronizacao.test.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D13, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `bash scripts/sql-tests/run.sh` → `espelhos-leitura.sql` passa para admin e para usuário comum
  - [ ] `npx vitest run src/test/fontes-sincronizacao.test.tsx` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Em produção: Administrador abre a tela de fontes e vê as contagens; a consulta com conta comum de teste devolve 0
  - [ ] Inventário atualizado: LB-2186 → resolvido (E039)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration com as políticas anteriores, pronta no corpo da PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E040 — Unificar no banco o papel de administrador na grafia 'admin'

- **Rastreio:** RD-0015
- **Onda / ordem:** Onda 2 · depois de E038 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Todo administrador passa a ver e gravar o mesmo que o primeiro.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D13 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O enum `app_role` tem 'admin' e 'Admin'. As regras do banco usam 'admin' (364 citações contra 3 de 'Admin' em `policies.md`) e `get_user_permissions` e `has_permission` comparam lower(nome) com o papel sem baixar a caixa. O enum `user_role_type` e o tipo UserRole (`src/types/auth.types.ts:22`) descrevem papéis que o banco não usa.
- **Escopo, fazer:**
  1. Contar em produção, só leitura, as linhas de `user_roles` por papel.
  2. Migration: converter 'Admin' em 'admin' tratando quem já tem os dois, e comparar lower(ur.role::text) em `get_user_permissions` e `has_permission`.
  3. Trocar 'Admin' por 'admin' nas 3 políticas que citam só a grafia antiga e remover `user_role_type` se nada depender dele.
  4. Teste em scripts/sql-tests: usuário que só tinha 'Admin' passa em `has_role` e recebe permissões.
  5. Deixar a PR aberta com o rollback no corpo e mergear só com o sim do dono.
- **Escopo, NÃO fazer:** Não remover valores do enum `app_role` (o Postgres não permite sem recriar) nem mudar o que cada papel pode.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_papel_admin_grafia_unica.sql` (novo), `scripts/sql-tests/papel-admin.sql` (novo), `src/types/auth.types.ts`, `src/integrations/supabase/types.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D13, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `bash scripts/sql-tests/run.sh` → `papel-admin.sql` passa
  - [ ] `node scripts/ci/role-enum-guard.mjs` → código 0
  - [ ] `npm run type-check` → código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: `select count(*) from user_roles where role='Admin'` → 0, e `get_user_permissions` do administrador devolve mais de 0 itens
  - [ ] Inventário atualizado: RD-0015 → resolvido (E040)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration inversa com as linhas convertidas anotadas antes; funções antigas no corpo da PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E041 — Fazer a tela ler as permissões pela mesma função do banco

- **Rastreio:** PI-0241
- **Onda / ordem:** Onda 2 · depois de E040 · paralelizável com E043, E044, E045, E046
- **Objetivo de negócio:** A permissão marcada em Papéis tem uma única leitura na tela e no banco.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Há dois caminhos: usePermissions (`src/hooks/usePermissions.ts:45-85`) monta a lista com 3 consultas e alimenta o PermissionGuard; a função `get_user_permissions` só é chamada por useCurrentUserPermissions (`src/hooks/useGranularPermissions.ts:327`), que nenhuma tela usa, assim como useCheckPermissions (:351).
- **Escopo, fazer:**
  1. Trocar as 3 consultas de usePermissions por supabase.rpc('`get_user_permissions`'), mantendo a mesma API do hook.
  2. Em erro da função, devolver lista vazia e registrar no logger, sem liberar a tela.
  3. Remover useCurrentUserPermissions e useCheckPermissions.
  4. Atualizar `src/test/permission-guard.test.tsx` para simular a função.
- **Escopo, NÃO fazer:** Não mudar quais rotas exigem permissão; isso é a etapa E042.
- **Arquivos/objetos:** `src/hooks/usePermissions.ts`, `src/hooks/useGranularPermissions.ts`, `src/test/permission-guard.test.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n 'useCheckPermissions|useCurrentUserPermissions' src` → 0 linhas
  - [ ] `npx vitest run src/test/permission-guard.test.tsx` → 0 falhas
  - [ ] `rg -n "get_user_permissions" src/hooks/usePermissions.ts` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Administrador abre /admin/roles e /admin/teams normalmente depois da publicação
  - [ ] Inventário atualizado: PI-0241 → resolvido (E041)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; a função do banco não muda.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E042 — Aplicar a matriz de permissões às telas de gestão e ao menu

- **Rastreio:** PI-0225a, PI-0225b
- **Onda / ordem:** Onda 2 · depois de E041 · paralelizável com E043, E044, E045, E046
- **Objetivo de negócio:** O que o dono marca em Papéis e Permissões passa a decidir quem abre cada tela.
- **Tipo:** código-front · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D13 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** PermissionGuard protege só Papéis e Equipes (`src/routes/AppRoutes.tsx:281` e 289); as outras telas de gestão usam papel fixo. Detalhe de equipe, departamentos, detalhe de departamento, plano e chaves de API (:266-267 e 295-297) ainda não têm guard próprio. As permissões estão em `src/constants/permissions.ts`.
- **Escopo, fazer:**
  1. Escrever em `permissions.ts` o mapa rota → permissão para funcionários, equipes, relatórios, segurança e configurações.
  2. Conferir em `policies.md` se a regra do banco de cada tela acompanha o papel; divergência vira item na PR, não ajuste aqui.
  3. Trocar o guard fixo pelo PermissionGuard nessas áreas e pôr guard de gestor nas 5 rotas citadas.
  4. Fazer AppSidebar usar o mesmo mapa, para não mostrar item que a pessoa não abre.
  5. Teste por papel: admin abre tudo; usuário comum e gestor abrem só o mapeado.
- **Escopo, NÃO fazer:** Não alterar regra do banco nem criar permissão nova; administrador mantém acesso total.
- **Arquivos/objetos:** `src/constants/permissions.ts`, `src/routes/AppRoutes.tsx`, `src/guards/index.tsx`, `src/components/AppSidebar.tsx`, `src/test/permission-guard.test.tsx`, `e2e/guards.spec.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D13, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Teste: toda rota do mapa está sob PermissionGuard → 0 faltando
  - [ ] Teste: papel user nas 5 rotas citadas → aviso de sem acesso
  - [ ] Teste: papel sem reports.view → /reports redireciona
  - [ ] `npx vitest run src/test/permission-guard.test.tsx` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Desmarcar reports.view de um papel de teste e ver /reports recusar a conta com esse papel
  - [ ] Inventário atualizado: PI-0225a, PI-0225b → resolvido (E042)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; a matriz salva no banco não muda.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E043 — Retirar o botão Entrar com Google e a dependência do login da Lovable

- **Rastreio:** LB-0104, BD-0182, AU-0013
- **Onda / ordem:** Onda 2 · depois de E006 · paralelizável com E038, E041, E042, E048
- **Objetivo de negócio:** A tela de entrada só oferece caminho que funciona.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D02 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O botão (`src/pages/Auth.tsx:475-503`) chama o serviço de login da Lovable (`src/integrations/lovable/index.ts:14`). No projeto Supabase só e-mail está habilitado (`external_google_enabled`=false). Um dos 2 usuários foi criado pelo Google. ⚠ Confirmar no endereço oficial se o clique ainda conclui.
- **Escopo, fazer:**
  1. Clicar no botão no endereço oficial e registrar o resultado na PR.
  2. Confirmar que a conta criada pelo Google entra com e-mail e senha; se não tiver senha, orientar o dono a usar Esqueceu a senha.
  3. Retirar o botão, o divisor, src/integrations/lovable e @lovable.dev/cloud-auth-js, com os lockfiles atualizados.
  4. Atualizar `src/pages/__tests__/Auth.test.tsx` e `docs/AUTHENTICATION.md`.
  5. Se o dono quiser Google: não retirar; usar signInWithOAuth depois de ele criar a credencial da empresa.
- **Escopo, NÃO fazer:** Não retirar o botão antes de provar que a conta criada pelo Google tem outro caminho de entrada.
- **Arquivos/objetos:** `src/pages/Auth.tsx`, `src/integrations/lovable/index.ts`, `package.json`, `package-lock.json`, `bun.lock`, `src/pages/__tests__/Auth.test.tsx`, `docs/AUTHENTICATION.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D02, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'lovable' src package.json` → 0 linhas
  - [ ] `npx vitest run src/pages/__tests__/Auth.test.tsx` → 0 falhas, com caso 'sem botão Google'
  - [ ] `bun run build` → código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /auth sem o botão Entrar com Google; as 2 contas entram com e-mail e senha
  - [ ] Inventário atualizado: LB-0104, BD-0182, AU-0013 → resolvido (E043)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; o botão volta como estava.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E044 — Esconder o login SSO enquanto desligado e corrigir a tela que o configura

- **Rastreio:** LB-0807, LB-1018a, LB-1018b, EA-0635, GS-0007, RM-0098, RM-0099, RM-0107
- **Onda / ordem:** Onda 2 · depois de E043 · paralelizável com E041, E042, E045, E046
- **Objetivo de negócio:** Ninguém clica em SSO para receber erro, e o cadastro só promete o que existe.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D02 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** SsoLoginButton aparece em todo login (`src/pages/Auth.tsx`, após o botão Google) com `saml_enabled`=false e 0 provedores. /admin/sso oferece OIDC, que sso-provision recusa (`ssoRules.ts:84`), mostra retorno /auth/v1/sso (`src/hooks/useSsoProviders.ts:82`) e promete papel por grupo que só o SCIM aplica (`SsoSettingsPage.tsx:472` e 553).
- **Escopo, fazer:**
  1. Mostrar o botão só quando GET /auth/v1/settings trouxer `saml_enabled`=true (⚠ confirmar o campo na resposta).
  2. Tirar OIDC do formulário e trocar o retorno por /auth/v1/sso/saml/acs (⚠ confirmar na documentação do Supabase).
  3. Na tela, avisar que o login SSO está desligado e que papel padrão e mapeamento de grupos só valem com SCIM.
  4. Corrigir `SSO_SETUP.md:7-11`, `GAP_ANALYSIS_ENTERPRISE.md:81` e `ROADMAP_2026.md:99` e 107 (SCIM em 2 provedores: não aplicável).
- **Escopo, NÃO fazer:** Não ligar SAML, não contratar plano e não criar vínculo automático de empresa sem a decisão do dono.
- **Arquivos/objetos:** `src/components/auth/SsoLoginButton.tsx`, `src/pages/admin/SsoSettingsPage.tsx`, `src/hooks/useSsoProviders.ts`, `src/test/sso-login-wiring.test.ts`, `src/test/sso-empresarial-wiring.test.ts`, `docs/guides/SSO_SETUP.md`, `docs/GAP_ANALYSIS_ENTERPRISE.md`, `docs/ROADMAP_2026.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D02, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Teste: settings com `saml_enabled`=false → botão SSO ausente; true → presente
  - [ ] `rg -n 'value="oidc"' src/pages/admin/SsoSettingsPage.tsx` → 0 linhas
  - [ ] `npx vitest run src/test/sso-login-wiring.test.ts src/test/sso-empresarial-wiring.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /auth não mostra Entrar com SSO empresarial enquanto o SAML estiver desligado
  - [ ] Inventário atualizado: LB-0807, LB-1018a, LB-1018b, EA-0635, GS-0007, RM-0098, RM-0099, RM-0107 → resolvido (E044)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; tabelas, edge e SCIM não mudam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E045 — Retirar do painel o segundo fator por SMS e a passkey, que não têm servidor

- **Rastreio:** AU-0031, EA-0384, PQ-0383
- **Onda / ordem:** Onda 2 · depois de E018 · paralelizável com E038, E041, E042, E044
- **Objetivo de negócio:** O usuário só cadastra proteção que de fato protege a conta: o aplicativo autenticador.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D02 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** SMS: cadastro e verificação por telefone estão desligados no Auth, mas `MFAEnroll.tsx:138-186` oferece a aba. Passkey: a tela registra a chave (`WebAuthnSettings.tsx:196`), o login não a oferece, authenticateWithPasskey não tem chamador (`src/hooks/useWebAuthn.ts`) e o recurso nativo está desligado. `webauthn_credentials` tem 0 linhas.
- **Escopo, fazer:**
  1. SMS: remover `useMFAPhone.ts`, `MFAPhoneEnroll.tsx`, a aba e `SMS_STEPS` de `MFAEnroll.tsx` e o texto de `UnifiedMFAPanel.tsx:47`.
  2. Passkey: remover `WebAuthnSettings.tsx`, `useWebAuthn.ts` e a aba em `UnifiedSecurityPanel.tsx:318`.
  3. Ajustar `painel-seguranca.test.tsx` e os números do orphan-guard, se ele acusar.
  4. Atualizar `AUTHENTICATION.md` e `SECURITY_PRACTICES.md`: fator único é o aplicativo autenticador.
- **Escopo, NÃO fazer:** Não apagar as tabelas `webauthn_*` (DDL é outra etapa) nem mexer no fluxo do aplicativo autenticador.
- **Arquivos/objetos:** `src/components/MFAEnroll.tsx`, `src/hooks/useMFAPhone.ts`, `src/components/security/MFAPhoneEnroll.tsx`, `src/components/security/UnifiedMFAPanel.tsx`, `src/hooks/useWebAuthn.ts`, `src/components/security/WebAuthnSettings.tsx`, `src/components/security/UnifiedSecurityPanel.tsx`, `docs/AUTHENTICATION.md`, `docs/SECURITY_PRACTICES.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D02, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n "useMFAPhone|MFAPhoneEnroll|useWebAuthn|WebAuthnSettings" src` → 0 linhas
  - [ ] `npx vitest run src/components/security/__tests__/painel-seguranca.test.tsx` → 0 falhas
  - [ ] `npm run type-check` → código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em Configurações, Segurança, o cadastro de segundo fator mostra só o aplicativo autenticador
  - [ ] Inventário atualizado: AU-0031, EA-0384, PQ-0383 → resolvido (E045)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; não há credencial salva a restaurar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E046 — Ligar o interruptor de 2FA obrigatório ao cadastro do fator para administrador

- **Rastreio:** LB-0815, EA-0383, EA-0383b, SC-0052
- **Onda / ordem:** Onda 2 · depois de E045 · paralelizável com E041, E042, E044, E052
- **Objetivo de negócio:** Quando o dono exige 2FA, o administrador sem fator é levado a cadastrar antes de seguir.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D17 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `MFAGuard.tsx:42` pede código só a quem já tem fator. O interruptor existe em dois lugares: `app_config.mfa_required` (AppConfigPage) e `monitoring_settings` (`UnifiedSecurityPanel.tsx:394`), e falta ligá-los ao guard. `app_config` já é legível por quem é da empresa; `monitoring_settings` só por admin.
- **Escopo, fazer:**
  1. Ler `app_config.mfa_required` no MFAGuard e, com papel admin e sem fator verificado, abrir MFAEnroll em vez do app.
  2. Prazo de cadastro: por 7 dias após ligar, mostrar aviso com botão Cadastrar agora; depois, exigir.
  3. UnifiedSecurityPanel passa a gravar no mesmo `app_config.mfa_required`, com texto 'para administradores'.
  4. Escrever em `docs/AUTHENTICATION.md` como o dono recupera o acesso se perder o aparelho.
  5. Testes em `src/test/mfa-guard.test.tsx`: ligado e sem fator, ligado e com fator, desligado, usuário comum.
- **Escopo, NÃO fazer:** Não ligar a chave em produção antes de o dono ter o próprio fator cadastrado e a recuperação escrita.
- **Arquivos/objetos:** `src/guards/MFAGuard.tsx`, `src/hooks/useAppConfig.ts`, `src/components/MFAEnroll.tsx`, `src/components/security/UnifiedSecurityPanel.tsx`, `src/test/mfa-guard.test.tsx`, `docs/AUTHENTICATION.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D17, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `npx vitest run src/test/mfa-guard.test.tsx` → 4 cenários verdes
  - [ ] `rg -n 'mfa_required' src/components/security/UnifiedSecurityPanel.tsx` → nenhuma leitura de `monitoring_settings`
  - [ ] Teste: `mfa_required`=true, papel user sem fator → entra normalmente
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Com a chave ligada, conta administradora de teste sem fator chega à tela de cadastro, não ao /dashboard
  - [ ] Inventário atualizado: EA-0383b → resolvido (E046)
  - [ ] Inventário atualizado: LB-0815 → parcial, fecha em E049; EA-0383 → parcial, fecha em E048; SC-0052 → parcial, fecha em E048
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Desligar `mfa_required` em `app_config`; se preciso, reverter o commit.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
