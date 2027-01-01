import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MFAGuard, MFA_ENFORCE_GRACE_DAYS } from "@/guards/MFAGuard";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/components/MFAVerify", () => ({
  MFAVerify: () => <div>Verifica??o em Duas Etapas</div>,
}));
vi.mock("@/components/MFAEnroll", () => ({
  MFAEnroll: () => <div>cadastro de fator TOTP</div>,
}));

vi.mock("@/lib/logger", () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

let usuarioAtual: { id: string; role?: string; isAdmin?: boolean } = { id: "u1", isAdmin: true };
let authLoading = false;
let roleLoading = false;

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user: usuarioAtual,
    isLoading: authLoading,
    isRoleLoading: roleLoading,
  }),
}));

let mfaObrigatorioNoBanco = false;

const mfaMock = {
  getAuthenticatorAssuranceLevel: vi.fn(),
  listFactors: vi.fn(),
  challenge: vi.fn(),
  verify: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  usuarioAtual = { id: "u1", isAdmin: true };
  authLoading = false;
  roleLoading = false;
  mfaObrigatorioNoBanco = false;
  (supabase.auth as unknown as { mfa: typeof mfaMock }).mfa = mfaMock;
  mfaMock.listFactors.mockResolvedValue({
    data: { totp: [{ id: "factor-1", status: "verified" }] },
    error: null,
  });
  mfaMock.getAuthenticatorAssuranceLevel.mockResolvedValue({
    data: { currentLevel: "aal1", nextLevel: "aal1" },
    error: null,
  });
  const fromMock = (table: string) => {
    const builder: Record<string, unknown> = {};
    builder.select = () => builder;
    builder.maybeSingle = () =>
      Promise.resolve({
        data: table === "app_config" ? { id: "default", mfa_required: mfaObrigatorioNoBanco } : null,
        error: null,
      });
    return builder;
  };
  (supabase as unknown as { from: typeof fromMock }).from = fromMock;
});

function renderGuard() {
  return render(
    <MFAGuard>
      <div>conteudo protegido</div>
    </MFAGuard>
  );
}

describe("MFAGuard", () => {
  it("libera o app quando a conta nao tem fator cadastrado e a chave esta desligada", async () => {
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });

    renderGuard();

    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
    expect(screen.queryByText("Verifica??o em Duas Etapas")).not.toBeInTheDocument();
  });

  it("pede o codigo quando existe fator verificado e a sessao esta em aal1", async () => {
    mfaMock.getAuthenticatorAssuranceLevel.mockResolvedValue({
      data: { currentLevel: "aal1", nextLevel: "aal2" },
      error: null,
    });

    renderGuard();

    await waitFor(() => expect(screen.getByText("Verifica??o em Duas Etapas")).toBeInTheDocument());
    expect(screen.queryByText("conteudo protegido")).not.toBeInTheDocument();
  });

  it("libera o app quando a sessao ja passou pelo segundo fator", async () => {
    mfaMock.getAuthenticatorAssuranceLevel.mockResolvedValue({
      data: { currentLevel: "aal2", nextLevel: "aal2" },
      error: null,
    });

    renderGuard();

    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
  });

  it("falha aberta quando a Auth API responde erro", async () => {
    mfaMock.getAuthenticatorAssuranceLevel.mockResolvedValue({
      data: null,
      error: new Error("auth indisponivel"),
    });

    renderGuard();

    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
  });

  it("com a chave ligada, administrador sem fator recebe o aviso de cadastro e pode adiar", async () => {
    mfaObrigatorioNoBanco = true;
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });

    renderGuard();

    await waitFor(() =>
      expect(screen.getByText("Proteja sua conta de administrador")).toBeInTheDocument()
    );
    expect(screen.getByText(new RegExp(`${MFA_ENFORCE_GRACE_DAYS} dias`))).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continuar por enquanto" }));
    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
  });

  it("com a chave ligada e prazo vencido, administrador sem fator e obrigado a cadastrar", async () => {
    mfaObrigatorioNoBanco = true;
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });
    const passado = Date.now() - (MFA_ENFORCE_GRACE_DAYS + 1) * 86_400_000;
    localStorage.setItem("mfa_required_desde:u1", String(passado));

    renderGuard();

    await waitFor(() =>
      expect(
        screen.getByText("cadastro de fator TOTP")
      ).toBeInTheDocument()
    );
    expect(screen.queryByText("conteudo protegido")).not.toBeInTheDocument();
  });

  it("com a chave ligada, administrador que ja tem fator verificado segue para o app", async () => {
    mfaObrigatorioNoBanco = true;

    renderGuard();

    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
  });

  it("usuario comum sem fator nao e afetado pela chave", async () => {
    mfaObrigatorioNoBanco = true;
    usuarioAtual = { id: "u2", role: "user", isAdmin: false };
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });

    renderGuard();

    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
  });
});
