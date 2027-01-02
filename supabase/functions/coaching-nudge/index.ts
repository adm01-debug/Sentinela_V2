// ------------------------------------------------------------------ coaching-nudge
//
// Transforma o que o sistema ja mediu em empurrao acionavel. Le a serie do
// periodo, chama `montarNudges` (puro, testado em _shared/coaching_test.ts) e
// grava o resultado em `coaching_nudges`.
//
// Regra de nao repetir: o nudge e upsert por (company_id, employee_id,
// nudge_id). Se o sinal continua, so atualiza o texto; se o sinal sumiu, marca
// `resolvido_at`. O gestor pode tratar antes disso pela tela.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  callerCompanyId,
  requireCronOrServiceRole,
  requireUserOrServiceRole,
} from "../_shared/auth.ts";
import { assessBurnout } from "../_shared/burnout.ts";
import { montarNudges, type CoachingContexto } from "../_shared/coaching.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const JANELA_PADRAO_DIAS = 14;
const PAGINA = 1000;
const TETO_REGISTROS = 20_000;

function diaLocal(d: Date): string {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

interface Corpo {
  company_id?: string;
  employee_id?: string;
  dias?: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // O agendamento diario prova a identidade por x-cron-secret.
    let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
    if (req.headers.has("x-cron-secret")) {
      await requireCronOrServiceRole(req, "coaching-nudge");
      auth = { user: null, isServiceRole: true };
    } else {
      auth = await requireUserOrServiceRole(req);
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Usuario logado so enxerga a propria empresa; service_role (cron/backoffice)
    // pode pedir qualquer uma e, sem company_id, varre todas.
    const escopo = await callerCompanyId(admin, auth);
    const corpo = (await req.json().catch(() => ({}))) as Corpo;
    const companyId = corpo.company_id ?? escopo;
    if (!escopo && !companyId) {
      return new Response(JSON.stringify({ error: "company_id obrigatorio" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Usuario sem empresa nao pode escolher uma pelo corpo do pedido.
    if (!auth.isServiceRole && escopo !== companyId) {
      return new Response(JSON.stringify({ error: "empresa fora do escopo do chamador" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dias = Math.min(Math.max(corpo.dias ?? JANELA_PADRAO_DIAS, 1), 90);
    // So dias fechados: o de hoje ainda esta pela metade e pareceria uma queda.
    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);
    const ate = new Date(hoje.getTime() - 1);
    const de = new Date(hoje);
    de.setUTCDate(de.getUTCDate() - dias);

    // Quem avaliar: o pedido pontual, ou todos os colaboradores ativos.
    let alvoIds: string[] = [];
    if (corpo.employee_id) {
      alvoIds = [corpo.employee_id];
    } else {
      const { data: ativos, error: errAtivos } = await admin
        .from("employees")
        .select("id")
        .eq("company_id", companyId)
        .eq("status", "active")
        .limit(500);
      if (errAtivos) throw errAtivos;
      alvoIds = (ativos ?? []).map((e) => e.id as string);
    }

    let gerados = 0;
    let resolvidos = 0;

    for (const employeeId of alvoIds) {
      const { data: nomeRow, error: errNome } = await admin
        .from("employees")
        .select("name")
        .eq("id", employeeId)
        .eq("company_id", companyId)
        .maybeSingle();
      if (errNome) throw errNome;
      const nome = (nomeRow?.name as string | undefined) ?? "";
      if (!nome) continue;

      // keystroke_logs liga o registro ao colaborador pelo nome, nao pelo id.
      // Paginado porque o PostgREST corta cada resposta em 1000 linhas.
      const registros: Array<Record<string, unknown>> = [];
      for (let inicio = 0; inicio < TETO_REGISTROS; inicio += PAGINA) {
        const { data: pagina, error: errRegistros } = await admin
          .from("keystroke_logs")
          .select("active_time_seconds, idle_time_seconds, recorded_at")
          .eq("company_id", companyId)
          .eq("employee_name", nome)
          .gte("recorded_at", de.toISOString())
          .lt("recorded_at", hoje.toISOString())
          .order("recorded_at", { ascending: false })
          .order("id")
          .range(inicio, inicio + PAGINA - 1);
        if (errRegistros) throw errRegistros;
        registros.push(...(pagina ?? []));
        if ((pagina ?? []).length < PAGINA) break;
      }

      const porDia = new Map<string, { ativos: number; ociosos: number }>();
      for (const k of registros) {
        const dia = String(k.recorded_at ?? "").slice(0, 10);
        if (!dia) continue;
        const atual = porDia.get(dia) ?? { ativos: 0, ociosos: 0 };
        atual.ativos += Number(k.active_time_seconds ?? 0);
        atual.ociosos += Number(k.idle_time_seconds ?? 0);
        porDia.set(dia, atual);
      }

      // Dia so com digitacao (0 ativo, 0 ocioso) nao foi medido: fica de fora,
      // como em behavior-pattern.
      const diasSerie = [...porDia.entries()]
        .filter(([, v]) => v.ativos + v.ociosos > 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([day, v]) => ({
          day,
          activeHours: v.ativos / 3600,
          productivity: (v.ativos / (v.ativos + v.ociosos)) * 100,
        }));
      // O agente de computador so manda tempo ativo em alguns eventos. Sem ele
      // na maioria dos dias, "o foco sumiu" seria alarme falso.
      const comAtivo = diasSerie.filter((d) => d.activeHours > 0).length;
      const focoMedido = comAtivo * 2 >= diasSerie.length;

      const burnout = assessBurnout(
        diasSerie.map((d) => ({
          day: d.day,
          activeHours: d.activeHours,
          productivity: d.productivity,
        }))
      );

      const ctx: CoachingContexto = {
        colaboradorId: employeeId,
        nome,
        burnoutNivel: burnout.level,
        burnoutSinais: burnout.signals.map((s) => s.label),
        focoHoras: focoMedido ? diasSerie.map((d) => d.activeHours) : [],
        diasPeriodo: dias,
      };

      const nudges = montarNudges(ctx);
      const idsAtuais = new Set(nudges.map((n) => n.id));

      const { data: existentes, error: errExistentes } = await admin
        .from("coaching_nudges")
        .select("id, nudge_id, resolvido_at, ja_enviado_at")
        .eq("company_id", companyId)
        .eq("employee_id", employeeId);
      if (errExistentes) throw errExistentes;
      // `ja_enviado_at` marca que o sinal segue presente. Com ele e `resolvido_at`
      // juntos, o gestor ja tratou: nao reabre ate o sinal sumir e voltar.
      const tratados = new Set(
        (existentes ?? [])
          .filter((r) => r.resolvido_at && r.ja_enviado_at)
          .map((r) => r.nudge_id as string)
      );

      for (const n of nudges) {
        if (tratados.has(n.id)) continue;
        const { error } = await admin.from("coaching_nudges").upsert(
          {
            company_id: companyId,
            employee_id: employeeId,
            nudge_id: n.id,
            tom: n.tom,
            titulo: n.titulo,
            mensagem: n.mensagem,
            acao: n.acao,
            prioridade: n.prioridade,
            ja_enviado_at: new Date().toISOString(),
            resolvido_at: null,
          },
          { onConflict: "company_id,employee_id,nudge_id" }
        );
        if (error) throw error;
        gerados += 1;
      }

      // Sinal que sumiu nao fica aberto para sempre na tela do gestor.
      const sumiram = (existentes ?? []).filter(
        (r) => (r.ja_enviado_at || !r.resolvido_at) && !idsAtuais.has(r.nudge_id as string)
      );
      for (const r of sumiram) {
        const { error } = await admin
          .from("coaching_nudges")
          .update({
            resolvido_at: r.resolvido_at ?? new Date().toISOString(),
            ja_enviado_at: null,
          })
          .eq("id", r.id as string);
        if (error) throw error;
        if (!r.resolvido_at) resolvidos += 1;
      }
    }

    // Quem saiu da lista de ativos nao e mais avaliado: os avisos abertos fecham.
    if (!corpo.employee_id) {
      const { data: inativos, error: errInativos } = await admin
        .from("employees")
        .select("id")
        .eq("company_id", companyId)
        .neq("status", "active")
        .limit(500);
      if (errInativos) throw errInativos;
      if (inativos?.length) {
        const { data: fechados, error } = await admin
          .from("coaching_nudges")
          .update({ resolvido_at: new Date().toISOString(), ja_enviado_at: null })
          .eq("company_id", companyId)
          .in(
            "employee_id",
            inativos.map((e) => e.id as string)
          )
          .is("resolvido_at", null)
          .select("id");
        if (error) throw error;
        resolvidos += fechados?.length ?? 0;
      }
    }

    return new Response(
      JSON.stringify({
        colaboradores: alvoIds.length,
        nudges_gerados: gerados,
        nudges_encerrados: resolvidos,
        periodo: { de: diaLocal(de), ate: diaLocal(ate), dias },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "erro inesperado";
    return new Response(JSON.stringify({ error: mensagem }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
