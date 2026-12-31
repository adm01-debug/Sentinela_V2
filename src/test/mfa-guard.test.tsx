import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MFAGuard } from "@/guards/MFAGuard";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/lib/logger", () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

// app_config e papel do usuario controlados por caso
const appConfigMock = vi.hoisted(() => ({ current: null as null | { mfaRequired: boolean; updatedAt?: string | null } }));
vi.mock("@/hooks/useAppConfig", () => ({
  useAppConfig: () => ({
    config: appConfigMock.current ?? { id: "c1", mfaRequired: false, maxUploadSize: 10485760, sessionTimeout: 3600, defaultLanguage: "pt-BR", supportedLanguages: ["pt-BR"], theme: { primaryColor: "#000", secondaryColor: "#000" }, features: {}, maintenanceMode: false },
    isLoading: false,
    error: null,
    updateConfig: vi.fn(),
    refresh: vi.fn(),
  }),
}));

const authMock = vi.hoisted(() => ({ current: { user: { id: "u1", isAdmin: false, role: "user" }, isLoading: false, isRoleLoading: false } }));
vi.mock("@/providers/AuthProvider", () => ({
  useAuth: () => authMock.current,
}));

vi.mock("@/components/MFAVerify", () => ({
  MFAVerify: () => <div>Verifica??o em Duas Etapas</div>,
}));
vi.mock("@/components/MFAEnroll", () => ({
  MFAEnroll: ({ onEnrolled, onCancel }: { onEnrolled: () => void; onCancel: () => void }) => (
    <div>
      <div>Tela de cadastro do autenticador</div>
      <button onClick={onEnrolled}>concluir cadastro</button>
      <button onClick={onCancel}>cancelar cadastro</button>
    </div>
  ),
}));
vi.mock("@/components/ui/LoadingSpinner", () => ({
  BrandedSplash: () => <div>carregando</div>,
}));

const mfaMock = {
  getAuthenticatorAssuranceLevel: vi.fn(),
  listFactors: vi.fn(),
  challenge: vi.fn(),
  verify: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  appConfigMock.current = { mfaRequired: false, updatedAt: "2026-12-01T00:00:00Z" };
  authMock.current = { user: { id: "u1", isAdmin: false, role: "user" }, isLoading: false, isRoleLoading: false };
  (supabase.auth as unknown as { mfa: typeof mfaMock }).mfa = mfaMock;
  (supabase.auth as unknown as { signOut: ReturnType<typeof vi.fn> }).signOut = vi.fn();
  mfaMock.listFactors.mockResolvedValue({ data: { totp: [{ id: "factor-1" }] }, error: null });
});

function renderGuard() {
  return render(
    <MFAGuard>
      <div>conteudo protegido</div>
    </MFAGuard>
  );
}

const aal1SemFator = () =>
  mfaMock.getAuthenticatorAssuranceLevel.mockResolvedValue({
    data: { currentLevel: "aal1", nextLevel: "aal1" },
    error: null,
  });

describe("MFAGuard", () => {
  it("libera o app quando a conta nao tem fator cadastrado", async () => {
    aal1SemFator();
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

  it("chave desligada: administrador sem fator entra normalmente", async () => {
    aal1SemFator();
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });
    authMock.current = { user: { id: "u1", isAdmin: true, role: "admin" }, isLoading: false, isRoleLoading: false };
    appConfigMock.current = { mfaRequired: false, updatedAt: new Date().toISOString() };
    renderGuard();
    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
    expect(screen.queryByText("Tela de cadastro do autenticador")).not.toBeInTheDocument();
  });

  it("chave ligada e administrador sem fator dentro do prazo: aviso de 7 dias, nao entra direto", async () => {
    aal1SemFator();
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });
    authMock.current = { user: { id: "u1", isAdmin: true, role: "admin" }, isLoading: false, isRoleLoading: false };
    appConfigMock.current = { mfaRequired: true, updatedAt: new Date().toISOString() };
    renderGuard();
    await waitFor(() => expect(screen.getByText("Tela de cadastro do autenticador")).toBeInTheDocument());
    expect(screen.getByText(/Voce tem 7 dias/)).toBeInTheDocument();
    expect(screen.queryByText("conteudo protegido")).not.toBeInTheDocument();
    // cancelar dentro do prazo segue para o app
    fireEvent.click(screen.getByText("cancelar cadastro"));
    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
  });

  it("chave ligada e administrador sem fator depois dos 7 dias: cadastro obrigatorio e cancelar desloga", async () => {
    aal1SemFator();
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });
    authMock.current = { user: { id: "u1", isAdmin: true, role: "admin" }, isLoading: false, isRoleLoading: false };
    const vinteDiasAtras = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString();
    appConfigMock.current = { mfaRequired: true, updatedAt: vinteDiasAtras };
    renderGuard();
    await waitFor(() => expect(screen.getByText("Tela de cadastro do autenticador")).toBeInTheDocument());
    expect(screen.getByText(/prazo terminou/)).toBeInTheDocument();
    expect(screen.queryByText("conteudo protegido")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("cancelar cadastro"));
    expect(supabase.auth.signOut).toHaveBeenCalled();
  });

  it("chave ligada e administrador com fator verificado em aal2: entra normalmente", async () => {
    mfaMock.getAuthenticatorAssuranceLevel.mockResolvedValue({
      data: { currentLevel: "aal2", nextLevel: "aal2" },
      error: null,
    });
    authMock.current = { user: { id: "u1", isAdmin: true, role: "admin" }, isLoading: false, isRoleLoading: false };
    appConfigMock.current = { mfaRequired: true, updatedAt: "2026-01-01T00:00:00Z" };
    renderGuard();
    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
    expect(screen.queryByText("Tela de cadastro do autenticador")).not.toBeInTheDocument();
  });

  it("chave ligada e usuario comum sem fator: entra normalmente", async () => {
    aal1SemFator();
    mfaMock.listFactors.mockResolvedValue({ data: { totp: [] }, error: null });
    authMock.current = { user: { id: "u2", isAdmin: false, role: "user" }, isLoading: false, isRoleLoading: false };
    appConfigMock.current = { mfaRequired: true, updatedAt: "2026-01-01T00:00:00Z" };
    renderGuard();
    await waitFor(() => expect(screen.getByText("conteudo protegido")).toBeInTheDocument());
    expect(mfaMock.listFactors).not.toHaveBeenCalled();
    expect(screen.queryByText("Tela de cadastro do autenticador")).not.toBeInTheDocument();
  });
});
