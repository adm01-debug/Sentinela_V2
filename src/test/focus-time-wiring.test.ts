import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");

/**
 * Fiacao do focus time.
 *
 * O risco maior aqui e o de a tela existir e a metrica ser inventada. Os testes
 * travam: a derivacao vem de `keystroke_logs` (dado real ja coletado), o
 * isolamento por empresa e obrigatorio e nao ha coleta nova.
 */
describe("focus time - derivado da atividade ja coletada", () => {
  const migration = ler("supabase/migrations/20261203241000_focus_time.sql");
  const tipos = ler("src/integrations/supabase/types.ts");
  const hook = ler("src/hooks/useFocusTime.ts");
  const page = ler("src/pages/admin/FocusTimePage.tsx");
  const rota = ler("src/constants/routes.ts");
  const rotas = ler("src/routes/AppRoutes.tsx");
  const sidebar = ler("src/components/AppSidebar.tsx");

  it("deriva de keystroke_logs, nao cria coleta nova", () => {
    expect(migration).toContain("FROM public.keystroke_logs k");
    // Criar tabela de amostras aqui duplicaria o volume de dado pessoal.
    expect(migration).not.toMatch(/CREATE TABLE[^;]*keystroke/i);
  });

  it("isola por empresa e recusa quem nao pertence", () => {
    expect(migration).toContain("user_in_company(auth.uid(), v_company)");
    expect(migration).toContain("insufficient_privilege");
  });

  it("usa os limiares configurados por empresa com default", () => {
    expect(migration).toContain("COALESCE(f.focus_min_block_seconds, 900)");
    expect(migration).toContain("COALESCE(f.focus_min_break_seconds, 300)");
  });

  it("a pausa quebra o bloco", () => {
    expect(migration).toContain("> make_interval(secs => v_min_break)");
  });

  it("as funcoes e a tabela estao nos tipos", () => {
    for (const nome of ["focus_settings:"]) expect(tipos).toContain(nome);
    for (const rpc of ["focus_daily_summary:", "focus_blocks_for_day:", "focus_thresholds:"]) {
      expect(tipos).toContain(rpc);
    }
  });

  it("o hook chama as RPCs e nao calcula metrica no cliente", () => {
    expect(hook).toContain('rpc("focus_daily_summary"');
    expect(hook).toContain('rpc("focus_blocks_for_day"');
    expect(page).not.toMatch(/focus_seconds\s*=\s*\d/);
  });

  it("data local em vez de UTC", () => {
    // toISOString() corta em UTC: em UTC-3 o dia "hoje" viraria amanha.
    expect(hook).toContain("getTimezoneOffset()");
  });

  it("a tela esta roteada atras do AdminGuard e no menu", () => {
    expect(rota).toContain('ADMIN_FOCUS_TIME: "/admin/focus-time"');
    expect(rotas).toContain('import("@/pages/admin/FocusTimePage")');
    expect(rotas).toContain("ROUTES.ADMIN_FOCUS_TIME");
    expect(sidebar).toContain("ROUTES.ADMIN_FOCUS_TIME");
  });
});
