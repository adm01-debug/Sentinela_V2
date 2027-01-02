import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { UEBASettingsPage } from "@/pages/admin/ueba/UEBASettingsPage";
import { supabase } from "@/integrations/supabase/client";

const { invoke, toastMock, errMock } = vi.hoisted(() => ({
  invoke: vi.fn(),
  toastMock: vi.fn(),
  errMock: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));
vi.mock("sonner", () => ({ toast: { success: toastMock, error: errMock } }));
vi.mock("@/components/PageTransition", () => ({
  PageTransition: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/layout/PageHeader", () => ({
  PageHeader: ({ title }: { title: string }) => <h1>{title}</h1>,
}));
vi.mock("@/components/EmptyStates", () => ({ ErrorEmptyState: () => <div>erro</div> }));

type Reg = { id?: string; features: Record<string, unknown> } | null;
let linha: Reg = null;
let updates: Array<Record<string, unknown>> = [];

function builder(t: string) {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "update", "insert", "eq", "is", "order", "limit"])
    b[m] = vi.fn(() => b);
  b.maybeSingle = vi.fn(() => b);
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) => {
    if (t === "app_config") return Promise.resolve({ data: linha, error: null }).then(ok, err);
    if (t === "risk_score_factors") return Promise.resolve({ data: [], error: null }).then(ok, err);
    return Promise.resolve({ data: null, error: null }).then(ok, err);
  };
  return b;
}

function montar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <UEBASettingsPage />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  linha = null;
  updates = [];
  vi.clearAllMocks();
  const alvo = supabase as unknown as Record<string, unknown>;
  alvo.auth = { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "u1" } }, error: null }) };
  alvo.rpc = vi.fn().mockResolvedValue({ data: "empresa-1", error: null });
  alvo.from = vi.fn((t: string) => {
    const b = builder(t) as Record<string, unknown>;
    if (t === "app_config") {
      (b.insert as ReturnType<typeof vi.fn>).mockImplementation(
        (patch: Record<string, unknown>) => {
          updates.push(patch);
          return b;
        }
      );
      (b.update as ReturnType<typeof vi.fn>).mockImplementation(
        (patch: Record<string, unknown>) => {
          updates.push(patch);
          return b;
        }
      );
    }
    return b;
  });
  alvo.functions = { invoke };
});

describe("UEBASettingsPage ? Modo de Calibracao", () => {
  it("sem registro em app_config, o interruptor abre ligado", async () => {
    montar();
    await waitFor(() => expect(screen.getByRole("switch")).toBeTruthy());
    const sw = screen.getByRole("switch");
    expect(sw.getAttribute("aria-checked") ?? sw.getAttribute("data-state")).toMatch(
      /true|checked/
    );
  });

  it("grava a escolha em app_config.features.ueba_shadow preservando as outras chaves", async () => {
    linha = { features: { outra_flag: true } };
    montar();
    await waitFor(() => expect(screen.getByRole("switch")).toBeTruthy());
    const sw = screen.getByRole("switch");
    expect(sw.getAttribute("aria-checked") ?? sw.getAttribute("data-state")).toMatch(
      /true|checked/
    );
    fireEvent.click(sw);
    await waitFor(() =>
      expect(screen.getByRole("switch").getAttribute("data-state")).toBe("unchecked")
    );
    fireEvent.click(screen.getByRole("button", { name: /salvar/i }));
    await waitFor(() => expect(updates.length).toBeGreaterThan(0));
    expect(errMock).not.toHaveBeenCalled();
    const gravado = updates[updates.length - 1].features as Record<string, unknown>;
    expect(gravado.ueba_shadow).toBe(false);
    expect(gravado.outra_flag).toBe(true);
  });

  it("registro com ueba_shadow=false abre desligado", async () => {
    linha = { features: { ueba_shadow: false } };
    montar();
    await waitFor(() =>
      expect(screen.getByRole("switch").getAttribute("data-state")).toBe("unchecked")
    );
  });

  it("ligar, salvar e montar de novo: o interruptor continua ligado", async () => {
    linha = { id: "cfg-1", features: { ueba_shadow: false } };
    const primeiro = montar();
    await waitFor(() =>
      expect(screen.getByRole("switch").getAttribute("data-state")).toBe("unchecked")
    );
    fireEvent.click(screen.getByRole("switch"));
    await waitFor(() =>
      expect(screen.getByRole("switch").getAttribute("data-state")).toBe("checked")
    );
    fireEvent.click(screen.getByRole("button", { name: /salvar/i }));
    await waitFor(() => expect(updates.length).toBeGreaterThan(0));
    const gravado = updates[updates.length - 1].features as Record<string, unknown>;
    expect(gravado.ueba_shadow).toBe(true);
    primeiro.unmount();
    linha = { features: gravado };
    montar();
    await waitFor(() =>
      expect(screen.getByRole("switch").getAttribute("data-state")).toBe("checked")
    );
  });
});
