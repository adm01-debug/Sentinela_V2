/**
 * Portal público de verificação de relatório.
 *
 * O QR impresso no PDF (edge issue-forensic-report) existe para um auditor
 * EXTERNO conferir que o documento não foi adulterado. Dois defeitos impediam
 * isso: a rota estava dentro do bloco AuthGuard + MFAGuard, e a página lia
 * `report_signatures` direto — tabela com SELECT `TO authenticated` e por
 * empresa. Aqui a página é exercitada contra a edge pública.
 */
import { webcrypto } from "node:crypto";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import VerifyReportPage from "@/pages/VerifyReportPage";
import { supabase } from "@/integrations/supabase/client";

const SIG_OK = "a".repeat(64);
const SIG_OUTRA = "b".repeat(64);

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: { invoke: (...args: unknown[]) => invoke(...args) },
    from: () => {
      throw new Error("a página não deve consultar a tabela: o auditor externo não tem sessão");
    },
  },
}));

const renderEm = (url: string) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <VerifyReportPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  invoke.mockReset();
});

describe("VerifyReportPage", () => {
  it("verifica pela edge pública, não pela tabela", async () => {
    invoke.mockResolvedValue({
      data: {
        found: true,
        signature_matches: true,
        report_id: "SNL-20260122140530-A1B2C3",
        report_type: "violacoes",
        event_count: 42,
        period_label: "01/01/2026 a 31/01/2026",
        created_at: "2026-01-22T14:05:30.000Z",
      },
      error: null,
    });

    renderEm(`/verify-report?id=SNL-20260122140530-A1B2C3&sig=${SIG_OK}`);

    await waitFor(() => expect(invoke).toHaveBeenCalled());
    expect(invoke.mock.calls[0][0]).toBe("verify-report");
    expect(invoke.mock.calls[0][1]).toMatchObject({
      body: { report_id: "SNL-20260122140530-A1B2C3", signature: SIG_OK },
    });
    // `supabase.from` lança de propósito no mock: se a página voltasse a
    // consultar a tabela, este teste quebraria aqui.
    expect(supabase.functions.invoke).toBeDefined();
    expect(await screen.findByText("Assinatura confere")).toBeInTheDocument();
  });

  it("sem assinatura informada não afirma que a assinatura confere", async () => {
    invoke.mockResolvedValue({
      data: {
        found: true,
        signature_matches: null,
        report_id: "SNL-ABCD1234",
        report_type: "violacoes",
        event_count: 7,
        period_label: null,
        created_at: "2026-01-22T14:05:30.000Z",
      },
      error: null,
    });

    renderEm("/verify-report?id=SNL-ABCD1234");

    expect(await screen.findByText("Registro localizado")).toBeInTheDocument();
    expect(screen.queryByText("Assinatura confere")).not.toBeInTheDocument();
  });

  it("assinatura divergente avisa que o documento pode ter sido alterado", async () => {
    invoke.mockResolvedValue({
      data: {
        found: true,
        signature_matches: false,
        report_id: "SNL-ABCD1234",
        report_type: "violacoes",
        event_count: 7,
        period_label: null,
        created_at: "2026-01-22T14:05:30.000Z",
      },
      error: null,
    });

    renderEm(`/verify-report?id=SNL-ABCD1234&sig=${SIG_OUTRA}`);

    expect(await screen.findByText("Assinatura NÃO corresponde")).toBeInTheDocument();
  });

  it("relatório inexistente é 'não encontrado', não erro", async () => {
    invoke.mockResolvedValue({
      data: { found: false, signature_matches: null, report_id: "SNL-NAOEXISTE" },
      error: null,
    });

    renderEm("/verify-report?id=SNL-NAOEXISTE");

    expect(await screen.findByText("Relatório não encontrado")).toBeInTheDocument();
  });

  // Antes, falha de rede caía no mesmo estado de "não encontrado" — o auditor
  // concluiria que o relatório é falso por causa de um 503.
  it("falha de rede é distinguida de relatório inexistente", async () => {
    invoke.mockResolvedValue({ data: null, error: { message: "Failed to fetch" } });

    renderEm("/verify-report?id=SNL-ABCD1234");

    expect(await screen.findByText("Não foi possível verificar")).toBeInTheDocument();
    expect(screen.queryByText("Relatório não encontrado")).not.toBeInTheDocument();
  });

  it("não mostra hash nenhum quando a assinatura não foi informada", async () => {
    invoke.mockResolvedValue({
      data: {
        found: true,
        signature_matches: null,
        report_id: "SNL-ABCD1234",
        report_type: "violacoes",
        event_count: 7,
        period_label: null,
        created_at: "2026-01-22T14:05:30.000Z",
      },
      error: null,
    });

    renderEm("/verify-report?id=SNL-ABCD1234");

    await screen.findByText("Registro localizado");
    expect(screen.queryByText(/SHA-256 informado/)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain(SIG_OK);
  });

  it("digitar o ID e clicar em Verificar chama a edge", async () => {
    invoke.mockResolvedValue({
      data: { found: false, signature_matches: null, report_id: "SNL-DIGITADO1" },
      error: null,
    });

    renderEm("/verify-report");
    expect(invoke).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("ID do relatório"), "SNL-DIGITADO1");
    await userEvent.click(screen.getByRole("button", { name: "Verificar" }));

    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke.mock.calls[0][1]).toMatchObject({
      body: { report_id: "SNL-DIGITADO1", signature: undefined },
    });
  });
});

describe("conferencia do arquivo PDF", () => {
  // O setup global troca `crypto` por um falso sem `subtle`; aqui precisa do real.
  beforeEach(() => vi.stubGlobal("crypto", webcrypto));
  afterEach(() => vi.unstubAllGlobals());
  const conteudo = "%PDF-laudo";
  const escolher = async (file_matches: boolean) => {
    invoke.mockResolvedValue({
      data: {
        found: true,
        signature_matches: null,
        file_matches,
        report_id: "SNL-20261231-ABCD",
        report_type: "forensic_case",
      },
      error: null,
    });
    renderEm("/verify-report");
    fireEvent.change(screen.getByLabelText("ID do relatório"), {
      target: { value: "SNL-20261231-ABCD" },
    });
    fireEvent.change(screen.getByLabelText("Arquivo PDF recebido (opcional)"), {
      target: { files: [new File([conteudo], "laudo.pdf", { type: "application/pdf" })] },
    });
    const botao = screen.getByRole("button", { name: "Verificar" });
    await waitFor(() => expect(botao).toBeEnabled());
    fireEvent.click(botao);
    await waitFor(() => expect(invoke).toHaveBeenCalled());
  };

  it("envia só a impressão digital do arquivo", async () => {
    await escolher(true);
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(conteudo));
    const esperado = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join(
      ""
    );
    expect(invoke.mock.calls[0][1].body.file_sha256).toBe(esperado);
    expect(await screen.findByText("Arquivo confere")).toBeInTheDocument();
  });

  it("arquivo diferente não recebe selo de autêntico", async () => {
    await escolher(false);
    expect(await screen.findByText("O arquivo NÃO é o que foi emitido")).toBeInTheDocument();
    expect(screen.queryByText(/Autêntico/)).not.toBeInTheDocument();
  });
});
