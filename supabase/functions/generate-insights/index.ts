import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  contarSeveridade,
  CRITICAS_LIMITE,
  inativos,
  INATIVOS_FRACAO,
  type InsightType,
  janelaDeTendencia,
  metadados,
  normalizarTipos,
  produtividadeMedia,
  PRODUTIVIDADE_MINIMA,
  type Amostra,
  type Colaborador,
  TETO_AMOSTRAS,
  TETO_VIOLACOES,
  textoDeTendencia,
} from "./insightRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Insight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  confidence: number;
  severity?: "low" | "medium" | "high";
  data?: Record<string, string | number | boolean | null>;
  actions?: string[];
  createdAt: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function novoInsight(campos: Omit<Insight, "id" | "createdAt">, agora: number): Insight {
  return { id: crypto.randomUUID(), createdAt: new Date(agora).toISOString(), ...campos };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "missing_authorization" }, 401);
    }

    const userRes = await fetch(`${Deno.env.get("SUPABASE_URL") ?? ""}/auth/v1/user`, {
      headers: {
        Authorization: authHeader,
        apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      },
    });
    if (!userRes.ok) {
      return json({ error: "unauthorized" }, 401);
    }

    // Client com o JWT do chamador: as policies de tenant (company_id) e de
    // papel decidem o que entra. Service role aqui devolveria dado de todas as
    // empresas para qualquer usuario logado.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    // Corpo invalido nao pode derrubar a chamada: sem tipos vai a regra padrao.
    let corpo: unknown = null;
    try {
      corpo = await req.json();
    } catch {
      corpo = null;
    }
    const tipos = normalizarTipos(
      corpo && typeof corpo === "object"
        ? (corpo as { insightTypes?: unknown }).insightTypes
        : undefined
    );
    const agora = Date.now();
    const insights: Insight[] = [];

    const [activitiesRes, violationsRes, employeesRes] = await Promise.all([
      supabase
        .from("keystroke_logs")
        .select("*")
        .order("recorded_at", { ascending: false })
        .limit(TETO_AMOSTRAS),
      supabase
        .from("security_violations")
        .select("severity, status, created_at")
        .order("created_at", { ascending: false })
        .limit(TETO_VIOLACOES),
      supabase.from("employees").select("id, name").eq("status", "active"),
    ]);

    if (activitiesRes.error) throw activitiesRes.error;
    if (violationsRes.error) throw violationsRes.error;
    if (employeesRes.error) throw employeesRes.error;

    const amostras = (activitiesRes.data ?? []) as unknown as Amostra[];
    const violacoes = (violationsRes.data ?? []) as unknown as Array<{ severity?: string | null }>;
    const colaboradores = (employeesRes.data ?? []) as unknown as Colaborador[];

    if (tipos.includes("trend")) {
      const janela = janelaDeTendencia(amostras, agora);
      const tendencia = textoDeTendencia(janela);
      if (tendencia) {
        insights.push(
          novoInsight(
            {
              type: "trend",
              title: tendencia.subiu ? "Activity Increase Detected" : "Activity Decrease Detected",
              description: tendencia.texto,
              confidence: 0.85,
              severity: tendencia.severidade,
              data: {
                today: janela.hoje,
                yesterday: janela.ontem,
                changePercent: janela.variacaoPercentual,
              },
            },
            agora
          )
        );
      }
    }

    if (tipos.includes("anomaly")) {
      // Violacao ja resolvida nao e mais pendencia: antes as criticas de meses
      // atras continuavam alimentando o alerta de "imediata atencao".
      const abertas = violacoes.filter((v) => {
        const s = String((v as { status?: string | null }).status ?? "")
          .trim()
          .toLowerCase();
        return s === "" || s === "open" || s === "investigating";
      });
      const contagem = contarSeveridade(abertas);
      if (contagem.critica >= CRITICAS_LIMITE) {
        insights.push(
          novoInsight(
            {
              type: "anomaly",
              title: "High Number of Critical Violations",
              description: `${contagem.critica} critical violations still open. Immediate attention required.`,
              confidence: 0.95,
              severity: "high",
              data: { count: contagem.critica, high: contagem.alta, open: abertas.length },
              actions: [
                "Review critical violations immediately",
                "Check security policies",
                "Contact affected users",
              ],
            },
            agora
          )
        );
      }
    }

    if (tipos.includes("recommendation")) {
      const parados = inativos(amostras, colaboradores);
      if (colaboradores.length > 0 && parados.length > colaboradores.length * INATIVOS_FRACAO) {
        insights.push(
          novoInsight(
            {
              type: "recommendation",
              title: "Review Inactive Employees",
              description:
                `${parados.length} employees (${((parados.length / colaboradores.length) * 100).toFixed(1)}%) ` +
                `have no recent activity`,
              confidence: 0.8,
              data: { inactiveCount: parados.length, totalEmployees: colaboradores.length },
              actions: [
                "Verify employee status",
                "Check agent installation",
                "Review monitoring policies",
              ],
            },
            agora
          )
        );
      }

      const produtividade = produtividadeMedia(amostras);
      if (produtividade !== null && produtividade < PRODUTIVIDADE_MINIMA) {
        insights.push(
          novoInsight(
            {
              type: "recommendation",
              title: "Productivity Improvement Opportunity",
              description: `Average productivity score is ${produtividade.toFixed(1)}%. Consider reviewing workflows.`,
              confidence: 0.75,
              data: { avgProductivity: Number(produtividade.toFixed(1)) },
              actions: [
                "Analyze low-productivity periods",
                "Review application usage",
                "Identify bottlenecks",
              ],
            },
            agora
          )
        );
      }
    }

    return json({
      insights,
      metadata: metadados({
        amostras: amostras.length,
        violacoes: violacoes.length,
        colaboradores: colaboradores.length,
        agora,
      }),
    });
  } catch (error: unknown) {
    // Detalhe do banco (nome de tabela/coluna) fica no log, nao no corpo.
    console.error("generate-insights falhou:", error);
    return json({ error: "insights_failed" }, 500);
  }
});
