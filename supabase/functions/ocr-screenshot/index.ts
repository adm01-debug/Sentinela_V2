import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { callerCompanyScope, requireUserOrServiceRole, withCompanyScope } from "../_shared/auth.ts";
import { credencialAusente } from "../_shared/env.ts";
import { resolveStoragePath } from "./capturePath.ts";
import {
  bytesParaBase64,
  detectarPalavras,
  identificadorDeCota,
  MAX_IMAGEM_BYTES,
  mimeSeguro,
  temTextoUtil,
  urlDoStoragePermitida,
} from "./ocrRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validation Schemas
const OCRRequestSchema = z
  .object({
    screenshot_id: z.string().uuid().optional(),
    image_base64: z.string().min(1).optional(),
    image_url: z.string().url().optional(),
    language: z.enum(["eng", "por", "spa", "auto"]).default("auto"),
    detect_keywords: z.boolean().default(true),
    keywords: z.array(z.string()).optional(),
    employee_id: z.string().uuid().optional(),
  })
  .refine((data) => data.screenshot_id || data.image_base64 || data.image_url, {
    message: "Either screenshot_id, image_base64, or image_url is required",
  });

// Lovable AI API endpoint for vision models
const LOVABLE_AI_URL = "https://api.lovable.dev/v1/chat/completions";

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // verify_jwt = true aceita a chave publicavel no gateway; o gate real
    // acontece aqui (ver _shared/auth.ts).
    let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
    try {
      auth = await requireUserOrServiceRole(req);
    } catch {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cota por chamador: `x-forwarded-for` e escrito pelo cliente, entao quem
    // manda um IP diferente a cada request nunca batia no teto.
    const rateLimitResult = await checkRateLimit(
      identificadorDeCota(auth as { user: { id: string } | null; isServiceRole: boolean }, req),
      "ocr-screenshot",
      20,
      60
    );

    if (!rateLimitResult.allowed) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "corpo da requisicao nao e JSON valido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const validation = OCRRequestSchema.safeParse(body);

    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: "Validation failed", details: validation.error.flatten() }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const {
      screenshot_id,
      image_base64,
      image_url,
      language,
      detect_keywords,
      keywords,
      employee_id,
    } = validation.data;

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Sem a chave, o caminho antigo (`:198-202`) gravava o texto literal
    // `[OCR service not configured - LOVABLE_API_KEY missing]` em
    // `screen_captures.extracted_text`, respondia `success: true` e marcava
    // `ocr_processed_at` — a captura ficava com dado falso no banco e NUNCA
    // seria reprocessada quando a chave chegasse, porque ja "parecia"
    // processada. Agora falha explicito, antes de baixar imagem alguma.
    const semChave = credencialAusente("LOVABLE_API_KEY");
    if (semChave) {
      return new Response(JSON.stringify(semChave), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let imageData: string | null = null;
    let imageMimeType = "image/png";

    // screen_captures tem company_id e a leitura acontece com service_role (que
    // ignora RLS): sem o escopo qualquer usuario autenticado passa o id de uma
    // captura de outra empresa e recebe o texto extraido dela.
    const scope = await callerCompanyScope(supabase, auth);

    // Get image data
    if (image_base64) {
      // base64 ocupa ~4/3 do binario: limite equivalente em caracteres.
      if (image_base64.length > Math.ceil((MAX_IMAGEM_BYTES * 4) / 3)) {
        return new Response(
          JSON.stringify({ error: "imagem acima do limite de 5 MB", code: "image_too_large" }),
          { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      imageData = image_base64;
    } else if (image_url) {
      // Sem esta trava a edge vira proxy: qualquer usuario autenticado faz o
      // runtime buscar um host arbitrario (metadata do container, rede interna).
      if (!urlDoStoragePermitida(image_url, supabaseUrl)) {
        return new Response(
          JSON.stringify({ error: "image_url deve apontar para o storage do projeto" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const response = await fetch(image_url);
      if (!response.ok) {
        return new Response(
          JSON.stringify({
            error: "nao foi possivel baixar a imagem informada",
            code: "image_fetch_failed",
            upstream_status: response.status,
          }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      imageMimeType = mimeSeguro(response.headers.get("content-type"));
      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength > MAX_IMAGEM_BYTES) {
        return new Response(
          JSON.stringify({ error: "imagem acima do limite de 5 MB", code: "image_too_large" }),
          { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      imageData = bytesParaBase64(new Uint8Array(arrayBuffer));
    } else if (screenshot_id) {
      const { data: screenshot } = await withCompanyScope(
        supabase.from("screen_captures").select("capture_url").eq("id", screenshot_id),
        scope
      ).single();

      if (screenshot?.capture_url) {
        // Download from storage
        const filePath = resolveStoragePath(screenshot.capture_url);

        const { data } = await supabase.storage.from("violation-screenshots").download(filePath);

        if (data) {
          const arrayBuffer = await data.arrayBuffer();
          if (arrayBuffer.byteLength > MAX_IMAGEM_BYTES) {
            return new Response(
              JSON.stringify({ error: "imagem acima do limite de 5 MB", code: "image_too_large" }),
              { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          imageMimeType = mimeSeguro(data.type ?? null);
          imageData = bytesParaBase64(new Uint8Array(arrayBuffer));
        }
      }
    }

    if (!imageData) {
      return new Response(JSON.stringify({ error: "Could not retrieve image data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let extractedText = "";
    let confidence = 0;

    // Use Lovable AI Vision model for OCR
    if (lovableApiKey) {
      console.warn("[OCR] Using Lovable AI Vision for text extraction");

      const languageHint =
        language === "auto"
          ? ""
          : language === "por"
            ? "The text is in Portuguese."
            : language === "spa"
              ? "The text is in Spanish."
              : "The text is in English.";

      const visionResponse = await fetch(LOVABLE_AI_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lovableApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Extract ALL visible text from this screenshot. ${languageHint}
                  
Return the extracted text exactly as it appears, preserving:
- Line breaks and formatting
- All words and numbers
- Application names and titles
- URLs if visible

ONLY return the extracted text, nothing else. If no text is visible, return "[NO TEXT DETECTED]".`,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${imageMimeType};base64,${imageData}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 4000,
        }),
      });

      if (visionResponse.ok) {
        const visionResult = await visionResponse.json();
        extractedText = visionResult.choices?.[0]?.message?.content || "";
        confidence = extractedText && extractedText !== "[NO TEXT DETECTED]" ? 0.95 : 0;
        console.warn("[OCR] Text extracted successfully, length:", extractedText.length);
      } else {
        // Antes: so `console.error`, e a funcao seguia para responder
        // `success: true` com texto vazio. Falha do provedor nao e "nenhum
        // texto na imagem".
        const errorText = await visionResponse.text();
        console.error("[OCR] Vision API error:", errorText);
        return new Response(
          JSON.stringify({
            error: "o servico de OCR recusou a requisicao",
            code: "ocr_upstream_error",
            upstream_status: visionResponse.status,
            detail: errorText.slice(0, 500),
          }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Keyword detection
    let detectedKeywords: ReturnType<typeof detectarPalavras> = [];

    if (detect_keywords && temTextoUtil(extractedText)) {
      console.warn("[OCR] Scanning for sensitive keywords");

      // Get sensitive keywords from database
      let keywordsToCheck = keywords || [];

      if (!keywordsToCheck.length) {
        const { data: sensitiveKeywords } = await supabase
          .from("sensitive_keywords")
          .select("keyword")
          .eq("is_active", true);

        keywordsToCheck = sensitiveKeywords?.map((k) => k.keyword) || [];
      }

      detectedKeywords = detectarPalavras(extractedText, keywordsToCheck);

      console.warn("[OCR] Keywords detected:", detectedKeywords.length);

      // Create violation if sensitive keywords found
      if (detectedKeywords.length > 0 && employee_id) {
        console.warn("[OCR] Creating violation alert for detected keywords");
        // Contrato de process-violation-alert (ViolationAlertSchema): so aceita os
        // campos declarados e exige employee_name ou employee_id. Antes ia
        // violation_id + evidence (desconhecidos) e sem policy_name, entao o schema
        // respondia 400 -- e invoke nao lanca em 4xx: a violacao de palavra-chave
        // nunca virava alerta. scope (de callerCompanyScope) vai junto porque sem
        // company_id o trigger preenche_company_id nao casa e a violacao nasce
        // NULL, legivel por outra empresa pela policy RESTRICTIVE.
        const { error: alertaError } = await supabase.functions.invoke("process-violation-alert", {
          body: {
            employee_id,
            company_id: scope ?? undefined,
            violation_type: "keyword_detected",
            severity: "high",
            policy_name: "Deteccao de palavras-chave sensiveis",
            description: `Palavras-chave sensiveis detectadas: ${detectedKeywords.map((k) => k.keyword).join(", ")} (captura ${screenshot_id})`,
            locale: "pt-BR",
          },
        });
        if (alertaError) {
          console.error("process-violation-alert falhou:", alertaError);
        }
      }
    }

    // Update screenshot with OCR result.
    // `extractedText` truthy nao bastava: o placeholder de credencial ausente
    // tambem era truthy e por isso entrava no banco. Hoje nao existe mais
    // placeholder, e `[NO TEXT DETECTED]` e resposta legitima do provedor
    // (imagem sem texto), por isso continua sendo gravada.
    if (screenshot_id && extractedText) {
      console.warn("[OCR] Updating screenshot record with extracted text");
      await supabase
        .from("screen_captures")
        .update({
          extracted_text: extractedText,
          ocr_processed_at: new Date().toISOString(),
        })
        .eq("id", screenshot_id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        text: extractedText,
        confidence,
        keywords_detected: detectedKeywords,
        word_count: extractedText.split(/\s+/).filter(Boolean).length,
        processed_at: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[OCR] Error:", errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

serve((req) => handleRequest(req));
