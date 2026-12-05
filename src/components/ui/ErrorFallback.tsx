import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

interface ErrorFallbackProps {
  className?: string;
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorFallback = ({
  className,
  title = "Algo deu errado",
  message = "Nao foi possivel carregar este conteudo.",
  onRetry,
}: ErrorFallbackProps) => (
  <div
    role="alert"
    className={cn("flex flex-col items-center justify-center gap-3 p-6 text-center", className)}
  >
    <div className="bg-destructive/10 rounded-full p-3">
      <AlertTriangle className="text-destructive h-6 w-6" aria-hidden="true" />
    </div>
    <h3 className="text-base font-semibold">{title}</h3>
    <p className="text-muted-foreground text-sm">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
        Tentar novamente
      </Button>
    )}
  </div>
);
export default ErrorFallback;
