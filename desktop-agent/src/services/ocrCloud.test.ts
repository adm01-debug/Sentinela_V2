import { describe, it, expect, vi } from "vitest";
import { decidirFallbackNuvem, extractTextCloud, palavrasSemBbox } from "./ocrCloud";

const base = {
  ocrEnabled: true,
  temMotorLocal: true,
  megapixels: 1,
  maxMegapixels: 4,
  confiancaLocal: 90,
  minMegapixelsCloud: 2,
  minConfidenceLocal: 60,
};

describe("decidirFallbackNuvem", () => {
  it("nao chama a nuvem quando o local deu conta", () => {
    expect(decidirFallbackNuvem(base)).toEqual({ usar: false });
  });

  it("nao chama a nuvem com OCR desligado por configuracao", () => {
    expect(decidirFallbackNuvem({ ...base, ocrEnabled: false }).usar).toBe(false);
  });

  it("manda para a nuvem quando nao ha motor local", () => {
    expect(decidirFallbackNuvem({ ...base, temMotorLocal: false })).toEqual({
      usar: true,
      reason: "sem_motor_local",
    });
  });

  it("manda para a nuvem imagem acima do teto local", () => {
    expect(decidirFallbackNuvem({ ...base, megapixels: 5 })).toEqual({
      usar: true,
      reason: "imagem_grande",
    });
  });

  it("manda direto para a nuvem imagem acima do limiar, sem tentar local", () => {
    expect(decidirFallbackNuvem({ ...base, megapixels: 2.5 })).toEqual({
      usar: true,
      reason: "imagem_grande",
    });
  });

  it("manda para a nuvem quando a confianca local ficou baixa", () => {
    expect(decidirFallbackNuvem({ ...base, confiancaLocal: 42 })).toEqual({
      usar: true,
      reason: "confianca_baixa",
    });
  });

  it("confianca exatamente no limiar ainda e aceita", () => {
    expect(decidirFallbackNuvem({ ...base, confiancaLocal: 60 }).usar).toBe(false);
  });
});

describe("extractTextCloud", () => {
  const opts = (fetchImpl: typeof fetch) => ({
    apiUrl: "https://api.exemplo/functions/v1",
    agentKey: "chave-do-agente",
    fetchImpl,
  });

  it("devolve o texto reconhecido", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, text: "CPF 123.456.789-00", confidence: 0.95 }),
    });
    const r = await extractTextCloud(
      Buffer.from("img"),
      opts(fetchImpl as unknown as typeof fetch)
    );
    expect(r.ok).toBe(true);
    expect(r.text).toBe("CPF 123.456.789-00");
    expect(r.confidence).toBe(0.95);
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.exemplo/functions/v1/ocr-screenshot",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "x-agent-key": "chave-do-agente" }),
      })
    );
  });

  it("imagem sem texto e sucesso vazio, nao falha", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, text: "[NO TEXT DETECTED]", confidence: 0 }),
    });
    const r = await extractTextCloud(
      Buffer.from("img"),
      opts(fetchImpl as unknown as typeof fetch)
    );
    expect(r).toEqual(expect.objectContaining({ ok: true, text: "" }));
  });

  it("HTTP 502 vira falha com o motivo do servidor", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => ({ error: "o servico de OCR recusou a requisicao" }),
    });
    const r = await extractTextCloud(
      Buffer.from("img"),
      opts(fetchImpl as unknown as typeof fetch)
    );
    expect(r.ok).toBe(false);
    expect(r.error).toContain("recusou");
  });

  it("erro de rede nao lanca", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    const r = await extractTextCloud(
      Buffer.from("img"),
      opts(fetchImpl as unknown as typeof fetch)
    );
    expect(r.ok).toBe(false);
    expect(r.error).toBe("ECONNREFUSED");
  });

  it("timeout vira falha legivel", async () => {
    const fetchImpl = vi.fn().mockImplementation(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () => {
            const e = new Error("aborted");
            e.name = "AbortError";
            reject(e);
          });
        })
    );
    const r = await extractTextCloud(Buffer.from("img"), {
      ...opts(fetchImpl as unknown as typeof fetch),
      timeoutMs: 10,
    });
    expect(r.ok).toBe(false);
    expect(r.error).toContain("timeout");
  });

  it("recusa imagem vazia sem chamar a rede", async () => {
    const fetchImpl = vi.fn();
    const r = await extractTextCloud(Buffer.alloc(0), opts(fetchImpl as unknown as typeof fetch));
    expect(r.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe("palavrasSemBbox", () => {
  it("separa, deduplica e nao inventa coordenada", () => {
    const w = palavrasSemBbox("CPF 123 CPF 456");
    expect(w.map((x) => x.text)).toEqual(["CPF", "123", "456"]);
    expect(w[0].bbox).toEqual({ x: 0, y: 0, width: 0, height: 0 });
  });
});
