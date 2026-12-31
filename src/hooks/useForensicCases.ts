import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

/**
 * Casos forenses colaborativos.
 *
 * A timeline (`useForensicTimeline`) responde "o que aconteceu". O caso responde
 * "quem está tratando, até quando e como terminou" — sem ele o jurídico lê
 * evento por evento e não consegue provar que o incidente foi encerrado.
 *
 * Um caso agrupa eventos de fontes diferentes (`forensic_case_events`) e a
 * trilha (`forensic_case_activity`) e escrita por trigger no banco, não aqui:
 * a tela não pode forjar nem apagar histórico.
 */
export type ForensicCaseStatus = "open" | "investigating" | "pending_action" | "closed";
export type ForensicCaseSeverity = "low" | "medium" | "high" | "critical";

export interface ForensicCase {
  id: string;
  company_id: string;
  title: string;
  summary: string | null;
  severity: ForensicCaseSeverity;
  status: ForensicCaseStatus;
  employee_name: string | null;
  owner_user_id: string | null;
  due_at: string | null;
  resolution: string | null;
  closed_at: string | null;
  closed_by: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ForensicCaseEvent {
  id: string;
  case_id: string;
  source: string;
  source_id: string;
  occurred_at: string | null;
  label: string | null;
  created_at: string;
}

export interface ForensicCaseActivity {
  id: string;
  case_id: string;
  user_id: string | null;
  action: string;
  detail: Record<string, unknown> | null;
  created_at: string;
}

export interface ForensicCaseDetail extends ForensicCase {
  events: ForensicCaseEvent[];
  activity: ForensicCaseActivity[];
}

/** Filtros da lista. `atrasados` usa o prazo vencido, não a data de criação. */
export interface ForensicCaseFilters {
  status?: ForensicCaseStatus | "all";
  onlyMine?: boolean;
  overdueOnly?: boolean;
}

export type CreateForensicCaseInput = Pick<ForensicCase, "title"> &
  Partial<
    Pick<ForensicCase, "summary" | "severity" | "employee_name" | "owner_user_id" | "due_at">
  > & {
    event?: {
      source: string;
      source_id: string;
      occurred_at?: string | null;
      label?: string | null;
    };
  };

export type UpdateForensicCaseInput = { id: string } & Partial<
  Pick<
    ForensicCase,
    "title" | "summary" | "severity" | "status" | "owner_user_id" | "due_at" | "resolution"
  >
>;

export const CASE_STATUS_LABEL: Record<ForensicCaseStatus, string> = {
  open: "Aberto",
  investigating: "Em investigação",
  pending_action: "Aguardando ação",
  closed: "Encerrado",
};

/** Acoes da trilha: as tres primeiras vem do trigger do banco; a ultima, da edge do laudo. */
export const CASE_ACTION_LABEL: Record<string, string> = {
  case_opened: "Caso aberto",
  case_updated: "Caso atualizado",
  case_closed: "Caso encerrado",
  report_issued: "Laudo emitido",
};

export const CASE_SOURCE_LABEL: Record<string, string> = {
  security_violation: "Infração",
  dlp_incident: "DLP",
  screen_capture: "Captura",
  settings_audit: "Configuração",
  user_session: "Sessão",
};

export const forensicCaseKeys = {
  all: ["forensic_cases"] as const,
  lists: () => [...forensicCaseKeys.all, "list"] as const,
  list: (filters: ForensicCaseFilters) => [...forensicCaseKeys.lists(), filters] as const,
  detail: (id: string) => [...forensicCaseKeys.all, "detail", id] as const,
};

/**
 * Empresa do usuário logado, única fonte aceita pela RLS (`company_id` e NOT
 * NULL). Mesmo caminho de `useFeedback`: `user_companies` primeiro, depois o
 * metadata do usuario — `profiles` não tem `company_id`.
 */
async function empresaDoUsuario(): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  const { data, error } = await supabase
    .from("user_companies")
    .select("company_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;

  const empresa =
    (data as { company_id?: string | null } | null)?.company_id ??
    (user.user_metadata?.company_id as string | undefined) ??
    null;
  if (!empresa) throw new Error("Usuário sem empresa vinculada");
  return empresa;
}

export function useForensicCases(filters: ForensicCaseFilters = {}) {
  return useQuery({
    queryKey: forensicCaseKeys.list(filters),
    queryFn: async (): Promise<ForensicCase[]> => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      let query = supabase
        .from("forensic_cases")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (filters.status && filters.status !== "all") query = query.eq("status", filters.status);
      if (filters.onlyMine)
        query = query.eq("owner_user_id", user?.id ?? "00000000-0000-0000-0000-000000000000");
      if (filters.overdueOnly) {
        query = query.lt("due_at", new Date().toISOString()).neq("status", "closed");
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as unknown as ForensicCase[];
    },
  });
}

export function useForensicCase(caseId: string | undefined) {
  return useQuery({
    queryKey: forensicCaseKeys.detail(caseId ?? ""),
    queryFn: async (): Promise<ForensicCaseDetail> => {
      const { data, error } = await supabase
        .from("forensic_cases")
        .select("*")
        .eq("id", caseId as string)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Caso não encontrado");

      const [events, activity] = await Promise.all([
        supabase
          .from("forensic_case_events")
          .select("*")
          .eq("case_id", caseId as string)
          .order("occurred_at", { ascending: false, nullsFirst: false }),
        supabase
          .from("forensic_case_activity")
          .select("*")
          .eq("case_id", caseId as string)
          .order("created_at", { ascending: false }),
      ]);

      if (events.error) throw events.error;
      if (activity.error) throw activity.error;

      return {
        ...(data as unknown as ForensicCase),
        events: (events.data ?? []) as unknown as ForensicCaseEvent[],
        activity: (activity.data ?? []) as unknown as ForensicCaseActivity[],
      };
    },
    enabled: !!caseId,
  });
}

/**
 * Abre um caso. O evento de origem, quando informado, entra no mesmo fluxo: um
 * caso sem evento e um caso sem prova.
 */
export function useCreateForensicCase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: CreateForensicCaseInput) => {
      const companyId = await empresaDoUsuario();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { event, ...campos } = input;
      const { data, error } = await supabase
        .from("forensic_cases")
        .insert({
          ...campos,
          company_id: companyId,
          created_by: user?.id ?? null,
          owner_user_id: campos.owner_user_id ?? user?.id ?? null,
        })
        .select()
        .maybeSingle();

      if (error) throw error;
      const caso = data as unknown as ForensicCase;

      if (event) {
        const { error: eventoError } = await supabase.from("forensic_case_events").insert({
          company_id: companyId,
          case_id: caso.id,
          source: event.source,
          source_id: event.source_id,
          occurred_at: event.occurred_at ?? null,
          label: event.label ?? null,
          added_by: user?.id ?? null,
        });
        // O caso existe; falhar o vínculo agora é aviso, não perda do caso.
        if (eventoError) {
          toast({
            title: "Caso criado, mas o evento não foi vinculado",
            description: eventoError.message,
            variant: "destructive",
          });
        }
      }

      return caso;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: forensicCaseKeys.all });
      toast({ title: "Caso aberto", description: "O caso forense foi registrado." });
    },
    onError: (err: Error) => {
      toast({
        title: "Não foi possível abrir o caso",
        description: err.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateForensicCase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...campos }: UpdateForensicCaseInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // A constraint de coerência exige `closed_at` junto com `status = closed`;
      // a tela manda so o status, e aqui ele vira o par correto.
      const patch: Record<string, unknown> = { ...campos };
      if (campos.status === "closed") {
        patch.closed_at = new Date().toISOString();
        patch.closed_by = user?.id ?? null;
      } else if (campos.status) {
        patch.closed_at = null;
        patch.closed_by = null;
      }

      const { data, error } = await supabase
        .from("forensic_cases")
        .update(patch as never)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) throw error;
      return data as unknown as ForensicCase;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: forensicCaseKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: forensicCaseKeys.lists() });
      toast({ title: "Caso atualizado" });
    },
    onError: (err: Error) => {
      toast({
        title: "Não foi possível atualizar o caso",
        description: err.message,
        variant: "destructive",
      });
    },
  });
}

export function useAddCaseEvent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: {
      caseId: string;
      source: string;
      sourceId: string;
      occurredAt?: string | null;
      label?: string | null;
    }) => {
      const companyId = await empresaDoUsuario();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase.from("forensic_case_events").insert({
        company_id: companyId,
        case_id: input.caseId,
        source: input.source,
        source_id: input.sourceId,
        occurred_at: input.occurredAt ?? null,
        label: input.label ?? null,
        added_by: user?.id ?? null,
      });
      if (error) throw error;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: forensicCaseKeys.detail(variables.caseId) });
      toast({ title: "Evento vinculado ao caso" });
    },
    onError: (err: Error) => {
      toast({
        title: "Não foi possível vincular o evento",
        description: err.message,
        variant: "destructive",
      });
    },
  });
}
