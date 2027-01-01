/**
 * Pagina PUBLICA do link individual de aceite de politica (E059).
 *
 * O link chega por e-mail e traz `?t=<token>` assinado (HMAC-SHA-256, valido
 * por ACK_LINK_TTL_DAYS dias, emitido por `send-push-notification`). Quem
 * recebe e o funcionario, que pode nao ter login no Sentinela ? por isso a
 * rota fica fora de AuthGuard, como `/verify-report`, e tudo passa pela edge
 * publica `policy-acknowledgment`. O token e a unica credencial: a pagina nao
 * consulta tabela nenhuma.
 *
 * A tela nao pede camera nem localizacao (diferente do modal do app): o
 * funcionario esta no aparelho dele, fora da jornada; a prova aqui e o link
 * individual + data/hora/IP gravados pelo servidor.
 */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, FileText, Loader2, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface DestinoDoLink {
  ok: true;
  funcionario: string;
  politica: string;
  expira: number;
}

type Estado = "sem_token" | "invalido" | "erro";

async function buscarDestino(token: string): Promise<DestinoDoLink | null> {
  // GET com token na query string: `supabase.functions.invoke` so faz POST,
  // entao o fetch e direto na URL da edge publica, com a anon key do projeto.
  // A edge e publica (`verify_jwt = false`): nao precisa de chave nenhuma.
  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/policy-acknowledgment?t=${encodeURIComponent(token)}`;
  const response = await fetch(url, { method: "GET" });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Falha ao consultar o link. Tente novamente.");
  return (await response.json()) as DestinoDoLink;
}

export default function AceitePoliticaPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("t") ?? "";
  const [confirmado, setConfirmado] = useState(false);

  const { data, error, isLoading } = useQuery({
    queryKey: ["aceite-politica", token],
    queryFn: () => buscarDestino(token),
    enabled: token.length > 0 && !confirmado,
    retry: false,
  });

  const registrar = useMutation({
    mutationFn: async () => {
      const { data: resposta, error: erro } = await supabase.functions.invoke(
        "policy-acknowledgment",
        { body: { token } }
      );
      if (erro) {
        // 401 vem como FunctionsHttpError com o corpo JSON {error}; so ai o
        // link e dado como invalido (rede fora e erro, nao link vencido).
        const achado = /Link invalido ou vencido|401/i.test(String(erro.message ?? ""));
        if (achado) throw new Error("invalido");
        throw erro;
      }
      return resposta as { ok?: boolean };
    },
    onSuccess: () => setConfirmado(true),
  });

  const estado: Estado | null =
    token.length === 0
      ? "sem_token"
      : isLoading
        ? null
        : data === null || registrar.error?.message === "invalido"
          ? "invalido"
          : error || registrar.error
            ? "erro"
            : null;

  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5" />
            Aceite de politica de seguranca
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {estado === "sem_token" && (
            <p className="text-muted-foreground text-sm">
              Abra o link completo que voce recebeu por e-mail. Ele identifica voce e a politica.
            </p>
          )}

          {estado === "invalido" && (
            <div className="text-destructive flex items-start gap-2 text-sm">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Este link e invalido ou venceu. Peca ao administrador que envie de novo, ou assine
                pelo proprio Sentinela.
              </p>
            </div>
          )}

          {estado === "erro" && (
            <p className="text-destructive text-sm">
              Nao foi possivel registrar agora. Tente novamente em instantes.
            </p>
          )}

          {estado === null && isLoading && (
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" /> Conferindo o link...
            </p>
          )}

          {confirmado && (
            <div className="space-y-2">
              <p className="text-success flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-5 w-5" /> Ciencia registrada
              </p>
              <p className="text-muted-foreground text-sm">
                Sua data e hora foram gravadas. Voce pode fechar esta pagina.
              </p>
            </div>
          )}

          {!confirmado && estado === null && !isLoading && data && (
            <>
              <div className="space-y-1">
                <p className="text-sm">
                  Ola, <span className="font-medium">{data.funcionario}</span>.
                </p>
                <p className="text-sm">
                  Voce esta sendo solicitado a declarar ciencia da politica{" "}
                  <span className="font-semibold">{data.politica}</span>.
                </p>
              </div>
              <div className="rounded-md border p-3 text-sm">
                Ao clicar em Li e estou ciente, o Sentinela registra seu nome nesta politica com
                a data e hora da confirmacao. Leia a politica antes de confirmar.
              </div>
              <Button
                className="w-full gap-2"
                onClick={() => registrar.mutate()}
                disabled={registrar.isPending}
              >
                {registrar.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Li e estou ciente
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
