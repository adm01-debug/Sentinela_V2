import {
  createContext,
  useContext,
  useState,
  useEffect,
  useSyncExternalStore,
  ReactNode,
} from "react";
import {
  initFeatureFlags,
  isFeatureEnabled,
  getFeatureFlags,
  subscribeFeatureFlags,
  type FeatureFlagName,
} from "./index";

interface FeatureFlagsContextType {
  isEnabled: (feature: FeatureFlagName) => boolean;
  isLoading: boolean;
}
const FeatureFlagsContext = createContext<FeatureFlagsContextType | null>(null);

const snapshot = () => JSON.stringify(getFeatureFlags());

export const FeatureFlagsProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  // Re-renderiza o app quando as flags carregam do banco, para que quem já leu
  // `isFeatureEnabled` no primeiro paint veja o valor real.
  useSyncExternalStore(subscribeFeatureFlags, snapshot, snapshot);
  useEffect(() => {
    initFeatureFlags().finally(() => setIsLoading(false));
  }, []);
  const isEnabled = (feature: FeatureFlagName) => isFeatureEnabled(feature);
  return (
    <FeatureFlagsContext.Provider value={{ isEnabled, isLoading }}>
      {children}
    </FeatureFlagsContext.Provider>
  );
};
export const useFeatureFlags = () => {
  const ctx = useContext(FeatureFlagsContext);
  if (!ctx) throw new Error("useFeatureFlags must be used within FeatureFlagsProvider");
  return ctx;
};
export const useFeature = (feature: FeatureFlagName) => {
  const { isEnabled, isLoading } = useFeatureFlags();
  return { enabled: isEnabled(feature), isLoading };
};
