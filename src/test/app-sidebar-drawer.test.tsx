import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppSidebar } from "@/components/AppSidebar";
import { FeatureFlagsProvider } from "@/lib/feature-flags/provider";
import { useUIStore } from "@/stores/uiStore";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "user-1", email: "a@b.c", name: "Ana" } }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "pt-BR" } }),
}));

function renderSidebar(embedded: boolean) {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={["/dashboard"]}>
        <FeatureFlagsProvider>
          <AppSidebar embedded={embedded} />
        </FeatureFlagsProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("AppSidebar no drawer mobile", () => {
  beforeEach(() => {
    useUIStore.setState({ sidebarCollapsed: false });
  });

  it("sem embedded continua fixed na viewport", () => {
    const { container } = renderSidebar(false);
    const aside = container.querySelector("aside")!;
    expect(aside.className).toContain("fixed");
    expect(aside.className).toContain("w-[252px]");
  });

  it("embedded nao usa fixed e ocupa a largura do drawer", () => {
    const { container } = renderSidebar(true);
    const aside = container.querySelector("aside")!;
    expect(aside.className).not.toContain("fixed");
    expect(aside.className).toContain("relative");
    expect(aside.className).toContain("w-full");
  });

  it("embedded ignora o colapso do desktop e mostra os rotulos", () => {
    useUIStore.setState({ sidebarCollapsed: true });

    const desktop = renderSidebar(false);
    expect(desktop.container.querySelectorAll("span.truncate").length).toBe(0);
    desktop.unmount();

    const drawer = renderSidebar(true);
    expect(drawer.container.querySelectorAll("span.truncate").length).toBeGreaterThan(0);
  });

  it("avisa ao navegar para o drawer poder fechar", async () => {
    const onNavigate = vi.fn();
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <FeatureFlagsProvider>
            <AppSidebar embedded onNavigate={onNavigate} />
          </FeatureFlagsProvider>
        </MemoryRouter>
      </QueryClientProvider>
    );

    const links = container.querySelectorAll("a[href]");
    expect(links.length).toBeGreaterThan(0);
    await userEvent.click(links[0]);
    expect(onNavigate).toHaveBeenCalled();
  });
});
