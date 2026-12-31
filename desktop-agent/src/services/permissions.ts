/**
 * Permissoes de sistema por plataforma.
 *
 * Windows e Linux nao pedem permissao para capturar tela: o agente so precisa
 * de privilegio de administrador no Windows (declarado em `requestedExecutionLevel`)
 * e de um display no Linux. macOS e diferente — TCC bloqueia captura de tela,
 * leitura de teclado e controle de janelas, e quando o bloqueio acontece o
 * sistema nao lanca erro: entrega tela preta e teclado vazio. Sem um pedido
 * explicito (US-MAC-02) o agente roda "normal" e coleta nada.
 */

export type PermissionKind = "screen" | "accessibility";

export type PermissionStatus = "granted" | "denied" | "not-applicable" | "unknown";

export interface PermissionReport {
  platform: NodeJS.Platform;
  screen: PermissionStatus;
  accessibility: PermissionStatus;
  /** true quando nao falta nada para capturar tela e teclado. */
  ready: boolean;
}

export type SystemPreferencesLike = {
  getMediaAccessStatus(mediaType: "screen"): string;
  isTrustedAccessibilityClient(prompt: boolean): boolean;
};

/**
 * Traduz o retorno de `getMediaAccessStatus` para o nosso vocabulario.
 * "not-determined" e "restricted" contam como negado: enquanto o usuario nao
 * decide, a captura nao acontece.
 */
export function mapMediaAccess(status: string): PermissionStatus {
  if (status === "granted") return "granted";
  if (status === "unknown") return "unknown";
  return "denied";
}

/**
 * Monta o relatorio de permissoes. Em plataformas que nao usam TCC devolve
 * "not-applicable" em vez de fingir "granted", para o painel de diagnostico
 * nao mentir no Windows e no Linux.
 */
export function buildPermissionReport(
  platform: NodeJS.Platform,
  prefs: SystemPreferencesLike | null
): PermissionReport {
  if (platform !== "darwin" || !prefs) {
    return { platform, screen: "not-applicable", accessibility: "not-applicable", ready: true };
  }
  // prompt=false aqui: consulta sem abrir dialogo. O pedido de verdade fica em
  // requestPermissions(), chamado uma vez na inicializacao.
  const screen = mapMediaAccess(prefs.getMediaAccessStatus("screen"));
  const accessibility: PermissionStatus = prefs.isTrustedAccessibilityClient(false)
    ? "granted"
    : "denied";
  return {
    platform,
    screen,
    accessibility,
    ready: screen === "granted" && accessibility === "granted",
  };
}

/**
 * Abre os dialogos de TCC do macOS, na ordem que faz sentido para o usuario:
 * captura de tela primeiro (e o que aparece no relatorio), acessibilidade depois.
 * Retorna o relatorio de como ficou — pode continuar negado se o usuario
 * recusou, e isso precisa aparecer em vez de ser ignorado.
 *
 * `getMediaAccessStatus` nunca abre dialogo sozinho; o pedido de captura de tela
 * e disparado pelo proprio macOS na primeira tentativa de `desktopCapturer`, por
 * isso aqui so consultamos. Acessibilidade precisa de chamada explicita.
 */
export function requestPermissions(
  platform: NodeJS.Platform,
  prefs: SystemPreferencesLike | null
): PermissionReport {
  if (platform !== "darwin" || !prefs) {
    return buildPermissionReport(platform, null);
  }
  // isTrustedAccessibilityClient(true) e o unico jeito de o macOS abrir o
  // dialogo de Acessibilidade; ele nao pede confirmacao no terminal.
  prefs.isTrustedAccessibilityClient(true);
  return buildPermissionReport(platform, prefs);
}
