/**
 * E059 ? aceite de politica por e-mail.
 *
 * O link que sai no e-mail e a unica credencial de um funcionario que pode
 * nao ter login. Estes casos garantem: pagina publica sem sessao, estados
 * (carregando, link invalido/vencido, erro, confirmado), um unico POST por
 * clique, e o aviso na tela do administrador com a contagem por canal.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AceitePoliticaPage from "@/pages/AceitePoliticaPage";
import { resumoDoPedido } from "@/hooks/usePolicyAckPendings";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: { invoke: (...args: unknown[]) => invoke(...args) },
    from: () => {
      throw new Error("a pagina publica nao deve consultar tabela: o funcionario nao tem sessao");
    },
  },
}));

const renderEm = (url: string) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <AceitePoliticaPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

const fetchMock = vi.fn();

beforeEach(() => {
  invoke.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const ok = () => ({
  ok: true,
  funcionario: "Ana Paula",
  politica: "Uso aceitavel de equipamentos",
  expira: 1_900_000_000,
});

describe("AceitePoliticaPage", () => {
  it("sem token na URL pede o link completo e nao chama a edge", () => {
    renderEm("/aceite-politica");
    expect(screen.getByText(/abra o link completo/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(invoke).not.toHaveBeenCalled();
  });

  it("mostra funcionario e politica, e um clique registra um unico POST assinado", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(ok()), { status: 200 }));
    invoke.mockResolvedValue({ data: { ok: true, registered: true }, error: null });

    renderEm("/aceite-politica?t=token.assinado");

    expect(await screen.findByText("Ana Paula")).toBeInTheDocument();
    expect(screen.getByText("Uso aceitavel de equipamentos")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toContain("policy-acknowledgment?t=token.assinado");

    await userEvent.click(screen.getByRole("button", { name: /li e estou ciente/i }));

    expect(await screen.findByText(/ciencia registrada/i)).toBeInTheDocument();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith("policy-acknowledgment", {
      body: { token: "token.assinado" },
    });
    expect(screen.queryByRole("button", { name: /li e estou ciente/i })).not.toBeInTheDocument();
  });

  it("link vencido ou adulterado (401) nao mostra botao", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: "Link invalido ou vencido" }), {
      status: 401,
    }));

    renderEm("/aceite-politica?t=adulterado");

    expect(await screen.findByText(/invalido ou venceu/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /li e estou ciente/i })).not.toBeInTheDocument();
    expect(invoke).not.toHaveBeenCalled();
  });

  it("falha de rede aparece como erro, nao como link invalido", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));

    renderEm("/aceite-politica?t=valido");

    expect(await screen.findByText(/nao foi possivel registrar agora/i)).toBeInTheDocument();
    expect(screen.queryByText(/invalido ou venceu/i)).not.toBeInTheDocument();
  });

  it("se o POST responde 401 o link tratado como invalido", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(ok()), { status: 200 }));
    invoke.mockResolvedValue({
      data: null,
      error: new Error("Edge Function returned a non-2xx status code (401): Link invalido ou vencido"),
    });

    renderEm("/aceite-politica?t=token");

    await userEvent.click(await screen.findByRole("button", { name: /li e estou ciente/i }));

    expect(await screen.findByText(/invalido ou venceu/i)).toBeInTheDocument();
    expect(screen.queryByText(/ciencia registrada/i)).not.toBeInTheDocument();
  });
});

describe("resumoDoPedido (aviso por canal)", () => {
  it("conta push, e-mail e quem ficou sem canal, e aponta papel para os outros", () => {
    const texto = resumoDoPedido({
      sent: 2,
      unresolved_employees: 1,
      email: {
        enviados: 3,
        sem_email: 0,
        falhas: 0,
        motivo: null,
        canais: { push: 2, email: 3, sem_canal: 1, sem_email: 0 },
      },
    });

    expect(texto).toContain("2 push");
    expect(texto).toContain("3 e-mail(s)");
    expect(texto).toContain("1 sem canal");
    expect(texto).not.toContain("papel");
  });

  it("quem nao tem login nem e-mail conta como sem e-mail", () => {
    const texto = resumoDoPedido({
      sent: 0,
      unresolved_employees: 0,
      email: {
        enviados: 0,
        sem_email: 2,
        falhas: 0,
        motivo: null,
        canais: { push: 0, email: 0, sem_canal: 0, sem_email: 2 },
      },
    });

    expect(texto).toContain("2 sem e-mail");
    expect(texto).not.toContain("push");
    expect(texto).toContain("papel");
  });

  it("motivo de falha (segredo ausente) aparece para o admin nao achar que enviou", () => {
    const texto = resumoDoPedido({
      sent: 0,
      unresolved_employees: 0,
      email: {
        enviados: 0,
        sem_email: 0,
        falhas: 3,
        motivo: "ack_link_secret_ausente",
        canais: { push: 0, email: 3, sem_canal: 0, sem_email: 0 },
      },
    });

    expect(texto).toContain("3 com e-mail");
    expect(texto).toContain("nao sairam");
  });

  it("resposta antiga sem bloco email nao quebra o aviso", () => {
    expect(resumoDoPedido({ sent: 1, unresolved_employees: 0 })).toContain("1 push");
    expect(resumoDoPedido(null)).toBe("");
  });
});
