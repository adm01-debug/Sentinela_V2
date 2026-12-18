import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import {
  callerCompanyId,
  companyScope,
  requireCronOrServiceRole,
  requireUserOrServiceRole,
  withCompanyScope,
} from "../_shared/auth.ts";
import { inicioDoDia, fimDoDia } from "../generate-report/reportRules.ts";
import {
  assuntoDoRelatorio,
  destinatariosValidos,
  janelaDoRelatorio,
  proximaExecucao,
  resumoExecutivo,
  tipoDoRelatorio,
  type ResumoExecutivo,
} from "./scheduledReportRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const ScheduledReportSchema = z.object({
  // Obrigatorio so para o botao "executar agora". O pg_cron chama sem
  // `report_id` e a edge percorre todos os relatorios ativos.
  report_id: z.string().uuid().optional(),
  manual: z.boolean().default(false),
  force: z.boolean().default(false),
});

const TETO_RELATORIOS = 50;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface Resultado {
  report_id: string;
  nome: string;
  tipo: string;
  records_count: number;
  status: "success" | "failed";
  destinatarios: string[];
  erro: string | null;
  resumo: ResumoExecutivo | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Antes a edge exigia JWT de usuario. O pg_cron chama com a anon key e sem
    // usuario, entao o agendamento nunca disparava em producao: so o botao
    // "executar agora" funcionava e `next_run_at` nunca era respeitado.
    // `requireCronOrServiceRole` prova a identidade pelo header x-cron-secret
    // (valor em public.cron_secrets) e continua exigindo JWT de admin para o
    // caminho do botao.
    let interno = false;
    try {
      const ctx = await requireCronOrServiceRole(req, "send-scheduled-report", { allowUser: true });
      interno = ctx.cron || ctx.isServiceRole;
    } catch {
      return json({ error: "Unauthorized" }, 401);
    }

    let user: { id: string } | null = null;
    if (!interno) {
      const auth = await requireUserOrServiceRole(req);
      user = auth.user;
      if (!user) return json({ error: "Unauthorized" }, 401);
    }

    const clientIP = req.headers.get("x-forwarded-for") || "unknown";
    const rateLimitResult = await checkRateLimit(clientIP, "send-report", 5, 60);
    if (!rateLimitResult.allowed) return json({ error: "Rate limit exceeded" }, 429);

    const parsed = ScheduledReportSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
    }
    const { report_id, manual, force } = parsed.data;

    if (!report_id && !interno) return json({ error: "report_id is required" }, 400);

    const supabase = clientAdmin();

    // `scheduled_reports` tem RLS exclusiva de admin e a tela tem AdminGuard;
    // sem esta checagem qualquer usuario logado disparava o envio de qualquer
    // relatorio e recebia os dados de todas as empresas por e-mail.
    if (user) {
      const { data: adminRoles, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .in("role", ["admin"])
        .limit(1);
      if (roleError) return json({ error: "Falha ao verificar permissao" }, 500);
      if (!adminRoles || adminRoles.length === 0) {
        return json({ error: "Forbidden: admin role required" }, 403);
      }
    }

    const callerCompany = user
      ? await callerCompanyId(supabase, { user: { id: user.id }, isServiceRole: false })
      : null;

    const query = report_id
      ? supabase.from("scheduled_reports").select("*").eq("id", report_id)
      : supabase
          .from("scheduled_reports")
          .select("*")
          .eq("is_active", true)
          .order("next_run_at", { ascending: true, nullsFirst: true })
          .limit(TETO_RELATORIOS);

    const { data: relatorios, error: reportError } = await query;
    if (reportError) {
      console.error("send-scheduled-report: leitura de scheduled_reports falhou", reportError);
      return json({ error: "Falha ao ler os relatorios agendados" }, 500);
    }
    if (!relatorios || relatorios.length === 0) {
      return report_id
        ? json({ error: "Report not found" }, 404)
        : json({ success: true, processados: 0, resultados: [] });
    }

    for (const report of relatorios) {
      // `scheduled_reports` nao tem company_id: o vinculo de tenant e o autor.
      // Sem isto um admin da empresa A disparava o relatorio agendado da B.
      if (user && report.created_by && report.created_by !== user.id) {
        const creatorCompany = await callerCompanyId(supabase, {
          user: { id: report.created_by },
          isServiceRole: false,
        });
        if (!creatorCompany || creatorCompany !== callerCompany) {
          return json({ error: "Forbidden: report from another company" }, 403);
        }
      }
    }

    const resultados: Resultado[] = [];
    for (const report of relatorios) {
      resultados.push(await executar(report, { manual, force, scopeOrigem: callerCompany }));
    }

    const falhas = resultados.filter((r) => r.status === "failed").length;
    return json({
      success: falhas === 0,
      processados: resultados.length,
      falhas,
      resultados,
      // Compatibilidade com o botao da tela, que le `data` do primeiro item.
      data: resultados.length === 1 ? resultados[0].resumo : undefined,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("send-scheduled-report error:", message);
    return json({ error: message }, 500);
  }
});

/** Client de servidor: a edge inteira roda com service_role. */
function clientAdmin() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

async function executar(
  report: Record<string, unknown>,
  ctx: { manual: boolean; force: boolean; scopeOrigem: string | null }
): Promise<Resultado> {
  const supabase = clientAdmin();
  const reportId = String(report.id);
  const nome = typeof report.name === "string" ? report.name : "";
  const base: Resultado = {
    report_id: reportId,
    nome,
    tipo: typeof report.report_type === "string" ? report.report_type : "",
    records_count: 0,
    status: "failed",
    destinatarios: [],
    erro: null,
    resumo: null,
  };

  if (report.is_active === false && !ctx.force) {
    return { ...base, erro: "Relatorio inativo" };
  }

  const tipo = tipoDoRelatorio(report.report_type);
  if (!tipo) {
    // Antes um tipo sem ramo caia no `default`, devolvia `{ message }` e era
    // gravado como `success` com records_count 1: "gerado" sem nenhum dado.
    return { ...base, erro: `Tipo de relatorio sem calculo disponivel: ${base.tipo}` };
  }

  // O cron roda com service_role e `callerCompanyId` devolve null nesse caso.
  // O escopo passa a ser a empresa do autor: sem isto o relatorio agendado
  // sairia filtrado por `company_id IS NULL` e viria sempre vazio.
  const authorCompany = report.created_by
    ? await callerCompanyId(supabase, {
        user: { id: String(report.created_by) },
        isServiceRole: false,
      })
    : null;
  const scope = companyScope(authorCompany ?? ctx.scopeOrigem);

  const { janela, inicio } = janelaDoRelatorio(report.filters);
  const desde = inicio.toISOString();

  try {
    let resumo: ResumoExecutivo;
    if (tipo === "violations") {
      const { data, error } = await withCompanyScope(
        supabase
          .from("security_violations")
          .select("severity, status")
          .gte("created_at", desde)
          .limit(5000),
        scope
      );
      if (error) throw error;
      resumo = resumoExecutivo({ violacoes: data ?? [] });
    } else if (tipo === "productivity") {
      const { data, error } = await withCompanyScope(
        supabase
          .from("productivity_logs")
          .select(
            "employee_name, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds"
          )
          .gte("created_at", desde)
          .limit(5000),
        scope
      );
      if (error) throw error;
      resumo = resumoExecutivo({ produtividade: data ?? [] });
    } else if (tipo === "activity" || tipo === "keystroke") {
      const { data, error } = await withCompanyScope(
        supabase
          .from("keystroke_logs")
          .select("employee_name, keystrokes_count, active_time_seconds, idle_time_seconds")
          .gte("recorded_at", desde)
          .limit(5000),
        scope
      );
      if (error) throw error;
      resumo = resumoExecutivo({ atividade: data ?? [] });
    } else if (tipo === "attendance") {
      // `attendance_records` nao tem company_id: o escopo vem dos colaboradores.
      let employeeQuery = supabase.from("employees").select("id");
      if (authorCompany ?? ctx.scopeOrigem) {
        employeeQuery = employeeQuery.eq("company_id", authorCompany ?? ctx.scopeOrigem!);
      }
      const { data: employees, error: empError } = await employeeQuery.limit(5000);
      if (empError) throw empError;
      const ids = (employees ?? []).map((e: Record<string, unknown>) => String(e.id));
      let registros: unknown[] = [];
      if (ids.length > 0) {
        const { data, error } = await supabase
          .from("attendance_records")
          .select("employee_id, status, late_minutes, total_worked_minutes")
          .gte("date", inicioDoDia(desde)!)
          .lte("date", fimDoDia(new Date().toISOString())!)
          .in("employee_id", ids)
          .limit(5000);
        if (error) throw error;
        registros = data ?? [];
      }
      base.records_count = registros.length;
      base.resumo = resumoExecutivo({});
      base.status = "success";
      base.erro = null;
      await concluir(reportId, report, base, ctx.manual, 0);
      return base;
    } else {
      // `summary` (rotulo `custom` na UI) junta as tres fontes.
      const [violacoes, produtividade, atividade] = await Promise.all([
        withCompanyScope(
          supabase
            .from("security_violations")
            .select("severity, status")
            .gte("created_at", desde)
            .limit(5000),
          scope
        ),
        withCompanyScope(
          supabase
            .from("productivity_logs")
            .select(
              "employee_name, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds"
            )
            .gte("created_at", desde)
            .limit(5000),
          scope
        ),
        withCompanyScope(
          supabase
            .from("keystroke_logs")
            .select("employee_name, keystrokes_count, active_time_seconds, idle_time_seconds")
            .gte("recorded_at", desde)
            .limit(5000),
          scope
        ),
      ]);
      if (violacoes.error) throw violacoes.error;
      if (produtividade.error) throw produtividade.error;
      if (atividade.error) throw atividade.error;
      resumo = resumoExecutivo({
        violacoes: violacoes.data ?? [],
        produtividade: produtividade.data ?? [],
        atividade: atividade.data ?? [],
      });
    }

    const records =
      tipo === "violations"
        ? resumo.violacoes.total
        : tipo === "productivity"
          ? resumo.produtividade.colaboradores
          : tipo === "activity" || tipo === "keystroke"
            ? resumo.atividade.amostras
            : resumo.violacoes.total +
              resumo.produtividade.colaboradores +
              resumo.atividade.amostras;

    const destinatarios = destinatariosValidos(report.recipients);
    base.records_count = records;
    base.resumo = resumo;
    base.destinatarios = destinatarios;

    // `recipients` e preenchido pelo formulario desde sempre e nunca era lido:
    // o relatorio so existia no corpo da resposta do botao. Sem destinatario o
    // agendamento gera e registra, mas nao tenta enviar.
    if (destinatarios.length > 0) {
      const html = montarHtml(nome, janela, resumo);
      const { error: notifyError } = await supabase.functions.invoke("send-email-notification", {
        body: {
          to: destinatarios,
          subject: assuntoDoRelatorio(nome, janela),
          html,
        },
      });
      if (notifyError) throw new Error(`Envio de e-mail falhou: ${notifyError.message}`);
    }

    base.status = "success";
    base.erro = null;
    await concluir(reportId, report, base, ctx.manual, destinatarios.length);
    return base;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Antes qualquer falha de consulta era engolida (`const { data } =`) e o
    // log gravava `success` com zero linha: o admin via "enviado" e o
    // colaborador nunca recebia nada.
    base.status = "failed";
    base.erro = message.slice(0, 500);
    console.error(`send-scheduled-report: relatorio ${reportId} falhou`, message);
    await concluir(reportId, report, base, ctx.manual, 0);
    return base;
  }
}

/** Grava o log da execucao e recalcula `next_run_at`. */
async function concluir(
  reportId: string,
  report: Record<string, unknown>,
  resultado: Resultado,
  manual: boolean,
  emails: number
): Promise<void> {
  const supabase = clientAdmin();
  const agora = new Date();
  const { error: logError } = await supabase.from("report_logs").insert({
    report_id: reportId,
    executed_at: agora.toISOString(),
    manual,
    status: resultado.status,
    records_count: resultado.records_count,
    error_message: resultado.erro,
  });
  if (logError) console.error("send-scheduled-report: falha ao gravar report_logs", logError);

  const proximo = proximaExecucao(
    typeof report.schedule === "string" ? report.schedule : null,
    report.filters,
    agora
  );
  const { error: updateError } = await supabase
    .from("scheduled_reports")
    .update({
      last_run_at: agora.toISOString(),
      ...(proximo ? { next_run_at: proximo.toISOString() } : {}),
    })
    .eq("id", reportId);
  if (updateError)
    console.error("send-scheduled-report: falha ao atualizar last_run_at", updateError);

  if (emails > 0) {
    console.warn(`send-scheduled-report: ${reportId} enviado para ${emails} destinatario(s)`);
  }
}

function montarHtml(nome: string, janela: string, resumo: ResumoExecutivo): string {
  const itens = resumo.destaques.map((d) => `<li>${escapar(d)}</li>`).join("");
  return [
    '<div style="font-family:system-ui,sans-serif;color:#111">',
    `<h2>${escapar(nome || "Relatorio Sentinela")}</h2>`,
    `<p style="color:#555">Periodo: ultimos ${escapar(janela)}</p>`,
    `<ul>${itens}</ul>`,
    '<p style="color:#888;font-size:12px">Gerado automaticamente pelo Sentinela.</p>',
    "</div>",
  ].join("");
}

function escapar(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
