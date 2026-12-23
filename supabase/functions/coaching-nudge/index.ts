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
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { assessBurnout } from "../_shared/burnout.ts";
import { montarNudges, type CoachingContexto } from "../_shared/coaching.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const JANELA_PADRAO_DIAS = 14;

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
    const auth = await requireUserOrServiceRole(req);
    if (!auth.ok) {
      return new Response(JSON.stringify({ error: auth.error }), {
        status: auth.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const corpo = (await req.json().catch(() => ({}))) as Corpo;
    const companyId = corpo.company_id ?? auth.companyId;
    if (!companyId) {
      return new Response(JSON.stringify({ error: "company_id obrigatorio" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Servico (service_role) pode varrer a empresa inteira; usuario logado so
    // o proprio escopo, nunca outra empresa.
    if (auth.companyId && auth.companyId !== companyId) {
      return new Response(JSON.stringify({ error: "empresa fora do escopo do chamador" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dias = Math.min(Math.max(corpo.dias ?? JANELA_PADRAO_DIAS, 1), 90);
    const ate = new Date();
    const de = new Date();
    de.setDate(de.getDate() - (dias - 1));

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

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
      const { data: nomeRow } = await admin
        .from("employees")
        .select("name")
        .eq("id", employeeId)
        .maybeSingle();

      const { data: keystrokes } = await admin
        .from("keystrokes")
        .select("active_time_seconds, idle_time_seconds, recorded_at")
        .eq("employee_id", employeeId)
        .gte("recorded_at", de.toISOString())
        .limit(5000);

      const porDia = new Map<string, { ativos: number; ociosos: number }>();
      for (const k of keystrokes ?? []) {
        const dia = String(k.recorded_at ?? "").slice(0, 10);
        if (!dia) continue;
        const atual = porDia.get(dia) ?? { ativos: 0, ociosos: 0 };
        atual.ativos += Number(k.active_time_seconds ?? 0);
        atual.ociosos += Number(k.idle_time_seconds ?? 0);
        porDia.set(dia, atual);
      }

      const diasSerie = [...porDia.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([day, v]) => {
          const total = v.ativos + v.ociosos;
          return {
            day,
            activeHours: v.ativos / 3600,
            productivity: total > 0 ? (v.ativos / total) * 100 : 0,
          };
        });

      const burnout = assessBurnout(
        diasSerie.map((d) => ({
          day: d.day,
          activeHours: d.activeHours,
          productivity: d.productivity,
        })),
      );

      const ctx: CoachingContexto = {
        colaboradorId: employeeId,
        nome: (nomeRow?.name as string) ?? "Colaborador",
        burnoutNivel: burnout.level,
        burnoutSinais: burnout.signals.map((s) => s.label),
        focoHoras: diasSerie.map((d) => (d.productivity > 0 ? d.activeHours : 0)),
        diasPeriodo: dias,
      };

      const nudges = montarNudges(ctx);
      const idsAtuais = new Set(nudges.map((n) => n.id));

      for (const n of nudges) {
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
          { onConflict: "company_id,employee_id,nudge_id" },
        );
        if (error) throw error;
        gerados += 1;
      }

      // Sinal que sumiu nao fica aberto para sempre na tela do gestor.
      const { data: abertos } = await admin
        .from("coaching_nudges")
        .select("id, nudge_id")
        .eq("company_id", companyId)
        .eq("employee_id", employeeId)
        .is("resolvido_at", null);
      const paraFechar = (abertos ?? []).filter((r) => !idsAtuais.has(r.nudge_id as string));
      if (paraFechar.length > 0) {
        const { error } = await admin
          .from("coaching_nudges")
          .update({ resolvido_at: new Date().toISOString() })
          .in(
            "id",
            paraFechar.map((r) => r.id as string),
          );
        if (error) throw error;
        resolvidos += paraFechar.length;
      }
    }

    return new Response(
      JSON.stringify({
        colaboradores: alvoIds.length,
        nudges_gerados: gerados,
        nudges_encerrados: resolvidos,
        periodo: { de: diaLocal(de), ate: diaLocal(ate), dias },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "erro inesperado";
    return new Response(JSON.stringify({ error: mensagem }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
