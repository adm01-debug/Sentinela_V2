import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useForensicTimeline } from "@/hooks/useForensicTimeline";
import { supabase } from "@/integrations/supabase/client";

type Resposta = { data: unknown; error: unknown };
const respostas: Record<string, Resposta> = {};

function builder(tabela: string) {
  const resposta = () => respostas[tabela] ?? { data: [], error: null };
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit", "gte", "lte", "in"]) {
    b[m] = vi.fn(() => b);
  }
  b.maybeSingle = vi.fn(() => Promise.resolve(resposta()));
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
    Promise.resolve(resposta()).then(ok, err);
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

beforeEach(() => {
  for (const k of Object.keys(respostas)) delete respostas[k];
  vi.restoreAllMocks();
  vi.spyOn(supabase, "from").mockImplementation(((tabela: string) => builder(tabela)) as never);
});

describe("useForensicTimeline", () => {
  it("junta as cinco fontes em ordem cronologica decrescente", async () => {
    respostas.settings_audit_log = {
      data: [
        {
          id: "a1",
          created_at: "2026-12-20T09:00:00Z",
          action: "UPDATE",
          entity_type: "employees",
          user_email: "rh@empresa.com",
          entity_name: "Ana",
        },
      ],
      error: null,
    };
    respostas.security_violations = {
      data: [
        {
          id: "v1",
          created_at: "2026-12-21T10:00:00Z",
          policy_name: "Uso de pendrive",
          violation_type: "usb",
          severity: "high",
          description: "Copia para dispositivo removivel",
        },
      ],
      error: null,
    };
    respostas.dlp_incidents = {
      data: [
        {
          id: "d1",
          detected_at: "2026-12-22T11:00:00Z",
          classifier_code: "CPF",
          action_taken: "block",
          severity: "critical",
          match_summary: "3 ocorrencias",
        },
      ],
      error: null,
    };
    respostas.screen_captures = {
      data: [
        {
          id: "c1",
          captured_at: "2026-12-19T08:00:00Z",
          app_name: "Excel",
          window_title: null,
          redacted: true,
        },
      ],
      error: null,
    };
    respostas.employees = { data: { user_id: "u1" }, error: null };
    respostas.user_sessions = {
      data: [
        {
          id: "s1",
          device: "Notebook",
          browser: "Edge",
          ip_address: "10.0.0.5",
          last_activity: "2026-12-22T13:00:00Z",
        },
      ],
      error: null,
    };

    const { result } = renderHook(() => useForensicTimeline("emp-1", "Ana"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const eventos = result.current.data!.eventos;
    expect(eventos.map((e) => e.fonte)).toEqual([
      "sessoes",
      "dlp",
      "infracoes",
      "acoes",
      "capturas",
    ]);
    expect(eventos[1].severidade).toBe("critical");
    expect(eventos[3].detalhe).toBe("rh@empresa.com");
  });

  it("devolve as falhas das fontes quando todas negam acesso", async () => {
    respostas.settings_audit_log = { data: null, error: { message: "permission denied" } };
    respostas.security_violations = { data: null, error: { message: "permission denied" } };
    respostas.dlp_incidents = { data: null, error: { message: "permission denied" } };
    respostas.screen_captures = { data: null, error: { message: "permission denied" } };
    respostas.employees = { data: null, error: null };

    const { result } = renderHook(() => useForensicTimeline("emp-1", "Ana"), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data!.eventos).toEqual([]);
    expect(result.current.data!.falhas).toHaveLength(4);
    expect(result.current.data!.falhas[0]).toBe("permission denied");
  });

  it("sem nome do colaborador consulta so as duas trilhas de cadastro", async () => {
    const spy = vi.spyOn(supabase, "from");
    const { result } = renderHook(() => useForensicTimeline("emp-1", undefined), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenCalledWith("settings_audit_log");
    expect(spy).toHaveBeenCalledWith("audit_logs");
  });

  it("mostra as mudancas do cadastro feitas pelo gatilho audit_employees", async () => {
    respostas.audit_logs = {
      data: [
        {
          id: "al1",
          created_at: "2026-12-23T09:00:00Z",
          action: "UPDATE",
          user_email: "rh@empresa.com",
          description: "UPDATE on employees",
          changes: { cargo: { before: "Analista", after: "Coordenador" } },
        },
        {
          id: "al2",
          created_at: "2026-12-18T08:00:00Z",
          action: "INSERT",
          user_email: "admin@empresa.com",
          description: "INSERT on employees",
          changes: null,
        },
      ],
      error: null,
    };
    const { result } = renderHook(() => useForensicTimeline("emp-1", undefined), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const eventos = result.current.data!.eventos;
    expect(eventos.map((e) => e.id)).toEqual(["audit:al1", "audit:al2"]);
    expect(eventos[0].fonte).toBe("acoes");
    expect(eventos[0].titulo).toContain("alterou");
    expect(eventos[0].detalhe).toContain("rh@empresa.com");
    expect(eventos[0].detalhe).toContain("cargo");
    expect(eventos[1].titulo).toContain("criou");
  });

  it("nao consulta sem id do colaborador", () => {
    const spy = vi.spyOn(supabase, "from");
    const { result } = renderHook(() => useForensicTimeline(undefined, "Ana"), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(spy).not.toHaveBeenCalled();
  });
});
