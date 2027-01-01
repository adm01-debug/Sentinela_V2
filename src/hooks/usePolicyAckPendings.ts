import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { queryPresets } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Quem ainda nao assinou cada politica vigente.
//
// O aceite e gravado por nome (PolicyAcknowledgmentDialog grava employee_name),
// por isso o cruzamento e por nome normalizado e nao por id de funcionario.
// Ficam de fora: politicas desativadas, funcionarios inativos e quem tem
// isencao vigente em policy_exemptions.

export const POLICY_ACK_PENDING_QUERY_KEY = ["policy-acknowledgments", "pending"] as const;

export interface PendingAckPolicy {
  id: string;
  name: string;
}

export interface PendingAckEmployee {
  id: string;
  name: string;
  email: string | null;
}

export interface PendingAckRow {
  employee: PendingAckEmployee;
  policies: PendingAckPolicy[];
}

export interface PendingAcksResult {
  rows: PendingAckRow[];
  /** Politicas vigentes, para quem assinou por politica. */
  policies: PendingAckPolicy[];
  /** Aceites que trouxeram policy_id (vazio = aceite anterior ao vinculo). */
  signatures: PolicySignature[];
  activePoliciesCount: number;
  employeesCount: number;
}

export const normalizePersonName = (value: string | null | undefined): string =>
  (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export function buildPendingAcks(input: {
  policies: PendingAckPolicy[];
  employees: PendingAckEmployee[];
  acknowledgedNames: string[];
  exemptNames: string[];
  signatures?: PolicySignature[];
}): PendingAcksResult {
  const ackedNames = new Set(input.acknowledgedNames.map(normalizePersonName).filter(Boolean));
  const exemptNames = new Set(input.exemptNames.map(normalizePersonName).filter(Boolean));

  const rows: PendingAckRow[] = [];
  for (const employee of input.employees) {
    const key = normalizePersonName(employee.name);
    if (!key || ackedNames.has(key) || exemptNames.has(key)) continue;
    if (input.policies.length === 0) continue;
    rows.push({ employee, policies: input.policies });
  }

  rows.sort((a, b) => b.policies.length - a.policies.length);

  return {
    rows,
    policies: input.policies,
    signatures: input.signatures ?? [],
    activePoliciesCount: input.policies.length,
    employeesCount: input.employees.length,
  };
}

export interface PolicySignature {
  policyId: string;
  employeeName: string;
  acknowledgedAt: string;
}

export interface PolicyCoverage {
  policy: PendingAckPolicy;
  signed: PolicySignature[];
  pendingCount: number;
  signedCount: number;
  rate: number;
}

/**
 * Quem ja assinou cada politica vigente. Recebe o resultado de buildPendingAcks
 * para que "pendente" e "assinado" saiam do mesmo universo (funcionario ativo,
 * nao isento) e nunca se contradigam na tela.
 */
export function buildPolicyCoverage(input: {
  pending: PendingAcksResult;
  policies: PendingAckPolicy[];
  signatures: PolicySignature[];
}): PolicyCoverage[] {
  const activeIds = new Set(input.policies.map((policy) => policy.id));
  return input.policies.map((policy) => {
    const signed =
      activeIds.size === 0
        ? []
        : input.signatures
            .filter((entry) => entry.policyId === policy.id)
            .sort((a, b) => (a.acknowledgedAt < b.acknowledgedAt ? 1 : -1));
    // Funcionario com aceite parcial nao da para afirmar cobertura politica a
    // politica: o aceite antigo nao guarda qual politica foi assinada.
    const notCovered = input.pending.rows.filter((row) =>
      row.policies.some((item) => item.id === policy.id)
    ).length;
    const covered = input.pending.employeesCount - notCovered;

    return {
      policy,
      signed,
      pendingCount: notCovered,
      signedCount: Math.max(0, covered),
      rate:
        input.pending.employeesCount > 0
          ? (Math.max(0, covered) / input.pending.employeesCount) * 100
          : 100,
    };
  });
}

async function fetchPendingAcks(): Promise<PendingAcksResult> {
  const [policiesRes, employeesRes, acksRes, exemptionsRes] = await Promise.all([
    supabase.from("security_policies").select("id, name").eq("enabled", true).order("name"),
    supabase.from("employees").select("id, name, email").eq("status", "active"),
    supabase.from("policy_acknowledgments").select("employee_name, acknowledged_at"),
    supabase.from("policy_exemptions").select("employee_name"),
  ]);

  if (policiesRes.error) throw policiesRes.error;
  if (employeesRes.error) throw employeesRes.error;
  if (acksRes.error) throw acksRes.error;
  // `policy_id` so existe depois da migration 20261217120000. Pedir a coluna
  // direto quebrava a pagina inteira em bancos sem ela, entao o vinculo por
  // politica vem de uma segunda leitura que pode falhar sem derrubar o resto.
  const linksRes = await supabase
    .from("policy_acknowledgments")
    .select("id, policy_id")
    .order("acknowledged_at", { ascending: false })
    .limit(1000);
  const policyIdByAckId = new Map<string, string>(
    linksRes.error
      ? []
      : ((linksRes.data ?? []) as Array<{ id: string; policy_id: string | null }>)
          .filter((row) => row.policy_id)
          .map((row) => [row.id, row.policy_id as string])
  );
  // Isencao e opcional: tabela ausente nao pode derrubar o relatorio inteiro.
  const exemptNames = exemptionsRes.error ? [] : (exemptionsRes.data ?? []);

  const acks = (acksRes.data ?? []) as Array<{
    id: string;
    employee_name: string | null;
    acknowledged_at: string | null;
  }>;

  return buildPendingAcks({
    policies: (policiesRes.data ?? []) as PendingAckPolicy[],
    employees: (employeesRes.data ?? []) as PendingAckEmployee[],
    acknowledgedNames: acks.map((row) => row.employee_name ?? ""),
    exemptNames: exemptNames.map(
      (row) => (row as { employee_name: string | null }).employee_name ?? ""
    ),
    signatures: acks.map((row) => ({
      policyId: policyIdByAckId.get(row.id) ?? "",
      employeeName: row.employee_name ?? "",
      acknowledgedAt: row.acknowledged_at ?? "",
    })),
  });
}

/** O que `send-push-notification` devolve para `type: "policy_acknowledgment"`. */
export interface RespostaDoPedidoDeAceite {
  sent?: number;
  unresolved_employees?: number;
  email?: {
    enviados: number;
    sem_email: number;
    falhas: number;
    motivo: string | null;
    canais: { push: number; email: number; sem_canal: number; sem_email: number };
  } | null;
}

/**
 * Frase do aviso depois de "Solicitar aceite". Conta por canal em vez do
 * generico "nenhum dispositivo notificado": quem nao tem push recebeu link por
 * e-mail, e quem nao tem nem login nem e-mail so fica sabendo apos colher em
 * papel ? o admin precisa ver essa diferenca.
 */
export function resumoDoPedido(data: RespostaDoPedidoDeAceite | null): string {
  if (!data) return "";
  const partes: string[] = [];
  const push = data.sent ?? 0;
  if (push > 0) partes.push(`${push} push enviado(s).`);
  const email = data.email;
  if (email) {
    const c = email.canais;
    if (email.enviados > 0) partes.push(`${email.enviados} e-mail(s) com link individual enviado(s).`);
    if (c.sem_canal > 0) partes.push(`${c.sem_canal} sem canal (login sem push e sem e-mail): avise pelo app.`);
    if (c.sem_email > 0) partes.push(`${c.sem_email} sem e-mail: colha em papel.`);
    if (email.falhas > 0) {
      partes.push(
        `${c.email} com e-mail, ${email.falhas} nao sairam${email.motivo ? ` (${email.motivo})` : ""}.`
      );
    }
  } else if ((data.unresolved_employees ?? 0) > 0) {
    partes.push(`${data.unresolved_employees} funcionario(s) sem login vinculado.`);
  }
  return partes.join(" ");
}

export function usePendingAcknowledgments() {
  return useQuery({
    queryKey: POLICY_ACK_PENDING_QUERY_KEY,
    queryFn: fetchPendingAcks,
    ...queryPresets.list,
  });
}

export function useRequestAcknowledgment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (employeeIds: string[]) => {
      if (employeeIds.length === 0) throw new Error("Selecione pelo menos um funcionário");

      const { data, error } = await supabase.functions.invoke("send-push-notification", {
        body: {
          employee_ids: employeeIds,
          type: "policy_acknowledgment",
        },
      });

      if (error) throw error;
      return data as RespostaDoPedidoDeAceite | null;
    },
    onSuccess: (data) => {
      const sent = data?.sent ?? 0;
      const email = data?.email;
      const algoSaiu = sent > 0 || (email?.enviados ?? 0) > 0;
      toast({
        title: algoSaiu ? "Pedido de aceite enviado" : "Nenhum aviso saiu",
        description:
          resumoDoPedido(data) ||
          "Os funcionarios selecionados nao tem login vinculado ou nao assinaram push no navegador.",
      });
      void queryClient.invalidateQueries({ queryKey: POLICY_ACK_PENDING_QUERY_KEY });
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao enviar pedido", description: error.message, variant: "destructive" });
    },
  });
}
