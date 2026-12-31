import { describe, it, expect } from "vitest";
import {
  OCR_P95_TARGET_MS,
  OCR_TELEMETRIA_VAZIA,
  calcularOcrTelemetria,
  percentil,
} from "../useOcrTelemetria";

const linha = (over: Partial<Parameters<typeof calcularOcrTelemetria>[0][number]> = {}) => ({
  ocr_ms: 400 as number | null,
  ocr_cloud_ms: null as number | null,
  ocr_cloud_reason: null as string | null,
  dlp_unverified: false as boolean | null,
  ...over,
});

describe("percentil", () => {
  it("lista vazia devolve 0", () => {
    expect(percentil([], 0.95)).toBe(0);
  });

  it("uma amostra devolve ela mesma", () => {
    expect(percentil([123], 0.95)).toBe(123);
  });

  it("P95 fica entre o penultimo e o ultimo em 20 amostras", () => {
    const v = Array.from({ length: 20 }, (_, i) => (i + 1) * 10);
    expect(percentil(v, 0.95)).toBeCloseTo(190.5, 5);
  });

  it("P50 e a mediana", () => {
    expect(percentil([1, 2, 3, 4, 5], 0.5)).toBe(3);
  });
});

describe("calcularOcrTelemetria", () => {
  it("sem capturas devolve a telemetria vazia", () => {
    expect(calcularOcrTelemetria([])).toEqual(OCR_TELEMETRIA_VAZIA);
  });

  it("ignora capturas que nao tiveram OCR local na media e no P95", () => {
    const r = calcularOcrTelemetria([linha({ ocr_ms: 200 }), linha({ ocr_ms: null })]);
    expect(r.amostras).toBe(1);
    expect(r.mediaMs).toBe(200);
  });

  it("conta quantas passaram da meta de 800ms", () => {
    const r = calcularOcrTelemetria([
      linha({ ocr_ms: 100 }),
      linha({ ocr_ms: 900 }),
      linha({ ocr_ms: 2000 }),
    ]);
    expect(r.acimaDaMeta).toBe(2);
    expect(OCR_P95_TARGET_MS).toBe(800);
  });

  it("conta capturas sem verificacao nenhuma", () => {
    const r = calcularOcrTelemetria([
      linha({ dlp_unverified: true }),
      linha({ dlp_unverified: false }),
      linha({ dlp_unverified: null }),
    ]);
    expect(r.semVerificacao).toBe(1);
  });

  it("separa o uso da nuvem por motivo", () => {
    const r = calcularOcrTelemetria([
      linha({ ocr_cloud_ms: 900, ocr_cloud_reason: "imagem_grande" }),
      linha({ ocr_cloud_ms: 700, ocr_cloud_reason: "imagem_grande" }),
      linha({ ocr_cloud_ms: 500, ocr_cloud_reason: "sem_motor_local" }),
    ]);
    expect(r.nuvem.total).toBe(3);
    expect(r.nuvem.mediaMs).toBe(700);
    expect(r.nuvem.porMotivo).toEqual({ imagem_grande: 2, sem_motor_local: 1 });
  });
});
