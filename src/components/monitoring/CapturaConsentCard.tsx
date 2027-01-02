/**
 * E112: politica de captura publicada, com a lista do que e coletado, e os
 * aceites registrados (quem, quando, versao). Sem politica publicada e aceite
 * vigente o agente nao captura e o servidor recusa o envio.
 */
import { useState } from "react";
import { CheckCircle2, Loader2, ShieldOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { COLLECTED_ITEMS, useMonitoringPolicyConsent } from "@/hooks/useMonitoringPolicyConsent";

const dataCurta = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "-";

export function CapturaConsentCard() {
  const { toast } = useToast();
  const {
    policy,
    consents,
    isLoading,
    isError,
    isSaving,
    publishPolicy,
    acceptPolicy,
    revokeConsent,
    refetch,
  } = useMonitoringPolicyConsent();
  const [versao, setVersao] = useState("");
  const [itens, setItens] = useState(COLLECTED_ITEMS.join("\n"));
  const [funcionario, setFuncionario] = useState("");
  const [assinante, setAssinante] = useState("");

  const vigente = policy
    ? (consents.find((c) => c.policy_version === policy.version && !c.revoked_at) ?? null)
    : null;

  const erro = (e: unknown) =>
    toast({
      variant: "destructive",
      title: "N?o foi poss?vel salvar",
      description: e instanceof Error ? e.message : "tente novamente",
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          Pol?tica de captura de tela
          {policy ? (
            <Badge variant="outline">vers?o {policy.version}</Badge>
          ) : (
            <Badge variant="destructive">n?o publicada</Badge>
          )}
          {vigente ? (
            <Badge className="gap-1">
              <CheckCircle2 className="h-3 w-3" /> aceite vigente
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <ShieldOff className="h-3 w-3" /> sem aceite
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          Sem pol?tica publicada e aceite vigente o agente n?o captura a tela e o servidor recusa o
          envio.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Carregando...
          </div>
        ) : isError ? (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span>N?o foi poss?vel carregar a pol?tica de captura.</span>
            <Button variant="outline" size="sm" onClick={refetch}>
              Tentar de novo
            </Button>
          </div>
        ) : (
          <>
            {policy && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Vigente desde {dataCurta(policy.published_at)}
                </p>
                <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
                  {policy.collected_items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {vigente && (
              <p className="rounded-md border p-3 text-sm">
                Aceite de <strong>{vigente.signer_name}</strong> ({vigente.employee_name}) em{" "}
                {dataCurta(vigente.accepted_at)} para a vers?o{" "}
                <strong>{vigente.policy_version}</strong>.
              </p>
            )}

            <div className="space-y-3 rounded-md border p-4">
              <p className="text-sm font-medium">
                {policy ? "Publicar nova vers?o" : "Publicar a pol?tica"}
              </p>
              <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
                <div className="space-y-1">
                  <Label htmlFor="politica-versao">Vers?o</Label>
                  <Input
                    id="politica-versao"
                    value={versao}
                    onChange={(e) => setVersao(e.target.value)}
                    placeholder="ex.: 2027-01"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="politica-itens">O que ? coletado (um item por linha)</Label>
                  <Textarea
                    id="politica-itens"
                    rows={6}
                    value={itens}
                    onChange={(e) => setItens(e.target.value)}
                  />
                </div>
              </div>
              <Button
                size="sm"
                disabled={isSaving || !versao.trim()}
                onClick={() =>
                  void publishPolicy({ version: versao, collectedItems: itens.split("\n") })
                    .then(() => {
                      setVersao("");
                      toast({ title: "Pol?tica publicada" });
                    })
                    .catch(erro)
                }
              >
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publicar
              </Button>
            </div>

            {policy && (
              <div className="space-y-3 rounded-md border p-4">
                <p className="text-sm font-medium">Registrar aceite (quem foi comunicado)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="aceite-funcionario">Funcion?rio</Label>
                    <Input
                      id="aceite-funcionario"
                      value={funcionario}
                      onChange={(e) => setFuncionario(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="aceite-assinante">Quem aceitou</Label>
                    <Input
                      id="aceite-assinante"
                      value={assinante}
                      onChange={(e) => setAssinante(e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  size="sm"
                  disabled={isSaving || !funcionario.trim() || !assinante.trim()}
                  onClick={() =>
                    void acceptPolicy({ policy, employeeName: funcionario, signerName: assinante })
                      .then(() => {
                        setFuncionario("");
                        setAssinante("");
                        toast({ title: "Aceite registrado" });
                      })
                      .catch(erro)
                  }
                >
                  Registrar aceite
                </Button>
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-medium">Aceites registrados</p>
              {consents.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhum aceite registrado ainda.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Funcion?rio</TableHead>
                      <TableHead>Quem aceitou</TableHead>
                      <TableHead>Quando</TableHead>
                      <TableHead>Vers?o</TableHead>
                      <TableHead>Situa??o</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {consents.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>{c.employee_name}</TableCell>
                        <TableCell>{c.signer_name}</TableCell>
                        <TableCell>{dataCurta(c.accepted_at)}</TableCell>
                        <TableCell>{c.policy_version}</TableCell>
                        <TableCell>
                          {c.revoked_at ? (
                            <Badge variant="secondary">revogado em {dataCurta(c.revoked_at)}</Badge>
                          ) : (
                            <Badge>vigente</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {!c.revoked_at && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isSaving}
                              onClick={() =>
                                void revokeConsent(c.id)
                                  .then(() => toast({ title: "Aceite revogado: a captura para" }))
                                  .catch(erro)
                              }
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
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
