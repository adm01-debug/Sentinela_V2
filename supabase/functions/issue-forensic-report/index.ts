import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { encode as base64 } from "https://deno.land/std@0.168.0/encoding/base64.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { callerCompanyId, requireUserOrServiceRole } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { montarLaudoPdf } from "../_shared/forensicReportPdf.ts";
import {
  assinar,
  FORMATO_LAUDO,
  LIMITE_DE_LINHAS,
  montarConteudo,
  novoReportId,
  sha256Hex,
  TIPO_LAUDO_FORENSE,
  type AtividadeRow,
  type CasoRow,
  type EventoRow,
} from "../_shared/forensicReport.ts";

/**
 * Emite o laudo de um caso forense (decisao D30, etapa E146).
 *
 * So administrador da empresa dona do caso. O servidor le o caso, assina o
 * conteudo, gera o PDF e grava em `report_signatures` a assinatura e a impressao
 * digital do arquivo. O portal `/verify-report` confere pelo QR e pelo arquivo.
 *
 * O conteudo do caso NAO vai para `report_signatures.payload`: a leitura dessa
 * tabela e liberada a toda a empresa, e o caso, so a administrador.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LAUDOS_POR_MINUTO = 10;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const indisponivel = (etapa: string, detalhe: string) => {
  console.error(`issue-forensic-report ${etapa}:`, detalhe);
  return json({ error: "Não foi possível emitir o laudo agora. Tente novamente." }, 503);
};

export const handleRequest = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  try {
    const { user } = await requireUserOrServiceRole(req).catch(() => ({ user: null }));
    // Laudo tem emissor: credencial de servidor, sem pessoa, tambem e recusada.
    if (!user) return json({ error: "Sessão inválida" }, 401);

    const cota = await checkRateLimit(
      `user:${user.id}`,
      "issue-forensic-report",
      LAUDOS_POR_MINUTO,
      60
    );
    if (!cota.allowed) {
      return json({ error: "Muitos laudos seguidos. Tente novamente em 1 minuto." }, 429);
    }

    const corpo = (await req.json().catch(() => null)) as { case_id?: unknown } | null;
    const caseId = typeof corpo?.case_id === "string" ? corpo.case_id.trim() : "";
    if (!UUID_RE.test(caseId)) return json({ error: "Caso inválido" }, 400);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data: ehAdmin, error: papelError } = await admin.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (papelError) return indisponivel("papel", papelError.message);
    if (ehAdmin !== true) return json({ error: "Só administrador emite laudo" }, 403);

    const companyId = await callerCompanyId(admin, { user, isServiceRole: false });
    if (!companyId) return json({ error: "Usuário sem empresa vinculada" }, 403);

    // service_role ignora RLS: o recorte por empresa vai em toda consulta. Caso
    // de outra empresa responde igual a caso inexistente.
    const { data: caso, error: casoError } = await admin
      .from("forensic_cases")
      .select(
        "id, company_id, title, summary, severity, status, employee_name, due_at, resolution, closed_at, created_at"
      )
      .eq("id", caseId)
      .eq("company_id", companyId)
      .maybeSingle();
    if (casoError) return indisponivel("caso", casoError.message);
    if (!caso) return json({ error: "Caso não encontrado" }, 404);

    const [eventos, atividades] = await Promise.all([
      admin
        .from("forensic_case_events")
        .select("source, source_id, occurred_at, label, created_at")
        .eq("case_id", caseId)
        .eq("company_id", companyId)
        .order("created_at", { ascending: true })
        .limit(LIMITE_DE_LINHAS),
      admin
        .from("forensic_case_activity")
        .select("action, created_at")
        .eq("case_id", caseId)
        .eq("company_id", companyId)
        .order("created_at", { ascending: true })
        .limit(LIMITE_DE_LINHAS),
    ]);
    if (eventos.error) return indisponivel("eventos", eventos.error.message);
    if (atividades.error) return indisponivel("atividades", atividades.error.message);

    const linhasDeEvento = (eventos.data ?? []) as EventoRow[];
    const linhasDeAtividade = (atividades.data ?? []) as AtividadeRow[];
    if (linhasDeEvento.length >= LIMITE_DE_LINHAS || linhasDeAtividade.length >= LIMITE_DE_LINHAS) {
      return json({ error: "Caso grande demais para um único laudo" }, 422);
    }

    const agora = new Date();
    const reportId = novoReportId(agora);
    const conteudo = montarConteudo({
      reportId,
      emitidoEm: agora.toISOString(),
      caso: caso as CasoRow,
      eventos: linhasDeEvento,
      atividades: linhasDeAtividade,
    });
    const signature = await assinar(conteudo);
    const pdf = await montarLaudoPdf(
      conteudo,
      signature,
      Deno.env.get("SITE_URL") || "https://sentinela-v2.vercel.app"
    );

    const { error: assinaturaError } = await admin.from("report_signatures").insert({
      report_id: reportId,
      report_type: TIPO_LAUDO_FORENSE,
      signature,
      payload: {
        formato: FORMATO_LAUDO,
        algoritmo: "SHA-256",
        case_id: caseId,
        file_sha256: await sha256Hex(pdf),
      },
      event_count: linhasDeEvento.length,
      generated_by: user.id,
      company_id: companyId,
    });
    if (assinaturaError) return indisponivel("assinatura", assinaturaError.message);

    const { error: trilhaError } = await admin.from("forensic_case_activity").insert({
      company_id: companyId,
      case_id: caseId,
      user_id: user.id,
      action: "report_issued",
      detail: { report_id: reportId, signature },
    });
    if (trilhaError) {
      // Laudo valido sem registro no caso seria emissao invisivel: desfaz.
      const { error: desfazerError } = await admin
        .from("report_signatures")
        .delete()
        .eq("report_id", reportId);
      if (desfazerError) {
        console.error("issue-forensic-report desfazer:", reportId, desfazerError.message);
      }
      return indisponivel("trilha", trilhaError.message);
    }

    return json({ report_id: reportId, signature, conteudo, pdf_base64: base64(pdf.buffer) });
  } catch (e) {
    return indisponivel("erro", e instanceof Error ? e.message : String(e));
  }
};

serve(handleRequest);
