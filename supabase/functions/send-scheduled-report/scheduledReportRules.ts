import { resolverTipo, type TipoCalculavel } from "../generate-report/reportRules.ts";

/**
 * Regras do envio de relatorio agendado.
 *
 * Nasceram de defeitos reais na execucao:
 *
 * - So `violations` e `productivity` tinham ramo. `activity`, `summary` e
 *   `custom` — metade dos tipos oferecidos pelo formulario — caíam no
 *   `default` e o relatorio saía com `{ message: "Report generated" }` e
 *   `status: success` no histórico. O usuario via "gerado" com zero dado.
 * - Toda execucao era marcada `success`, inclusive quando a consulta ao banco
 *   falhava: `const { data } = await ...` descartava o erro e `data` nulo
 *   virava lista vazia.
 * - `last_run_at` era atualizado mesmo quando o envio falhava, e `next_run_at`
 *   nunca era recalculado — nenhum agendamento real acontecia.
 * - A edge exigia JWT de usuario. O pg_cron chama com a anon key e nao tem
 *   usuario, entao o agendamento nunca disparava: so o botao "executar agora"
 *   funcionava.
 * - Os `recipients` cadastrados no formulario nunca eram lidos: nada era
 *   enviado, o relatorio so voltava no corpo da resposta do botao.
 */

export type Janela = "24h" | "7d" | "30d";

export const JANELAS: readonly Janela[] = ["24h", "7d", "30d"];

const DIAS: Record<Janela, number> = { "24h": 1, "7d": 7, "30d": 30 };

/**
 * Janela do relatorio. `filters.period_days` (ou `period`) escolhe entre 1, 7
 * e 30 dias; ausente ou invalido mantem o comportamento anterior (24h).
 */
export function janelaDoRelatorio(filters: unknown): { janela: Janela; inicio: Date } {
  const f = (filters && typeof filters === "object" ? filters : {}) as Record<string, unknown>;
  const dias = Number(f.period_days ?? f.period ?? 1);
  const janela: Janela = dias >= 30 ? "30d" : dias >= 7 ? "7d" : "24h";
  return { janela, inicio: new Date(Date.now() - DIAS[janela] * 24 * 60 * 60 * 1000) };
}

/** Tipo do relatorio traduzido para um calculo que existe. */
export function tipoDoRelatorio(reportType: unknown): TipoCalculavel | null {
  return resolverTipo(reportType);
}

export interface Contagem {
  total: number;
  porSeveridade: Record<string, number>;
  porStatus: Record<string, number>;
}

/** Resumo de violacoes: total e distribuicao por severidade e status. */
export function resumoDeViolacoes(linhas: ReadonlyArray<Record<string, unknown>>): Contagem {
  const porSeveridade: Record<string, number> = {};
  const porStatus: Record<string, number> = {};
  for (const l of linhas) {
    const sev = texto(l.severity) || "desconhecida";
    const st = texto(l.status) || "desconhecido";
    porSeveridade[sev] = (porSeveridade[sev] ?? 0) + 1;
    porStatus[st] = (porStatus[st] ?? 0) + 1;
  }
  return { total: linhas.length, porSeveridade, porStatus };
}

export interface ResumoProdutividade {
  colaboradores: number;
  produtivo_segundos: number;
  improvutivo_segundos: number;
  neutro_segundos: number;
  /** Produtivo / (produtivo + improvutivo), 0-100; `null` sem base. */
  taxa_produtiva: number | null;
}

/** Resumo de produtividade a partir das linhas de `productivity_logs`. */
export function resumoDeProdutividade(
  linhas: ReadonlyArray<Record<string, unknown>>
): ResumoProdutividade {
  const nomes = new Set<string>();
  let produtivo = 0;
  let improvutivo = 0;
  let neutro = 0;
  for (const l of linhas) {
    const nome = texto(l.employee_name);
    if (nome) nomes.add(nome.toLowerCase());
    produtivo += segundos(l.productive_time_seconds);
    improvutivo += segundos(l.unproductive_time_seconds);
    neutro += segundos(l.neutral_time_seconds);
  }
  const base = produtivo + improvutivo;
  return {
    colaboradores: nomes.size,
    produtivo_segundos: produtivo,
    improvutivo_segundos: improvutivo,
    neutro_segundos: neutro,
    taxa_produtiva: base > 0 ? Math.min(100, Math.round((produtivo / base) * 1000) / 10) : null,
  };
}

export interface ResumoAtividade {
  colaboradores: number;
  amostras: number;
  teclas: number;
  ativo_segundos: number;
  ocioso_segundos: number;
}

/** Resumo de atividade (teclado): quem apareceu, quanto tempo, quantas teclas. */
export function resumoDeAtividade(linhas: ReadonlyArray<Record<string, unknown>>): ResumoAtividade {
  const nomes = new Set<string>();
  let teclas = 0;
  let ativo = 0;
  let ocioso = 0;
  for (const l of linhas) {
    const nome = texto(l.employee_name);
    if (nome) nomes.add(nome.toLowerCase());
    teclas += segundos(l.keystrokes_count);
    ativo += segundos(l.active_time_seconds);
    ocioso += segundos(l.idle_time_seconds);
  }
  return {
    colaboradores: nomes.size,
    amostras: linhas.length,
    teclas,
    ativo_segundos: ativo,
    ocioso_segundos: ocioso,
  };
}

export interface ResumoExecutivo {
  violacoes: Contagem;
  produtividade: ResumoProdutividade;
  atividade: ResumoAtividade;
  /** Uma linha de leitura para o corpo do e-mail. */
  destaques: string[];
}

/** Monta o resumo executivo a partir das tres fontes (qualquer uma pode faltar). */
export function resumoExecutivo(fontes: {
  violacoes?: ReadonlyArray<Record<string, unknown>>;
  produtividade?: ReadonlyArray<Record<string, unknown>>;
  atividade?: ReadonlyArray<Record<string, unknown>>;
}): ResumoExecutivo {
  const violacoes = resumoDeViolacoes(fontes.violacoes ?? []);
  const produtividade = resumoDeProdutividade(fontes.produtividade ?? []);
  const atividade = resumoDeAtividade(fontes.atividade ?? []);

  const destaques: string[] = [];
  const criticas = violacoes.porSeveridade["critical"] ?? 0;
  if (violacoes.total === 0) destaques.push("Nenhuma violacao no periodo.");
  else {
    destaques.push(
      `${violacoes.total} violacao(oes)` + (criticas > 0 ? `, ${criticas} critica(s)` : "")
    );
  }
  if (produtividade.taxa_produtiva !== null) {
    destaques.push(`Taxa produtiva: ${produtividade.taxa_produtiva}%`);
  }
  destaques.push(
    `${atividade.colaboradores} colaborador(es) com atividade, ${atividade.teclas} tecla(s)`
  );
  return { violacoes, produtividade, atividade, destaques };
}

/** Proximo horario de execucao a partir do `schedule` (`daily`/`weekly`/`monthly`). */
export function proximaExecucao(
  schedule: string | null | undefined,
  filters: unknown,
  agora: Date = new Date()
): Date | null {
  const tipo = texto(schedule).toLowerCase();
  if (tipo !== "daily" && tipo !== "weekly" && tipo !== "monthly") return null;

  const f = (filters && typeof filters === "object" ? filters : {}) as Record<string, unknown>;
  const horario = texto(f.schedule_time) || "08:00";
  const [hBruto, mBruto] = horario.split(":");
  const hora = Math.min(23, Math.max(0, Number(hBruto) || 0));
  const minuto = Math.min(59, Math.max(0, Number(mBruto) || 0));
  const diaSemana = Number(f.schedule_day);
  const diaMes = Number(f.schedule_day);

  const proximo = new Date(agora.getTime());
  proximo.setSeconds(0, 0);
  proximo.setHours(hora, minuto, 0, 0);

  if (tipo === "daily") {
    if (proximo <= agora) proximo.setDate(proximo.getDate() + 1);
    return proximo;
  }
  if (tipo === "weekly") {
    // 0 = domingo no `Date.getDay()`; o formulario usa 1-7 (segunda-domingo).
    const alvo = Number.isFinite(diaSemana) && diaSemana >= 1 && diaSemana <= 7 ? diaSemana % 7 : 1;
    const delta = (alvo - proximo.getDay() + 7) % 7;
    proximo.setDate(proximo.getDate() + delta);
    if (proximo <= agora) proximo.setDate(proximo.getDate() + 7);
    return proximo;
  }
  const alvo = Number.isFinite(diaMes) && diaMes >= 1 && diaMes <= 31 ? diaMes : 1;
  proximo.setDate(alvo);
  if (proximo <= agora) {
    proximo.setMonth(proximo.getMonth() + 1);
    proximo.setDate(alvo);
  }
  return proximo;
}

/** Quais `recipients` sao e-mail aceitavel para o provedor. */
export function destinatariosValidos(valor: unknown): string[] {
  const lista = Array.isArray(valor) ? valor : typeof valor === "string" ? [valor] : [];
  const vistos = new Set<string>();
  const saida: string[] = [];
  for (const item of lista) {
    const email = texto(item).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) continue;
    if (vistos.has(email)) continue;
    vistos.add(email);
    saida.push(email);
    if (saida.length >= 50) break;
  }
  return saida;
}

/** Assunto do e-mail: nome do relatorio + periodo, sem quebra de linha. */
export function assuntoDoRelatorio(nome: unknown, janela: Janela): string {
  const titulo =
    texto(nome)
      .replace(/[\r\n]+/g, " ")
      .slice(0, 120) || "Relatorio";
  return `[Sentinela] ${titulo} - ultimos ${janela}`;
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function segundos(valor: unknown): number {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}
