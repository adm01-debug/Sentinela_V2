import { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { BackButton } from "@/components/navigation/BackButton";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  showBackButton?: boolean;
  /** Para onde o botão Voltar leva quando não há histórico (link direto). */
  backFallback?: string;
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
  return (
    <div className={cn("mb-6 flex flex-col gap-2", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          {showBackButton && (
            <BackButton className="mb-1 -ml-2 self-start" fallbackPath={backFallback} />
          )}
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">{title}</h1>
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
