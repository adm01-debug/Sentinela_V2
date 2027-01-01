import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { credencialAusente, lerCredencial } from "../_shared/env.ts";
import { lerLink } from "../_shared/ackLink.ts";

/**
 * Pagina publica do link individual de aceite de politica (E059).
 *
 * PUBLICA POR DESENHO (`verify_jwt = false`, excecao registrada em
 * scripts/ci/edge-gate-baseline.json, como `verify-report`): quem recebe o
 * e-mail e um funcionario sem login no Sentinela; exigir conta derrotaria o
 * proposito do link. A unica prova de identidade e a assinatura HMAC do token,
 * que carrega funcionario, politica e prazo (`_shared/ackLink.ts`).
 *
 * Dois metodos:
 *  - GET  ?t=<token>  devolve o NOME da politica e de quem e o link. Nada mais:
 *         nem e-mail, nem quem ainda nao assinou.
 *  - POST {token}     grava o aceite em `policy_acknowledgments` (service_role)
 *         com data, versao e vinculo do login quando o e-mail casar com
 *         auth.users. Idempotente: repetir nao duplica.
 *
 * Token alterado, vencido ou com outro segredo: 401 e NENHUMA gravacao.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/** Versao gravada no aceite: a mesma que a tela usa em PolicyAcknowledgmentDialog. */
export const POLICY_VERSION = "1.0";

const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_SECONDS = 60;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function adminClient(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !serviceRoleKey) throw new Error("SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes");
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function ipDoCliente(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const cadeia = req.headers.get("x-forwarded-for") ?? "";
  const primeiro = cadeia.split(",")[0]?.trim();
  return primeiro || "sem-ip";
}

/** Nome do funcionario e da politica para o link, sem nada alem disso. */
export async function lerDestinoDoLink(
  admin: SupabaseClient,
  funcionarioId: string,
  politicaId: string
): Promise<{ funcionario: string; politica: string } | null> {
  const [funcionarioRes, politicaRes] = await Promise.all([
    admin.from("employees").select("id, name").eq("id", funcionarioId).maybeSingle(),
    admin.from("security_policies").select("id, name, enabled").eq("id", politicaId).maybeSingle(),
  ]);
  if (funcionarioRes.error) throw funcionarioRes.error;
  if (politicaRes.error) throw politicaRes.error;
  const funcionario = funcionarioRes.data as { name: string | null } | null;
  const politica = politicaRes.data as { name: string | null; enabled: boolean } | null;
  if (!funcionario || !politica) return null;
  // Politica desativada depois do envio: o link deixa de valer, senao a empresa
  // cobraria ciencia de texto que tirou do ar.
  if (!politica.enabled) return null;
  return { funcionario: funcionario.name ?? "", politica: politica.name ?? "" };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const faltando = credencialAusente("ACK_LINK_SECRET");
    if (faltando) return json(faltando, 503);
    const segredo = lerCredencial("ACK_LINK_SECRET");

    const daCota = await checkRateLimit(
      `policy-ack:${ipDoCliente(req)}`,
      "policy-acknowledgment",
      RATE_LIMIT_MAX,
      RATE_LIMIT_WINDOW_SECONDS
    );
    if (!daCota.allowed) return json({ error: "Muitas tentativas. Aguarde 1 minuto." }, 429);

    const url = new URL(req.url);

    if (req.method === "GET") {
      const pedido = await lerLink(url.searchParams.get("t"), segredo, Date.now());
      if (!pedido) return json({ error: "Link invalido ou vencido" }, 401);
      const destino = await lerDestinoDoLink(adminClient(), pedido.funcionario, pedido.politica);
      if (!destino) return json({ error: "Link invalido ou vencido" }, 401);
      return json({ ok: true, ...destino, expira: pedido.expira });
    }

    if (req.method === "POST") {
      let corpo: { token?: unknown } = {};
      try {
        corpo = (await req.json()) as { token?: unknown };
      } catch {
        return json({ error: "Corpo invalido" }, 400);
      }
      const token = typeof corpo.token === "string" ? corpo.token : null;
      const pedido = await lerLink(token, segredo, Date.now());
      if (!pedido) return json({ error: "Link invalido ou vencido" }, 401);

      const admin = adminClient();
      const destino = await lerDestinoDoLink(admin, pedido.funcionario, pedido.politica);
      if (!destino) return json({ error: "Link invalido ou vencido" }, 401);

      await registrarAceite(admin, pedido.funcionario, pedido.politica, ipDoCliente(req));
      return json({ ok: true, registered: true, politica: destino.politica });
    }

    return json({ error: "Metodo nao suportado" }, 405);
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "erro desconhecido";
    console.error("policy-acknowledgment falhou:", mensagem);
    return json({ error: "Falha ao registrar a ciencia" }, 500);
  }
});

/**
 * Grava o aceite com data, versao e (quando o e-mail casa com um login) o
 * `user_id`. O nome gravado e o do funcionario, porque o relatorio cruza por
 * nome normalizado (usePolicyAckPendings.buildPendingAcks).
 */
export async function registrarAceite(
  admin: SupabaseClient,
  funcionarioId: string,
  politicaId: string,
  ip: string
): Promise<void> {
  const { data: funcionario, error } = await admin
    .from("employees")
    .select("name, email")
    .eq("id", funcionarioId)
    .maybeSingle();
  if (error) throw error;
  const nome = (funcionario as { name: string | null; email: string | null } | null)?.name ?? null;
  if (!nome) throw new Error("funcionario_sem_nome");

  const linhas = await aceitesExistentes(admin, nome, politicaId);
  if (linhas > 0) return;

  const userId = await idDoLoginPorEmail(
    admin,
    (funcionario as { email: string | null }).email
  );

  const { error: insercaoErro } = await admin.from("policy_acknowledgments").insert({
    employee_name: nome,
    user_id: userId,
    policy_id: politicaId,
    policy_version: POLICY_VERSION,
    acknowledged_at: new Date().toISOString(),
    ip_address: ip,
    device_name: "link de e-mail",
  });
  if (insercaoErro) throw insercaoErro;
}

async function aceitesExistentes(
  admin: SupabaseClient,
  nome: string,
  politicaId: string
): Promise<number> {
  const { data, count, error } = await admin
    .from("policy_acknowledgments")
    .select("id", { count: "exact", head: true })
    .eq("employee_name", nome)
    .eq("policy_id", politicaId);
  if (error) throw error;
  return count ?? (data as unknown[] | null)?.length ?? 0;
}

async function idDoLoginPorEmail(
  admin: SupabaseClient,
  email: string | null
): Promise<string | null> {
  const alvo = (email ?? "").trim().toLowerCase();
  if (!alvo) return null;
  // `policy_acknowledgments.user_id` alimenta o RPC `my_policy_acknowledgment_status`
  // (migration 20261122140000), que e como o app do funcionario sabe que ja assinou.
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw error;
  const achado = (data?.users ?? []).find((u) => (u.email ?? "").toLowerCase() === alvo);
  return achado?.id ?? null;
}
