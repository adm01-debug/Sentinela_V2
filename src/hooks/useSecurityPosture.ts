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

/** Tamanho da pagina ao varrer `user_risk_scores`, que e append-only. */
const PAGE_SIZE = 1000;
/** Teto de paginas por varredura: 50 mil linhas. Alcancado => `truncated`. */
const MAX_PAGES = 50;

export interface TopRiskEmployee {
  employeeId: string;
  name: string;
  score: number;
  level: RiskLevel;
  calculatedAt: string;
  shadowMode: boolean;
  mitreTechniques: string[];
}

/**
 * `truncated` nao e detalhe tecnico: com ele a tela pode dizer que a janela
 * nao foi varrida inteira, em vez de apresentar um recorte como se fosse o
 * total.
 */
export interface TopRiskResult {
  employees: TopRiskEmployee[];
  /** Linhas de `user_risk_scores` lidas na varredura. */
  scanned: number;
  /** Colaboradores distintos com score na janela. */
  consideredEmployees: number;
  /** `true` quando o teto de paginas foi atingido: a janela ficou incompleta. */
  truncated: boolean;
}

export interface DlpSeverityCount {
  severity: RiskLevel;
  count: number;
}

export interface DlpClassifierCount {
  classifier: string;
  count: number;
}

export interface DlpDailyCount {
  /** Data no formato `YYYY-MM-DD` (UTC). */
  day: string;
  count: number;
}

export interface DlpIncidentSummary {
  total: number;
  bySeverity: DlpSeverityCount[];
  /** Incidentes `high`/`critical`, que sao os que disparam alerta. */
  actionable: number;
  /** Classificadores mais acionados na janela, do maior para o menor. */
  topClassifiers: DlpClassifierCount[];
  /** `action_taken` = `block` (CHECK em dlp_incidents: alert | redact | block). */
  blocked: number;
  /** `action_taken` = `alert`. */
  alertOnly: number;
  /** `action_taken` = `redact`. */
  redacted: number;
  /** Serie diaria do periodo, com zero explicito nos dias sem incidente. */
  daily: DlpDailyCount[];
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

/** Topo de classificadores no card; a lista completa fica em /admin/dlp/incidents. */
const TOP_CLASSIFIERS_LIMIT = 5;
/** Teto de linhas lidas para montar a serie diaria e o ranking de classificadores. */
const SUMMARY_SCAN_LIMIT = 5000;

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
  return useQuery<TopRiskResult>({
    queryKey: [...queryKeys.dashboard.all, "top-risk", limit, lookbackDays],
    queryFn: async () => {
      // A janela e varrida POR PAGINAS. Antes era um `.limit(500)` unico, e o
      // corte acontecia ANTES do dedup por colaborador: com ate 100 linhas por
      // execucao do calculo, 500 linhas cobrem cinco execucoes — quem nao
      // estava nelas ficava invisivel, inclusive o unico colaborador critico,
      // enquanto o card prometia 14 dias.
      const since = sinceISO(lookbackDays);
      const rows: Array<{
        employee_id: string | null;
        score: number | null;
        level: string | null;
        calculated_at: string | null;
        shadow_mode: boolean | null;
        mitre_techniques: string[] | null;
      }> = [];
      let truncated = false;

      for (let page = 0; page < MAX_PAGES; page++) {
        const { data, error } = await supabase
          .from("user_risk_scores")
          .select("employee_id, score, level, calculated_at, shadow_mode, mitre_techniques")
          .gte("calculated_at", since)
          .order("calculated_at", { ascending: false })
          .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

        if (error) throw error;
        const lote = data ?? [];
        rows.push(...(lote as typeof rows));
        if (lote.length < PAGE_SIZE) break;
        if (page === MAX_PAGES - 1) truncated = true;
      }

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

      for (const row of rows) {
        if (!row.employee_id || latestByEmployee.has(row.employee_id)) continue;
        latestByEmployee.set(row.employee_id, {
          score: row.score ?? 0,
          level: normalizeLevel(row.level),
          calculatedAt: row.calculated_at ?? "",
          shadowMode: row.shadow_mode === true,
          mitre: Array.isArray(row.mitre_techniques) ? row.mitre_techniques : [],
        });
      }

      if (latestByEmployee.size === 0) {
        return { employees: [], scanned: rows.length, truncated, consideredEmployees: 0 };
      }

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

      return {
        employees: [...latestByEmployee.entries()]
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
          .slice(0, limit),
        scanned: rows.length,
        consideredEmployees: latestByEmployee.size,
        truncated,
      };
    },
    ...queryPresets.dashboard,
  });
};

/** Resumo dos incidentes DLP do periodo, por severidade. */
export const useDlpIncidentSummary = (days = 7, latestLimit = 5) => {
  return useQuery<DlpIncidentSummary>({
    queryKey: [...queryKeys.dashboard.all, "dlp-summary", days, latestLimit],
    queryFn: async () => {
      // Antes isto era UMA consulta com `.limit(1000)` e `total: rows.length`:
      // acima de mil incidentes no periodo o card saturava em "1000" sem avisar
      // ninguem. Agora o total e cada severidade vem de COUNT exato no banco,
      // e so a lista dos ultimos incidentes traz linha.
      const since = sinceISO(days);
      const contar = (severity?: RiskLevel) => {
        const q = supabase
          .from("dlp_incidents")
          .select("id", { count: "exact", head: true })
          .gte("detected_at", since);
        return severity ? q.eq("severity", severity) : q;
      };

      const [totalRes, ...severityRes] = await Promise.all([
        contar(),
        ...SEVERITIES.map((severity) => contar(severity)),
      ]);

      const { data: latestData, error: latestErr } = await supabase
        .from("dlp_incidents")
        .select("id, employee_name, classifier_code, severity, detected_at, source_type")
        .gte("detected_at", since)
        .order("detected_at", { ascending: false })
        .limit(latestLimit);

      // Serie diaria, ranking de classificadores e distribuicao de `action_taken`.
      // Vem de uma varredura leve (3 colunas) porque o PostgREST nao faz GROUP BY:
      // agregar no cliente e o unico caminho sem criar view nem RPC.
      const { data: aggData, error: aggErr } = await supabase
        .from("dlp_incidents")
        .select("classifier_code, detected_at, action_taken")
        .gte("detected_at", since)
        .order("detected_at", { ascending: false })
        .limit(SUMMARY_SCAN_LIMIT);

      const erro =
        totalRes.error ?? severityRes.find((r) => r.error)?.error ?? latestErr ?? aggErr ?? null;
      if (erro) throw erro;

      const bySeverity = SEVERITIES.map((severity, i) => ({
        severity,
        count: severityRes[i].count ?? 0,
      }));
      const porNivel = new Map(bySeverity.map((e) => [e.severity, e.count]));

      const rows = (latestData ?? []) as Array<{
        id: string;
        employee_name: string | null;
        classifier_code: string | null;
        severity: string | null;
        detected_at: string | null;
        source_type: string | null;
      }>;

      const aggRows = (aggData ?? []) as Array<{
        classifier_code: string | null;
        detected_at: string | null;
        action_taken: string | null;
      }>;

      const contarClassificador = new Map<string, number>();
      const contarAcao = new Map<string, number>();
      const contarDia = new Map<string, number>();
      for (const row of aggRows) {
        const classificador = row.classifier_code || "nao classificado";
        contarClassificador.set(classificador, (contarClassificador.get(classificador) ?? 0) + 1);
        const acao = (row.action_taken || "alert").toLowerCase();
        contarAcao.set(acao, (contarAcao.get(acao) ?? 0) + 1);
        // `detected_at` e timestamptz em UTC: o dia e o de UTC de proposito,
        // senao a mesma linha cairia em dias diferentes conforme o fuso do navegador.
        const dia = (row.detected_at ?? "").slice(0, 10);
        if (dia) contarDia.set(dia, (contarDia.get(dia) ?? 0) + 1);
      }

      const topClassifiers = [...contarClassificador.entries()]
        .map(([classifier, count]) => ({ classifier, count }))
        .sort((a, b) => b.count - a.count || a.classifier.localeCompare(b.classifier, "pt-BR"))
        .slice(0, TOP_CLASSIFIERS_LIMIT);

      // Zero explicito em todo dia do periodo: sparkline com buraco mente sobre
      // a tendencia (dois dias sem incidente viram uma linha reta continua).
      const daily: DlpDailyCount[] = [];
      const cursor = new Date(since);
      const fim = new Date();
      cursor.setUTCHours(0, 0, 0, 0);
      const fimDia = new Date(fim);
      fimDia.setUTCHours(0, 0, 0, 0);
      while (cursor <= fimDia) {
        const dia = cursor.toISOString().slice(0, 10);
        daily.push({ day: dia, count: contarDia.get(dia) ?? 0 });
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }

      return {
        total: totalRes.count ?? 0,
        // Ordem fixa e com zero explicito: severidade sem incidente tem de
        // aparecer como 0, nao desaparecer do card.
        bySeverity,
        actionable: (porNivel.get("critical") ?? 0) + (porNivel.get("high") ?? 0),
        topClassifiers,
        blocked: contarAcao.get("block") ?? 0,
        alertOnly: contarAcao.get("alert") ?? 0,
        redacted: contarAcao.get("redact") ?? 0,
        daily,
        latest: rows.map((row) => ({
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
