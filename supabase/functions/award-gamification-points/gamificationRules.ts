/**
 * Regras de premiacao manual de pontos.
 *
 * Defeitos encontrados na execucao:
 *
 * - **Pontos perdidos por corrida.** O total era lido, somado na edge e
 *   regravado. Dois admins premiando ao mesmo tempo: o segundo gravava em cima
 *   do primeiro e os pontos do primeiro sumiam.
 * - **Erro de banco virava "funcionario inexistente"** (`{ data: employee }`
 *   sem `error`) — e, pior, erro na leitura de `employee_points` virava
 *   `baseTotal = 0`: o upsert **zerava** o total acumulado do colaborador.
 * - **Papel de super admin inexistente no enum.** A consulta filtrava
 *   `.in("role", ["admin"])`, entao a linha `super_admin` nunca aparecia e o
 *   super admin tomava 403 na empresa que supervisiona (ramo morto).
 * - **Funcionario sem `company_id` passava para qualquer admin** — o vinculo
 *   era checado so quando `employee.company_id` existia.
 * - **Data de atividade em UTC.** Entre 21h e meia-noite de Brasilia o
 *   `toISOString()` ja era o dia seguinte: a sequencia diaria contava errado.
 * - **Historico falhando respondia 500 com o ponto ja gravado.** O admin
 *   tentava de novo e o colaborador ganhava em dobro.
 */

export const MAX_PONTOS_POR_PREMIO = 100_000;
export const XP_POR_NIVEL = 500;
export const FUSO = "America/Sao_Paulo";

/** Data civil de Brasilia (YYYY-MM-DD), nao a data UTC. */
export function diaDeAtividade(agoraMs: number): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(new Date(agoraMs));
}

export interface ProgressoAtual {
  total_points: number | null;
  experience: number | null;
  level: number | null;
}

export interface ProgressoNovo {
  total_points: number;
  experience: number;
  level: number;
}

/**
 * Progresso depois do premio. `experience` guardado e sempre o resto da barra
 * (`0..499`); se um registro antigo tiver XP acumulado, ele e normalizado aqui
 * para o nivel nao inflar a cada premio.
 */
export function progressoDaPremiacao(atual: ProgressoAtual | null, pontos: number): ProgressoNovo {
  const total = Math.max(0, Math.trunc(atual?.total_points ?? 0)) + pontos;
  const xpAntigo = Math.max(0, Math.trunc(atual?.experience ?? 0));
  const nivelAntigo = Math.max(1, Math.trunc(atual?.level ?? 1));
  const xpTotal = xpAntigo + pontos;
  return {
    total_points: total,
    experience: xpTotal % XP_POR_NIVEL,
    level: nivelAntigo + Math.floor(xpTotal / XP_POR_NIVEL),
  };
}

/** Pontos aceitos: inteiro positivo dentro do teto. */
export function pontosValidos(valor: unknown): number | null {
  if (typeof valor !== "number" || !Number.isFinite(valor)) return null;
  const n = Math.trunc(valor);
  if (n !== valor || n < 1 || n > MAX_PONTOS_POR_PREMIO) return null;
  return n;
}

export type DecisaoDeEscopo = "ok" | "other_company" | "unscoped_employee";

/**
 * Vinculo empresa do chamador x empresa do funcionario. Escrita roda com
 * service_role, entao a RLS nao protege: o recorte tem de ser aqui.
 */
export function decisaoDeEscopo(entrada: {
  callerCompany: string | null;
  employeeCompany: string | null;
}): DecisaoDeEscopo {
  if (!entrada.employeeCompany) return "unscoped_employee";
  if (entrada.employeeCompany !== entrada.callerCompany) return "other_company";
  return "ok";
}

/**
 * Papeis de administracao que existem em `app_role` (o enum da producao tem
 * `admin` e `Admin`; `super_admin` NAO existe e vai no filtro de consulta
 * abortaria com 22P02 — licao da #341).
 */
export const PAPEIS_DE_ADMIN = ["admin", "Admin"] as const;

export function ehAdministrador(papeis: readonly string[]): boolean {
  return papeis.some((p) => (PAPEIS_DE_ADMIN as readonly string[]).includes(p));
}

/**
 * Resposta honesta da premiacao. Historico ausente nao invalida o premio: o
 * colaborador ja recebeu os pontos, entao **207** (nao 500) para o admin nao
 * repetir e dobrar.
 */
export function respostaDaPremiacao(entrada: {
  pontos: number;
  progresso: ProgressoNovo;
  historicoGravado: boolean;
  registrosAtualizados: number;
}): { status: number; body: Record<string, unknown> } {
  const body: Record<string, unknown> = {
    points_awarded: entrada.pontos,
    total_points: entrada.progresso.total_points,
    level: entrada.progresso.level,
    experience: entrada.progresso.experience,
    history_recorded: entrada.historicoGravado,
  };
  if (entrada.historicoGravado) return { status: 200, body: { ...body, success: true } };
  return {
    status: 207,
    body: { ...body, success: false, reasons: ["history_not_recorded"] },
  };
}
