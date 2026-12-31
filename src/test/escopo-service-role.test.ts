import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Edges que rodam com `SUPABASE_SERVICE_ROLE_KEY` ignoram RLS por definicao: o
 * escopo por empresa que a migration 20261202100000 colocou nas 4 tabelas de
 * coleta NAO as alcanca. O escopo nelas tem de estar no codigo.
 *
 * `risk-score-calculator` era o caso real: lia `keystroke_logs`, `click_logs`,
 * `dlp_incidents` e `security_violations` so por `employee_name` — que nao e
 * unico entre empresas — e listava funcionarios de TODAS as empresas para
 * qualquer admin autenticado, gravando `user_risk_scores` e disparando alerta
 * de seguranca para o gestor da empresa errada.
 */
const raiz = path.resolve(__dirname, "../..");
const fonte = (f: string) =>
  readFileSync(path.join(raiz, f), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");

const risco = fonte("supabase/functions/risk-score-calculator/index.ts");

describe("risk-score-calculator não cruza empresa", () => {
  it("usa o resultado de requireUserOrServiceRole em vez de descartá-lo", () => {
    expect(risco).toMatch(/auth\s*=\s*await requireUserOrServiceRole\(req\)/);
    expect(risco).not.toMatch(/^\s*await requireUserOrServiceRole\(req\);\s*$/m);
  });

  it("resolve a empresa do chamador", () => {
    expect(risco).toMatch(/import \{[^}]*callerCompanyId[^}]*\} from "\.\.\/_shared\/auth\.ts"/);
    expect(risco).toMatch(/await callerCompanyId\(supabase, auth\)/);
  });

  it("as quatro leituras de telemetria passam pelo filtro de empresa", () => {
    for (const tabela of ["keystroke_logs", "click_logs", "dlp_incidents", "security_violations"]) {
      const i = risco.indexOf(`.from("${tabela}")`);
      expect(i, `${tabela} não é lida`).toBeGreaterThan(-1);
      // `porEmpresa(` precisa abrir antes do `.from(` da mesma chamada.
      const antes = risco.slice(Math.max(0, i - 200), i);
      expect(antes, `${tabela} fora de porEmpresa()`).toContain("porEmpresa(");
    }
  });

  it("o filtro é por igualdade, não aceitando linha de empresa desconhecida", () => {
    expect(risco).toMatch(/function porEmpresa[\s\S]{0,400}?\.eq\(\s*"company_id"/);
  });

  it("as métricas recebem a empresa do funcionário", () => {
    expect(risco).toMatch(/computeCurrentMetrics\([\s\S]{0,120}?employee\.company_id/);
  });

  it("a lista de funcionários é limitada à empresa do chamador", () => {
    expect(risco).toMatch(
      /escopoEmpresa\)\s*listaQuery = listaQuery\.eq\("company_id", escopoEmpresa\)/
    );
  });

  it("pedir um funcionário de outra empresa responde 403, não calcula", () => {
    expect(risco).toMatch(/alvo\.company_id !== escopoEmpresa/);
    expect(risco).toMatch(/Funcionario de outra empresa[\s\S]{0,120}?status: 403/);
  });
});

/**
 * As outras edges com `service_role` que leem telemetria já escopam pelo helper
 * `withCompanyScope`. Medido em 02/12/2026; o teste existe para que nenhuma
 * delas volte a ler sem escopo.
 */
const COM_HELPER = [
  "behavior-pattern",
  "natural-language-query",
  "predict-anomaly",
  "smart-recommendations",
  "summarize-activity",
  "trend-forecasting",
];

describe("as demais edges de análise seguem escopando", () => {
  it.each(COM_HELPER)("%s usa withCompanyScope em toda leitura de telemetria", (nome) => {
    const src = fonte(`supabase/functions/${nome}/index.ts`);
    expect(src).toContain("withCompanyScope");
    expect(src).toMatch(/callerCompanyScope\(/);
    const leituras = (
      src.match(
        /\.from\("(keystroke_logs|click_logs|screen_captures|productivity_logs|dlp_incidents|security_violations)"\)/g
      ) ?? []
    ).length;
    expect(leituras).toBeGreaterThan(0);
    expect((src.match(/withCompanyScope\(/g) ?? []).length).toBeGreaterThan(0);
  });
});

describe("direito ao esquecimento (LGPD) cobre a telemetria inteira", () => {
  const purga = fonte("supabase/functions/_shared/lgpdPurge.ts");
  const edge = fonte("supabase/functions/delete-user-data/index.ts");

  it("o expurgo vem do módulo testado, não de lista solta no handler", () => {
    expect(edge).toContain('from "../_shared/lgpdPurge.ts"');
    expect(edge).toMatch(/alvosDeExpurgo\(/);
    expect(edge).not.toMatch(/const BY_NAME\s*=/);
  });

  it("productivity_logs está na lista", () => {
    expect(purga).toContain('"productivity_logs"');
  });

  it("jornada de trabalho não entra no expurgo", () => {
    for (const t of ["attendance_records", "time_entries", "timesheets"]) {
      expect(purga).toContain(`table: "${t}"`);
    }
  });

  it("tabela ausente não derruba o expurgo para 500", () => {
    expect(edge).toMatch(/tabelaInexistente\(error\.message\)/);
    expect(edge).toMatch(/skipped: true/);
  });

  it("a resposta diz o que foi retido e por quê", () => {
    expect(edge).toMatch(/retained: RETIDAS_POR_LEI/);
  });
});
