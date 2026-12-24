import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = join(process.cwd());

function ler(rel: string): string {
  return readFileSync(join(raiz, rel), "utf-8");
}

const migration = ler("supabase/migrations/20261223180000_sentimento_colaboracao.sql");
const regras = ler("supabase/functions/_shared/sentiment.ts");
const hook = ler("src/hooks/useCollaborationSentiment.ts");
const pagina = ler("src/pages/admin/SentimentPage.tsx");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");

describe("sentimento de colaboracao - banco", () => {
  it("a funcao de pontuacao devolve NULL sem sinal, nunca 0", () => {
    expect(migration).toContain("CREATE OR REPLACE FUNCTION public.collaboration_event_score");
    expect(migration).toMatch(/IF NOT tem_sinal THEN\s+RETURN NULL;/);
  });

  it("prende a nota de um evento em -10..10", () => {
    expect(migration).toContain("GREATEST(-10, LEAST(10, nota))");
  });

  it("RPC por pessoa expoe cobertura e confiabilidade", () => {
    expect(migration).toContain("CREATE OR REPLACE FUNCTION public.collaboration_sentiment(");
    expect(migration).toContain("cobertura");
    expect(migration).toContain("confiavel");
    expect(migration).toMatch(/>= 0\.5/);
  });

  it("respeita a retencao: evento vencido nao entra em nenhuma media", () => {
    const ocorrencias = migration.split("make_interval(days => c.retention_days)").length - 1;
    expect(ocorrencias).toBe(2);
  });

  it("revoga de PUBLIC E de anon, senao anon herda o EXECUTE", () => {
    expect(migration).toContain(
      "REVOKE ALL ON FUNCTION public.collaboration_sentiment(uuid, date, date) FROM PUBLIC, anon, authenticated"
    );
    expect(migration).toContain(
      "GRANT EXECUTE ON FUNCTION public.collaboration_sentiment(uuid, date, date) TO authenticated, service_role"
    );
    expect(migration).toContain(
      "REVOKE ALL ON FUNCTION public.collaboration_sentiment_daily(uuid, date, date) FROM PUBLIC, anon, authenticated"
    );
    expect(migration).toContain(
      "REVOKE ALL ON FUNCTION public.collaboration_event_score(jsonb) FROM PUBLIC, anon, authenticated"
    );
  });

  it("toda RPC nova e SECURITY DEFINER com search_path fixo", () => {
    expect(migration).toContain("SECURITY DEFINER");
    expect(migration).toContain("SET search_path = public");
  });
});

describe("sentimento de colaboracao - regra pura", () => {
  it("a versao TypeScript compartilha a mesma escala e o mesmo corte de confianca", () => {
    expect(regras).toContain("Math.max(-10, Math.min(10, nota))");
    expect(regras).toContain("cobertura >= 0.5");
  });

  it("deixa explicito que nao ha analise de texto", () => {
    expect(regras).toMatch(/RECUSA qualquer payload/);
  });

  it("ausencia nao vira neutro", () => {
    expect(regras).toMatch(/if \(!temSinal\) return null;/);
  });
});

describe("sentimento de colaboracao - front", () => {
  it("o hook chama as duas RPCs e trata os numeros", () => {
    expect(hook).toContain('supabase.rpc("collaboration_sentiment"');
    expect(hook).toContain('supabase.rpc("collaboration_sentiment_daily"');
    expect(hook).toContain("numeroOuNulo");
  });

  it("o resumo conta apenas leituras confiaveis para tensao e critico", () => {
    expect(hook).toContain("const confiaveis = pessoas.filter((p) => p.confiavel);");
    expect(hook).toContain('confiaveis.filter((p) => p.tom === "tensionado")');
    expect(hook).toContain('confiaveis.filter((p) => p.tom === "critico")');
  });

  it("a tela cobre erro, carregando, sem empresa e vazio", () => {
    expect(pagina).toContain("ErrorEmptyState");
    expect(pagina).toContain("Carregando sentimento");
    expect(pagina).toContain("Sem empresa vinculada");
    expect(pagina).toContain("Nenhum sinal de sentimento no periodo");
  });

  it("a tela avisa quando nenhum colaborador tem leitura confiavel", () => {
    expect(pagina).toContain("confiaveis.length === 0");
    expect(pagina).toContain("Nenhum colaborador tem sinal em metade dos eventos");
  });

  it("a rota existe, esta protegida e aparece no menu", () => {
    expect(rotas).toContain('ADMIN_SENTIMENT: "/admin/sentiment"');
    expect(rotas).toContain("ROUTES.ADMIN_SENTIMENT");
    expect(appRoutes).toContain("const SentimentPage = lazy(");
    expect(appRoutes).toContain("path={ROUTES.ADMIN_SENTIMENT}");
    expect(appRoutes).toMatch(/ADMIN_SENTIMENT[\s\S]{0,200}<AdminGuard>/);
    expect(sidebar).toContain('path: "/admin/sentiment"');
  });

  it("os tipos das RPCs existem no cliente Supabase", () => {
    const tipos = ler("src/integrations/supabase/types.ts");
    expect(tipos).toContain("collaboration_sentiment: {");
    expect(tipos).toContain("collaboration_sentiment_daily: {");
  });
});
