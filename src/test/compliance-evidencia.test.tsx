import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useCompliance, type ComplianceRule } from "@/hooks/useCompliance";
import { supabase } from "@/integrations/supabase/client";

const clienteFunctions = { invoke: vi.fn() };

type Resposta = { count?: number | null; data?: unknown; error?: unknown };
let respostas: Record<string, Resposta> = {};
let edgeStatus = 200;
/** Retorno de audit_chain_status; null simula a recusa por falta de admin. */
let cadeia: Record<string, unknown> | null = {
  selados: 12,
  sem_selo: 3,
  problemas: 0,
  redigidos: 0,
  primeiro_elo: 1,
  ultimo_elo: 12,
};

function builder(table: string) {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit"]) {
    b[m] = vi.fn(() => b);
  }
  b.maybeSingle = vi.fn(() => b);
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
    Promise.resolve(respostas[table] ?? { count: 0, data: null, error: null }).then(ok, err);
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

const regra = (rules: ComplianceRule[], nome: string) => rules.find((r) => r.name === nome)!;

const envOriginal = import.meta.env.VITE_SUPABASE_URL;

beforeEach(() => {
  respostas = {};
  edgeStatus = 200;
  cadeia = {
    selados: 12,
    sem_selo: 3,
    problemas: 0,
    redigidos: 0,
    primeiro_elo: 1,
    ultimo_elo: 12,
  };
  // Sem a URL, checkEdgeFunctionPublished devolve null (status "partial") e o
  // caso do 404 nao poderia ser exercitado.
  (import.meta.env as Record<string, unknown>).VITE_SUPABASE_URL = "https://projeto.supabase.co";
  vi.spyOn(supabase, "from").mockImplementation(((t: string) => builder(t)) as never);
  const origFunctions = supabase.functions;
  vi.spyOn(supabase, "functions", "get").mockReturnValue({
    ...origFunctions,
    invoke: clienteFunctions.invoke,
  } as never);
  vi.spyOn(supabase, "rpc").mockImplementation(((fn: string) => {
    if (fn === "audit_chain_status") {
      return Promise.resolve(
        cadeia === null
          ? { data: null, error: { message: "verify_audit_chain exige papel de admin" } }
          : { data: [cadeia], error: null }
      );
    }
    return Promise.resolve({ data: null, error: null });
  }) as never);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve({ status: edgeStatus } as Response))
  );
  clienteFunctions.invoke.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  (import.meta.env as Record<string, unknown>).VITE_SUPABASE_URL = envOriginal;
});

describe("useCompliance", () => {
  it("a trilha imutavel entra como item medido quando a cadeia esta intacta", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Trilha de Auditoria Imutável");
    expect(r.status).toBe("compliant");
    expect(r.source).toBe("medido");
    expect(r.evidence).toBe("12 elos verificados (1–12), 0 adulterados");
  });

  it("cadeia adulterada e NAO CONFORME, com o numero de elos", async () => {
    cadeia = {
      selados: 12,
      sem_selo: 0,
      problemas: 2,
      redigidos: 1,
      primeiro_elo: 1,
      ultimo_elo: 12,
    };
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Trilha de Auditoria Imutável");
    expect(r.status).toBe("non-compliant");
    expect(r.evidence).toBe("2 elos adulterados de 12 — trilha comprometida");
  });

  it("registro redigido pelo titular nao conta como adulteracao", async () => {
    cadeia = {
      selados: 5,
      sem_selo: 0,
      problemas: 0,
      redigidos: 2,
      primeiro_elo: 1,
      ultimo_elo: 5,
    };
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Trilha de Auditoria Imutável");
    expect(r.status).toBe("compliant");
    expect(r.evidence).toContain("2 redigidos por pedido do titular");
  });

  it("sem registro selado ainda, explica que o selo comeca no proximo", async () => {
    cadeia = {
      selados: 0,
      sem_selo: 40,
      problemas: 0,
      redigidos: 0,
      primeiro_elo: null,
      ultimo_elo: null,
    };
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Trilha de Auditoria Imutável");
    expect(r.status).toBe("partial");
    expect(r.evidence).toContain("40 anteriores à cadeia");
    expect(r.evidence).toContain("o selo começa no próximo registro");
  });

  it("usuario sem papel de admin ve 'nao verificavel', nunca 'conforme'", async () => {
    cadeia = null;
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Trilha de Auditoria Imutável");
    expect(r.source).toBe("nao_verificavel");
    expect(r.status).not.toBe("compliant");
    expect(r.evidence).toContain("exige papel de admin");
  });

  it("todo item declara de onde veio o status", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    for (const r of result.current.rules) {
      expect(["medido", "plataforma", "nao_verificavel"]).toContain(r.source);
      expect(r.evidence.length).toBeGreaterThan(0);
    }
  });

  it("transparencia LGPD exige politica habilitada, nao e mais conforme fixo", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));
    // Sem nenhuma politica habilitada, nao ha o que o funcionario possa ler.
    expect(regra(result.current.rules, "LGPD - Transparência").status).toBe("non-compliant");
    expect(regra(result.current.rules, "LGPD - Transparência").evidence).toMatch(
      /0 políticas habilitadas em security_policies/
    );
  });

  it("retencao vem de data_retention_policies ativas, nao de monitoring_settings", async () => {
    respostas = {
      data_retention_policies: {
        count: 2,
        data: [
          { data_type: "screenshots", retention_days: 30 },
          { data_type: "recordings", retention_days: 90 },
        ],
        error: null,
      },
    };

    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Retenção de Dados");
    expect(r.status).toBe("partial");
    expect(r.evidence).toContain("screenshots 30d");
    expect(r.evidence).toContain("recordings 90d");
    expect(r.evidence).toMatch(/descarte autom/i);
  });

  it("sem politica de retencao ativa o item e NAO CONFORME e diz o efeito", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Retenção de Dados");
    expect(r.status).toBe("non-compliant");
    expect(r.evidence).toMatch(/nada é descartado/);
  });

  it("backup automatico nao e mais afirmado como conforme", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Backup Automático");
    expect(r.source).toBe("nao_verificavel");
    expect(r.status).not.toBe("compliant");
    expect(r.evidence).toMatch(/plano do projeto Supabase/);
  });

  it("criptografia e marcada como garantia da plataforma, nao como medicao", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    for (const nome of ["Criptografia em Trânsito", "Criptografia em Repouso"]) {
      const r = regra(result.current.rules, nome);
      expect(r.source).toBe("plataforma");
      expect(r.evidence).toMatch(/não medida pelo aplicativo/);
    }
  });

  it("log de auditoria distingue as duas trilhas", async () => {
    respostas = {
      settings_audit_log: { count: 5, error: null },
      audit_logs: { count: 0, error: null },
    };
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Log de Auditoria");
    expect(r.status).toBe("partial");
    expect(r.evidence).toBe("settings_audit_log: 5 · audit_logs: 0");
  });

  it("direito ao esquecimento e nao conforme quando a edge responde 404", async () => {
    respostas = { employees: { data: { id: "00000000-0000-0000-0000-000000000001" } } };
    clienteFunctions.invoke.mockResolvedValue({
      data: null,
      error: { message: "not found", context: { status: 404 } },
    });
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Direito ao Esquecimento");
    expect(r.status).toBe("non-compliant");
    expect(r.evidence).toMatch(/404/);
  });

  it("direito ao esquecimento so fecha quando o dry_run devolve counts", async () => {
    respostas = { employees: { data: { id: "00000000-0000-0000-0000-000000000001" } } };
    clienteFunctions.invoke.mockResolvedValue({
      data: { dry_run: true, counts: [{ table: "screen_captures", rows: 4 }], total_rows: 4 },
      error: null,
    });
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Direito ao Esquecimento");
    expect(r.status).toBe("compliant");
    expect(r.evidence).toMatch(/dry_run/);
    expect(clienteFunctions.invoke).toHaveBeenCalledWith(
      "delete-user-data",
      expect.objectContaining({ body: expect.objectContaining({ dry_run: true }) })
    );
  });

  it("direito ao esquecimento fica parcial quando a edge recusa o dry_run", async () => {
    respostas = { employees: { data: { id: "00000000-0000-0000-0000-000000000001" } } };
    clienteFunctions.invoke.mockResolvedValue({
      data: null,
      error: { message: "Invalid payload" },
    });
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const r = regra(result.current.rules, "Direito ao Esquecimento");
    expect(r.status).toBe("partial");
  });

  it("percentual conta so o que e conforme, e counts separa parcial de nao conforme", async () => {
    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    const { counts, compliancePercentage, rules } = result.current;
    expect(counts.total).toBe(rules.length);
    expect(counts.compliant + counts.partial + counts.nonCompliant).toBe(rules.length);
    expect(counts.nonCompliant).toBeGreaterThan(0);
    expect(compliancePercentage).toBe(Math.round((counts.compliant / rules.length) * 100));
    // Com banco vazio o painel NAO pode anunciar conformidade alta: antes, 4
    // itens fixos em "conforme" garantiam 40% sem medir nada.
    expect(compliancePercentage).toBeLessThan(40);
    expect(counts.measured).toBe(8);
  });

  it("consulta negada aparece como tal, nao como conformidade", async () => {
    vi.spyOn(supabase, "from").mockImplementation(((t: string) => {
      const b = builder(t);
      b.then = (_ok: unknown, err?: (e: unknown) => unknown) =>
        err ? Promise.resolve(err(new Error("permission denied"))) : Promise.resolve(undefined);
      return b;
    }) as never);

    const { result } = renderHook(() => useCompliance(), { wrapper });
    await waitFor(() => expect(result.current.rules.length).toBeGreaterThan(0));

    expect(regra(result.current.rules, "LGPD - Consentimento").evidence).toMatch(
      /consulta negada ou indisponível/
    );
  });
});
