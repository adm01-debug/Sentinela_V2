/**
 * dsar-avisos
 *
 * Avisa por e-mail os administradores da empresa quando um pedido do titular
 * (LGPD art. 18) entra em `dsar_requests` e quando ele vence em ate 3 dias.
 *
 * Por que existe: o pedido nasce com prazo de 15 dias (`due_at`), mas nada
 * avisava quem tem que atender; o contador so aparecia para quem abria
 * /admin/dsar. Este e o job horario que fecha esse buraco.
 *
 *   - pedido novo (aberto e `aviso_enviado_em IS NULL`) -> 1 aviso;
 *   - avisado e vencendo em <= 3 dias, com `lembrete_vencimento_em IS NULL`
 *     -> 1 lembrete;
 *   - mesma execucao repetida -> 0 e-mail (as colunas de controle sao gravadas
 *     com filtro `IS NULL`, entao so uma execucao ganha a linha).
 *
 * Destinatarios: admins da empresa do pedido (`user_companies` + `user_roles`
 * admin). Pedido sem empresa fica pendente e e contado em `sem_empresa`; nao
 * existe envio para o titular nem para empresa diferente.
 *
 * Chamado pelo cron `dsar-avisos-hourly` (migration 20261231230000) com o
 * header x-cron-secret (valor em public.cron_secrets). Sem segredo valido o
 * gate `requireCronOrServiceRole` devolve 401.
 */
import { createClient as realCreateClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { credencialAusente } from "../_shared/env.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import { montarMensagem } from "../send-email-notification/emailRules.ts";
import {
  decideAviso,
  destinatariosValidos,
  estaAberto,
  montarEmail,
  type DecisaoDeAviso,
  type PedidoParaAviso,
} from "./avisoRules.ts";

const CRON_NAME = "dsar-avisos";
const LOTE = 200;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Decisao = Extract<DecisaoDeAviso, { tipo: "novo" | "lembrete" }>;

/** Consultas `.in(...)` em blocos: acima de ~100 URLs o PostgREST recusa. */
async function emBlocos<T>(
  ids: string[],
  consultar: (bloco: string[]) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<{ data: T[]; error: { message: string } | null }> {
  const data: T[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const r = await consultar(ids.slice(i, i + 100));
    if (r.error) return { data, error: r.error };
    data.push(...((r.data ?? []) as T[]));
  }
  return { data, error: null };
}

interface Resultado {
  avisos: number;
  lembretes: number;
  suprimidos: number;
  sem_empresa: number;
  falhas: number;
  emails_recusados: number;
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let interno = false;
  try {
    const gate = await requireCronOrServiceRole(req, CRON_NAME);
    interno = gate.cron || gate.isServiceRole;
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }
  if (!interno) return json({ error: "Unauthorized" }, 401);

  const semChave = credencialAusente("RESEND_API_KEY");
  if (semChave) return json(semChave, 503);

  const apiKey = Deno.env.get("RESEND_API_KEY") ?? "";
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const agora = new Date();
  const resultado: Resultado = {
    avisos: 0,
    lembretes: 0,
    suprimidos: 0,
    sem_empresa: 0,
    falhas: 0,
    emails_recusados: 0,
  };

  // 1. Candidatos: pedidos abertos, sem aviso ou sem lembrete. O filtro de
  //    prazo fino (<= 3 dias) e a decisao ficam em decideAviso (testado).
  const { data: candidatos, error: erroLeitura } = await supabase
    .from("dsar_requests")
    .select("id, request_type, status, due_at, subject_name, company_id, aviso_enviado_em, lembrete_vencimento_em")
    .in("status", ["pending", "in_progress"])
    .or("aviso_enviado_em.is.null,lembrete_vencimento_em.is.null")
    .order("due_at", { ascending: true })
    .limit(LOTE);
  if (erroLeitura) {
    console.error("dsar-avisos: leitura de dsar_requests falhou", erroLeitura.message);
    return json({ error: "Falha ao ler os pedidos do titular" }, 500);
  }

  const decididos: Array<{ pedido: PedidoParaAviso; decisao: Decisao }> = [];
  for (const p of (candidatos ?? []) as PedidoParaAviso[]) {
    if (!estaAberto(p.status)) continue;
    const d = decideAviso(p, agora);
    if (d.tipo === "novo" || d.tipo === "lembrete") decididos.push({ pedido: p, decisao: d });
    else resultado.suprimidos += 1;
  }

  // 2. Admins por empresa, uma consulta so para as empresas dos candidatos.
  const empresas = [...new Set(decididos.map((d) => d.pedido.company_id).filter(Boolean))] as string[];
  const adminsPorEmpresa = new Map<string, string[]>();
  if (empresas.length > 0) {
    const vinculos = await emBlocos<{ company_id: string; user_id: string }>(empresas, (bloco) =>
      supabase.from("user_companies").select("company_id, user_id").in("company_id", bloco).then((r) => r),
    );
    if (vinculos.error) {
      console.error("dsar-avisos: leitura de user_companies falhou", vinculos.error.message);
      return json({ error: "Falha ao ler os administradores" }, 500);
    }
    const porEmpresa = new Map<string, string[]>();
    for (const v of vinculos.data) {
      const lista = porEmpresa.get(v.company_id) ?? [];
      lista.push(v.user_id);
      porEmpresa.set(v.company_id, lista);
    }
    const userIds = [...new Set([...porEmpresa.values()].flat())];
    const papeis = await emBlocos(userIds, (bloco) =>
      supabase.from("user_roles").select("user_id").in("user_id", bloco).eq("role", "admin").then((r) => r),
    );
    if (papeis.error) {
      console.error("dsar-avisos: leitura de user_roles falhou", papeis.error.message);
      return json({ error: "Falha ao ler os administradores" }, 500);
    }
    const admins = new Set<string>();
    for (const r of papeis.data as Array<{ user_id: string }>) admins.add(r.user_id);
    const adminIds = [...admins];
    if (adminIds.length > 0) {
      const emailPorId = new Map<string, string>();
      const paginas = Math.ceil(adminIds.length / 1000);
      for (let page = 1; page <= paginas; page++) {
        const { data: usuarios, error: erroUsuarios } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
        if (erroUsuarios) {
          console.error("dsar-avisos: listUsers falhou", erroUsuarios.message);
          return json({ error: "Falha ao ler os administradores" }, 500);
        }
        for (const u of usuarios?.users ?? []) {
          if (u.id && u.email) emailPorId.set(u.id, u.email);
        }
      }
      for (const [companyId, ids] of porEmpresa) {
        const emails = destinatariosValidos(ids.filter((id) => admins.has(id)).map((id) => emailPorId.get(id)));
        if (emails.length > 0) adminsPorEmpresa.set(companyId, emails);
      }
    }
  }

  // 3. Envio e marcacao. A coluna de controle e gravada ANTES do envio, com
  //    filtro IS NULL: se duas execucoes se cruzarem, so uma ganha e envia.
  for (const { pedido, decisao } of decididos) {
    const companyId = pedido.company_id;
    const emails = companyId ? adminsPorEmpresa.get(companyId) ?? [] : [];
    if (!companyId || emails.length === 0) {
      resultado.sem_empresa += 1;
      continue;
    }
    const coluna = decisao.tipo === "novo" ? "aviso_enviado_em" : "lembrete_vencimento_em";
    const { data: marcado, error: erroMarca } = await supabase
      .from("dsar_requests")
      .update({ [coluna]: agora.toISOString() })
      .eq("id", pedido.id)
      .is(coluna, null)
      .select("id");
    if (erroMarca) {
      resultado.falhas += 1;
      console.error("dsar-avisos: marcacao falhou", erroMarca.message);
      continue;
    }
    if (!marcado || marcado.length === 0) {
      resultado.suprimidos += 1; // outra execucao ja marcou
      continue;
    }

    const conteudo = montarEmail({ decisao: decisao.tipo, pedido, agora });
    const msg = montarMensagem({
      to: emails,
      subject: conteudo.subject,
      html: conteudo.html,
      text: conteudo.text,
    });
    if ("erro" in msg) {
      resultado.emails_recusados += 1;
      await supabase.from("dsar_requests").update({ [coluna]: null }).eq("id", pedido.id);
      continue;
    }

    let entregue = false;
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(msg.mensagem),
      });
      entregue = resp.ok;
      if (!resp.ok) console.error("dsar-avisos: Resend recusou o envio", resp.status);
    } catch (e) {
      console.error("dsar-avisos: falha de rede no envio", e instanceof Error ? e.message : "desconhecida");
    }
    if (!entregue) {
      // Solta a marcacao para a proxima hora tentar de novo.
      resultado.falhas += 1;
      await supabase.from("dsar_requests").update({ [coluna]: null }).eq("id", pedido.id);
      continue;
    }
    if (decisao.tipo === "novo") resultado.avisos += 1;
    else resultado.lembretes += 1;
  }

  return json({ ok: true, ...resultado });
}

// No teste de comportamento o stub do supabase-js recebe o fake por
// globalThis.__dsarAvisosDeps; em producao usa o createClient real e liga a porta.
const createClient: typeof realCreateClient = realCreateClient;
if (!(globalThis as { __dsarAvisosDeps?: unknown }).__dsarAvisosDeps) {
  Deno.serve(handleRequest);
}
