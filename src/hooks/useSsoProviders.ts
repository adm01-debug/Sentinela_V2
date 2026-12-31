import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

/**
 * SSO corporativo: provedores de identidade (SAML 2.0 / OIDC) e tokens SCIM 2.0.
 *
 * Por que existe: `docs/guides/SSO_SETUP.md` e `docs/ROADMAP_2026.md` prometem
 * login federado e provisionamento automático, e nenhuma das duas coisas existia
 * no código. As tabelas (`sso_identity_providers`, `scim_tokens`,
 * `sso_group_role_mappings`) e o endpoint `/functions/v1/scim-v2` já existem; esta
 * é a camada que liga a tela a eles.
 *
 * Regra de segurança: o token SCIM é devolvido pelo RPC `create_scim_token` uma
 * única vez. O banco guarda só o SHA-256 — se o admin perder o valor, cria outro.
 */

export type SsoProtocol = "saml" | "oidc";

export interface SsoProvider {
  id: string;
  company_id: string;
  name: string;
  protocol: SsoProtocol;
  entity_id: string | null;
  acs_url: string | null;
  idp_metadata_url: string | null;
  idp_certificate: string | null;
  issuer_url: string | null;
  client_id: string | null;
  scopes: string;
  domains: string[];
  default_role: string;
  auto_provision: boolean;
  default_company_role: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ScimToken {
  id: string;
  company_id: string;
  label: string;
  token_prefix: string;
  last_used_at: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface GroupRoleMapping {
  id: string;
  provider_id: string;
  company_id: string;
  idp_group: string;
  app_role: string;
  company_role: string | null;
}

export interface ProviderFormValues {
  name: string;
  protocol: SsoProtocol;
  domains: string;
  entity_id?: string;
  acs_url?: string;
  idp_metadata_url?: string;
  idp_certificate?: string;
  issuer_url?: string;
  client_id?: string;
  default_role: string;
  auto_provision: boolean;
  is_active: boolean;
}

/** Endereços que o IdP do cliente precisa cadastrar. */
export function scimEndpoints(supabaseUrl: string) {
  const base = `${supabaseUrl.replace(/\/$/, "")}/functions/v1/scim-v2`;
  return { base, users: `${base}/Users`, groups: `${base}/Groups` };
}

/** URL do ACS/Redirect que o Supabase Auth usa no login federado. */
export function ssoCallbackUrl(supabaseUrl: string) {
  return `${supabaseUrl.replace(/\/$/, "")}/auth/v1/sso/saml/acs`;
}

/**
 * Le GET /auth/v1/settings (publico, so a chave anon): `saml_enabled` so vira
 * true quando o SAML esta ligado no projeto. Em erro devolve false (esconde).
 */
export async function fetchSamlEnabled(): Promise<boolean> {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  if (!url || !key) return false;
  try {
    const resp = await fetch(`${url.replace(/\/$/, "")}/auth/v1/settings`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!resp.ok) return false;
    const data = (await resp.json()) as { saml_enabled?: boolean };
    return data.saml_enabled === true;
  } catch {
    return false;
  }
}

export function splitDomains(value: string): string[] {
  return value
    .split(/[,\s;]+/)
    .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
    .filter(Boolean);
}

/**
 * Espelha o provedor no Supabase Auth. Devolve `null` quando o login federado
 * ficou realmente disponivel e uma frase de aviso quando o painel salvou mas o
 * Auth nao aceitou -- o registro do produto nunca e perdido nesse caso.
 */
export async function syncGotrueProvider(
  providerId: string,
  action: "sync" | "delete"
): Promise<string | null> {
  const { data, error } = await supabase.functions.invoke("sso-provision", {
    body: { provider_id: providerId, action },
  });

  if (error) {
    return action === "delete"
      ? `O provedor continua ativo no Auth: ${error.message}`
      : `Salvo no painel, mas o login federado ainda não foi publicado: ${error.message}`;
  }

  const payload = data as { error?: string; detail?: string } | null;
  if (payload?.error) {
    return payload.detail || `O Auth recusou o provedor (${payload.error}).`;
  }

  return null;
}

export function useSsoProviders(companyId: string | null) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const queryKey = ["sso-providers", companyId];

  const providersQuery = useQuery({
    queryKey,
    enabled: Boolean(companyId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sso_identity_providers")
        .select("*")
        .eq("company_id", companyId as string)
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as SsoProvider[];
    },
  });

  const tokensQuery = useQuery({
    queryKey: ["scim-tokens", companyId],
    enabled: Boolean(companyId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scim_tokens")
        .select(
          "id, company_id, label, token_prefix, last_used_at, expires_at, revoked_at, created_at"
        )
        .eq("company_id", companyId as string)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ScimToken[];
    },
  });

  const mappingsQuery = useQuery({
    queryKey: ["sso-group-mappings", companyId],
    enabled: Boolean(companyId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sso_group_role_mappings")
        .select("id, provider_id, company_id, idp_group, app_role, company_role")
        .eq("company_id", companyId as string)
        .order("idp_group");
      if (error) throw error;
      return (data ?? []) as GroupRoleMapping[];
    },
  });

  const saveProvider = useMutation({
    mutationFn: async (args: { id?: string; values: ProviderFormValues }) => {
      if (!companyId) throw new Error("Selecione a empresa.");
      const { values } = args;
      const payload = {
        company_id: companyId,
        name: values.name.trim(),
        protocol: values.protocol,
        domains: splitDomains(values.domains),
        default_role: values.default_role,
        auto_provision: values.auto_provision,
        is_active: values.is_active,
        entity_id: values.entity_id?.trim() || null,
        acs_url: values.acs_url?.trim() || null,
        idp_metadata_url: values.idp_metadata_url?.trim() || null,
        idp_certificate: values.idp_certificate?.trim() || null,
        issuer_url: values.issuer_url?.trim() || null,
        client_id: values.client_id?.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (args.id) {
        const { error } = await supabase
          .from("sso_identity_providers")
          .update(payload)
          .eq("id", args.id);
        if (error) throw error;
        return args.id;
      }

      const { data: userData } = await supabase.auth.getUser();
      const { data: created, error } = await supabase
        .from("sso_identity_providers")
        .insert({ ...payload, created_by: userData.user?.id ?? null })
        .select("id")
        .single();
      if (error) throw error;
      return created.id as string;
    },
    onSuccess: async (providerId) => {
      await queryClient.invalidateQueries({ queryKey });
      const aviso = await syncGotrueProvider(providerId, "sync");
      toast({
        title: "Provedor de identidade salvo",
        description: aviso,
        variant: aviso ? "destructive" : undefined,
      });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível salvar o provedor",
        description: error.message,
        variant: "destructive",
      }),
  });

  const removeProvider = useMutation({
    mutationFn: async (id: string) => {
      // Primeiro tira do Auth (senao o IdP continua aceitando login), depois
      // apaga o registro do painel -- que e o que carrega os dominios.
      const aviso = await syncGotrueProvider(id, "delete");
      if (aviso) throw new Error(aviso);
      const { error } = await supabase.from("sso_identity_providers").delete().eq("id", id);
      if (error) throw error;
      return null;
    },
    onSuccess: async (aviso) => {
      await queryClient.invalidateQueries({ queryKey });
      toast({
        title: "Provedor removido",
        description: aviso ?? undefined,
        variant: aviso ? "destructive" : undefined,
      });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível remover",
        description: error.message,
        variant: "destructive",
      }),
  });

  const createToken = useMutation({
    mutationFn: async (label: string) => {
      if (!companyId) throw new Error("Selecione a empresa.");
      const { data, error } = await supabase.rpc("create_scim_token", {
        _company_id: companyId,
        _label: label.trim() || "SCIM",
      });
      if (error) throw error;
      const parsed = data as { id: string; token: string; prefix: string } | null;
      if (!parsed?.token) throw new Error("O servidor não devolveu o token.");
      return parsed;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["scim-tokens", companyId] });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível criar o token SCIM",
        description: error.message,
        variant: "destructive",
      }),
  });

  const revokeToken = useMutation({
    mutationFn: async (tokenId: string) => {
      const { error } = await supabase.rpc("revoke_scim_token", { _token_id: tokenId });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["scim-tokens", companyId] });
      toast({ title: "Token SCIM revogado" });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível revogar",
        description: error.message,
        variant: "destructive",
      }),
  });

  const saveMapping = useMutation({
    mutationFn: async (args: {
      providerId: string;
      idpGroup: string;
      appRole: string;
      companyRole: string;
    }) => {
      if (!companyId) throw new Error("Selecione a empresa.");
      const { error } = await supabase.from("sso_group_role_mappings").upsert(
        {
          provider_id: args.providerId,
          company_id: companyId,
          idp_group: args.idpGroup.trim(),
          app_role: args.appRole,
          company_role: args.companyRole.trim() || null,
        },
        { onConflict: "provider_id,idp_group" }
      );
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sso-group-mappings", companyId] });
      toast({ title: "Mapeamento de grupo salvo" });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível salvar o mapeamento",
        description: error.message,
        variant: "destructive",
      }),
  });

  const removeMapping = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("sso_group_role_mappings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sso-group-mappings", companyId] });
      toast({ title: "Mapeamento removido" });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível remover",
        description: error.message,
        variant: "destructive",
      }),
  });

  return {
    providers: providersQuery.data ?? [],
    tokens: tokensQuery.data ?? [],
    mappings: mappingsQuery.data ?? [],
    isLoading: providersQuery.isLoading || tokensQuery.isLoading || mappingsQuery.isLoading,
    isError: providersQuery.isError || tokensQuery.isError || mappingsQuery.isError,
    error: (providersQuery.error ?? tokensQuery.error ?? mappingsQuery.error) as Error | null,
    saveProvider,
    removeProvider,
    createToken,
    revokeToken,
    saveMapping,
    removeMapping,
  };
}
