import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi, beforeEach } from "vitest";

const RAIZ = join(process.cwd(), "src");
const ARQUIVOS = [
  "hooks/useCoachingNudges.ts",
  "hooks/useEmpresaDoUsuario.ts",
  "hooks/useIntegrationMining.ts",
];

function ler(rel: string) {
  return readFileSync(join(RAIZ, rel), "utf8");
}

function todosOsArquivos(dir: string, saida: string[] = []): string[] {
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) todosOsArquivos(caminho, saida);
    else if (/\.(ts|tsx)$/.test(nome) && !/src[\\/]test[\\/]/.test(caminho)) saida.push(caminho);
  }
  return saida;
}

describe("E021 - empresa do usuario vem de user_companies", () => {
  beforeEach(() => vi.clearAllMocks());

  it("nenhum hook de coaching/mineracao le profiles.company_id", () => {
    for (const rel of ARQUIVOS) {
      expect(ler(rel)).not.toMatch(/from\("profiles"\)/);
    }
  });

  it("nenhum arquivo do src consulta profiles com company_id", () => {
    const suspeitos = todosOsArquivos(RAIZ).filter((c) => {
      const t = readFileSync(c, "utf8");
      if (!/from\("profiles"\)/.test(t)) return false;
      const trecho = t.slice(Math.max(0, t.indexOf('from("profiles")') - 200));
      return /company_id/.test(trecho.slice(0, 400));
    });
    expect(suspeitos).toEqual([]);
  });

  it("useEmpresaDoUsuario existe uma unica vez e le user_companies", () => {
    const definicoes = todosOsArquivos(RAIZ).filter((c) =>
      /export function useEmpresaDoUsuario/.test(readFileSync(c, "utf8"))
    );
    expect(definicoes).toHaveLength(1);
    const fonte = ler("hooks/useEmpresaDoUsuario.ts");
    expect(fonte).toMatch(/from\("user_companies"\)/);
    expect(fonte).toMatch(/company_id/);
  });
});
