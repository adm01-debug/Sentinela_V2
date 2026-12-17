/**
 * Regras do resumo de atividade.
 *
 * Dois defeitos corrigidos aqui, os dois invisiveis porque o painel carrega
 * sem erro:
 *
 * 1. `employeeId` era comparado com `keystroke_logs.employee_name`. A tabela
 *    NAO tem `employee_id` (conferido em information_schema no banco de
 *    producao) e o front passa o nome pelo mesmo campo (`useActivities.ts`
 *    mapeia `employeeId: row.employee_name`). Filtrar por UUID devolvia zero
 *    linha e o painel mostrava "nenhuma atividade".
 * 2. `security_violations` nao recebia filtro de funcionario nenhum, entao o
 *    card "violacoes" de um funcionario contava as de todo mundo.
 * 3. `topApplications` calculava a porcentagem sobre TODAS as linhas, mas
 *    `app_name` pode vir nulo; essas linhas entravam no denominador e a soma
 *    das porcentagens dos apps nunca fechava 100%.
 */

export interface KeystrokeLike {
  employee_name: string;
  app_name: string | null;
  active_time_seconds: number | null;
  idle_time_seconds: number | null;
  recorded_at: string | null;
  created_at: string;
}

/**
 * Nome do funcionario a filtrar. O campo se chama `employeeId` por heranca da
 * API, mas carrega o nome: UUID descartado aqui evita a consulta que nunca
 * casaria (o resto do sistema nao usa id nesta tabela).
 */
export function nomeParaFiltrar(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const limpo = valor.trim();
  if (!limpo) return null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(limpo)) return null;
  return limpo;
}

/** Horas de periodo aceitas; qualquer outro valor cai em 24h. */
export function horasDoPeriodo(period: unknown): number {
  if (period === "week") return 168;
  if (period === "month") return 720;
  return 24;
}

export function contarAplicativos(linhas: KeystrokeLike[]): {
  nome: string;
  count: number;
  percentage: number;
}[] {
  const contagem: Record<string, number> = {};
  let comApp = 0;
  for (const linha of linhas) {
    const app = linha.app_name;
    if (!app) continue;
    comApp += 1;
    contagem[app] = (contagem[app] ?? 0) + 1;
  }
  return Object.entries(contagem)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([nome, count]) => ({
      nome,
      count,
      percentage: comApp > 0 ? Math.round((count / comApp) * 100) : 0,
    }));
}

/** Tempo ativo sobre o total. Sem tempo registrado nao existe nota. */
export function pontuacaoDeProdutividade(linhas: KeystrokeLike[]): number {
  let ativo = 0;
  let ocioso = 0;
  for (const linha of linhas) {
    ativo += linha.active_time_seconds ?? 0;
    ocioso += linha.idle_time_seconds ?? 0;
  }
  const total = ativo + ocioso;
  if (total <= 0) return 0;
  const nota = Math.round((ativo / total) * 100);
  return Math.max(0, Math.min(100, nota));
}

export function distribuicaoPorHora(
  linhas: KeystrokeLike[],
  horaDe: (iso: string | null) => number | null
): { porHora: Record<number, number>; distribuicao: { hour: number; count: number }[] } {
  const porHora: Record<number, number> = {};
  for (const linha of linhas) {
    const hora = horaDe(linha.recorded_at ?? linha.created_at);
    if (hora === null || hora < 0 || hora > 23) continue;
    porHora[hora] = (porHora[hora] ?? 0) + 1;
  }
  const distribuicao = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    count: porHora[hour] ?? 0,
  }));
  return { porHora, distribuicao };
}

export function picoDeHoras(porHora: Record<number, number>): { hour: number; count: number }[] {
  return Object.entries(porHora)
    .map(([hour, count]) => ({ hour: Number(hour), count }))
    .sort((a, b) => b.count - a.count || a.hour - b.hour)
    .slice(0, 3);
}

export function contarPorSeveridade(
  violacoes: Array<{ severity?: string | null }>
): Record<string, number> {
  const porSeveridade: Record<string, number> = {};
  for (const v of violacoes) {
    const sev = (v.severity ?? "unknown").trim() || "unknown";
    porSeveridade[sev] = (porSeveridade[sev] ?? 0) + 1;
  }
  return porSeveridade;
}
