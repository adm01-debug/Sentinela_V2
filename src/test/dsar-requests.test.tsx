import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  DSAR_OPEN_STATUSES,
  diasRestantes,
  dsarTypeLabel,
  prazoLabel,
  useAdminDsarRequests,
  useMyDsarRequests,
  type DsarRequest,
} from "@/hooks/useDsarRequests";
import { supabase } from "@/integrations/supabase/client";

const { toastMock } = vi.hoisted(() => ({ toastMock: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "user-1", email: "titular@exemplo.com", name: "Fulano" } }),
}));

type Call = { table: string; method: string; args: unknown[] };
const calls: Call[] = [];
let rows: DsarRequest[] = [];
let erroInsert: { code?: string; message: string } | null = null;

function builder(table: string) {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "in", "order", "limit"]) {
    b[m] = vi.fn((...args: unknown[]) => {
      calls.push({ table, method: m, args });
      return b;
    });
  }
  for (const m of ["insert", "update"]) {
    b[m] = vi.fn((...args: unknown[]) => {
      calls.push({ table, method: m, args });
      return b;
    });
  }
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) => {
    const escreveu = calls.some((c) => c.method === "insert" || c.method === "update");
    const payload =
      escreveu && erroInsert ? { data: null, error: erroInsert } : { data: rows, error: null };
    return Promise.resolve(payload).then(ok, err);
  };
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  return (
    <MemoryRouter>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </MemoryRouter>
  );
};

const req = (over: Partial<DsarRequest> = {}): DsarRequest => ({
  id: "r1",
  requested_by: "user-1",
  company_id: null,
  subject_email: "titular@exemplo.com",
  subject_name: "Fulano",
  employee_id: null,
  request_type: "access",
  details: null,
  status: "pending",
  resolution_notes: null,
  evidence_ref: null,
  handled_by: null,
  handled_at: null,
  due_at: "2026-12-17T12:00:00.000Z",
  created_at: "2026-12-02T12:00:00.000Z",
  updated_at: "2026-12-02T12:00:00.000Z",
  ...over,
});

beforeEach(() => {
  calls.length = 0;
  rows = [];
  erroInsert = null;
  toastMock.mockClear();
  vi.spyOn(supabase, "from").mockImplementation(((t: string) => builder(t)) as never);
});

describe("prazo legal", () => {
  it("conta os dias restantes arredondando para cima", () => {
    const agora = new Date("2026-12-02T12:00:00.000Z");
    expect(diasRestantes("2026-12-17T12:00:00.000Z", agora)).toBe(15);
    // Faltando 5 horas ainda e 1 dia: exibir "0 dias" num pedido que da para
    // atender faria o operador desistir dele.
    expect(diasRestantes("2026-12-02T17:00:00.000Z", agora)).toBe(1);
  });

  it("marca vencido com o numero de dias de atraso", () => {
    const agora = new Date("2026-12-20T12:00:00.000Z");
    expect(diasRestantes("2026-12-17T12:00:00.000Z", agora)).toBe(-3);
    expect(prazoLabel(req({ due_at: "2026-12-17T12:00:00.000Z" }), agora)).toBe(
      "vencido há 3 dia(s)"
    );
  });

  it("pedido fechado nao mostra prazo", () => {
    expect(prazoLabel(req({ status: "fulfilled" }))).toBe("—");
    expect(prazoLabel(req({ status: "cancelled" }))).toBe("—");
  });

  it("rotula os tipos do art. 18 e nao quebra com tipo desconhecido", () => {
    expect(dsarTypeLabel("erasure")).toBe("Eliminação dos meus dados");
    expect(dsarTypeLabel("portability")).toBe("Portabilidade");
    expect(dsarTypeLabel("xpto")).toBe("xpto");
  });
});

describe("useMyDsarRequests", () => {
  it("identifica o pedido em aberto entre os do titular", async () => {
    rows = [
      req({ id: "antigo", status: "fulfilled" }),
      req({ id: "aberto", status: "in_progress" }),
    ];
    const { result } = renderHook(() => useMyDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(2));
    expect(result.current.openRequest?.id).toBe("aberto");
  });

  it("sem pedido aberto, openRequest e nulo", async () => {
    rows = [req({ status: "rejected" })];
    const { result } = renderHook(() => useMyDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));
    expect(result.current.openRequest).toBeNull();
  });

  it("grava o pedido com o e-mail e o nome do titular logado", async () => {
    const { result } = renderHook(() => useMyDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current.create({ requestType: "erasure", details: "  apaguem tudo  " });

    const insert = calls.find((c) => c.method === "insert");
    expect(insert?.table).toBe("dsar_requests");
    expect(insert?.args[0]).toMatchObject({
      requested_by: "user-1",
      subject_email: "titular@exemplo.com",
      subject_name: "Fulano",
      request_type: "erasure",
      details: "apaguem tudo",
    });
  });

  it("pedido repetido avisa que o prazo continua, em vez de virar erro", async () => {
    // 23505 e o indice unico do pedido aberto: reabrir reiniciaria o prazo legal.
    erroInsert = { code: "23505", message: "duplicate key" };
    const { result } = renderHook(() => useMyDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current.create({ requestType: "access", details: "" });

    expect(toastMock).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Você já tem esse pedido em andamento",
        description: expect.stringContaining("prazo legal continua"),
      })
    );
  });

  it("detalhe vazio grava null, nao string vazia", async () => {
    const { result } = renderHook(() => useMyDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await result.current.create({ requestType: "access", details: "   " });
    expect(
      (calls.find((c) => c.method === "insert")?.args[0] as { details: unknown }).details
    ).toBeNull();
  });

  it("cancelar envia apenas o status cancelled", async () => {
    rows = [req()];
    const { result } = renderHook(() => useMyDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));
    await result.current.cancel("r1");
    expect(calls.find((c) => c.method === "update")?.args[0]).toEqual({ status: "cancelled" });
  });
});

describe("useAdminDsarRequests", () => {
  it("a fila padrao traz os dois status com prazo correndo, ordenada por prazo", async () => {
    rows = [req()];
    const { result } = renderHook(() => useAdminDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));

    const inCall = calls.find((c) => c.method === "in");
    expect(inCall?.args).toEqual(["status", DSAR_OPEN_STATUSES]);
    expect(calls.find((c) => c.method === "order")?.args[0]).toBe("due_at");
  });

  it("resumo separa vencidos de quem vence em 3 dias", async () => {
    const agora = Date.now();
    const dias = (n: number) => new Date(agora + n * 86_400_000).toISOString();
    rows = [
      req({ id: "a", due_at: dias(-2) }),
      req({ id: "b", due_at: dias(1) }),
      req({ id: "c", due_at: dias(10) }),
      req({ id: "d", due_at: dias(-5), status: "fulfilled" }),
    ];

    const { result } = renderHook(() => useAdminDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(4));

    // O fechado nao conta como vencido: prazo so corre em pedido aberto.
    expect(result.current.resumo).toMatchObject({
      total: 4,
      abertos: 3,
      vencidos: 1,
      vencendoEm3Dias: 1,
    });
  });

  it("recusa SEM justificativa e barrada antes de ir ao banco", async () => {
    rows = [req()];
    const { result } = renderHook(() => useAdminDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));

    await expect(
      result.current.review({ id: "r1", status: "rejected", notes: "   " })
    ).rejects.toThrow(/Recusa exige justificativa/);
    expect(calls.some((c) => c.method === "update")).toBe(false);
  });

  it("em atendimento NAO marca data de desfecho", async () => {
    rows = [req()];
    const { result } = renderHook(() => useAdminDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));

    await result.current.review({ id: "r1", status: "in_progress", notes: "analisando" });
    const patch = calls.find((c) => c.method === "update")?.args[0] as Record<string, unknown>;
    expect(patch.status).toBe("in_progress");
    expect(patch.handled_at).toBeNull();
    expect(patch.handled_by).toBe("user-1");
  });

  it("atendido marca data e guarda a prova", async () => {
    rows = [req()];
    const { result } = renderHook(() => useAdminDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));

    await result.current.review({
      id: "r1",
      status: "fulfilled",
      notes: "exportacao enviada",
      evidenceRef: "export-123",
    });
    const patch = calls.find((c) => c.method === "update")?.args[0] as Record<string, unknown>;
    expect(patch.status).toBe("fulfilled");
    expect(patch.handled_at).toBeTruthy();
    expect(patch.evidence_ref).toBe("export-123");
    expect(patch.resolution_notes).toBe("exportacao enviada");
  });

  it("filtro 'all' nao restringe status", async () => {
    rows = [req()];
    const { result } = renderHook(() => useAdminDsarRequests(), { wrapper });
    await waitFor(() => expect(result.current.requests.length).toBe(1));
    calls.length = 0;
    result.current.setStatusFilter("all");
    await waitFor(() => expect(calls.some((c) => c.method === "select")).toBe(true));
    expect(calls.some((c) => c.method === "in" || c.method === "eq")).toBe(false);
  });
});
