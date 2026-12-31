import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { SsoLoginButton } from "@/components/auth/SsoLoginButton";

const { rpcMock, fetchMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  fetchMock: vi.fn(),
}));

vi.stubEnv("VITE_SUPABASE_URL", "https://projeto.supabase.co");
vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "chave-publica");

function settings(saml_enabled: boolean) {
  fetchMock.mockResolvedValue({ json: async () => ({ saml_enabled }) });
}

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { signInWithSSO: vi.fn() },
    rpc: rpcMock,
  },
}));

describe("E044 - botao de SSO so aparece com SAML ligado", () => {
  beforeEach(() => {
    rpcMock.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("com SAML desligado no Auth nao oferece login e explica o caminho", async () => {
    settings(false);
    render(<SsoLoginButton />);
    await waitFor(() =>
      expect(screen.getByText(/Login SSO empresarial desligado neste ambiente/)).toBeInTheDocument()
    );
    expect(screen.queryByText("Entrar com SSO empresarial")).not.toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/auth/v1/settings");
  });

  it("com SAML ligado mostra o botao de login federado", async () => {
    settings(true);
    render(<SsoLoginButton />);
    expect(await screen.findByText("Entrar com SSO empresarial")).toBeInTheDocument();
  });

  it("falha ao consultar settings nao inventa SSO: trata como desligado", async () => {
    fetchMock.mockRejectedValue(new Error("rede"));
    render(<SsoLoginButton />);
    expect(
      await screen.findByText(/Login SSO empresarial desligado neste ambiente/)
    ).toBeInTheDocument();
  });
});
