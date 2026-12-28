import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

/**
 * Pedidos do titular dos dados (LGPD art. 18).
 *
 * Por que existe: o sistema ja tinha as duas pontas tecnicas — `delete-user-data`
 * (eliminacao) e `export-data` (portabilidade) —, mas nenhum REGISTRO do pedido:
 * sem fila, sem prazo, sem responsavel e sem prova de atendimento. Numa
 * fiscalizacao o que se pede e exatamente isso.
 */

export const DSAR_TYPES = [
  { value: "access", label: "Acesso aos meus dados", artigo: "art. 18, II" },
  { value: "portability", label: "Portabilidade", artigo: "art. 18, V" },
  { value: "erasure", label: "Eliminação dos meus dados", artigo: "art. 18, VI" },
  { value: "rectification", label: "Correção de dados", artigo: "art. 18, III" },
  { value: "objection", label: "Oposição ao tratamento", artigo: "art. 18, §2" },
] as const;

export type DsarType = (typeof DSAR_TYPES)[number]["value"];
export type DsarStatus = "pending" | "in_progress" | "fulfilled" | "rejected" | "cancelled";

export const DSAR_STATUS_LABEL: Record<DsarStatus, string> = {
  pending: "Recebido",
  in_progress: "Em atendimento",
  fulfilled: "Atendido",
  rejected: "Recusado",
  cancelled: "Cancelado",
};

/** Status em que o prazo legal ainda corre. */
export const DSAR_OPEN_STATUSES: DsarStatus[] = ["pending", "in_progress"];

export interface DsarRequest {
  id: string;
  requested_by: string | null;
  company_id: string | null;
  subject_email: string;
  subject_name: string | null;
  employee_id: string | null;
  request_type: DsarType;
  details: string | null;
  status: DsarStatus;
  resolution_notes: string | null;
  evidence_ref: string | null;
  handled_by: string | null;
  handled_at: string | null;
  due_at: string;
  created_at: string;
  updated_at: string;
}

export const dsarKeys = {
  all: ["dsar-requests"] as const,
  mine: () => [...dsarKeys.all, "mine"] as const,
  admin: (status: string) => [...dsarKeys.all, "admin", status] as const,
};

export const dsarTypeLabel = (t: string) => DSAR_TYPES.find((x) => x.value === t)?.label ?? t;

/**
 * Dias restantes do prazo legal. Negativo = vencido.
 *
 * Arredonda para CIMA: faltando 0,2 dia ainda e "1 dia", porque exibir "0 dias"
 * num pedido que ainda pode ser atendido faria o operador desistir dele.
 */
export function diasRestantes(dueAt: string, agora: Date = new Date()): number {
  const diff = new Date(dueAt).getTime() - agora.getTime();
  if (Number.isNaN(diff)) return 0;
  return Math.ceil(diff / 86_400_000);
}

export function prazoLabel(req: Pick<DsarRequest, "due_at" | "status">, agora?: Date): string {
  if (!DSAR_OPEN_STATUSES.includes(req.status)) return "—";
  const d = diasRestantes(req.due_at, agora);
  if (d < 0) return `vencido há ${Math.abs(d)} dia(s)`;
  if (d === 0) return "vence hoje";
  return `${d} dia(s)`;
}

/** Pedidos do próprio titular. */
export function useMyDsarRequests() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery<DsarRequest[]>({
    queryKey: dsarKeys.mine(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dsar_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as DsarRequest[];
    },
    enabled: !!user?.id,
  });

  const requests = useMemo(() => query.data ?? [], [query.data]);
  const openRequest = useMemo(
    () => requests.find((r) => DSAR_OPEN_STATUSES.includes(r.status)) ?? null,
    [requests]
  );

  const create = useMutation({
    mutationFn: async (input: { requestType: DsarType; details: string }) => {
      if (!user?.id) throw new Error("Sessão expirada: entre novamente.");
      const email = user.email ?? "";
      if (!email) throw new Error("Sua conta não tem e-mail: fale com o administrador.");

      const { error } = await supabase.from("dsar_requests").insert({
        requested_by: user.id,
        subject_email: email,
        subject_name: user.name ?? null,
        request_type: input.requestType,
        details: input.details.trim() || null,
      });

      // 23505 = indice unico do pedido aberto. Nao e erro do usuario: ele ja
      // tem esse pedido na fila, e reabrir reiniciaria o prazo legal.
      if (error && error.code === "23505") {
        return { duplicado: true as const };
      }
      if (error) throw error;
      return { duplicado: false as const };
    },
    onSuccess: (r) => {
      queryClient.invalidateQueries({ queryKey: dsarKeys.all });
      toast({
        title: r.duplicado ? "Você já tem esse pedido em andamento" : "Pedido registrado",
        description: r.duplicado
          ? "O prazo legal continua contando do pedido original."
          : "O encarregado tem 15 dias para responder, conforme a LGPD.",
      });
    },
    onError: (e: Error) =>
      toast({
        title: "Não foi possível registrar o pedido",
        description: e.message,
        variant: "destructive",
      }),
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("dsar_requests")
        .update({ status: "cancelled" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dsarKeys.all });
      toast({ title: "Pedido cancelado" });
    },
    onError: (e: Error) =>
      toast({ title: "Não foi possível cancelar", description: e.message, variant: "destructive" }),
  });

  return {
    requests,
    openRequest,
    isLoading: query.isLoading,
    isError: query.isError,
    create: create.mutateAsync,
    isCreating: create.isPending,
    cancel: cancel.mutateAsync,
    isCancelling: cancel.isPending,
  };
}

/** Fila de triagem do admin. */
export function useAdminDsarRequests() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  // Situacao vive no endereco
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get("situacao") ?? "open";
  // Grava a chave crua, sem valor padrao: um cartao com filtro proprio no
  // mesmo endereco nao pode ser apagado ao gravar outro.
  const setStatusFilter = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete("situacao");
          else next.set("situacao", value);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const query = useQuery<DsarRequest[]>({
    queryKey: dsarKeys.admin(statusFilter),
    queryFn: async () => {
      let q = supabase.from("dsar_requests").select("*");
      // "open" junta os dois status em que o prazo corre: e a fila de trabalho.
      if (statusFilter === "open") q = q.in("status", DSAR_OPEN_STATUSES);
      else if (statusFilter !== "all") q = q.eq("status", statusFilter);
      const { data, error } = await q.order("due_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as DsarRequest[];
    },
  });

  const requests = useMemo(() => query.data ?? [], [query.data]);

  const resumo = useMemo(() => {
    const abertos = requests.filter((r) => DSAR_OPEN_STATUSES.includes(r.status));
    return {
      total: requests.length,
      abertos: abertos.length,
      vencidos: abertos.filter((r) => diasRestantes(r.due_at) < 0).length,
      vencendoEm3Dias: abertos.filter((r) => {
        const d = diasRestantes(r.due_at);
        return d >= 0 && d <= 3;
      }).length,
    };
  }, [requests]);

  const review = useMutation({
    mutationFn: async (input: {
      id: string;
      status: Extract<DsarStatus, "in_progress" | "fulfilled" | "rejected">;
      notes?: string;
      evidenceRef?: string;
    }) => {
      const notes = (input.notes ?? "").trim();
      // A constraint do banco tambem recusa, mas errar aqui da mensagem clara
      // em vez de um codigo de violacao de check.
      if (input.status === "rejected" && !notes) {
        throw new Error("Recusa exige justificativa: o titular tem direito a saber o motivo.");
      }

      const patch: Record<string, unknown> = {
        status: input.status,
        handled_by: user?.id ?? null,
        resolution_notes: notes || null,
        evidence_ref: (input.evidenceRef ?? "").trim() || null,
      };
      // in_progress nao e desfecho: nao marca data de atendimento.
      patch.handled_at = input.status === "in_progress" ? null : new Date().toISOString();

      const { error } = await supabase.from("dsar_requests").update(patch).eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dsarKeys.all });
      toast({ title: "Pedido atualizado" });
    },
    onError: (e: Error) =>
      toast({
        title: "Não foi possível atualizar",
        description: e.message,
        variant: "destructive",
      }),
  });

  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: dsarKeys.all });
  }, [queryClient]);

  return {
    requests,
    resumo,
    statusFilter,
    setStatusFilter,
    isLoading: query.isLoading,
    isError: query.isError,
    review: review.mutateAsync,
    isReviewing: review.isPending,
    refresh,
  };
}
