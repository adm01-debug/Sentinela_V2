import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** US-F2-01: meta de latencia do OCR local em 1920x1080. */
export const OCR_P95_TARGET_MS = 800;

export interface OcrTelemetria {
  /** Capturas com OCR local no periodo. */
  amostras: number;
  /** Latencia media do OCR local, em ms. */
  mediaMs: number;
  /** P95 do OCR local — o numero que o roadmap cobra. */
  p95Ms: number;
  /** Quantas passaram da meta. */
  acimaDaMeta: number;
  /** Capturas que ficaram sem verificacao nenhuma (local e nuvem falharam). */
  semVerificacao: number;
  /** Quantas acionaram o OCR em nuvem, por motivo. */
  nuvem: { total: number; mediaMs: number; porMotivo: Record<string, number> };
}

export const OCR_TELEMETRIA_VAZIA: OcrTelemetria = {
  amostras: 0,
  mediaMs: 0,
  p95Ms: 0,
  acimaDaMeta: 0,
  semVerificacao: 0,
  nuvem: { total: 0, mediaMs: 0, porMotivo: {} },
};

/**
 * Percentil por interpolacao linear (mesmo criterio do numpy `linear`).
 * Com 1 amostra devolve ela mesma; com 0 devolve 0.
 */
export function percentil(valores: number[], p: number): number {
  if (valores.length === 0) return 0;
  const ordenado = [...valores].sort((a, b) => a - b);
  if (ordenado.length === 1) return ordenado[0];
  const pos = (ordenado.length - 1) * p;
  const base = Math.floor(pos);
  const resto = pos - base;
  const proximo = ordenado[Math.min(base + 1, ordenado.length - 1)];
  return ordenado[base] + (proximo - ordenado[base]) * resto;
}

export function calcularOcrTelemetria(
  linhas: Array<{
    ocr_ms: number | null;
    ocr_cloud_ms: number | null;
    ocr_cloud_reason: string | null;
    dlp_unverified: boolean | null;
  }>,
  meta = OCR_P95_TARGET_MS
): OcrTelemetria {
  if (linhas.length === 0) return OCR_TELEMETRIA_VAZIA;

  const locais = linhas
    .map((l) => l.ocr_ms)
    .filter((v): v is number => typeof v === "number" && v >= 0);
  const nuvens = linhas
    .map((l) => l.ocr_cloud_ms)
    .filter((v): v is number => typeof v === "number" && v >= 0);

  const porMotivo: Record<string, number> = {};
  for (const linha of linhas) {
    if (!linha.ocr_cloud_reason) continue;
    porMotivo[linha.ocr_cloud_reason] = (porMotivo[linha.ocr_cloud_reason] ?? 0) + 1;
  }

  const soma = (v: number[]) => v.reduce((a, b) => a + b, 0);

  return {
    amostras: locais.length,
    mediaMs: locais.length ? Math.round(soma(locais) / locais.length) : 0,
    p95Ms: Math.round(percentil(locais, 0.95)),
    acimaDaMeta: locais.filter((v) => v > meta).length,
    semVerificacao: linhas.filter((l) => l.dlp_unverified === true).length,
    nuvem: {
      total: nuvens.length,
      mediaMs: nuvens.length ? Math.round(soma(nuvens) / nuvens.length) : 0,
      porMotivo,
    },
  };
}

/**
 * Agrega a telemetria de OCR das capturas no periodo.
 *
 * O escopo por empresa vem da RLS de `screen_captures`, igual as demais telas
 * de painel. Le so as 4 colunas numericas — nunca `capture_url` nem imagem.
 */
export function useOcrTelemetria(dias = 7, limite = 5000) {
  return useQuery({
    queryKey: ["ocrTelemetria", dias, limite],
    queryFn: async () => {
      const desde = new Date(Date.now() - dias * 86_400_000).toISOString();
      const { data, error } = await supabase
        .from("screen_captures")
        .select("ocr_ms, ocr_cloud_ms, ocr_cloud_reason, dlp_unverified")
        .gte("captured_at", desde)
        .order("captured_at", { ascending: false })
        .limit(limite);

      if (error) throw error;
      return calcularOcrTelemetria(data ?? []);
    },
  });
}
