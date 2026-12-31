import { useEffect, useState } from "react";
import { Building2, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

type SsoProvider = {
  provider_id?: string;
  name?: string;
  protocol?: string;
  issuer_url?: string | null;
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/**
 * "Entrar com SSO": descobre o provedor pelo dominio do e-mail corporativo e
 * entrega o login ao IdP da empresa.
 *
 * A RPC `resolve_sso_provider` e executavel por `anon` justamente porque roda
 * antes de existir sessao. Ela so devolve nome/protocolo/issuer -- nunca
 * segredo -- e o `signInWithSSO` usa o dominio para achar o provider no
 * Supabase Auth.
 */
export function SsoLoginButton() {
  const [samlLigado, setSamlLigado] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    void (async () => {
      try {
        const resposta = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
          headers: { apikey: SUPABASE_ANON_KEY ?? "" },
        });
        const settings = (await resposta.json()) as { saml_enabled?: boolean };
        if (ativo) setSamlLigado(Boolean(settings?.saml_enabled));
      } catch {
        if (ativo) setSamlLigado(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  if (samlLigado === null) return null;

  async function handleSso() {
    setError(null);
    const valor = email.trim().toLowerCase();
    const dominio = valor.split("@")[1] ?? "";
    if (!dominio) {
      setError("Informe o e-mail corporativo completo.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: rpcError } = await supabase.rpc("resolve_sso_provider", {
        _email: valor,
      });
      if (rpcError) throw new Error(rpcError.message);

      const provider = (Array.isArray(data) ? data[0] : data) as SsoProvider | null;
      if (!provider) {
        setError("Nenhum provedor de identidade ativo para o domínio deste e-mail.");
        return;
      }

      if (provider.protocol === "oidc") {
        setError(
          "O provedor desta empresa usa OIDC, que o login federado deste ambiente ainda não aceita. Fale com o administrador."
        );
        return;
      }

      const { error: ssoError } = await supabase.auth.signInWithSSO({ domain: dominio });
      if (ssoError) throw new Error(ssoError.message);
    } catch (e) {
      setError((e as Error).message || "Não foi possível iniciar o login com SSO.");
    } finally {
      setLoading(false);
    }
  }

  if (!samlLigado) {
    return (
      <p className="text-muted-foreground border-muted-foreground/20 rounded-md border border-dashed p-3 text-xs">
        Login SSO empresarial desligado neste ambiente. Use e-mail e senha, ou peca acesso ao
        administrador.
      </p>
    );
  }

  if (!open) {
    return (
      <Button
        size="default"
        type="button"
        variant="outline"
        className="border-muted-foreground/20 hover:bg-muted/50 w-full text-base font-medium"
        onClick={() => setOpen(true)}
      >
        <Building2 className="mr-2 h-5 w-5" />
        Entrar com SSO empresarial
      </Button>
    );
  }

  return (
    <div className="border-muted-foreground/20 space-y-3 rounded-md border p-4">
      <label htmlFor="sso-email" className="text-sm font-medium">
        E-mail corporativo
      </label>
      <div className="flex gap-2">
        <Input
          id="sso-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu.nome@suaempresa.com"
          autoComplete="email"
          className="bg-muted/50 border-muted-foreground/20 focus:border-primary h-11"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleSso();
            }
          }}
        />
        <Button
          size="icon"
          type="button"
          onClick={() => void handleSso()}
          disabled={loading}
          className=""
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <button
        type="button"
        className="text-muted-foreground hover:text-foreground text-xs underline"
        onClick={() => {
          setOpen(false);
          setError(null);
        }}
      >
        Entrar com e-mail e senha
      </button>
    </div>
  );
}
