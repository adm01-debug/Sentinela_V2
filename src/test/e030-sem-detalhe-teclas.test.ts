import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

const raiz = resolve(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

describe("E030/D16 - a tela de detalhe de digitacao nao existe mais", () => {
  it("pagina, hook e teste foram retirados", () => {
    expect(existsSync(resolve(raiz, "src/pages/admin/KeystrokeDetailsPage.tsx"))).toBe(false);
    expect(existsSync(resolve(raiz, "src/hooks/useKeystrokeDetailsPage.ts"))).toBe(false);
    expect(existsSync(resolve(raiz, "src/test/keystroke-details.test.tsx"))).toBe(false);
  });

  it("a rota antiga leva para /activities e o item saiu do menu", () => {
    expect(ler("src/routes/AppRoutes.tsx")).toContain(
      '<Route path="/admin/keystrokes" element={<Navigate to="/activities" replace />} />'
    );
    expect(ler("src/components/AppSidebar.tsx")).not.toContain('"/admin/keystrokes"');
    expect(ler("src/constants/route-names.ts")).not.toContain('"/admin/keystrokes"');
  });

  it("os manuais deixam claro que so a contagem e guardada", () => {
    expect(ler("docs/FUNCIONALIDADES_COMPLETAS.md")).not.toContain("keystroke_details");
    expect(ler("docs/FUNCIONALIDADES_COMPLETAS.md")).toContain("nunca o conte?do digitado");
    const auditoria = ler("docs/AUDITORIA_FUNCIONALIDADES.md");
    expect(auditoria).toMatch(/\| 5\.2 \|.*Tela retirada \(E030\)/);
    expect(auditoria).toContain("mantida na exclus");
  });

  it("a tabela keystroke_details continua na exclusao LGPD", () => {
    expect(ler("src/hooks/useDeleteSubjectData.ts")).toContain(
      'keystroke_details: "Detalhes de teclas"'
    );
  });
});
