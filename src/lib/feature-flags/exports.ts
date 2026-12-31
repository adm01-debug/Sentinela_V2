// Barrel publico do modulo de flags. Mantenha em sincronia com ./index: antes
// `subscribeFeatureFlags` e `normalizeFlagName` ficavam de fora, entao quem
// importava daqui nao conseguia reagir a mudanca de flag.
export {
  initFeatureFlags,
  isFeatureEnabled,
  getFeatureFlags,
  setFeatureFlag,
  subscribeFeatureFlags,
  resetFeatureFlags,
  normalizeFlagName,
  type FeatureFlagName,
} from "./index";
export { FeatureFlagsProvider, useFeatureFlags, useFeature } from "./provider";
export { CATALOGO_DE_FLAGS, efeitoDaFlag, flagsPadrao } from "./catalogo";
export type { FlagDoCatalogo } from "./catalogo";
