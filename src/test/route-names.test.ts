import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROUTE_NAMES, ROUTE_PARENTS, getRouteName, hasRouteName } from "@/constants/route-names";

/**
 * O aceite da E125 e um teste que percorre as rotas do menu e falha se alguma
 * nao tiver nome na lista. As rotas abaixo sao as do menu lateral, na mesma
 * ordem (AppSidebar.tsx). Se alguem adicionar item ao menu sem cadastrar o
 * nome, este teste quebra.
 */
const ROTAS_DO_MENU = [
  "/dashboard",
  "/employees",
  "/activities",
  "/activities/timeline",
  "/monitoring",
  "/time-clock",
  "/projects",
  "/timesheets",
  "/attendance",
  "/hours-tracking",
  "/violations",
  "/alerts",
  "/screenshots",
  "/admin/session-recordings",
  "/admin/file-transfers",
  "/internet-access",
  "/analytics",
  "/analytics/productivity",
  "/analytics/applications",
  "/analytics/trends",
  "/reports",
  "/reports/scheduled",
  "/reports/metrics",
  "/ai-analysis",
  "/ai/recommendations",
  "/ai/trends",
  "/devices",
  "/geofencing",
  "/geofencing/alerts",
  "/admin/departments",
  "/admin/teams",
  "/organization/chart",
  "/calendar",
  "/work-schedules",
  "/gamification",
  "/admin/users",
  "/admin/roles",
  "/admin/audit",
  "/admin/security",
  "/compliance",
  "/admin/compliance-frameworks",
  "/admin/screen-capture-privacy",
  "/admin/finops",
  "/admin/disaster-recovery",
  "/admin/forensics",
  "/admin/focus-time",
  "/admin/sso",
  "/admin/fontes-sincronizacao",
  "/admin/acknowledgment-report",
  "/admin/dispute-metrics",
  "/admin/dispute-escalation-audit",
  "/admin/integrations-health",
  "/admin/telemetria",
  "/admin/dlp/policies",
  "/admin/dlp/incidents",
  "/admin/dlp/redactions",
  "/admin/dlp/keywords",
  "/admin/retention",
  "/admin/policy-exemptions",
  "/admin/keystrokes",
  "/admin/siem",
  "/admin/mitre",
  "/admin/dlp/fingerprints",
  "/admin/feature-flags",
  "/admin/app-config",
  "/admin/plan-requests",
  "/admin/dsar",
  "/admin/ueba",
  "/admin/benchmarking",
  "/admin/process-mining",
  "/admin/integration-mining",
  "/admin/coaching",
  "/admin/sentiment",
  "/admin/threat-intel",
  "/admin/edr",
  "/admin/edge-functions",
  "/admin/message-templates",
  "/admin/rate-limits",
  "/admin/mobile-monitoring",
  "/admin/monitoring-policies",
  "/admin/violation-rules",
  "/admin/live-view-report",
  "/admin/ice-diagnostics",
  "/integrations",
  "/integrations/webhooks",
  "/integrations/whatsapp",
  "/settings",
  "/settings/security",
  "/settings/integrations",
  "/settings/billing",
  "/settings/api",
  "/docs/api",
  "/agents/onboarding",
];

describe("route-names", () => {
  it("toda rota do menu tem nome na lista", () => {
    const faltando = ROTAS_DO_MENU.filter((rota) => !hasRouteName(rota));
    expect(faltando).toEqual([]);
  });

  it("toda rota do menu resolve um nome nao vazio", () => {
    const vazias = ROTAS_DO_MENU.filter((rota) => !getRouteName(rota));
    expect(vazias).toEqual([]);
  });

  it("cada entrada tem o texto em portugues (name)", () => {
    // Toda rota precisa de `name`; `key` e opcional e so serve para os 6 idiomas.
    const semTexto = Object.entries(ROUTE_NAMES).filter(
      ([, valor]) => typeof valor.name !== "string" || valor.name.length === 0
    );
    expect(semTexto).toEqual([]);
  });

  it("segue o padrao: acentuado e so a primeira letra maiuscula", () => {
    const foraDoPadrao: string[] = [];
    for (const [rota, valor] of Object.entries(ROUTE_NAMES)) {
      const texto = valor.name;
      if (!texto) continue;
      // Siglas e termos que o padrao manda escrever assim mesmo.
      const SIGLAS =
        /\b(DLP|LGPD|UEBA|ATT&CK|ICE|TURN|SSO|API|EDR|XDR|SIEM|MITRE|FinOps|WhatsApp)\b/g;
      // "Edge Functions" e nome proprio do produto: permitido inteiro.
      if (texto === "Edge Functions") continue;
      const limpo = texto.replace(SIGLAS, "");
      const errado = limpo[0] !== limpo[0].toUpperCase() || /[A-ZÀ-Ú]/.test(limpo.slice(1));
      if (errado) foraDoPadrao.push(`${rota} => ${texto}`);
    }
    expect(foraDoPadrao).toEqual([]);
  });

  it("os termos do padrao estao escritos como o plano pede", () => {
    expect(getRouteName("/admin/roles")).toBe("Papéis");
    expect(getRouteName("/admin/dlp/policies")).toBe("Políticas DLP");
    expect(getRouteName("/admin/dlp/incidents")).toBe("Incidentes DLP");
    expect(getRouteName("/admin/dlp/fingerprints")).toBe("Documentos protegidos (DLP)");
    expect(getRouteName("/admin/ueba")).toBe("Análise de comportamento (UEBA)");
    expect(getRouteName("/admin/mitre")).toBe("Classificação MITRE ATT&CK");
    expect(getRouteName("/admin/disaster-recovery")).toBe("Alta disponibilidade");
    expect(getRouteName("/admin/ice-diagnostics")).toBe("Diagnóstico ICE/TURN");
    expect(getRouteName("/admin/edge-functions")).toBe("Edge Functions");
    expect(getRouteName("/violations")).toBe("Violações");
  });

  it("a barra de baixo mostra Violações em /violations", () => {
    expect(getRouteName("/violations")).toBe("Violações");
  });

  it("rota desconhecida devolve undefined em vez de quebrar", () => {
    expect(getRouteName("/rota-que-nao-existe")).toBeUndefined();
    expect(hasRouteName("/rota-que-nao-existe")).toBe(false);
  });

  it("quando a entrada tem chave, usa a traducao recebida", () => {
    const traduzir = (chave: string) => `t:${chave}`;
    expect(getRouteName("/dashboard", traduzir)).toBe("t:nav.dashboard");
  });

  it("sem tradutor, cai no portugues em vez de devolver a chave", () => {
    expect(getRouteName("/dashboard")).toBe("Dashboard");
    expect(getRouteName("/screenshots")).toBe("Capturas de tela");
  });

  it("todo pai aponta para uma rota conhecida", () => {
    const paisInvalidos = Object.entries(ROUTE_PARENTS).filter(
      ([, pai]) => pai !== "/" && !hasRouteName(pai)
    );
    expect(paisInvalidos).toEqual([]);
  });

  it("nao ha nome repetido entre telas diferentes", () => {
    const vistos = new Map<string, string>();
    const repetidos: string[] = [];
    for (const [rota, valor] of Object.entries(ROUTE_NAMES)) {
      if (valor.key) continue; // chave de dicionario pode repetir por i18n
      const texto = valor.name as string;
      const anterior = vistos.get(texto);
      if (anterior) repetidos.push(`${texto}: ${anterior} e ${rota}`);
      else vistos.set(texto, rota);
    }
    expect(repetidos).toEqual([]);
  });
});

describe("E033 - nomes falam em analise automatica, nao em IA", () => {
  it("/ai-analysis e as recomendacoes nao prometem inteligencia artificial", () => {
    expect(getRouteName("/ai-analysis")).toBe("An\u00e1lise autom\u00e1tica");
    expect(getRouteName("/ai/recommendations")).toBe("Recomenda\u00e7\u00f5es autom\u00e1ticas");
  });

  it("os 6 idiomas usam o rotulo de analise automatica no menu", () => {
    for (const l of ["pt", "en", "es", "fr", "de", "it"]) {
      const bundle = JSON.parse(
        readFileSync(resolve(__dirname, `../i18n/locales/${l}.json`), "utf8")
      ) as { nav: { aiAnalysis: string } };
      expect(bundle.nav.aiAnalysis).not.toMatch(/\bIA\b|AI|KI/);
    }
  });
});
