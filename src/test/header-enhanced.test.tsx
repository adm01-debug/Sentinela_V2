import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FeatureFlagsProvider } from "@/lib/feature-flags/provider";
import React from "react";
import { Header } from "@/components/Header";

// Mock dependencies
const mockNavigate = vi.fn();
let mockLocation = { pathname: "/dashboard", search: "", hash: "", state: null, key: "default" };
vi.mock("react-router-dom", () => ({
  matchPath: (pattern: string, pathname: string) => {
    const prefixo = String(pattern).split("/:")[0];
    return pathname.startsWith(`${prefixo}/`) ? { params: {}, pathname, pattern } : null;
  },
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

const mockMarkAllRead = vi.fn();
const mockMarkRead = vi.fn();
vi.mock("@/hooks/useNotifications", () => ({
  useHeaderNotifications: () => ({
    notifications: [
      {
        id: "1",
        title: "Acesso não autorizado detectado",
        description: "Tentativa de acesso",
        time: "agora",
        severity: "critical",
        read: false,
      },
      {
        id: "2",
        title: "Tentativa de exportação em massa",
        description: "Exportação detectada",
        time: "5 min atrás",
        severity: "high",
        read: false,
      },
      {
        id: "3",
        title: "Login fora do horário",
        description: "Login às 3h",
        time: "1h atrás",
        severity: "medium",
        read: true,
      },
    ],
    unreadCount: 2,
    markAllRead: mockMarkAllRead,
    markRead: mockMarkRead,
    isLoading: false,
  }),
}));

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <FeatureFlagsProvider>{ui}</FeatureFlagsProvider>
    </QueryClientProvider>
  );
}

vi.mock("react-i18next", () => ({
  // `src/i18n/index.ts` chama `i18n.use(initReactI18next)`; o mock precisa
  // expor o plugin, senao o import de @/i18n pela arvore do Header quebra.
  initReactI18next: { type: "3rdParty", init: () => {} },
  useTranslation: () => ({
    t: (key, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "header.openNavMenu": "Open navigation menu",
        "header.toggleSidebar": "Toggle sidebar",
        "header.searchPlaceholder": "Search...",
        "header.searchLabel": "Search",
        "header.changeTheme": "Change theme",
        "header.themeLight": "Light",
        "header.themeDark": "Dark",
        "header.themeSystem": "System",
        "header.notifications": "Notifications",
        "header.notificationsWithCount": `Notifications, ${options?.count ?? 0} unread`,
        "header.userMenu": "User menu",
        "header.userMenuWithInitials": `User menu, ${options?.initials ?? ""}`,
        "header.myProfile": "My Profile",
        "nav.settings": "Settings",
        "header.help": "Help",
        "header.logout": "Logout",
      };
      return translations[key] || key;
    },
  }),
}));

vi.mock("@/stores/uiStore", () => ({
  useUIStore: () => ({ toggleSidebarCollapse: vi.fn() }),
}));

vi.mock("@/providers/ThemeProvider", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: "1", email: "admin@demo.com", name: "Admin Demo" },
    isAuthenticated: true,
    isLoading: false,
    error: null,
    login: vi.fn(),
    logout: vi.fn(),
    refresh: vi.fn(),
    session: null,
  }),
  default: vi.fn(),
}));

describe("Header Enhanced Features", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockMarkAllRead.mockClear();
    mockMarkRead.mockClear();
  });

  it("renders the header element", () => {
    renderWithProviders(<Header />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("renders search input", () => {
    renderWithProviders(<Header />);
    expect(screen.getByLabelText("Search")).toBeInTheDocument();
  });

  it("renders online status indicator", () => {
    renderWithProviders(<Header />);
    expect(screen.getByLabelText("Sistema online")).toBeInTheDocument();
    expect(screen.getByText("Online")).toBeInTheDocument();
  });

  it("renders notification bell with unread count", () => {
    renderWithProviders(<Header />);
    expect(screen.getByLabelText(/^Notifications/)).toBeInTheDocument();
    // Should show badge with unread count (2 unread in mock data)
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("renders user avatar with initials", () => {
    renderWithProviders(<Header />);
    expect(screen.getByText("AD")).toBeInTheDocument();
  });

  it("renders theme toggle button", () => {
    renderWithProviders(<Header />);
    expect(screen.getByLabelText("Change theme")).toBeInTheDocument();
  });

  it("calls onMenuClick when mobile menu clicked", async () => {
    const onMenuClick = vi.fn();
    renderWithProviders(<Header onMenuClick={onMenuClick} />);
    // Find the mobile menu button (md:hidden)
    const buttons = screen.getAllByLabelText("Open navigation menu");
    fireEvent.click(buttons[0]);
    expect(onMenuClick).toHaveBeenCalledOnce();
  });

  it("opens notification popover on bell click", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await user.click(screen.getByLabelText(/^Notifications/));
    expect(screen.getByText("Notificações")).toBeInTheDocument();
    expect(screen.getByText("Acesso não autorizado detectado")).toBeInTheDocument();
    expect(screen.getByText("Tentativa de exportação em massa")).toBeInTheDocument();
    expect(screen.getByText("Login fora do horário")).toBeInTheDocument();
  });

  it('shows "Novo" badge on unread notifications', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await user.click(screen.getByLabelText(/^Notifications/));
    const badges = screen.getAllByText("Novo");
    expect(badges.length).toBe(2); // 2 unread notifications
  });

  it("shows severity dots for notifications", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await user.click(screen.getByLabelText(/^Notifications/));
    // Should have severity dots with different colors
    const popover =
      screen.getByText("Notificações").closest("[data-radix-popper-content-wrapper]") ||
      document.body;
    const dots = popover.querySelectorAll(".rounded-full");
    expect(dots.length).toBeGreaterThan(0);
  });

  it("handles mark all as read", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await user.click(screen.getByLabelText(/^Notifications/));
    const markReadBtn = screen.getByText("Marcar lidas");
    await user.click(markReadBtn);
    expect(mockMarkAllRead).toHaveBeenCalled();
  });

  it("navigates to alerts when notification clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await user.click(screen.getByLabelText(/^Notifications/));
    await user.click(screen.getByText("Acesso não autorizado detectado"));
    expect(mockNavigate).toHaveBeenCalledWith("/alerts");
  });

  it('navigates to alerts from "ver todas" button', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await user.click(screen.getByLabelText(/^Notifications/));
    await user.click(screen.getByText("Ver todas as notificações"));
    expect(mockNavigate).toHaveBeenCalledWith("/alerts");
  });

  it("handles keyboard shortcut for command palette", () => {
    const onCommandPaletteOpen = vi.fn();
    renderWithProviders(<Header onCommandPaletteOpen={onCommandPaletteOpen} />);
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(onCommandPaletteOpen).toHaveBeenCalledOnce();
  });

  it("handles Ctrl+K shortcut", () => {
    const onCommandPaletteOpen = vi.fn();
    renderWithProviders(<Header onCommandPaletteOpen={onCommandPaletteOpen} />);
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(onCommandPaletteOpen).toHaveBeenCalledOnce();
  });

  it("does not trigger command palette without modifier key", () => {
    const onCommandPaletteOpen = vi.fn();
    renderWithProviders(<Header onCommandPaletteOpen={onCommandPaletteOpen} />);
    fireEvent.keyDown(document, { key: "k" });
    expect(onCommandPaletteOpen).not.toHaveBeenCalled();
  });

  it("displays time since last update", () => {
    renderWithProviders(<Header />);
    // Should show time like "0s" or similar
    const statusIndicator = screen.getByLabelText("Sistema online");
    expect(statusIndicator.textContent).toMatch(/(\d+[smh]|agora)/);
  });

  it("search input is read-only and opens command palette on click", async () => {
    const onCommandPaletteOpen = vi.fn();
    renderWithProviders(<Header onCommandPaletteOpen={onCommandPaletteOpen} />);
    const input = screen.getByLabelText("Search");
    expect(input).toHaveAttribute("readOnly");
    fireEvent.click(input);
    expect(onCommandPaletteOpen).toHaveBeenCalledOnce();
  });

  it("mostra o botao do menu em telas que nao sao o Dashboard", () => {
    mockLocation = { ...mockLocation, pathname: "/time-clock" };
    renderWithProviders(<Header />);
    expect(screen.getByLabelText("Open navigation menu")).toBeInTheDocument();
    expect(screen.queryByLabelText("common.back")).not.toBeInTheDocument();
  });

  it("mostra menu e voltar juntos nas telas de detalhe", () => {
    mockLocation = { ...mockLocation, pathname: "/violations/123" };
    renderWithProviders(<Header />);
    expect(screen.getByLabelText("Open navigation menu")).toBeInTheDocument();
    expect(screen.getByLabelText("common.back")).toBeInTheDocument();
  });

  it("nao mostra a seta de voltar em telas que nao sao de detalhe", () => {
    mockLocation = { ...mockLocation, pathname: "/violations" };
    renderWithProviders(<Header />);
    expect(screen.queryByLabelText("common.back")).not.toBeInTheDocument();
  });
});
