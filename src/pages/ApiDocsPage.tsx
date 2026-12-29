import { AlertTriangle, Book, Code, Copy, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Endpoint {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  auth: "apiKey" | "bearer";
}

const ENDPOINTS: Endpoint[] = [
  { method: "GET", path: "/api/v1/employees", description: "Lista funcionários", auth: "apiKey" },
  {
    method: "GET",
    path: "/api/v1/employees/{id}",
    description: "Detalhe do funcionário",
    auth: "apiKey",
  },
  {
    method: "GET",
    path: "/api/v1/activities",
    description: "Atividades registradas",
    auth: "apiKey",
  },
  {
    method: "GET",
    path: "/api/v1/violations",
    description: "Violações detectadas",
    auth: "apiKey",
  },
  {
    method: "GET",
    path: "/api/v1/screenshots",
    description: "Metadados de screenshots",
    auth: "apiKey",
  },
  { method: "POST", path: "/api/v1/webhooks", description: "Registrar webhook", auth: "apiKey" },
  {
    method: "GET",
    path: "/api/v1/reports/{id}",
    description: "Obter relatório gerado",
    auth: "apiKey",
  },
  { method: "POST", path: "/api/v1/reports", description: "Gerar novo relatório", auth: "apiKey" },
];

const METHOD_VARIANT: Record<
  Endpoint["method"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  GET: "secondary",
  POST: "default",
  PUT: "outline",
  DELETE: "destructive",
};

const CURL_EXAMPLE = `curl -X GET "https://api.sentinela.app/api/v1/employees" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`;

export default function ApiDocsPage() {
  const { toast } = useToast();

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copiado", description: "Comando copiado para a área de transferência." });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Book className="h-6 w-6" /> Documentação da API
          </h1>
          <p className="text-muted-foreground">
            Contrato previsto da API REST v1 e o caminho de integração que funciona hoje.
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href="/openapi.yaml" target="_blank" rel="noreferrer">
            <ExternalLink className="mr-2 h-4 w-4" /> OpenAPI YAML
          </a>
        </Button>
      </div>

      <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <AlertTriangle className="h-4 w-4" /> API pública v1: especificação planejada, ainda não
          publicada
        </p>
        <p className="text-muted-foreground mt-1">
          Nenhum endpoint <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">/api/v1/*</code>{" "}
          está no ar e{" "}
          <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">api.sentinela.app</code> ainda
          não aponta para o Sentinela. O conteúdo abaixo é o contrato previsto para a v1; o que já
          funciona hoje está em <strong>Integração disponível hoje</strong>.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-4 w-4" /> Autenticação
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground text-sm">
            Todas as requisições devem incluir o header{" "}
            <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">
              Authorization: Bearer &lt;API_KEY&gt;
            </code>
            . Gere sua chave em Configurações → API Keys.
          </p>
          <div className="relative">
            <pre className="bg-muted overflow-x-auto rounded-md p-4 text-xs">
              <code>{CURL_EXAMPLE}</code>
            </pre>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Copiar exemplo"
              onClick={() => copy(CURL_EXAMPLE)}
              className="absolute top-2 right-2"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Endpoints previstos (v1)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {ENDPOINTS.map((ep) => (
              <div
                key={`${ep.method}-${ep.path}`}
                className="hover:bg-muted/50 flex items-center gap-3 rounded-md border p-3 transition-colors"
              >
                <Badge variant={METHOD_VARIANT[ep.method]} className="min-w-16 justify-center">
                  {ep.method}
                </Badge>
                <code className="flex-1 truncate font-mono text-sm">{ep.path}</code>
                <span className="text-muted-foreground hidden text-sm md:inline">
                  {ep.description}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rate limiting previsto (v1)</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-1 text-sm">
          <p>• 100 requisições por minuto por API Key.</p>
          <p>
            • Header{" "}
            <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">X-RateLimit-Remaining</code>{" "}
            indica requisições restantes.
          </p>
          <p>
            • Status <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">429</code> com{" "}
            <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">Retry-After</code> quando
            excedido.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-4 w-4" /> Integração disponível hoje
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-3 text-sm">
          <div>
            <p className="text-foreground font-medium">Supabase REST (PostgREST)</p>
            <p>
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">
                https://&lt;projeto&gt;.supabase.co/rest/v1/&lt;tabela&gt;
              </code>{" "}
              com{" "}
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">
                apikey: &lt;publishable_key&gt;
              </code>{" "}
              e{" "}
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">
                Authorization: Bearer &lt;jwt do usuário&gt;
              </code>
              . O acesso é filtrado por RLS: cada empresa só lê as próprias linhas.
            </p>
          </div>
          <div>
            <p className="text-foreground font-medium">Edge functions</p>
            <p>
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">
                https://&lt;projeto&gt;.supabase.co/functions/v1/&lt;nome&gt;
              </code>{" "}
              (por exemplo{" "}
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">generate-report</code> e{" "}
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">health-check</code>),
              autenticadas com a chave publicável.
            </p>
          </div>
          <div>
            <p className="text-foreground font-medium">Webhooks de saída</p>
            <p>
              O Sentinela envia eventos por{" "}
              <code className="bg-muted rounded-sm px-1.5 py-0.5 text-xs">send-webhook</code> para o
              endpoint cadastrado, sem precisar de polling.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
