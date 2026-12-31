import { flagsPadrao } from "./catalogo";
import { supabase } from "@/integrations/supabase/client";

/**
 * Padroes vem do catalogo unico (./catalogo.ts). Sao apenas o valor inicial
 * enquanto o banco nao responde - qualquer flag criada em /admin/feature-flags
 * vale pelo nome que tem na tabela, mesmo que nao esteja no catalogo.
 *
 * As chaves vao em snake_case porque e assim que `normalizeFlagName` (a mesma
 * regra do painel) as indexa. Com camelCase o lookup nunca casava e toda flag
 * caia no default `false` do `?? false`.
 */
const defaultFlags = flagsPadrao;

export type FeatureFlagName = string;
type FeatureFlagMap = Record<FeatureFlagName, boolean>;

/**
 * Normaliza o nome da flag igual ao painel (/admin/feature-flags).
 *
 * O painel grava o nome normalizado; sem a mesma regra aqui, uma flag chamada
 * "Export PDF" no banco nunca casaria com o `useFeature("export pdf")` da tela.
 */
export const normalizeFlagName = (input: string): string =>
  input
    // camelCase -> snake_case ANTES de minusculizar: sem isso `new_dashboard` e
    // `newDashboard` viravam chaves diferentes e a flag camelCase nunca casava.
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50);

const initialFlags: FeatureFlagMap = { ...defaultFlags };
let flags: FeatureFlagMap = { ...initialFlags };
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

/**
 * Carrega as flags da tabela `feature_flags`. Antes isto era um no-op e o painel
 * /admin/feature-flags gravava no banco sem efeito nenhum em runtime: o app
 * ficava sempre com os defaults hardcoded. Falha de leitura mantem os defaults.
 *
 * Qualquer nome vindo do banco entra no mapa: antes so as 6 chaves conhecidas
 * eram aceitas (`if (row.name in next)`) e uma flag criada no painel era
 * descartada em silencio.
 */
/**
 * Carrega as flags da empresa do usuario, com a linha da empresa vencendo a
 * global (company_id NULL). Antes a consulta trazia as linhas de todas as
 * empresas e a ultima lida vencia -- uma flag desligada numa empresa podia
 * desligar o app de outra.
 */
export const initFeatureFlags = async (companyId?: string | null): Promise<void> => {
  try {
    const consulta = companyId
      ? supabase
          .from("feature_flags")
          .select("name, enabled, company_id")
          .or(`company_id.is.null,company_id.eq.${companyId}`)
      : supabase.from("feature_flags").select("name, enabled, company_id");
    const { data, error } = await Promise.race([
      consulta,
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
    ]);
    if (error || !data) return;
    const linhas = data as { name: string; enabled: boolean; company_id?: string | null }[];
    const globais = new Map<string, boolean>();
    const daEmpresa = new Map<string, boolean>();
    for (const row of linhas) {
      const chave = normalizeFlagName(row.name);
      if (row.company_id === null || row.company_id === undefined) globais.set(chave, row.enabled);
      else if (!companyId || row.company_id === companyId) daEmpresa.set(chave, row.enabled);
    }
    const next: FeatureFlagMap = { ...flags };
    for (const [chave, valor] of globais) next[chave] = valor;
    for (const [chave, valor] of daEmpresa) next[chave] = valor;
    flags = next;
    notify();
  } catch {
    // sem rede/RLS: mantem os defaults
  }
};

/** Leitura de flag. Nome desconhecido => desligada (comportamento conservador). */
export const isFeatureEnabled = (feature: FeatureFlagName): boolean =>
  flags[normalizeFlagName(feature)] ?? false;

export const getFeatureFlags = (): FeatureFlagMap => ({ ...flags });

export const setFeatureFlag = (feature: FeatureFlagName, enabled: boolean): void => {
  flags[normalizeFlagName(feature)] = enabled;
  notify();
};

export const subscribeFeatureFlags = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Usado nos testes e ao trocar de sessao/empresa, para voltar ao estado inicial. */
export const resetFeatureFlags = (): void => {
  flags = { ...initialFlags };
  notify();
};
