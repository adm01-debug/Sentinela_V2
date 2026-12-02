import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys, queryPresets } from "@/lib/queryClient";

/**
 * Postura de seguranca para a tela inicial: risco por colaborador (UEBA) e
 * incidentes DLP do periodo.
 *
 * Por que: o UEBA grava `user_risk_scores` e as telas /admin/ueba* existem; o
 * DLP grava `dlp_incidents` e as telas /admin/dlp* existem. Nenhum dos dois
 * aparecia na tela inicial, entao quem abre o sistema nao via NADA do que ele
 * detectou — era preciso saber a URL do painel de admin.
 *
 * As duas tabelas tem RLS por empresa/admin: usuario comum recebe vazio, e o
 * widget so e montado para admin (ver DashboardPage).
 */

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface TopRiskEmployee {
  employeeId: string;
  name: string;
  score: number;
  level: RiskLevel;
  calculatedAt: string;
  shadowMode: boolean;
  mitreTechniques: string[];
}

export interface DlpSeverityCount {
  severity: RiskLevel;
  count: number;
}

export interface DlpIncidentSummary {
  total: number;
  bySeverity: DlpSeverityCount[];
  /** Incidentes `high`/`critical`, que sao os que disparam alerta. */
  actionable: number;
  latest: Array<{
    id: string;
    employeeName: string;
    classifier: string;
    severity: RiskLevel;
    detectedAt: string;
    sourceType: string;
  }>;
}

const SEVERITIES: RiskLevel[] = ["critical", "high", "medium", "low"];

const normalizeLevel = (value: unknown): RiskLevel => {
  const v = typeof value === "string" ? value.toLowerCase() : "";
  return v === "low" || v === "medium" || v === "high" || v === "critical" ? v : "medium";
};

const sinceISO = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - (days - 1));
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

/**
 * Colaboradores com maior risco, pelo score MAIS RECENTE de cada um.
 *
 * `user_risk_scores` e append-only (uma linha por execucao do calculo), entao
 * pegar os maiores scores da tabela misturaria historico: um pico de ha duas
 * semanas apareceria como risco atual. Aqui a lista vem ordenada por data, se
 * mantem a primeira linha de cada `employee_id` e so entao ordena por score.
 */
export const useTopRiskEmployees = (limit = 5, lookbackDays = 14) => {
  return useQuery<TopRiskEmployee[]>({
    queryKey: [...queryKeys.dashboard.all, "top-risk", limit, lookbackDays],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_risk_scores")
        .select("employee_id, score, level, calculated_at, shadow_mode, mitre_techniques")
        .gte("calculated_at", sinceISO(lookbackDays))
        .order("calculated_at", { ascending: false })
        .limit(500);

      if (error) throw error;

      const latestByEmployee = new Map<
        string,
        {
          score: number;
          level: RiskLevel;
          calculatedAt: string;
          shadowMode: boolean;
          mitre: string[];
        }
      >();

      for (const row of (data ?? []) as Array<{
        employee_id: string | null;
        score: number | null;
        level: string | null;
        calculated_at: string | null;
        shadow_mode: boolean | null;
        mitre_techniques: string[] | null;
      }>) {
        if (!row.employee_id || latestByEmployee.has(row.employee_id)) continue;
        latestByEmployee.set(row.employee_id, {
          score: row.score ?? 0,
          level: normalizeLevel(row.level),
          calculatedAt: row.calculated_at ?? "",
          shadowMode: row.shadow_mode === true,
          mitre: Array.isArray(row.mitre_techniques) ? row.mitre_techniques : [],
        });
      }

      if (latestByEmployee.size === 0) return [];

      // Nome vem de `employees`: `user_risk_scores` guarda so o id.
      const ids = [...latestByEmployee.keys()];
      const { data: employees, error: empErr } = await supabase
        .from("employees")
        .select("id, name")
        .in("id", ids);

      if (empErr) throw empErr;
      const names = new Map(
        ((employees ?? []) as Array<{ id: string; name: string | null }>).map((e) => [
          e.id,
          e.name ?? "",
        ])
      );

      return [...latestByEmployee.entries()]
        .map(([employeeId, v]) => ({
          employeeId,
          name: names.get(employeeId) || "Colaborador removido",
          score: v.score,
          level: v.level,
          calculatedAt: v.calculatedAt,
          shadowMode: v.shadowMode,
          mitreTechniques: v.mitre,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
    },
    ...queryPresets.dashboard,
  });
};

/** Resumo dos incidentes DLP do periodo, por severidade. */
export const useDlpIncidentSummary = (days = 7, latestLimit = 5) => {
  return useQuery<DlpIncidentSummary>({
    queryKey: [...queryKeys.dashboard.all, "dlp-summary", days, latestLimit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dlp_incidents")
        .select("id, employee_name, classifier_code, severity, detected_at, source_type")
        .gte("detected_at", sinceISO(days))
        .order("detected_at", { ascending: false })
        .limit(1000);

      if (error) throw error;

      const rows = (data ?? []) as Array<{
        id: string;
        employee_name: string | null;
        classifier_code: string | null;
        severity: string | null;
        detected_at: string | null;
        source_type: string | null;
      }>;

      const counts = new Map<RiskLevel, number>();
      for (const row of rows) {
        const level = normalizeLevel(row.severity);
        counts.set(level, (counts.get(level) ?? 0) + 1);
      }

      return {
        total: rows.length,
        // Ordem fixa e com zero explicito: severidade sem incidente tem de
        // aparecer como 0, nao desaparecer do card.
        bySeverity: SEVERITIES.map((severity) => ({
          severity,
          count: counts.get(severity) ?? 0,
        })),
        actionable: (counts.get("critical") ?? 0) + (counts.get("high") ?? 0),
        latest: rows.slice(0, latestLimit).map((row) => ({
          id: row.id,
          employeeName: row.employee_name || "Desconhecido",
          classifier: row.classifier_code || row.source_type || "DLP",
          severity: normalizeLevel(row.severity),
          detectedAt: row.detected_at ?? "",
          sourceType: row.source_type || "clipboard",
        })),
      };
    },
    ...queryPresets.dashboard,
  });
};
