/**
 * Plataforma de display do Linux: X11 ou Wayland.
 *
 * A diferenca nao e cosmetica. Em X11 `screenshot-desktop` le o framebuffer
 * direto. Em Wayland um cliente comum nao tem acesso a tela por design: a
 * captura so acontece pelo `xdg-desktop-portal` (Screenshot via D-Bus), que
 * abre um dialogo do sistema. Sem essa distincao o agente roda "sem erro" e
 * entrega tela preta (US-LIN-02).
 */

export type DisplayServer = "x11" | "wayland" | "not-linux";

/** Variaveis de ambiente relevantes. Injetavel para teste. */
export type EnvLike = Record<string, string | undefined>;

/**
 * `WAYLAND_DISPLAY` e o sinal direto. `XDG_SESSION_TYPE` cobre o caso de
 * sessao Wayland sem a variavel exportada para processos de servico.
 * X11 aninhado dentro de Wayland (XWayland) ainda reporta WAYLAND_DISPLAY,
 * entao checar Wayland primeiro e o correto.
 */
export function detectDisplayServer(platform: NodeJS.Platform, env: EnvLike): DisplayServer {
  if (platform !== "linux") return "not-linux";
  if (env.WAYLAND_DISPLAY) return "wayland";
  if (env.XDG_SESSION_TYPE === "wayland") return "wayland";
  return "x11";
}

/**
 * Se a captura direta funciona. Em Wayland nao — precisa do portal.
 */
export function canCaptureDirectly(display: DisplayServer): boolean {
  return display === "x11" || display === "not-linux";
}

/**
 * Explica ao operador por que a captura nao esta acontecendo. Vazio quando
 * nao ha problema a relatar.
 */
export function captureDiagnosis(display: DisplayServer, hasPortalHint: boolean): string {
  if (canCaptureDirectly(display)) return "";
  if (!hasPortalHint) {
    return (
      "sessao Wayland sem xdg-desktop-portal: a captura de tela nao vai funcionar. " +
      "Instale xdg-desktop-portal e xdg-desktop-portal-gtk."
    );
  }
  return (
    "sessao Wayland: a captura depende do xdg-desktop-portal e de autorizacao do usuario " +
    "no dialogo do sistema a cada vez."
  );
}
