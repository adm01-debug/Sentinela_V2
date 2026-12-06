/**
 * Captura de tela via `xdg-desktop-portal` (US-LIN-02).
 *
 * Em Wayland um cliente comum nao tem acesso ao framebuffer: quem captura pelo
 * agente e o portal, que roda fora da sessao e pede autorizacao ao usuario.
 * `screenshot-desktop` so entende X11 (`xwd`/`import`/`gnome-screenshot`), entao
 * em Wayland ela ou falha ou devolve tela preta — e o agente fica "sem erro"
 * coletando nada.
 *
 * A chamada e D-Bus (org.freedesktop.portal.Screenshot.Screenshot). Aqui
 * montamos o comando e interpretamos a resposta; a execucao fica injetavel para
 * o teste rodar sem o portal real.
 */

export type PortalResultado = { ok: true; uri: string } | { ok: false; motivo: string };

/**
 * `Screenshot(parent_window, options)` devolve um `handle` (objeto) e o
 * resultado chega depois no sinal `Response`. O portal so aceita
 * `interactive: true` como padrao; `false` exige permissao previa do usuario.
 */
export const PORTAL_CHAMADA =
  "org.freedesktop.portal.Desktop /org/freedesktop/portal/desktop " +
  "org.freedesktop.portal.Screenshot Screenshot";

/**
 * Monta o comando `gdbus` que pede a captura ao portal. Retorna `null` em
 * plataformas que nao usam portal, para o chamador cair no caminho normal.
 */
export function comandoPortal(display: "x11" | "wayland" | "not-linux"): string[] | null {
  if (display !== "wayland") return null;
  return [
    "gdbus",
    "call",
    "--session",
    "--dest",
    "org.freedesktop.portal.Desktop",
    "--object-path",
    "/org/freedesktop/portal/desktop",
    "--method",
    "org.freedesktop.portal.Screenshot.Screenshot",
    "",
    "{'interactive': <true>, 'modal': <true>}",
  ];
}

/**
 * Le a resposta do `gdbus`. O portal devolve `(uint32 response, a{sv} results)`;
 * `response` 0 = sucesso e `results['uri']` traz um `file:///...`. Qualquer
 * outro valor significa que o usuario recusou ou o portal nao respondeu.
 */
export function interpretarRespostaPortal(saida: string): PortalResultado {
  const response = saida.match(/\(\s*uint32\s+(\d+)/);
  if (!response) return { ok: false, motivo: "resposta do portal em formato inesperado" };
  const codigo = Number(response[1]);
  if (codigo !== 0) {
    // 1 = cancelado pelo usuario; 2 = outro erro do portal
    return {
      ok: false,
      motivo:
        codigo === 1
          ? "captura cancelada pelo usuario no portal"
          : `portal recusou (codigo ${codigo})`,
    };
  }
  const uri = saida.match(/'(file:\/\/[^']+)'/);
  if (!uri) return { ok: false, motivo: "portal respondeu sucesso sem informar o arquivo" };
  return { ok: true, uri: uri[1] };
}

/** `file:///caminho/x.png` → `/caminho/x.png`, sem decodificar `%` malformado. */
export function uriParaCaminho(uri: string): string {
  const semEsquema = uri.replace(/^file:\/\//, "");
  try {
    return decodeURIComponent(semEsquema);
  } catch {
    return semEsquema;
  }
}

export type ExecutarComando = (args: string[]) => Promise<{ stdout: string; stderr: string }>;

/**
 * Pede a captura ao portal e devolve o caminho do arquivo temporario. Erro em
 * qualquer ponto vira `ok: false` com motivo explicito — nunca tela preta
 * silenciosa.
 */
export async function capturarPeloPortal(
  display: "x11" | "wayland" | "not-linux",
  executar: ExecutarComando
): Promise<PortalResultado> {
  const comando = comandoPortal(display);
  if (!comando) return { ok: false, motivo: "captura por portal so se aplica ao Wayland" };
  try {
    const { stdout } = await executar(comando);
    const resultado = interpretarRespostaPortal(stdout);
    if (!resultado.ok) return resultado;
    return { ok: true, uri: uriParaCaminho(resultado.uri) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, motivo: `portal indisponivel (${msg})` };
  }
}
