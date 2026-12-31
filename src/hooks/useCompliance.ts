import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EXPURGO_PAUSADO } from "@/hooks/useRetentionPoliciesPage";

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

export type ComplianceStatus = "compliant" | "non-compliant" | "partial";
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
 * Direito ao esquecimento (LGPD art. 18, VI): a edge responder nao e prova.
 *
 * So um 404 prova algo (function fora do ar). Para provar a execucao, o painel
 * chama `delete-user-data` com `dry_run: true` num funcionario da empresa do
 * admin: a edge valida sessao, papel de admin, empresa e devolve a contagem por
 * tabela. Resposta com `counts` = canal de exclusao vivo; sem funcionario =
 * "sem_funcionario" (nao ha o que exercitar); erro de rede = "indisponivel".
 */
type ProvaExclusao =
  | { estado: "edge_viva"; detalhe: string }
  | { estado: "fora_do_ar"; detalhe: string }
  | { estado: "sem_funcionario"; detalhe: string }
  | { estado: "indisponivel"; detalhe: string };

async function provarExclusaoTitular(): Promise<ProvaExclusao> {
  const { data: alvo, error: alvoError } = await supabase
    .from("employees")
    .select("id")
    .limit(1)
    .maybeSingle();
  if (alvoError) return { estado: "indisponivel", detalhe: "employees indisponível" };
  const employeeId = (alvo as { id?: string } | null)?.id;
  if (!employeeId) {
    return {
      estado: "sem_funcionario",
      detalhe: "nenhum funcionario cadastrado para exercitar a exclusao do titular",
    };
  }
  try {
    const resposta = await supabase.functions.invoke("delete-user-data", {
      body: { employee_id: employeeId, dry_run: true },
    });
    const statusHttp = resposta.error
      ? ((resposta.error as { context?: { status?: number } }).context?.status ?? null)
      : 200;
    if (statusHttp === 404) {
      return { estado: "fora_do_ar", detalhe: "edge delete-user-data responde 404" };
    }
    const body = resposta.data as {
      counts?: Array<{ table: string; rows: number | null }>;
      total_rows?: number;
    } | null;
    if (!resposta.error && body && Array.isArray(body.counts)) {
      return {
        estado: "edge_viva",
        detalhe: `dry_run em um funcionario: ${body.counts.length} tabelas alvo, ${body.total_rows ?? 0} linhas do titular contadas para exclusao`,
      };
    }
    return {
      estado: "indisponivel",
      detalhe: resposta.error
        ? `edge recusou o dry_run: ${resposta.error.message}`
        : "resposta sem counts",
    };
  } catch (e) {
    return {
      estado: "indisponivel",
      detalhe: `sem resposta da edge (${e instanceof Error ? e.message : String(e)})`,
    };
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
        // 2 — geobloqueio
        supabase.from("geo_blocking_settings").select("enabled").maybeSingle(),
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
        provarExclusaoTitular(),
        // 8 — integridade da trilha de auditoria (cadeia de hash)
        fetchAuditChainStatus(),
      ]);

      const policyAcks = countOf(checks[0]);
      const settingsAudit = countOf(checks[1]);
      const geo = dataOf<{ enabled: boolean | null }>(checks[2]);
      const userRoles = countOf(checks[3]);
      const retention = countOf(checks[4]);
      const retentionRows =
        dataOf<Array<{ data_type: string | null; retention_days: number | null }>>(checks[4]) ?? [];
      const enabledPolicies = countOf(checks[5]);
      const auditLogs = countOf(checks[6]);
      const exclusao: ProvaExclusao =
        checks[7].status === "fulfilled"
          ? (checks[7].value as ProvaExclusao)
          : { estado: "indisponivel", detalhe: "verificacao de exclusao falhou" };
      const chain =
        checks[8].status === "fulfilled" ? (checks[8].value as AuditChainStatus | null) : null;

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
          // Com o expurgo pausado (cron fora da agenda) o prazo cadastrado nao
          // descarta nada: no maximo "parcial", nunca "conforme".
          status:
            (retention ?? 0) === 0 ? "non-compliant" : EXPURGO_PAUSADO ? "partial" : "compliant",
          evidence:
            retention === null
              ? semLeitura
              : retention === 0
                ? "nenhuma política ativa em data_retention_policies — nada é descartado"
                : `${plural(retention, "política ativa", "políticas ativas")}: ${retentionRows
                    .slice(0, 4)
                    .map((x) => `${x.data_type ?? "?"} ${x.retention_days ?? "?"}d`)
                    .join(
                      ", "
                    )}${EXPURGO_PAUSADO ? " — prazo cadastrado, mas o descarte automático está pausado: nada é apagado sozinho" : ""}`,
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
          description: "Exclusao dos dados do titular sob demanda",
          source: "medido",
          // Prova de execucao, nao de OPTIONS: so o dry_run com counts fecha.
          status:
            exclusao.estado === "edge_viva"
              ? "compliant"
              : exclusao.estado === "fora_do_ar"
                ? "non-compliant"
                : "partial",
          evidence:
            exclusao.estado === "edge_viva"
              ? `delete-user-data executou dry_run: ${exclusao.detalhe}`
              : exclusao.detalhe,
        },
        {
          name: "Geobloqueio",
          category: "Segurança",
          description: "Restrição de acesso por localização geográfica",
          source: "medido",
          // O interruptor so liga a configuracao: nenhuma consulta do app aplica
          // a regra por IP no login/API. Ligado = "parcial, configurado sem
          // aplicação"; so o bloqueio aplicado provaria o controle.
          status: "partial",
          evidence:
            geo === null
              ? semLeitura
              : geo.enabled
                ? "geo_blocking_settings.enabled = true — parcial: configurado sem aplicação (nenhuma consulta aplica a regra ao login/API)"
                : "geo_blocking_settings.enabled = false — nada aplicado ao login/API",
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
    return {
      total: rules.length,
      compliant,
      partial: rules.length - compliant - nonCompliant,
      nonCompliant,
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
