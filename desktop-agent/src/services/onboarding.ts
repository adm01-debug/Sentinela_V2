/**
 * Instrucoes de onboarding por permissao (US-MAC-02).
 *
 * O dialogo do macOS so aparece uma vez. Se o usuario recusar, ou se ja tiver
 * recusado antes, o sistema nunca mais pergunta — e o agente passa a capturar
 * tela preta sem erro. Por isso a UI guiada e obrigatoria: ela mostra o passo a
 * passo do painel de Ajustes do Sistema e reabre o pedido quando possivel.
 */

import type { PermissionKind, PermissionReport } from "./permissions";

export interface PermissionStep {
  kind: PermissionKind;
  /** Nome da permissao como aparece no painel do macOS. */
  title: string;
  /** Por que o agente precisa dela, dito sem jargao. */
  why: string;
  /** Caminho exato no painel de Ajustes do Sistema. */
  path: string;
  /** true quando o pedido pode ser refeito por codigo. */
  canRequestFromApp: boolean;
}

const STEPS: Record<PermissionKind, PermissionStep> = {
  screen: {
    kind: "screen",
    title: "Gravação de Tela",
    why: "Sem esta permissão as capturas saem pretas: o sistema entrega a imagem vazia e não avisa.",
    path: "Ajustes do Sistema › Privacidade e Segurança › Gravação de Tela",
    canRequestFromApp: true,
  },
  accessibility: {
    kind: "accessibility",
    title: "Acessibilidade",
    why: "Necessária para registrar teclas, cliques e qual janela está em uso.",
    path: "Ajustes do Sistema › Privacidade e Segurança › Acessibilidade",
    canRequestFromApp: true,
  },
};

export function getPermissionStep(kind: PermissionKind): PermissionStep {
  return STEPS[kind];
}

/**
 * Passos a mostrar ao usuario, na ordem em que devem ser resolvidos.
 * Lista vazia = nada a fazer, o agente pode ser usado.
 */
export function pendingPermissionSteps(report: PermissionReport): PermissionStep[] {
  if (report.platform !== "darwin" || report.ready) return [];
  const pending: PermissionStep[] = [];
  if (report.screen !== "granted") pending.push(STEPS.screen);
  if (report.accessibility !== "granted") pending.push(STEPS.accessibility);
  return pending;
}

/** URL do painel de Ajustes que o botao "Abrir Ajustes" deve abrir. */
export function settingsUrl(kind: PermissionKind): string {
  const pane = kind === "screen" ? "Privacy_ScreenCapture" : "Privacy_Accessibility";
  return `x-apple.systempreferences:com.apple.preference.security?${pane}`;
}

/** Texto unico para o log quando ainda falta permissao. */
export function describePending(report: PermissionReport): string {
  const steps = pendingPermissionSteps(report);
  if (steps.length === 0) return "permissoes do macOS concedidas";
  return `faltam ${steps.length} permissao(oes) no macOS: ${steps.map((s) => s.title).join(", ")}`;
}
