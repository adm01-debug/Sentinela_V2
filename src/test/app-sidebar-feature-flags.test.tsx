import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppSidebar } from "@/components/AppSidebar";
import { FeatureFlagsProvider } from "@/lib/feature-flags/provider";
import { defaultFlags } from "@/lib/feature-flags";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "user-1", email: "a@b.c", name: "Ana" } }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "pt-BR" } }),
}));

const flags = vi.hoisted(() => ({ atual: {} as Record<string, boolean> }));

vi.mock("@/lib/feature-flags/provider", async () => {
  const real = await vi.importActual<typeof import("@/lib/feature-flags/provider")>(
    "@/lib/feature-flags/provider"
  );
  return {
    ...real,
    useFeatureFlags: () => ({
      isEnabled: (name: string) => flags.atual[name] ?? false,
      isLoading: false,
    }),
  };
});

/** Secoes fechadas nao renderizam os itens: abre as duas que interessam. */
async function abrirSecoes(container: HTMLElement) {
  for (const id of ["analytics", "admin"]) {
    const botao =
      container.querySelector(`button[aria-controls="sidebar-section-${id}"]`) ??
      Array.from(container.querySelectorAll("button")).find(
        (b) =>
          b.getAttribute("aria-expanded") === "false" &&
          b.textContent?.includes(
            id.replace("analytics", "sections.analytics").replace("admin", "sections.admin")
          )
      );
    if (botao) await userEvent.click(botao as HTMLElement);
  }
}

async function renderSidebar() {
  const resultado = render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={["/dashboard"]}>
        <FeatureFlagsProvider>
          <AppSidebar embedded />
        </FeatureFlagsProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  await abrirSecoes(resultado.container);
  return resultado;
}

const links = (c: HTMLElement) =>
  Array.from(c.querySelectorAll("a[href]")).map((a) => a.getAttribute("href"));

describe("AppSidebar governada por feature flags", () => {
  it("padrao do modulo liga relatorios avancados (advanced_reports)", async () => {
    const mod = await vi.importActual<typeof import("@/lib/feature-flags")>("@/lib/feature-flags");
    expect(mod.isFeatureEnabled("advanced_reports")).toBe(true);
  });

  it("esconde os itens avancados quando as flags estao desligadas", async () => {
    flags.atual = { advanced_reports: false, mobile_app: false };
    const { container } = await renderSidebar();
    const hrefs = links(container);
    expect(hrefs).not.toContain("/reports/scheduled");
    expect(hrefs).not.toContain("/reports/metrics");
    expect(hrefs).not.toContain("/admin/mobile-monitoring");
    expect(hrefs).toContain("/dashboard");
  });

  it("mostra os itens quando as flags estao ligadas", async () => {
    flags.atual = { advanced_reports: true, mobile_app: true };
    const { container } = await renderSidebar();
    const hrefs = links(container);
    expect(hrefs).toContain("/reports/scheduled");
    expect(hrefs).toContain("/reports/metrics");
    expect(hrefs).toContain("/admin/mobile-monitoring");
  });

  it("nasce com os relatorios avancados ligados por padrao", () => {
    expect(defaultFlags.advanced_reports).toBe(true);
  });

  it("liga cada item pela sua propria flag, e nao por qualquer uma", async () => {
    flags.atual = { advanced_reports: false, mobile_app: true };
    const { container } = await renderSidebar();
    const hrefs = links(container);
    expect(hrefs).toContain("/admin/mobile-monitoring");
    expect(hrefs).not.toContain("/reports/scheduled");
  });
});
