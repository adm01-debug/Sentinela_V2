import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useSyncExternalStore,
  ReactNode,
} from "react";
import {
  initFeatureFlags,
  isFeatureEnabled,
  getFeatureFlags,
  subscribeFeatureFlags,
  resetFeatureFlags,
  type FeatureFlagName,
} from "./index";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface FeatureFlagsContextType {
  isEnabled: (feature: FeatureFlagName) => boolean;
  isLoading: boolean;
  /** Recarrega do banco (chamado depois de salvar no painel de flags). */
  reload: () => Promise<void>;
}
const FeatureFlagsContext = createContext<FeatureFlagsContextType | null>(null);

const snapshot = () => JSON.stringify(getFeatureFlags());

export const FeatureFlagsProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const userId = user?.id ?? null;
  // Re-renderiza o app quando as flags carregam do banco, para que quem já leu
  // `isFeatureEnabled` no primeiro paint veja o valor real.
  useSyncExternalStore(subscribeFeatureFlags, snapshot, snapshot);
  const carregar = useCallback(async () => {
    // Sessao encerrada: volta aos padroes em vez de manter a flag da empresa
    // anterior para o proximo login nesta aba.
    if (!userId) {
      resetFeatureFlags();
      return;
    }
    const { data: vinculo } = await supabase
      .from("user_companies")
      .select("company_id")
      .eq("user_id", userId)
      .maybeSingle();
    await initFeatureFlags((vinculo?.company_id as string | undefined) ?? null);
  }, [userId]);
  useEffect(() => {
    setIsLoading(true);
    carregar().finally(() => setIsLoading(false));
  }, [carregar]);
  const isEnabled = (feature: FeatureFlagName) => isFeatureEnabled(feature);
  return (
    <FeatureFlagsContext.Provider value={{ isEnabled, isLoading, reload: carregar }}>
      {children}
    </FeatureFlagsContext.Provider>
  );
};
/** Versao que devolve null fora do provider (telas renderizadas isoladas em teste). */
export const useOptionalFeatureFlags = () => useContext(FeatureFlagsContext);

export const useFeatureFlags = () => {
  const ctx = useContext(FeatureFlagsContext);
  if (!ctx) throw new Error("useFeatureFlags must be used within FeatureFlagsProvider");
  return ctx;
};
export const useFeature = (feature: FeatureFlagName) => {
  const { isEnabled, isLoading } = useFeatureFlags();
  return { enabled: isEnabled(feature), isLoading };
};
