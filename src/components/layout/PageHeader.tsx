import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";
import { BackButton } from "@/components/navigation/BackButton";
import { getRouteName } from "@/constants/route-names";

interface PageHeaderProps {
  /** Omitido: usa o nome canonico da rota (ROUTE_NAMES). */
  title?: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  showBackButton?: boolean;
  /** Para onde voltar quando nao ha historico. */
  backFallback?: string;
}

/** `useLocation` fora de um <Router> derruba a tela; o nome da rota e opcional. */
function useOptionalPathname(): string {
  try {
    return useLocation().pathname;
  } catch {
    return "";
  }
}

export function PageHeader({
  title,
  description,
  actions,
  children,
  className,
  showBackButton = true,
  backFallback,
}: PageHeaderProps) {
  const pathname = useOptionalPathname();
  const { t } = useTranslation();
  const resolvedTitle = title ?? getRouteName(pathname, t) ?? "";

  return (
    <div className={cn("mb-6 flex flex-col gap-2", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          {showBackButton && (
            <BackButton className="mb-1 -ml-2 self-start" fallbackPath={backFallback} />
          )}
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">{resolvedTitle}</h1>
          {description && (
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">{description}</p>
          )}
        </div>
        {(actions || children) && (
          <div className="flex shrink-0 items-center gap-2">{actions || children}</div>
        )}
      </div>
    </div>
  );
}
