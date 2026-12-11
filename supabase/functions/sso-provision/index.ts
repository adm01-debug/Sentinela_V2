import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { callerTenant, mayActOnCompany, requireUserOrServiceRole } from "../_shared/auth.ts";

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

type GoTrueProvider = { id: string; domains?: { domain?: string }[] };
type ProviderRow = {
  id: string;
  company_id: string;
  name: string;
  protocol: string;
  idp_metadata_url: string | null;
  idp_metadata_xml: string | null;
  domains: string[];
  attribute_mapping: Record<string, unknown> | null;
  is_active: boolean;
};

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

function domainsOf(provider: GoTrueProvider): string[] {
  return (provider.domains ?? []).map((d) => (d.domain ?? "").toLowerCase()).filter(Boolean);
}

/** O GoTrue so diz qual provider cobre um dominio; casamos pelos dominios do painel. */
function findExisting(providers: GoTrueProvider[], domains: string[]): GoTrueProvider | undefined {
  const alvo = new Set(domains.map((d) => d.toLowerCase()));
  return providers.find((p) => domainsOf(p).some((d) => alvo.has(d)));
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

    const existing = findExisting(await listGoTrueProviders(), provider.domains ?? []);

    // Remover do Auth tambem quando o painel desativa: provider inativo no
    // produto tem que parar de aceitar login no IdP.
    const mustDelete = action === "delete" || !provider.is_active;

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

    if (provider.protocol !== "saml") {
      return json(
        {
          error: "protocol_not_supported",
          detail:
            "O Supabase Auth deste projeto aceita apenas SAML. Provedor OIDC precisa ser configurado no IdP externo.",
        },
        422
      );
    }

    const metadataXml = (provider.idp_metadata_xml ?? "").trim();
    const metadataUrl = (provider.idp_metadata_url ?? "").trim();
    if (!metadataXml && !metadataUrl) {
      return json(
        {
          error: "missing_metadata",
          detail: "Informe o XML de metadados ou a URL de metadados do IdP.",
        },
        422
      );
    }

    const domains = (provider.domains ?? []).map((d) => d.toLowerCase()).filter(Boolean);
    if (domains.length === 0) {
      return json(
        { error: "missing_domain", detail: "Informe ao menos um domínio de e-mail." },
        422
      );
    }

    const payload: Record<string, unknown> = { type: "saml", domains };
    if (metadataXml) payload.metadata_xml = metadataXml;
    else payload.metadata_url = metadataUrl;

    const mapping = provider.attribute_mapping;
    if (mapping && Object.keys(mapping).length > 0) payload.attribute_mapping = mapping;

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
    if (/authorization|invalid token/i.test(message)) return json({ error: "unauthorized" }, 401);
    return json({ error: "internal", detail: message.slice(0, 300) }, 500);
  }
});
