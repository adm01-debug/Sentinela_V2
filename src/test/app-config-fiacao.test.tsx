import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const { toastMock } = vi.hoisted(() => ({ toastMock: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));

const { builder } = vi.hoisted(() => {
  const builder: Record<string, unknown> = {};
  const result = {
    data: [{
      id: "cfg-1",
      company_id: "company-1",
      maintenance_mode: true,
      maintenance_message: "Voltamos as 18h.",
      allowed_ips: [],
      max_upload_size: 10485760,
      session_timeout: 300,
      mfa_required: true,
      default_language: "pt-BR",
      supported_languages: ["pt-BR"],
      theme: { primaryColor: "#1890ff", secondaryColor: "#52c41a" },
      features: {},
      updated_by: null,
      created_at: "2026-11-01T10:00:00Z",
      updated_at: "2026-12-01T10:00:00Z",
    }],
    error: null,
  };
  for (const method of ["select", "insert", "update", "upsert", "delete", "eq", "is", "order", "limit"]) {
    builder[method] = vi.fn(() => builder);
  }
  builder.maybeSingle = vi.fn(() => Promise.resolve(result));
  builder.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) =>
    Promise.resolve(result).then(ok, fail);
  return { builder };
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => builder,
    rpc: () => Promise.resolve({ data: "company-1", error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "u1" } }, error: null }) },
  },
}));
vi.mock("@/components/layout/PageHeader", () => ({
  PageHeader: ({ title, description }: { title: string; description?: string }) => (
    <header>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  ),
}));


const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

const src = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("AppConfigPage - so os campos que algo le", () => {
  beforeEach(() => toastMock.mockClear());

  it("mostra manutencao, mensagem, tempo de sessao e MFA", async () => {
    const { default: AppConfigPage } = await import("@/pages/admin/AppConfigPage");
    render(<AppConfigPage />, { wrapper });

    await screen.findByRole("heading", { level: 1 });
    await waitFor(() => expect(document.querySelector("#session-timeout")).not.toBeNull());
    expect(document.querySelector("#maintenance-mode")).not.toBeNull();
    expect(document.querySelector("#mfa-required")).not.toBeNull();
    expect(screen.getByDisplayValue("Voltamos as 18h.")).toBeInTheDocument();
    const inp = screen.getByLabelText(/Tempo de sess/i) as HTMLInputElement;
    expect(inp.value).toBe("5");
    expect(document.querySelectorAll('[role="switch"]').length).toBe(2);
    // app_config.session_timeout = 300 s vira 5 minutos no campo.
  });

  it("nao exibe mais IPs, limite de upload, idiomas e cores", async () => {
    const { default: AppConfigPage } = await import("@/pages/admin/AppConfigPage");
    render(<AppConfigPage />, { wrapper });

    await screen.findByRole("heading", { level: 1 });
    for (const gone of [
      /IPs permitidos/i,
      /Limite de upload/i,
      /Idiomas suportados/i,
      /Cor prim/i,
    ]) {
      expect(screen.queryByText(gone)).not.toBeInTheDocument();
    }
  });

  it("cada campo visivel tem leitor fora da tela", () => {
    expect(src("src/guards/MFAGuard.tsx")).toMatch(/mfaRequired/);
    expect(src("src/layouts/MainLayout.tsx")).toMatch(/maintenanceMode/);
    expect(src("src/layouts/MainLayout.tsx")).toMatch(/maintenanceMessage/);
    expect(src("src/hooks/useSecurity.ts")).toMatch(/sessionTimeout/);
  });
});
