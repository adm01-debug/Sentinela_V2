import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Fingerprint,
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import { supabase } from "@/integrations/supabase/client";
import {
  scimEndpoints,
  useSsoProviders,
  type ProviderFormValues,
  type SsoProvider,
} from "@/hooks/useSsoProviders";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;

const APP_ROLES = ["user", "Manager", "Analyst", "admin"] as const;

/** Endereco que o IdP do cliente chama de volta; quem responde e o Supabase Auth. */
const SSO_ACS_URL = SUPABASE_URL ? SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/sso/saml/acs" : "";

const VAZIO: ProviderFormValues = {
  name: "",
  protocol: "saml",
  domains: "",
  entity_id: "",
  acs_url: "",
  idp_metadata_url: "",
  idp_certificate: "",
  issuer_url: "",
  client_id: "",
  default_role: "user",
  auto_provision: true,
  is_active: true,
};

function paraFormulario(provider: SsoProvider): ProviderFormValues {
  return {
    name: provider.name,
    protocol: provider.protocol,
    domains: (provider.domains ?? []).join(", "),
    entity_id: provider.entity_id ?? "",
    acs_url: provider.acs_url ?? SSO_ACS_URL,
    idp_metadata_url: provider.idp_metadata_url ?? "",
    idp_certificate: provider.idp_certificate ?? "",
    issuer_url: provider.issuer_url ?? "",
    client_id: provider.client_id ?? "",
    default_role: provider.default_role,
    auto_provision: provider.auto_provision,
    is_active: provider.is_active,
  };
}

function formatarData(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("pt-BR");
}

export default function SsoSettingsPage() {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProviderFormValues>(VAZIO);
  const [tokenLabel, setTokenLabel] = useState("");
  const [novoToken, setNovoToken] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState<{
    tipo: "provedor" | "token" | "mapeamento";
    id: string;
    titulo: string;
    descricao: string;
    rotulo: string;
  } | null>(null);
  const [mappingDraft, setMappingDraft] = useState({
    providerId: "",
    idpGroup: "",
    appRole: "user" as string,
    companyRole: "",
  });

  const companiesQuery = useQuery({
    queryKey: ["sso-settings", "companies"],
    queryFn: async () => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name");
      if (error) throw error;
      return (data ?? []) as Array<{ id: string; name: string }>;
    },
  });

  const companies = companiesQuery.data ?? [];
  const companyId = selectedCompanyId || companies[0]?.id || null;

  const {
    providers,
    tokens,
    mappings,
    isLoading,
    isError,
    error,
    saveProvider,
    removeProvider,
    createToken,
    revokeToken,
    saveMapping,
    removeMapping,
  } = useSsoProviders(companyId);

  const endpoints = scimEndpoints(SUPABASE_URL ?? "https://SEU-PROJETO.supabase.co");

  const copiar = async (texto: string, chave: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(chave);
      setTimeout(() => setCopiado(null), 2000);
    } catch {
      setCopiado(null);
    }
  };

  const abrirNovo = () => {
    setEditingId(null);
    setForm({ ...VAZIO, acs_url: SSO_ACS_URL });
    setShowForm(true);
  };

  const abrirEdicao = (provider: SsoProvider) => {
    setEditingId(provider.id);
    setForm(paraFormulario(provider));
    setShowForm(true);
  };

  const enviar = async () => {
    await saveProvider.mutateAsync({ id: editingId ?? undefined, values: form });
    setShowForm(false);
  };

  const criarToken = async () => {
    const resultado = await createToken.mutateAsync(tokenLabel);
    setNovoToken(resultado.token);
    setTokenLabel("");
  };

  if (companiesQuery.isLoading || isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (companiesQuery.isError || isError) {
    return (
      <div className="space-y-6">
        <ErrorEmptyState
          errorMessage={
            companiesQuery.error?.message ??
            error?.message ??
            "Falha ao consultar os provedores de identidade e os tokens SCIM."
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        showBackButton={false}
        title="SSO e Provisionamento (SAML e SCIM)"
        description="Login federado pelo IdP do cliente e criação automática de contas pelo SCIM 2.0."
        actions={
          <Button onClick={abrirNovo} disabled={!companyId}>
            <Plus className="mr-2 h-4 w-4" /> Novo provedor
          </Button>
        }
      />

      <div className="border-muted-foreground/30 bg-muted/30 flex items-start gap-2 rounded-md border p-3 text-sm">
        <AlertTriangle className="text-warning-text mt-0.5 h-4 w-4 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium">O login SSO esta desligado neste ambiente.</p>
          <p className="text-muted-foreground">
            O provedor cadastrado fica guardado e pode ser publicado no Auth, mas o botao
            &quot;Entrar com SSO&quot; so aparece na tela de login quando o SAML do projeto estiver
            ligado. Papel padrao e mapeamento de grupos so valem para contas criadas pelo SCIM: sem
            SCIM a pessoa entra com o papel que ja tem.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-72">
          <Label>Empresa</Label>
          <Select value={companyId ?? ""} onValueChange={setSelectedCompanyId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione a empresa" />
            </SelectTrigger>
            <SelectContent>
              {companies.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="providers">
        <TabsList>
          <TabsTrigger value="providers">
            <ShieldCheck className="mr-2 h-4 w-4" /> Provedores ({providers.length})
          </TabsTrigger>
          <TabsTrigger value="scim">
            <KeyRound className="mr-2 h-4 w-4" /> Tokens SCIM ({tokens.length})
          </TabsTrigger>
          <TabsTrigger value="mapa">
            <Users className="mr-2 h-4 w-4" /> Grupos → papéis ({mappings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="providers" className="space-y-4">
          {providers.length === 0 ? (
            <EmptyState
              title="Nenhum provedor de identidade"
              description="Cadastre o IdP do cliente (Okta, Azure AD, Google Workspace, OneLogin). Sem provedor, o login federado e o SCIM não têm para onde apontar."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {providers.map((provider) => (
                <Card key={provider.id}>
                  <CardHeader className="flex flex-row items-start justify-between space-y-0">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Fingerprint className="h-4 w-4" />
                        {provider.name}
                      </CardTitle>
                      <CardDescription>
                        {(provider.domains ?? []).join(", ") || "Sem domínio roteado"}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{provider.protocol.toUpperCase()}</Badge>
                      <Badge variant={provider.is_active ? "default" : "secondary"}>
                        {provider.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    {provider.protocol === "saml" ? (
                      <dl className="grid grid-cols-[120px_1fr] gap-1">
                        <dt className="text-muted-foreground">Entity ID</dt>
                        <dd className="truncate">{provider.entity_id || "—"}</dd>
                        <dt className="text-muted-foreground">ACS URL</dt>
                        <dd className="truncate">{provider.acs_url || "—"}</dd>
                        <dt className="text-muted-foreground">Certificado</dt>
                        <dd>{provider.idp_certificate ? "Configurado" : "Ausente"}</dd>
                      </dl>
                    ) : (
                      <dl className="grid grid-cols-[120px_1fr] gap-1">
                        <dt className="text-muted-foreground">Issuer</dt>
                        <dd className="truncate">{provider.issuer_url || "—"}</dd>
                        <dt className="text-muted-foreground">Client ID</dt>
                        <dd className="truncate">{provider.client_id || "—"}</dd>
                        <dt className="text-muted-foreground">Scopes</dt>
                        <dd className="truncate">{provider.scopes}</dd>
                      </dl>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">Papel padrão: {provider.default_role}</Badge>
                      {provider.auto_provision && (
                        <Badge variant="secondary">Cria conta no 1º login</Badge>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" onClick={() => abrirEdicao(provider)}>
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() =>
                          setConfirmar({
                            tipo: "provedor",
                            id: provider.id,
                            titulo: `Excluir provedor ${provider.name}?`,
                            descricao:
                              "O provedor deixa de aparecer na tela e as regras de grupo ligadas a ele param de valer. Quem entrava por ele perde o acesso pelo SSO.",
                            rotulo: "Excluir",
                          })
                        }
                        disabled={removeProvider.isPending}
                      >
                        <Trash2 className="mr-1 h-4 w-4" /> Remover
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="scim" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Endpoints para cadastrar no IdP</CardTitle>
              <CardDescription>
                No Okta e no Azure AD escolha &quot;SCIM 2.0&quot; e cole estes endereços com um
                token abaixo.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {[
                { label: "Base URL", value: endpoints.base, key: "base" },
                { label: "Usuários", value: endpoints.users, key: "users" },
                { label: "Grupos", value: endpoints.groups, key: "groups" },
              ].map((item) => (
                <div key={item.key} className="flex items-center gap-2">
                  <span className="text-muted-foreground w-20 shrink-0">{item.label}</span>
                  <code className="bg-muted flex-1 truncate rounded-sm px-2 py-1 text-xs">
                    {item.value}
                  </code>
                  <Button size="icon" variant="ghost" onClick={() => copiar(item.value, item.key)}>
                    {copiado === item.key ? (
                      <Check className="text-success-text h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Novo token</CardTitle>
              <CardDescription>
                O valor aparece uma única vez. O banco guarda apenas o hash — se perder, crie outro.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end gap-2">
              <div className="w-64">
                <Label>Identificação</Label>
                <Input
                  value={tokenLabel}
                  onChange={(e) => setTokenLabel(e.target.value)}
                  placeholder="Okta produção"
                />
              </div>
              <Button onClick={criarToken} disabled={createToken.isPending || !companyId}>
                {createToken.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Gerar token
              </Button>
              {novoToken && (
                <div className="border-warning/40 bg-warning/10 flex w-full items-center gap-2 rounded border p-2">
                  <AlertTriangle className="text-warning-text h-4 w-4 shrink-0" />
                  <code className="flex-1 truncate text-xs">{novoToken}</code>
                  <Button size="sm" variant="outline" onClick={() => copiar(novoToken, "novo")}>
                    {copiado === "novo" ? "Copiado" : "Copiar"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {tokens.length === 0 ? (
            <EmptyState
              title="Nenhum token SCIM"
              description="Sem token o IdP recebe 401 e não provisiona ninguém."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Identificação</TableHead>
                  <TableHead>Prefixos</TableHead>
                  <TableHead>Último uso</TableHead>
                  <TableHead>Expira</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tokens.map((token) => (
                  <TableRow key={token.id}>
                    <TableCell>{token.label}</TableCell>
                    <TableCell>
                      <code className="text-xs">{token.token_prefix}…</code>
                    </TableCell>
                    <TableCell className="text-xs">{formatarData(token.last_used_at)}</TableCell>
                    <TableCell className="text-xs">{formatarData(token.expires_at)}</TableCell>
                    <TableCell>
                      <Badge variant={token.revoked_at ? "destructive" : "default"}>
                        {token.revoked_at ? "Revogado" : "Ativo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {!token.revoked_at && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            setConfirmar({
                              tipo: "token",
                              id: token.id,
                              titulo: `Revogar o token ${token.label}?`,
                              descricao:
                                "Qualquer sistema que use este token para acessar a API para de funcionar imediatamente. O token não pode ser reativado; é preciso gerar outro.",
                              rotulo: "Revogar",
                            })
                          }
                          disabled={revokeToken.isPending}
                        >
                          Revogar
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="mapa" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Novo mapeamento</CardTitle>
              <CardDescription>
                Grupo do IdP → papel no Sentinela. Grupo sem mapeamento cai no papel padrão do
                provedor (nunca em admin).
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end gap-2">
              <div className="w-56">
                <Label>Provedor</Label>
                <Select
                  value={mappingDraft.providerId}
                  onValueChange={(v) => setMappingDraft((d) => ({ ...d, providerId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-56">
                <Label>Grupo no IdP</Label>
                <Input
                  value={mappingDraft.idpGroup}
                  onChange={(e) => setMappingDraft((d) => ({ ...d, idpGroup: e.target.value }))}
                  placeholder="Sentinela Admins"
                />
              </div>
              <div className="w-40">
                <Label>Papel</Label>
                <Select
                  value={mappingDraft.appRole}
                  onValueChange={(v) => setMappingDraft((d) => ({ ...d, appRole: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {APP_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-44">
                <Label>Papel na empresa</Label>
                <Input
                  value={mappingDraft.companyRole}
                  onChange={(e) =>
                    mappingDraft && setMappingDraft((d) => ({ ...d, companyRole: e.target.value }))
                  }
                  placeholder="admin"
                />
              </div>
              <Button
                onClick={async () => {
                  await saveMapping.mutateAsync(mappingDraft);
                  setMappingDraft({
                    providerId: "",
                    idpGroup: "",
                    appRole: "user",
                    companyRole: "",
                  });
                }}
                disabled={
                  saveMapping.isPending || !mappingDraft.providerId || !mappingDraft.idpGroup.trim()
                }
              >
                <Plus className="mr-2 h-4 w-4" /> Adicionar
              </Button>
            </CardContent>
          </Card>

          {mappings.length === 0 ? (
            <EmptyState
              title="Nenhum grupo mapeado"
              description="Todos os usuários provisionados ficam com o papel padrão do provedor."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Grupo no IdP</TableHead>
                  <TableHead>Provedor</TableHead>
                  <TableHead>Papel</TableHead>
                  <TableHead>Papel na empresa</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {mappings.map((mapping) => (
                  <TableRow key={mapping.id}>
                    <TableCell>{mapping.idp_group}</TableCell>
                    <TableCell className="text-xs">
                      {providers.find((p) => p.id === mapping.provider_id)?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{mapping.app_role}</Badge>
                    </TableCell>
                    <TableCell className="text-xs">{mapping.company_role ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() =>
                          setConfirmar({
                            tipo: "mapeamento",
                            id: mapping.id,
                            titulo: `Excluir o mapeamento do grupo ${mapping.idp_group}?`,
                            descricao: `Quem pertencer a este grupo no provedor deixa de receber o papel ${mapping.app_role} ao entrar pelo SSO.`,
                            rotulo: "Excluir",
                          })
                        }
                        disabled={removeMapping.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar provedor" : "Novo provedor de identidade"}
            </DialogTitle>
            <DialogDescription>
              Os dados vêm do painel do IdP. Domínio é o que define quem é roteado para este
              provedor.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Nome</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Okta Cliente X"
              />
            </div>
            <div>
              <Label>Protocolo</Label>
              <Select
                value={form.protocol}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, protocol: v as ProviderFormValues["protocol"] }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="saml">SAML 2.0</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-muted-foreground mt-2 text-xs">
                Este ambiente publica apenas SAML no Supabase Auth. IdP que so oferece OIDC nao
                loga: peca ao cliente a metadata SAML.
              </p>
            </div>
            <div className="sm:col-span-2">
              <Label>Domínios de e-mail</Label>
              <Input
                value={form.domains}
                onChange={(e) => setForm((f) => ({ ...f, domains: e.target.value }))}
                placeholder="cliente.com.br, filial.cliente.com.br"
              />
            </div>

            {form.protocol === "saml" ? (
              <>
                <div>
                  <Label>Entity ID</Label>
                  <Input
                    value={form.entity_id}
                    onChange={(e) => setForm((f) => ({ ...f, entity_id: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>ACS URL</Label>
                  <Input value={form.acs_url || SSO_ACS_URL} readOnly className="bg-muted/50" />
                  <p className="text-muted-foreground mt-1 text-xs">
                    Gerada pelo Supabase Auth: e este endereco que o IdP precisa receber.
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <Label>URL de metadados do IdP</Label>
                  <Input
                    value={form.idp_metadata_url}
                    onChange={(e) => setForm((f) => ({ ...f, idp_metadata_url: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Certificado do IdP (PEM)</Label>
                  <Textarea
                    rows={4}
                    className="font-mono text-base md:text-xs"
                    value={form.idp_certificate}
                    onChange={(e) => setForm((f) => ({ ...f, idp_certificate: e.target.value }))}
                    placeholder="-----BEGIN CERTIFICATE-----"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="sm:col-span-2">
                  <Label>Issuer URL</Label>
                  <Input
                    value={form.issuer_url}
                    onChange={(e) => setForm((f) => ({ ...f, issuer_url: e.target.value }))}
                    placeholder="https://cliente.okta.com"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Client ID</Label>
                  <Input
                    value={form.client_id}
                    onChange={(e) => setForm((f) => ({ ...f, client_id: e.target.value }))}
                  />
                </div>
              </>
            )}

            <div>
              <Label>Papel padrão</Label>
              <Select
                value={form.default_role}
                onValueChange={(v) => setForm((f) => ({ ...f, default_role: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {APP_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.auto_provision}
                  onChange={(e) => setForm((f) => ({ ...f, auto_provision: e.target.checked }))}
                />
                Criar conta no 1º login
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                />
                Ativo
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
            <Button
              onClick={enviar}
              disabled={saveProvider.isPending || !form.name.trim() || !companyId}
            >
              {saveProvider.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={confirmar !== null}
        onOpenChange={(aberto) => {
          if (!aberto) setConfirmar(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmar?.titulo}</AlertDialogTitle>
            <AlertDialogDescription>{confirmar?.descricao}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!confirmar) return;
                if (confirmar.tipo === "provedor") removeProvider.mutate(confirmar.id);
                else if (confirmar.tipo === "token") revokeToken.mutate(confirmar.id);
                else removeMapping.mutate(confirmar.id);
                setConfirmar(null);
              }}
            >
              {confirmar?.rotulo}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
