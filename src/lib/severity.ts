/**
 * Vocabulario unico de severidade (E085).
 *
 * Antes desta fonte cada tela tinha seu proprio mapa: a severidade media era
 * azul em alguns lugares, amarela em outros e cinza no resto. Aqui ficam o
 * nome em portugues, a receita de cor para etiquetas em lista/detalhe e a cor
 * para graficos (verde/amarelo/azul/cinza semantico).
 */
export type Severity = "critical" | "high" | "medium" | "low";

export const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"];

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Cr\u00edtica",
  high: "Alta",
  medium: "M\u00e9dia",
  low: "Baixa",
};

/** Nivel de risco (nao e severidade, mas segue a mesma paleta). */
export const RISK_LABEL: Record<Severity, string> = {
  critical: "Cr\u00edtico",
  high: "Alto",
  medium: "M\u00e9dio",
  low: "Baixo",
};

/** Receita de cor para Badge variant="outline". */
export const SEVERITY_CLASS: Record<Severity, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-warning/10 text-warning border-warning/20",
  medium: "bg-info/10 text-info border-info/20",
  low: "bg-muted text-muted-foreground border-border",
};

/** Variantes do Badge que representam cada severidade. */
export type SeverityBadgeVariant = "destructive" | "warning" | "secondary" | "outline";
/** Apelido curto usado nos componentes que tipam a variante. */
export type BadgeVariant = SeverityBadgeVariant;

export const SEVERITY_BADGE_VARIANT: Record<Severity, SeverityBadgeVariant> = {
  critical: "destructive",
  high: "warning",
  medium: "secondary",
  low: "outline",
};

/** Chave equivalente em useChartColors(). */
export const SEVERITY_CHART_KEY: Record<Severity, "destructive" | "warning" | "info" | "muted"> = {
  critical: "destructive",
  high: "warning",
  medium: "info",
  low: "muted",
};

/** Ponto colorido de notificacao (classes Tailwind). */
/** Destaque de palavra-chave encontrada em captura de tela (marca no texto). */
export const SEVERITY_HIGHLIGHT: Record<Severity, string> = {
  critical: "bg-destructive/30 border-destructive",
  high: "bg-warning/30 border-warning",
  medium: "bg-info/30 border-info",
  low: "bg-muted border-muted-foreground/40",
};

export const SEVERITY_DOT: Record<Severity, string> = {
  critical: "bg-destructive",
  high: "bg-warning",
  medium: "bg-info",
  low: "bg-muted-foreground",
};

export function normalizeSeverity(valor?: string | null): Severity | null {
  const v = (valor ?? "").trim().toLowerCase();
  if (v === "critical" || v === "critica" || v === "cr\u00edtica" || v === "critico")
    return "critical";
  if (v === "high" || v === "alta" || v === "alto") return "high";
  if (v === "medium" || v === "media" || v === "m\u00e9dia" || v === "medio") return "medium";
  if (v === "low" || v === "baixa" || v === "baixo") return "low";
  return null;
}

export function severityLabel(valor?: string | null, risco = false): string {
  const s = normalizeSeverity(valor);
  if (!s) return valor ?? "";
  return risco ? RISK_LABEL[s] : SEVERITY_LABEL[s];
}

export function severityClass(
  valor?: string | null,
  fallback = "bg-muted text-muted-foreground"
): string {
  const s = normalizeSeverity(valor);
  return s ? SEVERITY_CLASS[s] : fallback;
}
