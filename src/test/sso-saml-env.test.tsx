import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchSamlEnabled } from "@/hooks/useSsoProviders";
import { SsoLoginButton } from "@/components/auth/SsoLoginButton";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

function respondSettings(body: unknown, ok = true) {
  return vi.fn().mockResolvedValue({ ok, json: async () => body });
}

describe("botao SSO so aparece com SAML ligado (E044)", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://projeto.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "chave-publica");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("settings com saml_enabled=false esconde o botao", async () => {
    vi.stubGlobal("fetch", respondSettings({ saml_enabled: false, external_email_enabled: true }));
    expect(await fetchSamlEnabled()).toBe(false);
    render(<SsoLoginButton />);
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.queryByText("Entrar com SSO empresarial")).not.toBeInTheDocument();
  });

  it("settings com saml_enabled=true mostra o botao", async () => {
    vi.stubGlobal("fetch", respondSettings({ saml_enabled: true }));
    expect(await fetchSamlEnabled()).toBe(true);
    render(<SsoLoginButton />);
    expect(await screen.findByText("Entrar com SSO empresarial")).toBeInTheDocument();
  });

  it("falha ou resposta sem o campo escondem o botao", async () => {
    vi.stubGlobal("fetch", respondSettings({}, false));
    expect(await fetchSamlEnabled()).toBe(false);
    vi.stubGlobal("fetch", respondSettings({ external_email_enabled: true }));
    expect(await fetchSamlEnabled()).toBe(false);
  });
});
