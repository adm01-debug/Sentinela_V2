import { test, expect, type Page } from "@playwright/test";

// E175: prova por papel, sem conta de teste. Os guards sao a unica barreira
// entre um usuario logado e as telas de admin/gestor; aqui rodamos o bundle
// real (webServer do playwright.config) e trocamos apenas as respostas do
// GoTrue e do PostgREST que o AuthProvider consulta na carga inicial.
//
// Nenhuma senha e nenhum e-mail real e usado: o teste nao autentica, so diz
// ao app "a sessao desta pessoa e X" e confere o que a tela faz com isso.

const ID_USUARIO = "00000000-0000-4000-8000-000000000001";
// `type` e o nome exibido; o auth-js so separa totp/phone em `factor_type`.
const FATOR_VERIFICADO = [
  { id: "f1", factor_type: "totp", type: "totp", status: "verified", friendly_name: null },
];

type Papel = "admin" | "comum";

function usuario(papel: Papel) {
  return {
    id: ID_USUARIO,
    aud: "authenticated",
    role: "authenticated",
    email: papel === "admin" ? "admin@teste.local" : "comum@teste.local",
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { full_name: papel === "admin" ? "Admin Teste" : "Comum Teste" },
    created_at: new Date().toISOString(),
    factors: [] as typeof FATOR_VERIFICADO,
  };
}

// O MFAGuard chama getAuthenticatorAssuranceLevel(), que decodifica o JWT da
// sessao (`aal` e `amr`). Um token literal derruba essa leitura
// (AuthInvalidJwtError) e o guard, de proposito, falha aberto. A assinatura
// nao e conferida no navegador: basta o formato.
function tokenDeTeste(): string {
  const b64 = (o: unknown) =>
    btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const agora = Math.floor(Date.now() / 1000);
  return [
    b64({ alg: "HS256", typ: "JWT" }),
    b64({
      sub: ID_USUARIO,
      role: "authenticated",
      aud: "authenticated",
      aal: "aal1",
      amr: [{ method: "password", timestamp: agora }],
      iat: agora,
      exp: agora + 3600,
    }),
    "assinatura-de-teste",
  ].join(".");
}

/**
 * Descobre o host do Supabase que o bundle em uso carrega.
 *
 * A CI builda sem `.env` e o `client.ts` cai no placeholder
 * (`https://placeholder.supabase.co`); uma maquina com `.env` usa o projeto
 * real. Fixar a URL no teste reprovava so na CI, por isso a primeira
 * requisicao que o app faz e que revela o endereco.
 */
async function hostDoSupabase(page: Page): Promise<string> {
  const achado = new Promise<string>((resolve, reject) => {
    const prazo = setTimeout(() => reject(new Error("o app nao chamou o Supabase")), 60_000);
    page.on("request", (r) => {
      const m = r.url().match(/^(https:\/\/[^/]+)\/rest\/v1\//);
      if (m) {
        clearTimeout(prazo);
        resolve(m[1]);
      }
    });
  });
  await page.goto("/auth");
  return achado;
}

/** Poe a sessao no navegador do teste e responde as consultas da carga inicial. */
async function entrarComo(page: Page, conta: ReturnType<typeof usuario>, papel: Papel) {
  const api = await hostDoSupabase(page);
  // O supabase-js deriva a chave do localStorage do host de VITE_SUPABASE_URL:
  // `sb-<primeiro rotulo do host>-auth-token`.
  const chave = `sb-${new URL(api).hostname.split(".")[0]}-auth-token`;

  await page.addInitScript(
    ([k, token, u]) => {
      localStorage.setItem(
        k,
        JSON.stringify({
          access_token: token,
          refresh_token: "refresh-de-teste",
          token_type: "bearer",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          user: u,
        })
      );
    },
    [chave, tokenDeTeste(), conta] as const
  );
  await page.route(`${api}/auth/v1/user`, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(conta) })
  );
  // O papel que vale e o de user_roles (o metadata e editavel pelo usuario).
  await page.route(`${api}/rest/v1/user_roles*`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(papel === "admin" ? [{ role: "admin" }] : []),
    })
  );
  // Fora do Supabase nao ha `feature_flags`; sem isso o gate de features
  // segura a tela e o teste mediria a espera, nao o guard.
  await page.route(`${api}/rest/v1/feature_flags*`, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );
}

/** Conta logada com o papel pedido. */
async function comPapel(page: Page, papel: Papel) {
  await entrarComo(page, usuario(papel), papel);
}

/** Conta logada com fator TOTP verificado — tem que pedir o codigo antes de abrir. */
async function comSegundoFator(page: Page) {
  await entrarComo(page, { ...usuario("admin"), factors: FATOR_VERIFICADO }, "admin");
}

const codigo = (page: Page) => page.locator("#mfa-code");

test.describe("segundo fator", () => {
  test("conta com 2FA cadastrado ve o pedido de codigo antes do app", async ({ page }) => {
    await comSegundoFator(page);
    await page.goto("/admin/roles");
    await expect(codigo(page)).toBeVisible({ timeout: 25_000 });
    await expect(codigo(page)).toHaveAttribute("placeholder", "000000");
  });

  test("codigo incompleto mantem o botao de verificar desabilitado", async ({ page }) => {
    await comSegundoFator(page);
    await page.goto("/admin/roles");
    await expect(codigo(page)).toBeVisible({ timeout: 25_000 });
    const verificar = page.getByRole("button", { name: /verificar/i });
    await expect(verificar).toBeDisabled();
    await codigo(page).fill("12345");
    await expect(verificar).toBeDisabled();
    await codigo(page).fill("123456");
    await expect(verificar).toBeEnabled();
  });
});

test.describe("telas de admin", () => {
  test("visitante sem sessao vai para o login e nao ve a tela de admin", async ({ page }) => {
    await page.goto("/admin/roles");
    await expect(page).toHaveURL(/\/auth/, { timeout: 60_000 });
  });

  test("usuario comum que abre a tela de admin e barrado com aviso", async ({ page }) => {
    await comPapel(page, "comum");
    await page.goto("/admin/roles");
    // /admin/roles fica atras do PermissionGuard (matriz de role_permissions).
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 25_000 });
    await expect(page.getByText(/tem acesso a esta tela/i).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test("admin nao e barrado da tela de admin", async ({ page }) => {
    await comPapel(page, "admin");
    await page.goto("/admin/roles");
    await expect(page).toHaveURL(/\/admin\/roles/, { timeout: 25_000 });
    await expect(page.getByText(/tem acesso a esta tela/i)).toHaveCount(0);
  });
});

// A visualizacao ao vivo (`/agents/:agentId/live`) fica atras do mesmo
// AdminGuard das telas acima; sem esta prova a E175 cobria login, 2FA e
// telas de admin, mas nao a captura de tela de um colaborador.
test.describe("visualizacao ao vivo", () => {
  const AGENTE = "00000000-0000-4000-8000-000000000099";
  // AdminGuard manda quem nao e admin para /dashboard com este aviso.
  const AVISO_SEM_ACESSO = /não tem acesso a esta tela/i;

  test("visitante sem sessao vai para o login e nao ve a captura", async ({ page }) => {
    await page.goto(`/agents/${AGENTE}/live`);
    await expect(page).toHaveURL(/\/auth/, { timeout: 25_000 });
  });

  test("usuario comum e barrado com aviso e volta ao painel", async ({ page }) => {
    await comPapel(page, "comum");
    await page.goto(`/agents/${AGENTE}/live`);
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 25_000 });
    await expect(page.getByText(AVISO_SEM_ACESSO).first()).toBeVisible();
  });

  test("conta com 2FA pendente ve o pedido de codigo antes da captura", async ({ page }) => {
    await comSegundoFator(page);
    await page.goto(`/agents/${AGENTE}/live`);
    await expect(page.locator("#mfa-code")).toBeVisible({ timeout: 25_000 });
    // Sem o codigo nao ha aviso de acesso negado nem captura: o guard barra antes.
    await expect(page.getByText(AVISO_SEM_ACESSO)).toHaveCount(0);
  });
});
