/**
 * Catalogo unico das flags com efeito no produto.
 *
 * O painel /admin/feature-flags dizia "Nenhuma tela do app le estas flags", e
 * nao era verdade para todas: as quatro do meio mudam telas. Aqui fica o nome
 * normalizado, o efeito em uma frase e o padrao usado quando o banco nao tem
 * linha. Flag criada no painel com nome fora desta lista continua valendo para
 * `useFeature`, mas aparece como "sem efeito declarado".
 */
export interface FlagDoCatalogo {
  nome: string;
  efeito: string;
  padrao: boolean;
}

export const CATALOGO_DE_FLAGS: readonly FlagDoCatalogo[] = [
  {
    nome: "export_pdf",
    efeito: "Libera a exportacao em PDF nas telas.",
    padrao: true,
  },
  {
    nome: "dark_mode",
    efeito: "Mostra o botao de tema (claro/escuro) no cabecalho.",
    padrao: true,
  },
  {
    nome: "real_time_updates",
    efeito: "Atualiza os paineis em tempo real pelo Supabase Realtime.",
    padrao: true,
  },
  {
    nome: "advanced_reports",
    efeito: "Libera os relatorios avancados das telas de monitoramento.",
    padrao: false,
  },
  {
    nome: "mobile_app",
    efeito: "Libera o acesso pelo aplicativo movel.",
    padrao: false,
  },
  {
    nome: "auto_suspend",
    efeito: "Permite que o playbook SOAR suspenda o acesso do funcionario automaticamente.",
    padrao: false,
  },
] as const;

/** Padroes usados enquanto o banco nao responde. */
export const flagsPadrao: Record<string, boolean> = Object.fromEntries(
  CATALOGO_DE_FLAGS.map((f) => [f.nome, f.padrao])
);

export function efeitoDaFlag(nome: string): string | null {
  const chave = nome
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50);
  return CATALOGO_DE_FLAGS.find((f) => f.nome === chave)?.efeito ?? null;
}
