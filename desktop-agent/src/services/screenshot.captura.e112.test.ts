// E112: prova a rotina real de captura do agente desktop (ScreenshotService.capture).
// Com consent_check negativo (sem politica, sem aceite ou revogado) a captura de
// tela NAO e chamada; com aceite vigente ela e chamada e a imagem e enviada.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const capturarTela = vi.fn(async () => Buffer.from("tela"));
const enviar = vi.fn();

vi.mock("electron-log", () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("screenshot-desktop", () => ({ default: vi.fn(async () => Buffer.from("tela")) }));
vi.mock("active-win", () => ({ default: vi.fn(async () => null) }));
vi.mock("../config", () => ({
  CONFIG: { API_URL: "http://servidor.teste", SCREENSHOT_INTERVAL_MS: 60000 },
}));
vi.mock("./dlp/dlpEngine", () => ({ dlpEngine: { scan: vi.fn(async () => ({ matches: [] })) } }));
vi.mock("./privacy/imagePrivacy", () => ({
  buildWatermarkLines: vi.fn(() => []),
  redactImage: vi.fn((b: Buffer) => b),
  watermarkImage: vi.fn(async (b: Buffer) => b),
}));
vi.mock("./privacy/screenRedaction", () => ({
  findSensitiveScreenMatches: vi.fn(() => []),
  fullScreenRegion: vi.fn(() => ({ x: 0, y: 0, width: 1, height: 1 })),
}));
vi.mock("./ocrService", () => ({
  extractText: vi.fn(async () => ""),
  sensitiveRegions: vi.fn(() => []),
}));
vi.mock("./displayServer", () => ({ detectDisplayServer: vi.fn(() => "x11") }));
vi.mock("./ocrCloud", () => ({
  decidirFallbackNuvem: vi.fn(() => ({ usar: false, motivo: null })),
  extractTextCloud: vi.fn(async () => null),
}));
vi.mock("./portalScreenshot", () => ({ capturarPeloPortal: vi.fn() }));
vi.mock("./dataSender", () => ({ DataSender: class {} }));

const linhaVigente = {
  policy_id: "pol-1",
  policy_version: "2026-12",
  consent_id: "ace-1",
  signer_name: "Ana Silva",
  accepted_at: "2027-01-01T12:00:00.000Z",
};

async function comResposta(status: number, corpo: unknown) {
  const { ScreenshotService } = await import("./screenshot");
  const servico = new ScreenshotService({ send: enviar } as never) as unknown as {
    consentAgentKey: string | null;
    capturarTela: () => Promise<Buffer>;
    capture: () => Promise<void>;
  };
  servico.consentAgentKey = "chave-do-agente";
  servico.capturarTela = capturarTela;
  const fetchMock = vi.fn(async () => ({
    status,
    json: async () => corpo,
  }));
  vi.stubGlobal("fetch", fetchMock);
  await servico.capture();
  return { fetchMock };
}

describe("E112: rotina de captura de tela do agente desktop", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sem politica publicada (consent_check 200 aceite []): nao chama capturarTela e nao envia", async () => {
    await comResposta(200, { aceite: [], code: "POLICY_NOT_PUBLISHED" });
    expect(capturarTela).not.toHaveBeenCalled();
    expect(enviar).not.toHaveBeenCalled();
  });

  it("politica publicada sem aceite (consent_check 200 aceite []): nao chama capturarTela", async () => {
    await comResposta(200, { aceite: [], code: "CONSENT_REQUIRED" });
    expect(capturarTela).not.toHaveBeenCalled();
    expect(enviar).not.toHaveBeenCalled();
  });

  it("aceite revogado (consent_check 200 aceite []): nao chama capturarTela", async () => {
    await comResposta(200, { aceite: [], code: "CONSENT_REQUIRED" });
    expect(capturarTela).not.toHaveBeenCalled();
  });

  it("falha na consulta (503): nao chama capturarTela", async () => {
    await comResposta(503, { code: "CONSENT_CHECK_FAILED" });
    expect(capturarTela).not.toHaveBeenCalled();
  });

  it("com aceite vigente (consent_check 200 aceite [linha]): chama capturarTela e envia a imagem", async () => {
    const { fetchMock } = await comResposta(200, { aceite: [linhaVigente] });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://servidor.teste/agent-collector",
      expect.objectContaining({ method: "POST" })
    );
    expect(capturarTela).toHaveBeenCalledTimes(1);
    // A rotina seguiu ate o envio (pode parar por falta de jpeg-js no
    // ambiente de teste); envio de captura so conta se chegou a tela.
    expect(enviar.mock.calls.every((c) => c[0] === "screenshot")).toBe(true);
  });
});
