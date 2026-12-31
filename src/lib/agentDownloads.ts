/**
 * Enderecos publicos do instalador do agente (E015).
 *
 * Ficam vazios enquanto nenhum fluxo publica o instalador: o CI guarda o
 * artefato por 30 dias e `releases.sentinela.app` nao existe. Com o endereco
 * vazio, a tela de onboarding desativa o botao e diz que ainda nao foi
 * publicado. Apublicacao de verdade e a etapa E087.
 */
export interface AgentDownload {
  title: string;
  subtitle: string;
  url: string;
}

export const AGENT_DOWNLOAD_NOT_PUBLISHED =
  "Instalador ainda n\u00e3o publicado; pe\u00e7a ao administrador do sistema";

export const AGENT_DOWNLOADS: Record<"windows" | "macos" | "linux", AgentDownload> = {
  windows: {
    title: "Windows 10/11",
    subtitle: "Instalador .exe \u2014 requer admin",
    url: "",
  },
  macos: {
    title: "macOS 12+",
    subtitle: "Pacote .dmg",
    url: "",
  },
  linux: {
    title: "Linux (Debian)",
    subtitle: "Pacote .deb",
    url: "",
  },
};

export const isAgentDownloadAvailable = (download: AgentDownload): boolean =>
  download.url.trim().length > 0;
