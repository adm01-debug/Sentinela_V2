/**
 * Plano de expurgo por politica de retencao (LGPD).
 *
 * Por que existe: `data_retention_policies` aceita seis `data_type`
 * (`recordings`, `screenshots`, `keystrokes`, `activity_logs`, `violations`,
 * `file_transfers`), mas apenas dois tinham efeito em producao —
 * `upload-recording-chunk` calculava `expires_at` das gravacoes e
 * `expire-recordings` apagava `file_transfers`. Os outros QUATRO ficavam
 * guardados sem job nenhum: `screen_captures`, `keystroke_logs`, `activities` e
 * `security_violations` cresciam sem limite e a politica cadastrada pelo admin
 * nao descartava nada. A propria UI admitia isso
 * (`src/hooks/useRetentionPoliciesPage.ts:14-16`).
 *
 * Tudo aqui e funcao pura: o plano de expurgo e calculado e testado sem banco
 * (ver retention_test.ts). Deletar dado e irreversivel — a decisao de O QUE
 * apagar nao pode depender de um teste de integracao que ninguem roda.
 */

export type RetentionDataType =
  "recordings" | "screenshots" | "keystrokes" | "activity_logs" | "violations" | "file_transfers";

export interface RetentionPolicyRow {
  company_id: string | null;
  data_type: string;
  retention_days: number | null;
  is_active: boolean | null;
}

export interface PurgeTarget {
  table: string;
  /** Coluna de tempo que define a idade do registro. */
  timeColumn: string;
  /** `false` quando a tabela nao tem `company_id`: so politica global se aplica. */
  companyScoped: boolean;
  /** Quem ja expurga este tipo hoje; vazio significa "este enforcer". */
  ownedBy?: string;
  nota?: string;
}

/**
 * Mapa tipo -> tabela. Conferido coluna a coluna em
 * `src/integrations/supabase/types.ts`: o nome da tabela de screenshots e
 * `screen_captures` (nao `screenshots`) e `activities` NAO tem `company_id`.
 */
export const PURGE_TARGETS: Record<RetentionDataType, PurgeTarget> = {
  recordings: {
    table: "recording_sessions",
    timeColumn: "started_at",
    companyScoped: true,
    ownedBy: "expire-recordings",
    nota: "expire-recordings ja encerra sessao parada e apaga o objeto no storage; expurgar aqui em paralelo deixaria arquivo orfao no bucket.",
  },
  file_transfers: {
    table: "file_transfers",
    timeColumn: "occurred_at",
    companyScoped: true,
    ownedBy: "expire-recordings",
    nota: "ja expurgado por expire-recordings desde a #275; dois donos para a mesma tabela so confunde o diagnostico.",
  },
  screenshots: { table: "screen_captures", timeColumn: "captured_at", companyScoped: true },
  keystrokes: { table: "keystroke_logs", timeColumn: "recorded_at", companyScoped: true },
  activity_logs: {
    table: "activities",
    timeColumn: "created_at",
    companyScoped: false,
    nota: "activities e VIEW auto-atualizavel (nao tabela) e nao tem company_id: so a politica global se aplica, e o DELETE passa pela view. Nao tente criar indice nela (SQLSTATE 42809).",
  },
  violations: { table: "security_violations", timeColumn: "created_at", companyScoped: true },
};

/** Tipos que ESTE enforcer executa. */
export const ENFORCED_TYPES: RetentionDataType[] = (
  Object.keys(PURGE_TARGETS) as RetentionDataType[]
).filter((t) => !PURGE_TARGETS[t].ownedBy);

export interface PlannedPurge {
  dataType: RetentionDataType;
  table: string;
  timeColumn: string;
  /** `null` = politica global. */
  companyId: string | null;
  /**
   * Empresas que a politica global NAO alcanca, porque tem politica propria.
   *
   * Sem isso a global apagaria dado de uma empresa cuja politica e mais longa:
   * global de 30 dias contra politica de 365 da empresa resultaria em expurgo
   * aos 30. So e preenchido na entrada global.
   */
  excludeCompanyIds: string[];
  retentionDays: number;
  cutoff: string;
}

export interface SkippedPurge {
  dataType: RetentionDataType;
  motivo: string;
}

const isEnforced = (t: string): t is RetentionDataType => (ENFORCED_TYPES as string[]).includes(t);

export function cutoffISO(days: number, nowMs: number): string {
  return new Date(nowMs - days * 86_400_000).toISOString();
}

/**
 * Converte as politicas ativas no plano de expurgo.
 *
 * Regras, iguais as da UI (`resolveEffectiveRetention`) e das edges:
 *  - politica da empresa vence a global para aquela empresa;
 *  - a global vale para as demais empresas;
 *  - **sem politica nao ha expurgo**: nenhum padrao embutido apaga dado. Dado
 *    apagado nao volta, entao o silencio tem de significar "nao apague", nunca
 *    "use 30 dias";
 *  - `retention_days <= 0` e descartado: zerar retencao por engano apagaria
 *    tudo, inclusive o registro gravado no mesmo instante.
 */
export function planPurges(
  policies: RetentionPolicyRow[],
  nowMs: number
): { planned: PlannedPurge[]; skipped: SkippedPurge[] } {
  const planned: PlannedPurge[] = [];
  const skipped: SkippedPurge[] = [];

  const ativas = policies.filter(
    (p) =>
      p.is_active === true &&
      typeof p.retention_days === "number" &&
      (p.retention_days as number) > 0
  );

  for (const dataType of ENFORCED_TYPES) {
    const target = PURGE_TARGETS[dataType];
    const doTipo = ativas.filter((p) => p.data_type === dataType);

    if (doTipo.length === 0) {
      skipped.push({ dataType, motivo: "sem politica ativa: nada e descartado" });
      continue;
    }

    const global = doTipo.find((p) => p.company_id === null);
    const porEmpresa = target.companyScoped ? doTipo.filter((p) => p.company_id !== null) : [];

    // `activities` nao tem company_id: politica por empresa nao tem como ser
    // aplicada, e sem global nao ha expurgo.
    if (!target.companyScoped && !global) {
      skipped.push({
        dataType,
        motivo: `${target.table} aceita apenas politica global e nao ha uma ativa`,
      });
      continue;
    }

    for (const p of porEmpresa) {
      planned.push({
        dataType,
        table: target.table,
        timeColumn: target.timeColumn,
        companyId: p.company_id,
        excludeCompanyIds: [],
        retentionDays: p.retention_days as number,
        cutoff: cutoffISO(p.retention_days as number, nowMs),
      });
    }

    if (global) {
      planned.push({
        dataType,
        table: target.table,
        timeColumn: target.timeColumn,
        companyId: null,
        // A empresa com politica propria sai do alcance da global.
        excludeCompanyIds: porEmpresa
          .map((p) => p.company_id)
          .filter((id): id is string => typeof id === "string"),
        retentionDays: global.retention_days as number,
        cutoff: cutoffISO(global.retention_days as number, nowMs),
      });
    }
  }

  for (const p of policies) {
    if (!isEnforced(p.data_type) && PURGE_TARGETS[p.data_type as RetentionDataType]) {
      const t = PURGE_TARGETS[p.data_type as RetentionDataType];
      skipped.push({
        dataType: p.data_type as RetentionDataType,
        motivo: `expurgado por ${t.ownedBy}, nao por este job`,
      });
    }
  }

  return { planned, skipped: dedupeSkipped(skipped) };
}

function dedupeSkipped(items: SkippedPurge[]): SkippedPurge[] {
  const vistos = new Set<string>();
  return items.filter((s) => {
    const k = `${s.dataType}|${s.motivo}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

/**
 * Ordem estavel de execucao: por tipo, politicas de empresa antes da global.
 *
 * A ordem nao muda o resultado (a global exclui as empresas com politica
 * propria via `excludeCompanyIds`), mas deixa o log de execucao legivel e o
 * teste deterministico.
 */
export function orderPlan(planned: PlannedPurge[]): PlannedPurge[] {
  return [...planned].sort((a, b) => {
    if (a.dataType !== b.dataType) return a.dataType.localeCompare(b.dataType);
    if (a.companyId === null) return 1;
    if (b.companyId === null) return -1;
    return a.companyId.localeCompare(b.companyId);
  });
}
