import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Capturas de tela coletadas pelo agente.
 *
 * Por que foi reescrito: `useScreenshots` era um stub —
 * `queryFn: async () => [] as Screenshot[]` — então a tela `/screenshots`
 * NUNCA mostrou uma captura, mesmo com `screen_captures` recebendo linha do
 * `agent-collector` a cada ciclo de screenshot. O `enabled` também exigia
 * funcionário E data preenchidos, e a tela abre sem nenhum dos dois: ficava
 * vazia por construção.
 */

/** Bucket onde o `agent-collector` grava a imagem (index.ts: 'violation-screenshots'). */
export const CAPTURES_BUCKET = "violation-screenshots";

/** Teto por consulta. A tela é uma galeria, não um relatório. */
export const CAPTURES_LIMIT = 200;

/** Validade da URL assinada: o bucket é privado. */
const SIGNED_URL_SECONDS = 60 * 60;

export interface Screenshot {
  id: string;
  employee_name: string;
  url: string;
  thumbnail_url?: string;
  captured_at: string;
  app_name?: string;
  window_title?: string;
  device?: string | null;
  extracted_text?: string | null;
}

interface CaptureRow {
  id: string;
  employee_name: string | null;
  capture_url: string | null;
  captured_at: string | null;
  app_name: string | null;
  window_title: string | null;
  device?: string | null;
  extracted_text?: string | null;
}

/**
 * `capture_url` guarda duas coisas diferentes em produção: linha antiga tem URL
 * completa, e a linha que o `agent-collector` grava tem CAMINHO no bucket
 * (`<employee>/<chave>/<timestamp>.jpg`). Usar o valor direto num `<img src>`
 * funciona só no primeiro caso.
 */
export const isAbsoluteUrl = (valor: string): boolean => /^https?:\/\//i.test(valor.trim());

/**
 * Intervalo absoluto do dia CIVIL LOCAL de um instante — `captured_at` é
 * timestamptz, e filtrar pela data UTC jogaria a noite de Brasília no dia
 * seguinte.
 */
export const dayBounds = (iso: string): { from: string; to: string } => {
  const inicio = new Date(iso);
  inicio.setHours(0, 0, 0, 0);
  const fim = new Date(inicio);
  fim.setDate(fim.getDate() + 1);
  return { from: inicio.toISOString(), to: fim.toISOString() };
};

/**
 * Resolve um lote de `capture_url` (bruto) para o que o navegador abre: URL
 * absoluta passa direto, caminho de bucket ganha URL assinada em lote (1
 * chamada ao storage para N capturas, não N chamadas). A chave do mapa é o
 * `capture_url` bruto exatamente como veio da linha, pronta para `.get()`.
 *
 * Exportado para os outros dois lugares do front que também desenham
 * `<img src={capture_url}>` direto (`ScreenCapturesCard.tsx`,
 * `ViolationTimelineDialog.tsx`): mesma tabela, mesma coluna, mesmo defeito —
 * resolvido uma vez aqui em vez de reimplementado em cada um.
 */
export async function resolveDisplayUrls(
  urls: Array<string | null | undefined>
): Promise<Map<string, string>> {
  const unicos = [...new Set(urls.map((u) => (u ?? "").trim()).filter(Boolean))];
  const resolvidas = new Map<string, string>();

  const caminhos: string[] = [];
  for (const u of unicos) {
    if (isAbsoluteUrl(u)) resolvidas.set(u, u);
    else caminhos.push(u);
  }

  if (caminhos.length > 0) {
    const { data } = await supabase.storage
      .from(CAPTURES_BUCKET)
      .createSignedUrls(caminhos, SIGNED_URL_SECONDS);
    for (const entry of data ?? []) {
      // `path` volta no mesmo formato que foi pedido.
      const path = (entry as { path?: string | null }).path ?? "";
      if (path && entry.signedUrl) resolvidas.set(path, entry.signedUrl);
    }
  }

  return resolvidas;
}

/** Resolve cada `capture_url` para algo que o navegador abre. */
async function resolveUrls(rows: CaptureRow[]): Promise<Screenshot[]> {
  const resolvidas = await resolveDisplayUrls(rows.map((r) => r.capture_url));

  return (
    rows
      .map((row) => {
        const bruto = (row.capture_url ?? "").trim();
        const url = resolvidas.get(bruto) ?? "";
        return {
          id: row.id,
          employee_name: row.employee_name ?? "Desconhecido",
          url,
          captured_at: row.captured_at ?? "",
          app_name: row.app_name ?? undefined,
          window_title: row.window_title ?? undefined,
          device: row.device ?? null,
          extracted_text: row.extracted_text ?? null,
        };
      })
      // Captura cuja imagem não pôde ser resolvida sairia como quadro quebrado na
      // galeria; melhor não listar do que listar um retângulo vazio.
      .filter((s) => s.url !== "")
  );
}

export const useScreenshots = (employeeId: string, date: string) => {
  return useQuery({
    queryKey: ["screenshots", employeeId, date],
    queryFn: async (): Promise<Screenshot[]> => {
      // `screen_captures` guarda `employee_name`, não `employee_id`: o filtro da
      // tela vem como id e precisa ser resolvido antes (mesma situação de
      // `productivity_logs` em useDashboard).
      let nome: string | null = null;
      if (employeeId) {
        const { data, error } = await supabase
          .from("employees")
          .select("name")
          .eq("id", employeeId)
          .maybeSingle();
        if (error) throw error;
        nome = (data?.name as string | undefined) ?? null;
        if (!nome) return [];
      }

      let query = supabase
        .from("screen_captures")
        .select("id, employee_name, capture_url, captured_at, app_name, window_title")
        .order("captured_at", { ascending: false })
        .limit(CAPTURES_LIMIT);

      if (nome) query = query.eq("employee_name", nome);
      if (date) {
        const { from, to } = dayBounds(date);
        query = query.gte("captured_at", from).lt("captured_at", to);
      }

      const { data, error } = await query;
      if (error) throw error;

      return resolveUrls((data ?? []) as CaptureRow[]);
    },
  });
};

/**
 * NÃO IMPLEMENTADO de propósito: apagar captura é destrutivo e a retenção já
 * expurga `screen_captures` por política (`data-retention-enforcer`). Lança em
 * vez de responder sucesso em silêncio, que era o comportamento anterior —
 * a tela mostraria "apagado" sem nada ter sido apagado. Nenhuma tela chama.
 */
export const useDeleteScreenshot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (_id: string): Promise<never> => {
      throw new Error(
        "Exclusão individual de captura não está disponível: a remoção é feita pela política de retenção."
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["screenshots"] });
    },
  });
};

/** Uma captura pelo id, com a URL já resolvida. */
export const useScreenshot = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ["screenshot", id],
    queryFn: async (): Promise<Screenshot | null> => {
      const { data, error } = await supabase
        .from("screen_captures")
        .select(
          "id, employee_name, capture_url, captured_at, app_name, window_title, device, extracted_text"
        )
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;

      const [resolvida] = await resolveUrls([data as CaptureRow]);
      return resolvida ?? null;
    },
    enabled: !!id,
  });
};
