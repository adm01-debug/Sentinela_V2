import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const DEFAULT_MESSAGE = "Estamos atualizando o sistema. Voltamos em breve.";

export const DEFAULT_MAINTENANCE_MESSAGE = DEFAULT_MESSAGE;

export type MaintenanceDecision =
  | { active: false }
  | { active: true; message: string; canBypass: boolean };

export interface MaintenanceRow {
  maintenance_mode?: boolean | null;
  maintenance_message?: string | null;
  company_id?: string | null;
}

export const MAINTENANCE_QUERY_KEY = ["maintenance-mode"] as const;

/**
 * Decide se a empresa do usuario esta em manutencao. Uma linha ligada em
 * qualquer escopo aplicavel (empresa do usuario ou global) fecha o sistema.
 * Admin continua entrando para poder desligar.
 */
export function decidirManutencao(
  rows: MaintenanceRow[],
  isAdmin: boolean | undefined
): MaintenanceDecision {
  const ativa = rows.find((row) => row.maintenance_mode === true);
  if (!ativa) return { active: false };
  const mensagem = (ativa.maintenance_message ?? "").trim();
  return {
    active: true,
    message: mensagem.length > 0 ? mensagem : DEFAULT_MESSAGE,
    canBypass: isAdmin === true,
  };
}

export async function lerConfiguracaoDeManutencao(
  userId: string | null
): Promise<MaintenanceRow[]> {
  let companyId: string | null = null;
  if (userId) {
    const { data } = await supabase.rpc("get_user_company_id", { _user_id: userId });
    companyId = (data as string | null) ?? null;
  }
  const filter = companyId
    ? `company_id.eq.${companyId},company_id.is.null`
    : "company_id.is.null";
  const { data, error } = await supabase
    .from("app_config")
    .select("maintenance_mode, maintenance_message, company_id")
    .or(filter)
    .limit(5);
  if (error) throw error;
  return (data ?? []) as MaintenanceRow[];
}

export function useMaintenanceGuard(): MaintenanceDecision & { isLoading: boolean } {
  const { user } = useAuth();
  const enabled = !!user?.id;

  const { data, isLoading, isError } = useQuery({
    queryKey: [...MAINTENANCE_QUERY_KEY, user?.id ?? null],
    enabled,
    // Uma falha de leitura nunca tranca o sistema: sem resposta, segue normal.
    retry: false,
    staleTime: 60_000,
    queryFn: () => lerConfiguracaoDeManutencao(user?.id ?? null),
  });

  // `role` no usuario chega antes da consulta de papeis: `isAdmin` e a flag que
  // o AuthProvider so liga depois de ler user_roles.
  const isAdmin = user?.isAdmin === true || user?.role === "admin" || user?.role === "Admin";

  if (!enabled || isLoading || isError) return { active: false, isLoading };
  return { ...decidirManutencao(data ?? [], isAdmin), isLoading: false };
}
