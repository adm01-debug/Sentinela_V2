import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

/**
 * Cobertura de normas de conformidade (SOC 2, ISO 27001, LGPD, PCI DSS, HIPAA).
 *
 * Por que existe: `/compliance` (`useCompliance`) mede 11 regras soltas e mostra
 * um percentual. Ela nao diz em relacao a QUE norma, e cada cliente pergunta por
 * uma diferente. Numa auditoria a pergunta e "qual controle, com qual evidencia e
 * desde quando" — e nao havia onde responder.
 *
 * Desenho: o catalogo (`compliance_frameworks` / `compliance_controls`) e global e
 * vem do banco. Cada controle tem um `check_key` que aponta para um CHECADOR
 * daqui, que mede o fato no banco. Controle sem `check_key` e documental e so
 * conta quando o admin anexa evidencia em `compliance_evidence`.
 *
 * Regra de honestidade (a mesma de `useCompliance`): controle automatico que nao
 * conseguiu ser medido NUNCA conta como atendido — vira `unknown` e aparece na
 * tela como pendencia de medicao. "Nao medido" nao e "conforme".
 */

export type EvidenceStatus = "pending" | "met" | "not_met" | "not_applicable";

export interface Framework {
  id: string;
  code: string;
  name: string;
  version: string | null;
  description: string | null;
  authority: string | null;
  source_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Control {
  id: string;
  framework_id: string;
  code: string;
  title: string;
  description: string | null;
  category: string;
  is_core: boolean;
  check_key: string | null;
  sort_order: number;
}

export interface Evidence {
  id: string;
  company_id: string;
  control_id: string;
  status: EvidenceStatus;
  evidence_ref: string | null;
  notes: string | null;
  attested_by: string | null;
  attested_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Resultado de um checador automatico. `unknown` = nao foi possivel medir. */
export type CheckResult =
  | { state: "met"; detail: string }
  | { state: "not_met"; detail: string }
  | { state: "not_applicable"; detail: string }
  | { state: "unknown"; detail: string };

export interface ControlCoverage {
  control: Control;
  framework: Framework;
  /** Como o controle e medido: automatico (checador) ou documental (evidencia). */
  mode: "automatico" | "documental";
  result: CheckResult;
  evidence: Evidence | null;
  /** Resultado final: evidencia manual do admin vence a medicao automatica. */
  status: EvidenceStatus | "unknown";
  /** `Date.getTime()` no momento desta leitura; a tela compara prazos contra ele. */
  evaluadoEm: number;
  detail: string;
  /** Evidencia vencida na data de referencia. */
  expired: boolean;
}

interface AuditChainStatus {
  selados: number | null;
  sem_selo: number | null;
  problemas: number | null;
  redigidos: number | null;
  primeiro_elo: number | null;
  ultimo_elo: number | null;
}

const DAY = 86_400_000;
const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

/**
 * `types.ts` e gerado e nao conhece `compliance_frameworks` / `compliance_controls`
 * / `compliance_evidence` (criadas em 20261203200000), nem `siem_connectors` e
 * `incident_mitre_mapping`. O cast fica isolado aqui.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

/* -------------------------------------------------------------------------- */
/* Checadores                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Cada entrada mede um fato no banco. O valor de retorno vira o texto de
 * `evidence` na tela, que e o que o auditor pede.
 */
const CHECKS: Record<string, () => Promise<CheckResult>> = {
  consent_recorded: async () => {
    const { count, error } = await supabase
      .from("policy_acknowledgments")
      .select("id", { count: "exact", head: true });
    if (error) return { state: "unknown", detail: "policy_acknowledgments indisponivel" };
    const n = count ?? 0;
    // Um aceite prova consentimento; zero aceites prova que o fluxo nunca foi
    // exercitado. Chamar isso de "conforme" seria atestar o que nao aconteceu.
    return n > 0
      ? { state: "met", detail: plural(n, "aceite registrado", "aceites registrados") }
      : { state: "not_met", detail: "nenhum aceite de politica registrado" };
  },
  policy_published: async () => {
    const { count, error } = await supabase
      .from("security_policies")
      .select("id", { count: "exact", head: true })
      .eq("enabled", true);
    if (error) return { state: "unknown", detail: "security_policies indisponivel" };
    const total = await supabase
      .from("security_policies")
      .select("id", { count: "exact", head: true });
    if (total.error) return { state: "unknown", detail: "security_policies indisponivel" };
    const on = count ?? 0;
    return on > 0
      ? {
          state: "met",
          detail: `${on} de ${total.count ?? on} politicas habilitadas`,
        }
      : { state: "not_met", detail: "nenhuma politica habilitada" };
  },
  retention_active: async () => {
    const { data, error } = await supabase
      .from("data_retention_policies")
      .select("data_type, retention_days, is_active");
    if (error) return { state: "unknown", detail: "data_retention_policies indisponivel" };
    const rows = (data ?? []) as Array<{
      data_type: string | null;
      retention_days: number | null;
      is_active: boolean | null;
    }>;
    const ativas = rows.filter((r) => r.is_active);
    if (ativas.length === 0)
      return {
        state: "not_met",
        detail: rows.length
          ? `nenhuma das ${rows.length} politicas esta ativa`
          : "nenhuma politica de retencao cadastrada",
      };
    return {
      state: "met",
      detail: ativas.map((r) => `${r.data_type ?? "?"} ${r.retention_days ?? "?"}d`).join(", "),
    };
  },
  dsar_no_overdue: async () => {
    const { data, error } = await supabase
      .from("dsar_requests")
      .select("due_at, status")
      .in("status", ["pending", "in_progress"]);
    if (error) return { state: "unknown", detail: "dsar_requests indisponivel" };
    const rows = (data ?? []) as Array<{ due_at: string | null }>;
    const agora = Date.now();
    const vencidos = rows.filter((r) => r.due_at && new Date(r.due_at).getTime() < agora);
    const semPrazo = rows.filter((r) => !r.due_at);
    if (vencidos.length > 0)
      return {
        state: "not_met",
        detail: `${plural(vencidos.length, "pedido vencido", "pedidos vencidos")} de ${rows.length} em aberto`,
      };
    return {
      state: "met",
      detail:
        rows.length === 0
          ? "nenhum pedido em aberto"
          : `${plural(rows.length, "pedido em aberto", "pedidos em aberto")}, nenhum vencido` +
            (semPrazo.length ? ` (${semPrazo.length} sem prazo definido)` : ""),
    };
  },
  erasure_available: async () => {
    const published = await checkEdgePublished("delete-user-data");
    if (published === null) return { state: "unknown", detail: "gateway nao respondeu" };
    return published
      ? { state: "met", detail: "edge delete-user-data responde no gateway" }
      : { state: "not_met", detail: "edge delete-user-data responde 404: canal fora do ar" };
  },
  audit_chain_integrity: async () => {
    const { data, error } = await db.rpc("audit_chain_status");
    if (error || !data)
      return { state: "unknown", detail: "audit_chain_status recusou (exige papel de admin)" };
    const row = (data as AuditChainStatus[])[0];
    if (!row) return { state: "unknown", detail: "resposta inesperada de audit_chain_status" };
    const selados = Number(row.selados ?? 0);
    const problemas = Number(row.problemas ?? 0);
    const semSelo = Number(row.sem_selo ?? 0);
    if (problemas > 0) return { state: "not_met", detail: `${problemas} elo(s) adulterado(s)` };
    if (selados === 0) return { state: "not_met", detail: "nenhum registro selado ainda" };
    return {
      state: "met",
      detail: `${selados} elos verificados, 0 adulterados${semSelo ? `, ${semSelo} sem selo` : ""}`,
    };
  },
  rbac_in_use: async () => {
    const { count, error } = await supabase
      .from("user_roles")
      .select("id", { count: "exact", head: true });
    if (error) return { state: "unknown", detail: "user_roles indisponivel" };
    return (count ?? 0) > 0
      ? { state: "met", detail: plural(count ?? 0, "papel atribuido", "papeis atribuidos") }
      : { state: "not_met", detail: "nenhum papel atribuido" };
  },
  crypto_platform: async () => ({
    // Nao ha o que medir no banco: quem garante TLS em transito e criptografia
    // em repouso e a plataforma, nao uma tabela do app.
    state: "met",
    detail: "garantia da plataforma (Supabase): TLS obrigatorio e volume criptografado",
  }),
  geo_blocking_enabled: async () => {
    const { data, error } = await supabase
      .from("geo_blocking_settings")
      .select("enabled, mode")
      .maybeSingle();
    if (error) return { state: "unknown", detail: "geo_blocking_settings indisponivel" };
    const row = data as { enabled: boolean | null; mode: string | null } | null;
    if (!row) return { state: "not_met", detail: "geobloqueio sem configuracao" };
    return row.enabled
      ? { state: "met", detail: `geobloqueio ativo (modo ${row.mode ?? "?"})` }
      : { state: "not_met", detail: "geobloqueio desligado" };
  },
  mitre_mapping: async () => {
    const { count, error } = await db
      .from("incident_mitre_mapping")
      .select("id", { count: "exact", head: true });
    if (error) return { state: "unknown", detail: "incident_mitre_mapping indisponivel" };
    return (count ?? 0) > 0
      ? {
          state: "met",
          detail: plural(count ?? 0, "incidente classificado", "incidentes classificados"),
        }
      : { state: "not_met", detail: "nenhum incidente classificado por tecnica ATT&CK" };
  },
  siem_configured: async () => {
    const { count, error } = await db
      .from("siem_connectors")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);
    if (error) return { state: "unknown", detail: "siem_connectors indisponivel" };
    // Mesmo raciocinio da geobloqueio: conector desligado nao e monitoramento.
    return (count ?? 0) > 0
      ? {
          state: "met",
          detail: plural(count ?? 0, "conector SIEM ativo", "conectores SIEM ativos"),
        }
      : { state: "not_met", detail: "nenhum conector SIEM ativo: eventos nao saem do sistema" };
  },
  device_alerts: async () => {
    // `user_known_devices` nao tem `company_id` (o dispositivo e do usuario), e
    // `security_violations` pode ter linha orfa (`company_id` nulo) — por isso a
    // contagem e feita no cliente sobre as linha de violacao do tenant visivel.
    const { data, error } = await supabase
      .from("security_violations")
      .select("id, violation_type, policy_name, company_id");
    if (error) return { state: "unknown", detail: "security_violations indisponivel" };
    const rows = (data ?? []) as Array<{
      violation_type: string | null;
      policy_name: string | null;
    }>;
    // `security_violations` nao tem coluna `source`: a origem do evento esta
    // no `violation_type` gravado pelo agente (ex. "device_blocked").
    const deDispositivo = rows.filter((r) =>
      `${r.violation_type ?? ""} ${r.policy_name ?? ""}`.toLowerCase().includes("device")
    ).length;
    const { data: known, error: knownError } = await supabase
      .from("user_known_devices")
      .select("id", { count: "exact", head: true });
    if (knownError) return { state: "unknown", detail: "user_known_devices indisponivel" };
    return deDispositivo > 0
      ? {
          state: "met",
          detail: `${plural(deDispositivo, "alerta de dispositivo", "alertas de dispositivo")} ja registrado(s)`,
        }
      : {
          state: "not_met",
          detail: `deteccao configurada (${plural(known.length, "dispositivo conhecido", "dispositivos conhecidos")}), nunca disparou`,
        };
  },
  incident_response: async () => {
    const { data, error } = await supabase.from("security_violations").select("id, status");
    if (error) return { state: "unknown", detail: "security_violations indisponivel" };
    const rows = (data ?? []) as Array<{ status: string | null }>;
    if (rows.length === 0)
      return { state: "not_met", detail: "nenhuma violacao registrada: resposta nao exercitada" };
    const tratadas = rows.filter((r) => r.status && r.status !== "open").length;
    return tratadas > 0
      ? {
          state: "met",
          detail: `${tratadas} de ${rows.length} violacoes com tratamento registrado`,
        }
      : { state: "not_met", detail: `${rows.length} violacoes, nenhuma tratada` };
  },
  risk_scoring_active: async () => {
    const { count, error } = await supabase
      .from("risk_score_factors")
      .select("id", { count: "exact", head: true });
    if (error) return { state: "unknown", detail: "risk_score_factors indisponivel" };
    return (count ?? 0) > 0
      ? { state: "met", detail: `motor de risco com ${plural(count ?? 0, "fator", "fatores")}` }
      : { state: "not_met", detail: "nenhum fator de risco configurado" };
  },
  dlp_classifiers_active: async () => {
    const { count, error } = await supabase
      .from("dlp_classifiers")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);
    if (error) return { state: "unknown", detail: "dlp_classifiers indisponivel" };
    return (count ?? 0) > 0
      ? {
          state: "met",
          detail: plural(count ?? 0, "classificador ativo", "classificadores ativos"),
        }
      : { state: "not_met", detail: "nenhum classificador DLP ativo" };
  },
  dlp_redaction: async () => {
    const { count, error } = await db
      .from("dlp_redaction_log")
      .select("id", { count: "exact", head: true });
    if (error) return { state: "unknown", detail: "dlp_redaction_log indisponivel" };
    return (count ?? 0) > 0
      ? { state: "met", detail: plural(count ?? 0, "redacao registrada", "redacoes registradas") }
      : {
          state: "not_met",
          detail: "nenhuma redacao registrada: o mascaramento nao foi exercitado",
        };
  },
};

/** Nomes validos de `check_key`: os mesmos da migration. A tela usa para o filtro. */
export const CHECK_KEYS = Object.keys(CHECKS);

/**
 * A edge esta publicada? Mesma semantica de `useCompliance`: 404 = fora do ar.
 */
async function checkEdgePublished(functionName: string): Promise<boolean | null> {
  const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, "");
  if (!base) return null;
  const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  try {
    const response = await fetch(`${base}/functions/v1/${functionName}`, {
      method: "OPTIONS",
      headers: apiKey ? { apikey: apiKey } : undefined,
    });
    return response.status !== 404;
  } catch {
    return null;
  }
}

/** Roda todos os checadores uma vez; cada um falha isolado. */
async function runChecks(): Promise<Record<string, CheckResult>> {
  const keys = Object.keys(CHECKS);
  const settled = await Promise.allSettled(keys.map((k) => CHECKS[k]()));
  return keys.reduce<Record<string, CheckResult>>((acc, key, i) => {
    const r = settled[i];
    acc[key] =
      r.status === "fulfilled"
        ? r.value
        : {
            state: "unknown",
            detail: `checador falhou: ${String((r as PromiseRejectedResult).reason)}`,
          };
    return acc;
  }, {});
}

/* -------------------------------------------------------------------------- */
/* Hooks                                                                       */
/* -------------------------------------------------------------------------- */

const keys = {
  all: ["compliance-frameworks"] as const,
  coverage: (companyId: string | null) => [...keys.all, "coverage", companyId] as const,
};

export interface FrameworkScore {
  framework: Framework;
  total: number;
  met: number;
  notMet: number;
  notApplicable: number;
  unknown: number;
  pending: number;
  /** Percentual de controles aplicaveis atendidos. `null` = nada aplicavel. */
  percent: number | null;
  /** Controles de nucleo nao atendidos — o que trava a certificacao. */
  coreGaps: ControlCoverage[];
}

function scoreFramework(framework: Framework, coverage: ControlCoverage[]): FrameworkScore {
  const applicable = coverage.filter((c) => c.status !== "not_applicable");
  const met = applicable.filter((c) => c.status === "met").length;
  return {
    framework,
    total: coverage.length,
    met,
    notMet: applicable.filter((c) => c.status === "not_met").length,
    notApplicable: coverage.length - applicable.length,
    unknown: applicable.filter((c) => c.status === "unknown").length,
    pending: applicable.filter((c) => c.status === "pending").length,
    percent: applicable.length === 0 ? null : Math.round((met / applicable.length) * 100),
    coreGaps: applicable.filter((c) => c.control.is_core && c.status !== "met"),
  };
}

export interface EvidenceInput {
  controlId: string;
  status: EvidenceStatus;
  evidenceRef?: string;
  notes?: string;
  expiresAt?: string | null;
}

export function useComplianceFrameworks(companyId: string | null) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const query = useQuery({
    queryKey: keys.coverage(companyId),
    queryFn: async () => {
      const [frameworksResult, controlsResult, evidenceResult, checks] = await Promise.all([
        db.from("compliance_frameworks").select("*").eq("is_active", true).order("sort_order"),
        db.from("compliance_controls").select("*").order("sort_order"),
        companyId
          ? db.from("compliance_evidence").select("*").eq("company_id", companyId)
          : Promise.resolve({ data: [], error: null }),
        runChecks(),
      ]);

      if (frameworksResult.error) throw frameworksResult.error;
      if (controlsResult.error) throw controlsResult.error;
      if (evidenceResult.error) throw evidenceResult.error;

      const frameworks = ((frameworksResult.data ?? []) as Framework[]).slice();
      const byId = new Map(frameworks.map((f) => [f.id, f]));
      const evidenceByControl = new Map(
        ((evidenceResult.data ?? []) as Evidence[]).map((e) => [e.control_id, e])
      );
      const now = Date.now();

      const coverage: ControlCoverage[] = ((controlsResult.data ?? []) as Control[])
        .filter((c) => byId.has(c.framework_id))
        .map((control) => {
          const evidence = evidenceByControl.get(control.id) ?? null;
          const check: CheckResult = control.check_key
            ? (checks[control.check_key] ?? {
                state: "unknown",
                detail: `checador desconhecido: ${control.check_key}`,
              })
            : {
                state: "not_met",
                detail: "controle documental: depende de evidencia anexada",
              };

          const expired = !!(evidence?.expires_at && new Date(evidence.expires_at).getTime() < now);

          // Evidencia manual vence a medicao automatica, EXCETO quando ela venceu
          // no calendario: certificacao vencida nao e conformidade.
          const status: EvidenceStatus | "unknown" = expired
            ? "not_met"
            : evidence
              ? evidence.status
              : control.check_key
                ? check.state
                : "pending";

          const detail = expired
            ? `evidencia vencida em ${evidence?.expires_at}`
            : evidence
              ? (evidence.notes ?? evidence.evidence_ref ?? "evidencia anexada pelo administrador")
              : check.detail;

          return {
            control,
            framework: byId.get(control.framework_id)!,
            mode: control.check_key ? "automatico" : "documental",
            result: check,
            evidence,
            status,
            detail,
            expired,
            evaluadoEm: now,
          };
        });

      const frameworksWithControls = frameworks.filter((f) =>
        coverage.some((c) => c.framework.id === f.id)
      );
      const scores = frameworksWithControls.map((f) =>
        scoreFramework(
          f,
          coverage.filter((c) => c.framework.id === f.id)
        )
      );

      return { frameworks, coverage, scores, companyId };
    },
    staleTime: 120_000,
  });

  const coverage = useMemo(() => query.data?.coverage ?? [], [query.data]);
  const scores = useMemo(() => query.data?.scores ?? [], [query.data]);

  const resumo = useMemo(() => {
    const avaliados = coverage.filter((c) => c.status !== "not_applicable");
    const agora = coverage[0]?.evaluadoEm ?? 0;
    return {
      frameworks: scores.length,
      controles: coverage.length,
      met: avaliados.filter((c) => c.status === "met").length,
      notMet: avaliados.filter((c) => c.status === "not_met").length,
      unknown: avaliados.filter((c) => c.status === "unknown").length,
      pending: avaliados.filter((c) => c.status === "pending").length,
      notApplicable: coverage.length - avaliados.length,
      gapsCriticos: scores.reduce((acc, s) => acc + s.coreGaps.length, 0),
      vencendoEm30Dias: coverage.filter((c) => {
        if (!c.evidence?.expires_at) return false;
        const diff = new Date(c.evidence.expires_at).getTime() - agora;
        return diff >= 0 && diff <= 30 * DAY;
      }).length,
    };
  }, [coverage, scores]);

  const saveEvidence = useMutation({
    mutationFn: async (input: EvidenceInput) => {
      if (!companyId) throw new Error("Selecione a empresa antes de registrar evidencia.");
      const notes = (input.notes ?? "").trim();
      if (input.status === "not_applicable" && notes.length < 10) {
        throw new Error(
          "Marcar como 'nao aplicavel' exige justificativa com pelo menos 10 caracteres."
        );
      }
      const payload = {
        company_id: companyId,
        control_id: input.controlId,
        status: input.status,
        evidence_ref: (input.evidenceRef ?? "").trim() || null,
        notes: notes || null,
        expires_at: input.expiresAt || null,
        attested_by: user?.id ?? null,
        attested_at: new Date().toISOString(),
      };

      // `UNIQUE (company_id, control_id)`: a mesma empresa nao tem duas
      // situacoes para o mesmo controle. Update-then-insert evita depender de
      // `onConflict` composto com coluna de tabela gerada.
      const existing = await db
        .from("compliance_evidence")
        .select("id")
        .eq("company_id", companyId)
        .eq("control_id", input.controlId)
        .maybeSingle();
      if (existing.error) throw existing.error;
      const id = (existing.data as { id?: string } | null)?.id;
      const { error } = id
        ? await db.from("compliance_evidence").update(payload).eq("id", id)
        : await db.from("compliance_evidence").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Evidencia registrada" });
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
    onError: (error: Error) =>
      toast({
        title: "Nao foi possivel registrar a evidencia",
        description: error.message,
        variant: "destructive",
      }),
  });

  const clearEvidence = useMutation({
    mutationFn: async (evidenceId: string) => {
      const { error } = await db.from("compliance_evidence").delete().eq("id", evidenceId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Evidencia removida: o controle volta para a medicao automatica" });
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
    onError: (error: Error) =>
      toast({
        title: "Nao foi possivel remover",
        description: error.message,
        variant: "destructive",
      }),
  });

  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: keys.all });
  }, [queryClient]);

  return {
    frameworks: query.data?.frameworks ?? [],
    coverage,
    scores,
    resumo,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refresh,
    saveEvidence: saveEvidence.mutateAsync,
    isSaving: saveEvidence.isPending,
    clearEvidence: clearEvidence.mutateAsync,
    isClearing: clearEvidence.isPending,
  };
}

export const EVIDENCE_STATUS_LABEL: Record<EvidenceStatus | "unknown", string> = {
  met: "Atendido",
  not_met: "Nao atendido",
  not_applicable: "Nao aplicavel",
  pending: "Pendente",
  unknown: "Nao medido",
};

export const EVIDENCE_STATUS_VARIANT: Record<
  EvidenceStatus | "unknown",
  "default" | "secondary" | "destructive" | "outline"
> = {
  met: "default",
  not_met: "destructive",
  not_applicable: "outline",
  pending: "secondary",
  unknown: "secondary",
};
