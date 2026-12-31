/**
 * Detalhe do caso forense e emissao do laudo (o PDF e testado na edge).
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const banco = vi.hoisted(() => ({
  caso: {} as Record<string, unknown>,
  gravacoes: [] as { tabela: string; op: string; dados: Record<string, unknown> }[],
  invoke: vi.fn(),
  toast: vi.fn(),
}));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: banco.toast }) }));
vi.mock("@/integrations/supabase/client", () => {
  const tabela = (nome: string) => {
    const linhas = nome === "forensic_cases" ? [banco.caso] : [];
    const q: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) =>
        Promise.resolve({ data: linhas, error: null }).then(ok),
      maybeSingle: () =>
        Promise.resolve({
          data: nome === "user_companies" ? { company_id: "emp-1" } : (linhas[0] ?? null),
          error: null,
        }),
    };
    for (const m of ["select", "eq", "order", "limit"]) q[m] = () => q;
    for (const op of ["update", "insert"]) {
      q[op] = (dados: Record<string, unknown>) => {
        banco.gravacoes.push({ tabela: nome, op, dados });
        return q;
      };
    }
    return q;
  };
  return {
    supabase: {
      from: tabela,
      functions: { invoke: banco.invoke },
      auth: { getUser: () => Promise.resolve({ data: { user: { id: "u1" } } }) },
    },
  };
});

import { ForensicCaseDialog } from "@/components/admin/ForensicCaseDialog";
import { ForensicCasesTab } from "@/components/admin/ForensicCasesTab";

const caso = {
  id: "c1",
  title: "Vazamento de proposta",
  summary: null,
  severity: "high",
  status: "closed",
  employee_name: "Fulano de Tal",
  due_at: null,
  resolution: "Advertencia aplicada",
  closed_at: "2026-12-30T12:00:00Z",
  created_at: "2026-12-01T12:00:00Z",
};

const abrir = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ForensicCaseDialog caseId="c1" onClose={() => {}} />
    </QueryClientProvider>
  );

beforeEach(() => {
  banco.gravacoes = [];
  banco.invoke.mockReset();
  banco.toast.mockReset();
  banco.caso = { ...caso, status: "investigating", resolution: null };
});

describe("detalhe do caso", () => {
  it("so deixa salvar quando algo mudou e grava a conclusao", async () => {
    abrir();
    const salvar = await screen.findByRole("button", { name: "Salvar andamento" });
    expect(salvar).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Conclusão"), { target: { value: "Apurado" } });
    fireEvent.click(salvar);
    await waitFor(() => expect(banco.gravacoes).toHaveLength(1));
    expect(banco.gravacoes[0]).toMatchObject({
      tabela: "forensic_cases",
      op: "update",
      dados: { resolution: "Apurado" },
    });
    expect(banco.gravacoes[0].dados).not.toHaveProperty("status");
  });

  it("corrigir a conclusao de caso encerrado nao muda a data do encerramento", async () => {
    banco.caso = { ...banco.caso, status: "closed", resolution: "Apurado" };
    abrir();
    fireEvent.change(await screen.findByLabelText("Conclusão"), { target: { value: "Revisto" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar andamento" }));
    await waitFor(() => expect(banco.gravacoes).toHaveLength(1));
    expect(banco.gravacoes[0].dados).toEqual({ resolution: "Revisto" });
  });

  it("nao encerra sem conclusao", async () => {
    banco.caso = { ...banco.caso, status: "closed", resolution: "Apurado" };
    abrir();
    const campo = await screen.findByLabelText("Conclusão");
    fireEvent.change(campo, { target: { value: "  " } });
    expect(screen.getByText("Escreva a conclusão para encerrar o caso.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar andamento" })).toBeDisabled();
  });

  it("vincula evento a caso aberto e nao oferece isso em caso encerrado", async () => {
    const { unmount } = abrir();
    fireEvent.change(await screen.findByLabelText("ID do evento"), { target: { value: " v-9 " } });
    fireEvent.click(screen.getByRole("button", { name: "Vincular" }));
    await waitFor(() => expect(banco.gravacoes).toHaveLength(1));
    expect(banco.gravacoes[0]).toMatchObject({
      tabela: "forensic_case_events",
      dados: { case_id: "c1", source: "security_violation", source_id: "v-9" },
    });
    unmount();

    banco.caso = { ...banco.caso, status: "closed", resolution: "Apurado" };
    abrir();
    await screen.findByLabelText("Conclusão");
    expect(screen.queryByLabelText("ID do evento")).not.toBeInTheDocument();
  });

  it("baixa exatamente o PDF que o servidor gerou", async () => {
    const criar = vi.fn(() => "blob:laudo");
    Object.assign(URL, { createObjectURL: criar, revokeObjectURL: vi.fn() });
    const clicar = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    banco.invoke.mockResolvedValue({
      data: { report_id: "SNL-20261231-ABCD", pdf_base64: btoa("%PDF-conteudo") },
      error: null,
    });
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Emitir laudo" }));
    await waitFor(() => expect(clicar).toHaveBeenCalled());
    const [blob] = criar.mock.calls[0] as unknown as [Blob];
    expect([blob.type, blob.size]).toEqual(["application/pdf", "%PDF-conteudo".length]);
    clicar.mockRestore();
  });

  it("mostra o motivo quando o servidor recusa o laudo", async () => {
    const context = new Response(JSON.stringify({ error: "Só administrador emite laudo" }));
    banco.invoke.mockResolvedValue({
      data: null,
      error: Object.assign(new Error("x"), { context }),
    });
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Emitir laudo" }));
    await waitFor(() =>
      expect(banco.toast).toHaveBeenCalledWith(
        expect.objectContaining({ description: "Só administrador emite laudo" })
      )
    );
    expect(banco.invoke).toHaveBeenCalledWith("issue-forensic-report", { body: { case_id: "c1" } });
  });
});

describe("aba de casos", () => {
  it("clicar no titulo abre o detalhe do caso", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ForensicCasesTab />
      </QueryClientProvider>
    );
    fireEvent.click(await screen.findByRole("button", { name: "Vazamento de proposta" }));
    expect(await screen.findByRole("button", { name: "Emitir laudo" })).toBeInTheDocument();
  });
});
