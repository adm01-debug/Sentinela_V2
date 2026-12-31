import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AlertSettingsPanel } from "../AlertSettingsPanel";
import { useAlertSettings } from "@/hooks/useAlertSettings";

vi.mock("@/hooks/useAlertSettings", () => ({ useAlertSettings: vi.fn() }));

const mockHook = vi.mocked(useAlertSettings);

const baseState = {
  settings: {
    id: "s1",
    setting_type: "email",
    enabled: true,
    notify_critical: true,
    notify_high: true,
    notify_medium: false,
    notify_low: false,
    recipient_emails: ["seguranca@promo.com"],
    created_at: "2026-12-31T00:00:00.000Z",
    updated_at: "2026-12-31T00:00:00.000Z",
  },
  loading: false,
  updateSettings: vi.fn(),
  addEmail: vi.fn(),
  removeEmail: vi.fn(),
  testNotification: vi.fn(),
};

describe("AlertSettingsPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHook.mockReturnValue(baseState as unknown as ReturnType<typeof useAlertSettings>);
  });

  it("mostra o aviso de sucesso que o painel agenda ao salvar severidade", async () => {
    render(<AlertSettingsPanel />);

    fireEvent.click(screen.getAllByRole("switch")[2]);

    act(() => {
      const [, opcoes] = vi.mocked(baseState.updateSettings).mock.calls[0];
      opcoes?.onSuccess?.();
    });

    expect(await screen.findByRole("status")).toHaveTextContent("Severidade removida dos avisos.");
  });

  it("mostra o erro quando o email repetido nao entra na lista", async () => {
    mockHook.mockReturnValue({
      ...baseState,
      addEmail: vi.fn().mockResolvedValue(false),
    } as unknown as ReturnType<typeof useAlertSettings>);

    render(<AlertSettingsPanel />);

    fireEvent.change(screen.getByPlaceholderText("email@exemplo.com"), {
      target: { value: "repetido@promo.com" },
    });
    fireEvent.click(screen.getAllByRole("button")[0]);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("j? est? na lista");
    });
  });

  it("mostra o erro que o servidor devolveu ao remover destinatario", async () => {
    mockHook.mockReturnValue({
      ...baseState,
      removeEmail: vi.fn().mockRejectedValue(new Error("sem permissao")),
    } as unknown as ReturnType<typeof useAlertSettings>);

    render(<AlertSettingsPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Remover seguranca@promo.com" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("sem permissao");
    });
  });
});

