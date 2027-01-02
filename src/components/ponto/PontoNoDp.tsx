import { ExternalLink, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export const DP_PONTO_URL_PADRAO = "https://dp.gift.app.br/ponto";

/** Endereço do ponto no Departamento Pessoal (dono único do registro). */
export function getDpPontoUrl(): string {
  const configurado = (import.meta.env.VITE_DP_PONTO_URL as string | undefined)?.trim();
  return configurado || DP_PONTO_URL_PADRAO;
}

/**
 * Aviso das telas de ponto do Sentinela: o registro agora é feito no DP.
 * O Sentinela mantém apenas o histórico (somente leitura).
 */
export function PontoNoDp({ className }: { className?: string }) {
  return (
    <Alert variant="info" data-testid="ponto-no-dp" className={cn("md:py-3", className)}>
      <Info className="h-5 w-5" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <AlertTitle className="md:mr-2 md:mb-0 md:inline">
            O registro de ponto agora é feito no Departamento Pessoal (DP)
          </AlertTitle>{" "}
          <AlertDescription className="md:inline">
            O Sentinela mostra apenas o histórico, somente leitura. Para bater o ponto ou tratar
            espelho e divergências, use o ponto do DP.
          </AlertDescription>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <a href={getDpPontoUrl()} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Abrir o ponto no DP
          </a>
        </Button>
      </div>
    </Alert>
  );
}
