import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { FeatureFlagsProvider } from "@/lib/feature-flags/provider";
import { Header } from "@/components/Header";

const mockMutateAsync = vi.fn();

vi.mock("react-router-dom", () => ({
  matchPath: () => null,
  useNavigate: () => vi.fn(),
  useLocation: () => ({
    pathname: "/dashboard",
    search: "",
    hash: "",
    state: null,
    key: "default",
  }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

vi.mock("@/hooks/useNotifications", () => ({
  useHeaderNotifications: () => ({
    notifications: [],
    unreadCount: 0,
    markAllRead: vi.fn(),
    markRead: vi.fn(),
    isLoading: false,
  }),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "user-1", email: "a@b.c", name: "Ana" } }),
}));

vi.mock("@/hooks/useFeedback", () => ({
  useSendFeedback: () => ({ mutateAsync: mockMutateAsync, isPending: false }),
}));

vi.mock("react-i18next", () => ({
  // `src/i18n/index.ts` chama `i18n.use(initReactI18next)`; o mock precisa
  // expor o plugin, senao o import de @/i18n pela arvore do Header quebra.
  initReactI18next: { type: "3rdParty", init: () => {} },
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const tr: Record<string, string> = {
        "header.help": "Ajuda e feedback",
        "header.userMenu": "Menu do usuario",
        "header.userMenuWithInitials": `Menu do usuario, ${options?.initials ?? ""}`,
        "header.myProfile": "Meu perfil",
        "header.logout": "Sair",
        "header.changeTheme": "Mudar tema",
        "header.themeLight": "Claro",
        "header.themeDark": "Escuro",
        "header.themeSystem": "Sistema",
        "nav.settings": "Configuracoes",
        "header.searchPlaceholder": "Buscar...",
        "header.searchLabel": "Buscar",
        "header.openNavMenu": "Abrir menu",
        "feedback.title": "Enviar feedback",
        "feedback.subtitle": "Como foi sua experiência?",
        "feedback.placeholder": "Conte-nos mais sobre sua experiência...",
        "feedback.submit": "Enviar feedback",
        "feedback.error": "Não foi possível enviar o feedback.",
        "feedback.sending": "Enviando...",
        "feedback.done": "Obrigado! Seu feedback foi registrado.",
      };
      return tr[key] ?? key;
    },
  }),
}));

function renderComProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <FeatureFlagsProvider>{ui}</FeatureFlagsProvider>
    </QueryClientProvider>
  );
}

describe("Header - feedback", () => {
  beforeEach(() => {
    mockMutateAsync.mockReset();
  });

  it("o item de ajuda abre o formulario de feedback", async () => {
    const user = userEvent.setup();
    renderComProviders(<Header />);

    await user.click(screen.getByRole("button", { name: /Menu do usuario|Menu do usuário/i }));
    const item = await screen.findByText("Ajuda e feedback");
    await user.click(item);

    expect(await screen.findByText("Como foi sua experiência?")).toBeInTheDocument();
  });

  it("envia nota e texto ao backend e fecha o dialogo", async () => {
    mockMutateAsync.mockResolvedValue(true);
    const user = userEvent.setup();
    renderComProviders(<Header />);

    await user.click(screen.getByRole("button", { name: /Menu do usuario|Menu do usuário/i }));
    await user.click(await screen.findByText("Ajuda e feedback"));

    const estrelas = await screen.findAllByRole("button");
    const quintaEstrela = estrelas.filter((b) => b.className.includes("transition-colors"))[4];
    await user.click(quintaEstrela);
    await user.type(
      screen.getByPlaceholderText(/Conte-nos mais/i),
      "A tela de alertas podia filtrar por data"
    );
    await user.click(screen.getByRole("button", { name: /Enviar feedback/i }));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        rating: 5,
        message: "A tela de alertas podia filtrar por data",
      });
    });
  });

  it("mostra o erro quando o envio falha", async () => {
    mockMutateAsync.mockRejectedValue(new Error("Nao foi possivel identificar sua empresa."));
    const user = userEvent.setup();
    renderComProviders(<Header />);

    await user.click(screen.getByRole("button", { name: /Menu do usuario|Menu do usuário/i }));
    await user.click(await screen.findByText("Ajuda e feedback"));

    const estrelas = await screen.findAllByRole("button");
    await user.click(estrelas.filter((b) => b.className.includes("transition-colors"))[2]);
    await user.click(screen.getByRole("button", { name: /Enviar feedback/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /nao foi possivel identificar sua empresa/i
    );
  });
});
