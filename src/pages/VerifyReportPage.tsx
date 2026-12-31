/**
 * Portal público de verificação de integridade dos relatórios PDF.
 * O usuário informa o ID do relatório (SNL-...) e valida o SHA-256 registrado.
 *
 * A verificação passa pela edge pública `verify-report`, não pela tabela: o
 * SELECT de `report_signatures` é `TO authenticated` e por empresa
 * (20261122030000:105-112), então um auditor externo — exatamente quem escaneia
 * o QR impresso no PDF — não veria linha nenhuma. A edge devolve só o veredito
 * e metadado não sensível; a assinatura armazenada não sai do servidor.
 */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ShieldAlert, ShieldCheck, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { label, REPORT_TYPE } from "@/constants/labels";

interface VerificationResponse {
  found: boolean;
  /** `null` quando nenhuma assinatura foi enviada para comparar. */
  signature_matches: boolean | null;
  /** `null` quando nenhum arquivo foi enviado, ou o laudo não tem a impressão dele. */
  file_matches?: boolean | null;
  report_id: string;
  report_type?: string | null;
  event_count?: number | null;
  period_label?: string | null;
  created_at?: string | null;
}

/**
 * `found_only` existe porque "o registro existe" é mais fraco que "a
 * assinatura confere" — antes os dois casos mostravam o mesmo selo de
 * autêntico, o que superestimava a verificação de quem só digitou o ID.
 * `error` existe porque falha de rede aparecia como "não encontrado".
 */
type Status =
  | "idle"
  | "loading"
  | "strict_ok"
  | "found_only"
  | "mismatch"
  | "file_mismatch"
  | "not_found"
  | "error";

async function impressaoDoArquivo(arquivo: File): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", await arquivo.arrayBuffer());
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export default function VerifyReportPage() {
  const [searchParams] = useSearchParams();
  // A URL do QR impresso no PDF ja traz id e assinatura, entao a verificacao
  // comeca no primeiro render — sem efeito que semeia estado, que custava um
  // render extra e fazia a tela piscar "idle" antes de "verificando".
  const autoId = searchParams.get("id") ?? "";
  const autoSig = searchParams.get("sig") ?? "";

  const [reportId, setReportId] = useState(autoId);
  const [expected, setExpected] = useState(autoSig);
  /** O que esta sendo verificado agora. `null` = ninguem pediu ainda. */
  const [alvo, setAlvo] = useState<{ id: string; sig: string; file: string } | null>(
    autoId ? { id: autoId, sig: autoSig, file: "" } : null
  );
  const [arquivo, setArquivo] = useState({ hash: "", lendo: false });

  const escolherArquivo = async (escolhido: File | undefined) => {
    if (!escolhido) return setArquivo({ hash: "", lendo: false });
    setArquivo({ hash: "", lendo: true });
    setArquivo({ hash: await impressaoDoArquivo(escolhido), lendo: false });
  };

  const { data, error, isFetching } = useQuery({
    queryKey: ["verify-report", alvo?.id ?? "", alvo?.sig ?? "", alvo?.file ?? ""],
    enabled: alvo !== null,
    retry: false,
    gcTime: 0,
    queryFn: async (): Promise<VerificationResponse> => {
      const resposta = await supabase.functions.invoke<VerificationResponse>("verify-report", {
        body: {
          report_id: alvo!.id,
          signature: alvo!.sig.trim() || undefined,
          file_sha256: alvo!.file || undefined,
        },
      });
      if (resposta.error || !resposta.data) {
        throw new Error(
          resposta.error?.message ?? "Não foi possível falar com o serviço de verificação agora."
        );
      }
      return resposta.data;
    },
  });

  const row = data?.found ? data : null;
  const status: Status =
    alvo === null
      ? "idle"
      : isFetching
        ? "loading"
        : error
          ? "error"
          : !data || !data.found
            ? "not_found"
            : data.signature_matches === false
              ? "mismatch"
              : data.file_matches === false
                ? "file_mismatch"
                : data.signature_matches
                  ? "strict_ok"
                  : "found_only";
  const errorMessage =
    error instanceof Error
      ? error.message
      : "Não foi possível falar com o serviço de verificação agora.";

  const handleVerify = () => {
    const id = reportId.trim();
    if (id) setAlvo({ id, sig: expected, file: arquivo.hash });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="space-y-2 text-center">
        <div className="bg-primary/10 mx-auto flex h-12 w-12 items-center justify-center rounded-full">
          <ShieldCheck className="text-primary h-6 w-6" aria-hidden />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Verificar integridade de relatório</h1>
        <p className="text-muted-foreground text-base md:text-sm">
          Informe o ID do relatório impresso no rodapé do PDF e, para saber se o arquivo foi
          alterado, escolha o próprio PDF recebido.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados do relatório</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reportId">ID do relatório</Label>
            <Input
              id="reportId"
              placeholder="SNL-20260122140530-A1B2C3"
              value={reportId}
              onChange={(e) => setReportId(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="signature">Assinatura SHA-256 (opcional)</Label>
            <Input
              id="signature"
              placeholder="Cole aqui os 64 caracteres da assinatura"
              value={expected}
              onChange={(e) => setExpected(e.target.value)}
              className="font-mono text-base md:text-xs"
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pdf">Arquivo PDF recebido (opcional)</Label>
            <Input
              id="pdf"
              type="file"
              accept="application/pdf"
              onChange={(e) => void escolherArquivo(e.target.files?.[0])}
            />
            <p className="text-muted-foreground text-xs">
              O arquivo não sai do seu computador: só a impressão digital dele é enviada.
            </p>
          </div>
          <Button
            onClick={handleVerify}
            disabled={status === "loading" || arquivo.lendo || !reportId.trim()}
            className="w-full"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verificando…
              </>
            ) : (
              "Verificar"
            )}
          </Button>
        </CardContent>
      </Card>

      {status === "not_found" && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Relatório não encontrado</AlertTitle>
          <AlertDescription>
            Nenhum registro corresponde a este ID. Confirme se o valor foi copiado corretamente do
            rodapé do PDF.
          </AlertDescription>
        </Alert>
      )}

      {status === "error" && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Não foi possível verificar</AlertTitle>
          <AlertDescription>
            {errorMessage} Tente novamente em alguns instantes — o registro não foi alterado por
            isso.
          </AlertDescription>
        </Alert>
      )}

      {status === "mismatch" && row && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Assinatura NÃO corresponde</AlertTitle>
          <AlertDescription>
            O relatório existe, mas a assinatura fornecida diverge da registrada — o documento pode
            ter sido alterado.
          </AlertDescription>
        </Alert>
      )}

      {status === "file_mismatch" && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>O arquivo NÃO é o que foi emitido</AlertTitle>
          <AlertDescription>
            O relatório existe, mas o PDF escolhido difere do original — ele foi alterado, salvo de
            novo por outro programa ou é outro documento. Peça o arquivo original.
          </AlertDescription>
        </Alert>
      )}

      {(status === "strict_ok" || status === "found_only") && row && (
        <Card className="border-success/40 bg-success/5 relative overflow-hidden">
          {/* Watermark diagonal "VERIFICADO" */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.08]"
          >
            <span className="text-success rotate-[-24deg] text-5xl font-black tracking-widest whitespace-nowrap select-none">
              VERIFICADO
            </span>
          </div>
          {/* Selo circular no canto */}
          <div className="border-success/70 text-success pointer-events-none absolute top-4 right-4 flex h-20 w-20 rotate-[-12deg] items-center justify-center rounded-full border-4 text-center text-xs leading-tight font-black tracking-wider uppercase">
            Sentinela
            <br />
            Autêntico
            <br />
            <span className="text-xs font-bold">
              {row.created_at ? format(new Date(row.created_at), "dd/MM/yy") : "—"}
            </span>
          </div>

          <CardHeader className="relative flex-row items-center gap-3 space-y-0">
            <CheckCircle2 className="text-success h-6 w-6" aria-hidden />
            <div>
              <CardTitle className="text-success text-base">
                {row.file_matches
                  ? "Arquivo confere"
                  : status === "strict_ok"
                    ? "Assinatura confere"
                    : "Registro localizado"}
              </CardTitle>
              <p className="text-muted-foreground text-xs">
                {row.file_matches
                  ? "O PDF escolhido é exatamente o que o sistema emitiu."
                  : alvo?.file && row.file_matches === null
                    ? "Este laudo não guardou a impressão do arquivo: o PDF não pôde ser comparado."
                    : status === "strict_ok"
                      ? "A assinatura informada é idêntica à registrada na geração do relatório."
                      : "O relatório existe no registro. Para conferência estrita, informe também a assinatura SHA-256 da última página."}
              </p>
            </div>
          </CardHeader>
          <CardContent className="relative space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">ID:</span>
              <span className="font-mono">{row.report_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tipo:</span>
              <span>{label(REPORT_TYPE, row.report_type)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Eventos:</span>
              <span>{row.event_count}</span>
            </div>
            {row.period_label && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Período:</span>
                <span>{row.period_label}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gerado em:</span>
              <span>
                {row.created_at
                  ? format(new Date(row.created_at), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })
                  : "—"}
              </span>
            </div>
            {status === "strict_ok" && (
              <div className="pt-2">
                {/* A assinatura ARMAZENADA nao vem do servidor de proposito: o
                    portal confirma a que o portador apresentou, em vez de
                    entregar o hash a quem so tem o identificador. */}
                <div className="text-muted-foreground mb-1 text-xs">
                  SHA-256 informado, confirmado pelo registro:
                </div>
                <div className="bg-muted rounded-sm p-2 font-mono text-xs break-all">
                  {expected.trim().toLowerCase()}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
