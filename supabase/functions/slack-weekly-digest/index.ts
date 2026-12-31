/**
 * slack-weekly-digest
 * Envia o digest dos ultimos 7 dias pelo `slack-notify`.
 *
 * Multi-tenant:
 *  - Para cada empresa que tenha ao menos uma integracao Slack ativa (com
 *    `company_id` definido), gera um digest filtrado por essa empresa.
 *  - Tambem envia um digest global agregando todas as metricas, roteando
 *    apenas para integracoes globais.
 *
 * Agendado toda segunda 09:00 UTC via pg_cron. Tambem aceita o botao
 * "executar agora" da tela de admin.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { requireCronOrServiceRole, requireUserOrServiceRole } from "../_shared/auth.ts";
import {
  contarSeveridades,
  duracaoLegivel,
  inicioDaJanela,
  mensagemDoDigest,
  motivoDePular,
  rotuloDeEscopo,
  resumoDaExecucao,
  severidadeDoDigest,
  statusDaExecucao,
  tituloDoDigest,
  type Execucao,
  type TotaisDigest,
} from "./digestRules.ts";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface Digest {
  severity: string;
  fields: Record<string, string>;
  totals: TotaisDigest;
}

async function buildDigest(
  supabase: SupabaseClient,
  since: string,
  scope: { company_id: string | null; company_name: string | null }
): Promise<Digest> {
  const isGlobal = scope.company_id === null;

  // Antes cada consulta era `const { data } = await ...` sem o `error`: banco
  // fora do ar devolvia data nulo, o digest saia com "0 violacoes" e o canal
  // recebia verde no pior momento possivel.
  let vq = supabase.from("security_violations").select("severity").gte("created_at", since);
  if (!isGlobal) vq = vq.eq("company_id", scope.company_id);
  const { data: violations, error: violationsError } = await vq;
  if (violationsError) throw new Error(`security_violations: ${violationsError.message}`);

  const bySeverity = contarSeveridades((violations ?? []) as Record<string, unknown>[]);

  // A DLQ nao tem company_id: entra apenas no digest global.
  let dlqPending = 0;
  let dlqReplayed = 0;
  let avgP95 = 0;
  if (isGlobal) {
    const { count: p, error: pendingError } = await supabase
      .from("slack_notification_dlq")
      .select("id", { count: "exact", head: true })
      .is("replayed_at", null);
    if (pendingError) throw new Error(`slack_notification_dlq pendentes: ${pendingError.message}`);
    dlqPending = p ?? 0;

    const { count: r, error: replayedError } = await supabase
      .from("slack_notification_dlq")
      .select("id", { count: "exact", head: true })
      .not("replayed_at", "is", null)
      .gte("replayed_at", since);
    if (replayedError)
      throw new Error(`slack_notification_dlq reenviadas: ${replayedError.message}`);
    dlqReplayed = r ?? 0;

    const { data: mttrRows, error: mttrError } = await supabase
      .from("slack_webhook_mttr")
      .select("mttr_p95_seconds");
    if (mttrError) throw new Error(`slack_webhook_mttr: ${mttrError.message}`);
    const linhas = (mttrRows ?? []) as Array<Record<string, unknown>>;
    if (linhas.length > 0) {
      const soma = linhas.reduce((a, r) => a + Number(r.mttr_p95_seconds ?? 0), 0);
      const media = soma / linhas.length;
      avgP95 = Number.isFinite(media) && media > 0 ? Math.round(media) : 0;
    }
  }

  let dq = supabase
    .from("violation_disputes")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");
  if (!isGlobal) dq = dq.eq("company_id", scope.company_id);
  const { count: disputesOpen, error: disputesError } = await dq;
  if (disputesError) throw new Error(`violation_disputes: ${disputesError.message}`);

  const totals: TotaisDigest = {
    violations: bySeverity.total,
    by_severity: bySeverity,
    disputes_open: disputesOpen ?? 0,
    dlq_pending: dlqPending,
    dlq_replayed_7d: dlqReplayed,
    mttr_p95_avg_seconds: avgP95,
  };

  const fields: Record<string, string> = {
    escopo: rotuloDeEscopo(scope.company_name, scope.company_id),
    violacoes_total: String(bySeverity.total),
    criticas: String(bySeverity.critical),
    altas: String(bySeverity.high),
    medias: String(bySeverity.medium),
    baixas: String(bySeverity.low),
    disputas_abertas: String(disputesOpen ?? 0),
  };
  // Severidade ausente/invalida nao pode sumir do relatorio: antes ela era
  // somada em `medium` e o numero que a diretoria lê ficava inflado.
  if (bySeverity.sem_severidade > 0) {
    fields.sem_severidade = String(bySeverity.sem_severidade);
  }
  if (isGlobal) {
    fields.dlq_pendentes = String(dlqPending);
    fields.dlq_reenviadas_7d = String(dlqReplayed);
    fields.mttr_p95_medio = duracaoLegivel(avgP95);
  }

  return { severity: severidadeDoDigest(bySeverity), fields, totals };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const inicio = Date.now();

  let interno = false;
  try {
    const ctx = await requireCronOrServiceRole(req, "slack-weekly-digest", { allowUser: true });
    interno = ctx.cron || ctx.isServiceRole;
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // O botao "executar agora" chama com o JWT de um usuario logado. O digest
  // agrega TODAS as empresas e publica no Slack de cada uma; antes `allowUser`
  // aceitava qualquer conta, entao um usuario comum disparava a divulgacao
  // consolidada da base inteira. Agora exige admin, igual ao resto do painel.
  if (!interno) {
    const auth = await requireUserOrServiceRole(req).catch(() => null);
    const userId = auth?.user?.id;
    if (!userId) return json({ error: "Unauthorized" }, 401);
    const { data: adminRoles, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .in("role", ["admin"])
      .limit(1);
    if (roleError) return json({ error: "Falha ao verificar permissao" }, 500);
    if (!adminRoles || adminRoles.length === 0) {
      return json({ error: "Forbidden: admin role required" }, 403);
    }
  }

  const since = inicioDaJanela();

  const { data: tenantIntegrations, error: integError } = await supabase
    .from("slack_integrations")
    .select("company_id, companies:company_id(id, name)")
    .not("company_id", "is", null)
    .eq("is_active", true);
  if (integError) {
    console.error("slack-weekly-digest: leitura de slack_integrations falhou", integError);
    return json({ error: "Falha ao ler as integracoes Slack" }, 500);
  }

  const companies = new Map<string, string | null>();
  for (const row of (tenantIntegrations ?? []) as Array<Record<string, unknown>>) {
    const id = typeof row.company_id === "string" ? row.company_id : null;
    if (!id) continue;
    const rel = row.companies as { name?: string } | null | undefined;
    companies.set(id, rel?.name ?? null);
  }

  const runs: Execucao[] = [];

  async function enviar(
    scope: "global" | "company",
    companyId: string | null,
    companyName: string | null
  ): Promise<void> {
    const digest = await buildDigest(supabase, since, {
      company_id: companyId,
      company_name: companyName,
    });

    // Semana sem violacao, disputa nem fila pendente nao precisa acender
    // alerta no canal: antes o digest semanal saia sempre como `warning`,
    // inclusive quando nao havia nada, e por isso ninguem olhava mais.
    const motivo = motivoDePular(digest.totals);
    if (motivo) {
      runs.push({
        scope,
        company_id: companyId,
        dispatched: false,
        skipped: true,
        status: 200,
        motivo,
      });
      return;
    }

    const res = await fetch(`${supabaseUrl}/functions/v1/slack-notify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({
        event_type: "weekly_digest",
        severity: digest.severity,
        title: tituloDoDigest(companyName),
        message: mensagemDoDigest(digest.totals, companyName),
        fields: digest.fields,
        ...(companyId ? { company_id: companyId } : {}),
      }),
    });
    runs.push({
      scope,
      company_id: companyId,
      dispatched: res.ok,
      skipped: false,
      status: res.status,
      motivo: res.ok ? null : `slack-notify respondeu ${res.status}`,
    });
  }

  try {
    await enviar("global", null, null);
    for (const [companyId, companyName] of companies.entries()) {
      await enviar("company", companyId, companyName);
      // throttle leve para nao saturar o Slack
      await new Promise((r) => setTimeout(r, 300));
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("slack-weekly-digest: falha ao montar o digest", message);
    // Antes a excecao de fetch/consulta derrubava o handler sem registrar a
    // falha em `edge_function_logs`: o cron aparecia verde toda semana.
    await supabase.from("edge_function_logs").insert({
      function_name: "slack-weekly-digest",
      method: "CRON",
      status: 500,
      duration_ms: Date.now() - inicio,
      error_message: message.slice(0, 500),
      payload_summary: resumoDaExecucao(runs),
    });
    return json({ ok: false, error: message, runs }, 500);
  }

  const status = statusDaExecucao(runs);
  await supabase.from("edge_function_logs").insert({
    function_name: "slack-weekly-digest",
    method: "CRON",
    status,
    // Antes ia `duration_ms: 0` fixo, o que inutilizava a coluna.
    duration_ms: Date.now() - inicio,
    payload_summary: resumoDaExecucao(runs),
  });

  return json({ ok: status === 200, status, runs });
});
