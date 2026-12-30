import { test } from "@playwright/test";
const API = "https://your-project.supabase.co";
test("diag5", async ({ page }) => {
  page.on("request", (r) => { if (r.url().includes("factors")) console.log("REQ", r.method(), r.url()); });
  page.on("response", async (r) => { if (r.url().includes("factors")) console.log("RESP", r.status(), (await r.text()).slice(0,150)); });
  await page.addInitScript(() => {
    const b = (o: any) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const n = Math.floor(Date.now() / 1000);
    const t = [b({alg:"HS256",typ:"JWT"}), b({sub:"00000000-0000-4000-8000-000000000001",role:"authenticated",aud:"authenticated",aal:"aal1",amr:[{method:"password",timestamp:n}],iat:n,exp:n+3600}),"x"].join(".");
    const u = { id: "00000000-0000-4000-8000-000000000001", email: "a@x.local", user_metadata: {}, app_metadata: {}, aud: "authenticated", created_at: new Date().toISOString(), factors: [{ id: "f1", type: "totp", status: "verified", friendly_name: null }] };
    localStorage.setItem("sb-your-project-auth-token", JSON.stringify({ access_token: t, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: n + 3600, user: u }));
  });
  await page.route(`${API}/auth/v1/factors`, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ all: [{ id: "f1", type: "totp", status: "verified", friendly_name: null }], totp: [{ id: "f1", type: "totp", status: "verified", friendly_name: null }], phone: [] }) }));
  await page.route(`${API}/auth/v1/user`, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "a@x.local", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString(), factors: [{ id: "f1", type: "totp", status: "verified", friendly_name: null }] }) }));
  await page.route(`${API}/rest/v1/**`, (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  await page.goto("/admin/roles");
  await page.locator("#mfa-code").waitFor({ timeout: 25000 });
  await page.waitForTimeout(3000);
  await page.locator("#mfa-code").fill("123456");
  await page.waitForTimeout(2000);
  console.log("BTN", await page.getByRole("button", { name: /verificar/i }).isEnabled());
  console.log("ERROTXT", await page.getByText(/carregar os fatores/i).count());
});
