import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Painel de conformidade de /compliance.
 *
 * Regra desta tela: **cada item diz de onde veio**. Antes, 4 dos 10 itens eram
 * `status: 'compliant'` escrito no codigo — "LGPD - Transparencia",
 * "Criptografia em Transito", "Criptografia em Repouso" e "Backup Automatico" —
 * e um quinto ("Retencao de Dados") lia `monitoring_settings`, que tem 4 linhas
 * de seed e por isso respondia "conforme" sempre. O percentual geral exibido no
 * topo da tela era, na pratica, inflado por construcao.
 *
 * Agora cada item carrega `evidence` com o que foi medido, e a origem e
 * explicita em tres niveis:
 *  - `medido`: contagem/consulta real no banco ou probe da edge;
 *  - `plataforma`: garantia do Supabase/PostgreSQL, nao medida pelo app;
 *  - `nao_verificavel`: depende de configuracao fora do alcance do app.
 *
 * `nao_verificavel` NUNCA conta como conforme: afirmar conformidade sem prova e
 * exatamente o que invalida um painel de compliance numa auditoria.
 */

// "nao-aplicavel": o controle existe na lista, mas nada no sistema o aplica
// (ex.: bloqueio por pais, cuja funcao do banco nao tem chamador nenhum).
export type ComplianceStatus = "compliant" | "non-compliant" | "partial" | "nao-aplicavel";
export type ComplianceSource = "medido" | "plataforma" | "nao_verificavel";

export interface ComplianceRule {
  name: string;
  category: string;
  description: string;
  status: ComplianceStatus;
  source: ComplianceSource;
  /** O que sustenta o status — e o que a auditoria pede. */
  evidence: string;
}

/**
 * A edge de exclusao do titular existe e esta publicada?
 *
 * Mesma semantica do workflow `prune-edge-functions.yml` (a fonte oficial do
 * repositorio): o gateway responde 404 para function fora do ar e outro status
 * (401/200) para function viva.
 */
async function checkEdgeFunctionPublished(functionName: string): Promise<boolean | null> {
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

const countOf = (result: PromiseSettledResult<unknown>): number | null =>
  result.status === "fulfilled" ? ((result.value as { count: number | null }).count ?? null) : null;

const dataOf = <T>(result: PromiseSettledResult<unknown>): T | null =>
  result.status === "fulfilled" ? (((result.value as { data: T | null }).data as T) ?? null) : null;

const plural = (n: number, singular: string, pluralWord: string) =>
  `${n} ${n === 1 ? singular : pluralWord}`;

interface AuditChainStatus {
  selados: number;
  sem_selo: number;
  problemas: number;
  redigidos: number;
  primeiro_elo: number | null;
  ultimo_elo: number | null;
}

/**
 * Estado da cadeia de hash de `audit_logs`.
 *
 * A RPC exige papel de admin (migration 20261202070000): usuario comum recebe
 * erro de permissao, e o item aparece como nao verificavel em vez de conforme.
 */
async function fetchAuditChainStatus(): Promise<AuditChainStatus | null> {
  // `types.ts` e gerado e nao conhece as funcoes criadas nas migrations
  // 20261202050000/20261202070000; nao existe script de regeneracao no repo
  // (docs/agentes/banco.md). O cast fica isolado nesta funcao e o formato do
  // retorno e validado em runtime abaixo, campo por campo.
  const rpc = supabase.rpc as unknown as (fn: string) => Promise<{ data: unknown; error: unknown }>;
  const { data, error } = await rpc("audit_chain_status");
  if (error || !data) return null;
  const row = (Array.isArray(data) ? data[0] : data) as Partial<AuditChainStatus> | undefined;
  if (!row || typeof row.selados === "undefined") return null;
  return {
    selados: Number(row.selados ?? 0),
    sem_selo: Number(row.sem_selo ?? 0),
    problemas: Number(row.problemas ?? 0),
    redigidos: Number(row.redigidos ?? 0),
    primeiro_elo: row.primeiro_elo ?? null,
    ultimo_elo: row.ultimo_elo ?? null,
  };
}

export function useCompliance() {
  const query = useQuery<ComplianceRule[]>({
    queryKey: ["compliance-status"],
    queryFn: async () => {
      const checks = await Promise.allSettled([
        // 0 — aceites de politica registrados
        supabase.from("policy_acknowledgments").select("id", { count: "exact", head: true }),
        // 1 — auditoria de configuracao
        supabase.from("settings_audit_log").select("id", { count: "exact", head: true }),
        // 3 — papeis atribuidos (RBAC em uso)
        supabase.from("user_roles").select("id", { count: "exact", head: true }),
        // 4 — politicas de retencao ATIVAS: e a tabela que a edge
        //     expire-recordings le de verdade, nao monitoring_settings
        supabase
          .from("data_retention_policies")
          .select("data_type, retention_days", { count: "exact" })
          .eq("is_active", true),
        // 5 — politica de seguranca publicada e habilitada (transparencia)
        supabase
          .from("security_policies")
          .select("id", { count: "exact", head: true })
          .eq("enabled", true),
        // 6 — trilha de auditoria de negocio
        supabase.from("audit_logs").select("id", { count: "exact", head: true }),
        // 7 — direito ao esquecimento
        checkEdgeFunctionPublished("delete-user-data"),
        // 8 — integridade da trilha de auditoria (cadeia de hash)
        fetchAuditChainStatus(),
      ]);

      const policyAcks = countOf(checks[0]);
      const settingsAudit = countOf(checks[1]);
      const userRoles = countOf(checks[2]);
      const retention = countOf(checks[3]);
      const retentionRows =
        dataOf<Array<{ data_type: string | null; retention_days: number | null }>>(checks[3]) ?? [];
      const enabledPolicies = countOf(checks[4]);
      const auditLogs = countOf(checks[5]);
      const deleteEdge =
        checks[6].status === "fulfilled" ? (checks[6].value as boolean | null) : null;
      const chain =
        checks[7].status === "fulfilled" ? (checks[7].value as AuditChainStatus | null) : null;

      const semLeitura = "consulta negada ou indisponível (sem permissão ou tabela ausente)";

      const rules: ComplianceRule[] = [
        {
          name: "LGPD - Consentimento",
          category: "Dados Pessoais",
          description: "Coleta de consentimento para monitoramento",
          source: "medido",
          status: (policyAcks ?? 0) > 0 ? "compliant" : "partial",
          evidence:
            policyAcks === null
              ? semLeitura
              : `${plural(policyAcks, "aceite registrado", "aceites registrados")} em policy_acknowledgments`,
        },
        {
          name: "LGPD - Transparência",
          category: "Dados Pessoais",
          description: "Política de monitoramento publicada e vigente",
          source: "medido",
          // Antes era 'compliant' fixo. Transparencia exige politica vigente:
          // sem nenhuma habilitada, nao ha o que o funcionario possa ler.
          status: (enabledPolicies ?? 0) > 0 ? "compliant" : "non-compliant",
          evidence:
            enabledPolicies === null
              ? semLeitura
              : `${plural(enabledPolicies, "política habilitada", "políticas habilitadas")} em security_policies`,
        },
        {
          name: "Retenção de Dados",
          category: "Armazenamento",
          description: "Prazo de descarte definido por tipo de dado",
          source: "medido",
          // Antes lia monitoring_settings (chave/valor com seed), que respondia
          // "conforme" sempre. A tabela que o expurgo usa e esta.
          status: (retention ?? 0) > 0 ? "compliant" : "non-compliant",
          evidence:
            retention === null
              ? semLeitura
              : retention === 0
                ? "nenhuma política ativa em data_retention_policies — nada é descartado"
                : `${plural(retention, "política ativa", "políticas ativas")}: ${retentionRows
                    .slice(0, 4)
                    .map((r) => `${r.data_type ?? "?"} ${r.retention_days ?? "?"}d`)
                    .join(", ")}`,
        },
        {
          name: "Criptografia em Trânsito",
          category: "Segurança",
          description: "TLS em todas as comunicações com a API",
          source: "plataforma",
          status: "compliant",
          evidence: "garantia do gateway Supabase (HTTPS obrigatório) — não medida pelo aplicativo",
        },
        {
          name: "Criptografia em Repouso",
          category: "Segurança",
          description: "Volume do banco criptografado",
          source: "plataforma",
          status: "compliant",
          evidence: "garantia da infraestrutura Supabase/PostgreSQL — não medida pelo aplicativo",
        },
        {
          name: "Controle de Acesso",
          category: "Segurança",
          description: "RBAC com Row Level Security",
          source: "medido",
          status: (userRoles ?? 0) > 0 ? "compliant" : "partial",
          evidence:
            userRoles === null
              ? semLeitura
              : `${plural(userRoles, "papel atribuído", "papéis atribuídos")} em user_roles`,
        },
        {
          name: "Log de Auditoria",
          category: "Auditoria",
          description: "Registro de ações administrativas e de negócio",
          source: "medido",
          status:
            (settingsAudit ?? 0) > 0 && (auditLogs ?? 0) > 0
              ? "compliant"
              : (settingsAudit ?? 0) > 0 || (auditLogs ?? 0) > 0
                ? "partial"
                : "non-compliant",
          evidence:
            settingsAudit === null && auditLogs === null
              ? semLeitura
              : `settings_audit_log: ${settingsAudit ?? "—"} · audit_logs: ${auditLogs ?? "—"}`,
        },
        {
          name: "Trilha de Auditoria Imutável",
          category: "Auditoria",
          description: "Registros selados em cadeia de hash, sem alteração nem exclusão",
          // A cadeia existe no banco desde a migration 20261202050000; esta regra e o
          // que faz a integridade APARECER como prova. Sem ela a garantia existia e
          // nenhuma tela mostrava.
          source: chain === null ? "nao_verificavel" : "medido",
          status:
            chain === null
              ? "partial"
              : chain.problemas > 0
                ? "non-compliant"
                : chain.selados > 0
                  ? "compliant"
                  : "partial",
          evidence:
            chain === null
              ? "exige papel de admin: audit_chain_status recusou a consulta"
              : chain.problemas > 0
                ? `${plural(chain.problemas, "elo adulterado", "elos adulterados")} de ${chain.selados} — trilha comprometida`
                : chain.selados === 0
                  ? `nenhum registro selado ainda (${chain.sem_selo} anteriores à cadeia); o selo começa no próximo registro`
                  : `${chain.selados} elos verificados (${chain.primeiro_elo}–${chain.ultimo_elo}), 0 adulterados${chain.redigidos > 0 ? `, ${chain.redigidos} redigidos por pedido do titular` : ""}`,
        },
        {
          name: "Backup Automático",
          category: "Armazenamento",
          description: "Backups diários do banco de dados",
          source: "nao_verificavel",
          // Antes era 'compliant' fixo. O app nao enxerga a politica de backup:
          // ela depende do plano do projeto Supabase. Afirmar conformidade aqui
          // era a declaracao mais arriscada do painel.
          status: "partial",
          evidence:
            "não verificável pelo aplicativo: depende do plano do projeto Supabase — confirme no painel do provedor",
        },
        {
          name: "Direito ao Esquecimento",
          category: "Dados Pessoais",
          description: "Exclusão dos dados do titular sob demanda",
          source: "medido",
          status:
            deleteEdge === true ? "compliant" : deleteEdge === false ? "non-compliant" : "partial",
          evidence:
            deleteEdge === true
              ? "edge delete-user-data responde no gateway"
              : deleteEdge === false
                ? "edge delete-user-data responde 404: fora do ar"
                : "não foi possível consultar o gateway (VITE_SUPABASE_URL ausente ou rede bloqueada)",
        },
        {
          name: "Bloqueio por Pais",
          category: "Seguran?a",
          description: "Restri??o de acesso por localiza??o geogr?fica",
          // A funcao `is_country_blocked` existe no banco e NENHUMA edge a
          // chama: nenhum login nem envio de agente passa pelo filtro. Mostrar
          // como pendente fazia o painel cobrar uma protecao que nao depende de
          // configuracao, e sim de codigo que ainda nao existe.
          source: "nao_verificavel",
          status: "nao-aplicavel",
          evidence:
            "nada aplica o bloqueio: is_country_blocked nao tem chamador ? o filtro por pa?s n?o est? em uso",
        },
      ];

      return rules;
    },
    staleTime: 120_000,
  });

  const rules = useMemo(() => query.data ?? [], [query.data]);
  const checking = query.isLoading;

  const counts = useMemo(() => {
    const compliant = rules.filter((r) => r.status === "compliant").length;
    const nonCompliant = rules.filter((r) => r.status === "non-compliant").length;
    const naoAplicavel = rules.filter((r) => r.status === "nao-aplicavel").length;
    return {
      total: rules.length,
      compliant,
      partial: rules.length - compliant - nonCompliant - naoAplicavel,
      nonCompliant,
      naoAplicavel,
      /** Itens cujo status vem de medicao real, nao de garantia da plataforma. */
      measured: rules.filter((r) => r.source === "medido").length,
    };
  }, [rules]);

  const isCompliant = useMemo(
    () => rules.length > 0 && rules.every((r) => r.status === "compliant"),
    [rules]
  );

  // Criterio estrito: so `compliant` conta. Dar credito parcial a item parcial
  // sobe o numero do topo da tela sem nenhum fato novo no banco.
  const compliancePercentage = useMemo(
    () => (rules.length === 0 ? 0 : Math.round((counts.compliant / rules.length) * 100)),
    [counts.compliant, rules.length]
  );

  return {
    rules,
    counts,
    checking,
    isCompliant,
    compliancePercentage,
    refetch: query.refetch,
    error: query.error,
  };
}
