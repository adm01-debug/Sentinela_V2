import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import {
  buildVerificationResult,
  parseVerificationInput,
  type SignatureRow,
} from "../_shared/reportVerification.ts";
import { chaveDaCota } from "./verifyRules.ts";

/**
 * Portal publico de verificacao de relatorio.
 *
 * PUBLICA POR DESENHO (`verify_jwt = false`, excecao registrada em
 * scripts/ci/edge-gate-baseline.json): o QR impresso no laudo de caso
 * forense (issue-forensic-report) existe para um auditor EXTERNO conferir que
 * o documento nao foi adulterado — exigir login derrota o proposito, e o
 * SELECT de `report_signatures` e `TO authenticated` e por empresa
 * (20261122030000:105-112), entao nem logado um auditor de fora veria a linha.
 *
 * O que sai daqui e so o veredito e metadado nao sensivel. A assinatura
 * armazenada NAO e devolvida: quem tem apenas o identificador recebe
 * `signature_matches: null`, nunca o hash.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/** 20 verificacoes por minuto por IP: suficiente para uso humano, baixo para varredura. */
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_SECONDS = 60;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Chave da cota pelo IP menos forjavel da cadeia (ver verifyRules.ts).
    const chaveCota = chaveDaCota({
      realIp: req.headers.get("x-real-ip"),
      forwardedFor: req.headers.get("x-forwarded-for"),
    });
    const rate = await checkRateLimit(
      chaveCota,
      "verify-report",
      RATE_LIMIT_MAX,
      RATE_LIMIT_WINDOW_SECONDS
    );
    if (!rate.allowed) {
      return json({ error: "Muitas verificacoes seguidas. Tente novamente em 1 minuto." }, 429);
    }

    // Aceita POST com corpo JSON e GET com query, porque o QR do PDF abre a
    // pagina, que invoca por POST, mas um auditor pode querer bater direto.
    let input: { report_id?: unknown; signature?: unknown; file_sha256?: unknown } = {};
    if (req.method === "GET") {
      const url = new URL(req.url);
      input = {
        report_id: url.searchParams.get("id") ?? url.searchParams.get("report_id") ?? undefined,
        signature: url.searchParams.get("sig") ?? url.searchParams.get("signature") ?? undefined,
      };
    } else {
      input = await req.json().catch(() => ({}));
    }

    const parsed = parseVerificationInput(input);
    if (!parsed.ok) return json({ error: parsed.reason }, 400);

    // service_role de proposito: a tabela e fechada por RLS e o recorte do que
    // pode ser publico e feito aqui, em `buildVerificationResult`.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data, error } = await supabase
      .from("report_signatures")
      .select("report_id, report_type, signature, event_count, period_label, created_at, payload")
      .eq("report_id", parsed.reportId)
      .maybeSingle();

    if (error) {
      console.error("verify-report consulta falhou:", error.message);
      return json({ error: "Nao foi possivel verificar agora. Tente novamente." }, 503);
    }

    return json(
      buildVerificationResult(
        parsed.reportId,
        parsed.signature,
        (data as SignatureRow | null) ?? null,
        parsed.fileHash
      )
    );
  } catch (e) {
    console.error("verify-report erro:", e instanceof Error ? e.message : e);
    return json({ error: "Nao foi possivel verificar agora. Tente novamente." }, 500);
  }
});
