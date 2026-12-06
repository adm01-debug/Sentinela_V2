import { supabase } from "@/integrations/supabase/client";

interface FeatureFlags {
  newDashboard: boolean;
  darkMode: boolean;
  exportPDF: boolean;
  realTimeUpdates: boolean;
  advancedReports: boolean;
  mobileApp: boolean;
}
const defaultFlags: FeatureFlags = {
  newDashboard: true,
  darkMode: true,
  exportPDF: true,
  realTimeUpdates: true,
  advancedReports: false,
  mobileApp: false,
};
let flags: FeatureFlags = { ...defaultFlags };
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

/**
 * Carrega as flags da tabela `feature_flags`. Antes isto era um no-op e o painel
 * /admin/feature-flags gravava no banco sem efeito nenhum em runtime: o app
 * ficava sempre com os defaults hardcoded. Falha de leitura mantém os defaults.
 */
export const initFeatureFlags = async (): Promise<void> => {
  try {
    const { data, error } = await Promise.race([
      supabase.from("feature_flags").select("name, enabled"),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
    ]);
    if (error || !data) return;
    const next = { ...flags };
    for (const row of data) {
      if (row.name in next) next[row.name as keyof FeatureFlags] = row.enabled;
    }
    flags = next;
    notify();
  } catch {
    // sem rede/RLS: mantém os defaults
  }
};
export const isFeatureEnabled = (feature: keyof FeatureFlags): boolean => flags[feature] ?? false;
export const getFeatureFlags = (): FeatureFlags => ({ ...flags });
export const setFeatureFlag = (feature: keyof FeatureFlags, enabled: boolean): void => {
  flags[feature] = enabled;
  notify();
};
export const subscribeFeatureFlags = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
