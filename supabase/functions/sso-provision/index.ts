import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { callerTenant, mayActOnCompany, requireUserOrServiceRole } from "../_shared/auth.ts";
import {
  deveRemover,
  findExisting,
  normalizarDominios,
  payloadGoTrue,
  statusDoErro,
  validarProvedor,
  type GoTrueProvider,
  type ProviderRow,
} from "./ssoRules.ts";

/**
 * Espelha um provedor de identidade do painel (`sso_identity_providers`) no
 * Supabase Auth (GoTrue).
 *
 * Por que existe: o painel gravava so na tabela do produto. O login federado
 * quem resolve e o GoTrue (`/auth/v1/admin/sso/providers`), e essa API exige
 * service_role -- que o front nunca tem. Sem este elo o provedor ficava
 * cadastrado e o "Entrar com SSO" nunca funcionava.
 */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function gotrueHeaders() {
  return {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    "Content-Type": "application/json",
  };
}

async function listGoTrueProviders(): Promise<GoTrueProvider[]> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/sso/providers`, {
    headers: gotrueHeaders(),
  });
  if (!res.ok) throw new Error(`GoTrue list ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const body = (await res.json()) as { items?: GoTrueProvider[] };
  return body.items ?? [];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const ctx = await requireUserOrServiceRole(req);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (!ctx.isServiceRole) {
      const { data: isAdmin } = await admin.rpc("has_role", {
        _user_id: ctx.user?.id,
        _role: "admin",
      });
      if (!isAdmin) return json({ error: "forbidden" }, 403);
    }

    const body = (await req.json().catch(() => ({}))) as {
      provider_id?: string;
      action?: "sync" | "delete";
    };
    const providerId = String(body.provider_id ?? "").trim();
    if (!providerId) return json({ error: "provider_id_required" }, 400);
    const action = body.action === "delete" ? "delete" : "sync";

    const { data: raw, error } = await admin
      .from("sso_identity_providers")
      .select(
        "id, company_id, name, protocol, idp_metadata_url, idp_metadata_xml, domains, attribute_mapping, is_active"
      )
      .eq("id", providerId)
      .maybeSingle();
    if (error) throw error;
    if (!raw) return json({ error: "provider_not_found" }, 404);
    const provider = raw as ProviderRow;

    const tenant = await callerTenant(admin, ctx);
    if (!mayActOnCompany(tenant, provider.company_id)) return json({ error: "forbidden" }, 403);

    const existing = findExisting(await listGoTrueProviders(), provider.domains);

    // Remover do Auth tambem quando o painel desativa: provider inativo no
    // produto tem que parar de aceitar login no IdP.
    const mustDelete = deveRemover(action, provider.is_active);

    if (mustDelete) {
      if (!existing) return json({ ok: true, action: "deleted", gotrue_provider_id: null });
      const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/sso/providers/${existing.id}`, {
        method: "DELETE",
        headers: gotrueHeaders(),
      });
      if (!res.ok && res.status !== 404) {
        throw new Error(`GoTrue delete ${res.status}: ${(await res.text()).slice(0, 200)}`);
      }
      return json({ ok: true, action: "deleted", gotrue_provider_id: existing.id });
    }

    const recusa = validarProvedor(provider);
    if (recusa) return json(recusa, 422);

    const payload = payloadGoTrue(provider);
    if (!payload) return json({ error: "invalid_provider" }, 422);
    const domains = normalizarDominios(provider.domains);

    const target = existing
      ? `${SUPABASE_URL}/auth/v1/admin/sso/providers/${existing.id}`
      : `${SUPABASE_URL}/auth/v1/admin/sso/providers`;
    const res = await fetch(target, {
      method: existing ? "PUT" : "POST",
      headers: gotrueHeaders(),
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (!res.ok) {
      return json({ error: "gotrue_error", status: res.status, detail: text.slice(0, 400) }, 502);
    }

    const created = (() => {
      try {
        return JSON.parse(text) as GoTrueProvider;
      } catch {
        return null;
      }
    })();

    return json({
      ok: true,
      action: existing ? "updated" : "created",
      gotrue_provider_id: created?.id ?? existing?.id ?? null,
      domains,
    });
  } catch (e) {
    const message = (e as Error).message;
    const status = statusDoErro(message);
    if (status === 401) return json({ error: "unauthorized" }, 401);
    return json({ error: "internal", detail: message.slice(0, 300) }, 500);
  }
});
