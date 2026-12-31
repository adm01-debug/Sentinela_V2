import React, { memo } from "react";
import {
  FileQuestion,
  Loader2,
  ServerCrash,
  Search,
  Users,
  FolderOpen,
  Activity,
  Shield,
  BarChart3,
  Settings,
  Plus,
  Upload,
  RefreshCw,
  AlertCircle,
  WifiOff,
  Lock,
  Clock,
  Database,
  Filter,
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Types
export type EmptyStateType =
  | "no-data"
  | "no-results"
  | "no-users"
  | "no-files"
  | "no-activity"
  | "no-violations"
  | "no-reports"
  | "no-settings"
  | "error"
  | "offline"
  | "no-permission"
  | "coming-soon"
  | "no-database"
  | "no-filters"
  | "no-schedule"
  | "custom";

interface EmptyStateConfig {
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
}

const emptyStateConfigs: Record<Exclude<EmptyStateType, "custom">, EmptyStateConfig> = {
  "no-data": {
    icon: Database,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-muted-foreground",
  },
  "no-results": {
    icon: Search,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-muted-foreground",
  },
  "no-users": {
    icon: Users,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-primary",
  },
  "no-files": {
    icon: FolderOpen,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-warning",
  },
  "no-activity": {
    icon: Activity,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-success",
  },
  "no-violations": {
    icon: Shield,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-success",
  },
  "no-reports": {
    icon: BarChart3,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-primary",
  },
  "no-settings": {
    icon: Settings,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-muted-foreground",
  },
  error: {
    icon: AlertCircle,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-destructive",
  },
  offline: {
    icon: WifiOff,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-warning",
  },
  "no-permission": {
    icon: Lock,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-destructive",
  },
  "coming-soon": {
    icon: Clock,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-primary",
  },
  "no-database": {
    icon: Database,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-muted-foreground",
  },
  "no-filters": {
    icon: Filter,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-warning",
  },
  "no-schedule": {
    icon: Calendar,
    title: "text-base font-semibold",
    description: "text-sm",
    color: "text-primary",
  },
};

// Action button config
interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: React.ElementType;
  variant?: "default" | "secondary" | "outline" | "ghost";
}

// Props
interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  icon?: React.ElementType | React.ReactNode;
  iconColor?: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
  size?: "sm" | "md" | "lg";
  illustration?: React.ReactNode;
  action?: React.ReactNode;
}

// Sizes config
const sizeConfig = {
  sm: {
    icon: "h-6 w-6",
    iconContainer: "h-12 w-12",
    title: "text-base font-semibold",
    description: "text-sm",
    padding: "py-6",
    gap: "gap-2",
  },
  md: {
    icon: "h-6 w-6",
    iconContainer: "h-12 w-12",
    title: "text-base font-semibold",
    description: "text-sm",
    padding: "py-10",
    gap: "gap-3",
  },
  lg: {
    icon: 'h-6 w-6',
    iconContainer: 'h-12 w-12',
    title: "text-base font-semibold",
    description: "text-sm",
    padding: "py-16",
    gap: "gap-4",
  },
};

// Main component
export function EmptyState({
  type = "no-data",
  title,
  description,
  icon,
  iconColor,
  primaryAction,
  secondaryAction,
  className,
  size = "md",
  illustration,
  action,
}: EmptyStateProps) {
  const config = type !== "custom" ? emptyStateConfigs[type] : null;
  const sizes = sizeConfig[size];

  const displayTitle = title || config?.title || "Vazio";
  const displayDescription = description || config?.description || "";
  const displayColor = iconColor || config?.color || "text-muted-foreground";
  const iconNode =
    icon === undefined || icon === null ? (
      <FileQuestion className={cn(sizes.icon, displayColor)} />
    ) : React.isValidElement(icon) ? (
      icon
    ) : (
      React.createElement(icon as React.ElementType, {
        className: cn(sizes.icon, displayColor),
      })
    );

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        sizes.padding,
        sizes.gap,
        className
      )}
    >
      {/* Illustration or Icon */}
      {illustration ? (
        <div className="mb-2">{illustration}</div>
      ) : (
        <div
          className={cn(
            "bg-muted/50 flex h-12 w-12 items-center justify-center rounded-full",
            sizes.iconContainer
          )}
        >
          {iconNode}
        </div>
      )}

      {/* Text */}
      <div className="max-w-sm space-y-1">
        <h3 className={cn("font-semibold", sizes.title)}>{displayTitle}</h3>
        {displayDescription && (
          <p className={cn("text-muted-foreground", sizes.description)}>{displayDescription}</p>
        )}
      </div>

      {/* Actions */}
      {action}

      {(primaryAction || secondaryAction) && (
        <div className="mt-2 flex items-center gap-2">
          {primaryAction && (
            <Button
              variant={primaryAction.variant || "default"}
              size={size === "sm" ? "sm" : "default"}
              onClick={primaryAction.onClick}
            >
              {primaryAction.icon && <primaryAction.icon className="mr-2 h-4 w-4" />}
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant={secondaryAction.variant || "outline"}
              size={size === "sm" ? "sm" : "default"}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.icon && <secondaryAction.icon className="mr-2 h-4 w-4" />}
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Nomes antigos de DataState.tsx, mantidos para os imports existentes
export const DataLoading = memo(function DataLoading({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <Loader2 className="text-primary h-6 w-6 animate-spin" />
      <p className="text-muted-foreground text-sm">{message ?? "Carregando dados..."}</p>
    </div>
  );
});

export interface DataErrorProps {
  title?: string;
  description?: string;
  error?: Error | null;
  onRetry?: () => void;
  className?: string;
}

export const DataError = memo(function DataError({
  title = "Erro ao carregar dados",
  description,
  error,
  onRetry,
  className,
}: DataErrorProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4 py-16", className)}>
      <div className="bg-destructive/10 rounded-full p-4">
        <ServerCrash className="text-destructive h-8 w-8" />
      </div>
      <div className="text-center">
        <h3 className="text-card-foreground text-sm font-semibold">{title}</h3>
        <p className="text-muted-foreground mt-1 max-w-sm text-xs">
          {description || error?.message || "Ocorreu um erro inesperado. Tente novamente."}
        </p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="gap-2">
          <RefreshCw className="h-3.5 w-3.5" />
          Tentar novamente
        </Button>
      )}
    </div>
  );
});

export const DataEmpty = memo(function DataEmpty({
  title = "Nenhum dado encontrado",
  description = "N?o h? registros para exibir no momento.",
}: {
  title?: string;
  description?: string;
}) {
  return <EmptyState type="custom" title={title} description={description} />;
});

// Pre-configured empty states for common use cases
export function NoDataEmptyState(props: Omit<EmptyStateProps, "type">) {
  return <EmptyState type="no-data" {...props} />;
}

export function NoResultsEmptyState({
  searchTerm,
  onClearSearch,
  ...props
}: Omit<EmptyStateProps, "type"> & {
  searchTerm?: string;
  onClearSearch?: () => void;
}) {
  return (
    <EmptyState
      type="no-results"
      description={
        searchTerm
          ? `Nenhum resultado para "${searchTerm}"`
          : "Nenhum resultado corresponde aos seus critérios de busca."
      }
      primaryAction={
        onClearSearch
          ? { label: "Limpar busca", onClick: onClearSearch, icon: RefreshCw }
          : undefined
      }
      {...props}
    />
  );
}

export function ErrorEmptyState({
  onRetry,
  errorMessage,
  ...props
}: Omit<EmptyStateProps, "type"> & {
  onRetry?: () => void;
  errorMessage?: string;
}) {
  return (
    <EmptyState
      type="error"
      description={errorMessage || "Ocorreu um erro ao carregar os dados."}
      primaryAction={
        onRetry ? { label: "Tentar novamente", onClick: onRetry, icon: RefreshCw } : undefined
      }
      {...props}
    />
  );
}

export function NoPermissionEmptyState({
  onRequestAccess,
  ...props
}: Omit<EmptyStateProps, "type"> & {
  onRequestAccess?: () => void;
}) {
  return (
    <EmptyState
      type="no-permission"
      primaryAction={
        onRequestAccess ? { label: "Solicitar acesso", onClick: onRequestAccess } : undefined
      }
      {...props}
    />
  );
}

export function OfflineEmptyState({
  onRetry,
  ...props
}: Omit<EmptyStateProps, "type"> & {
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      type="offline"
      primaryAction={
        onRetry ? { label: "Tentar novamente", onClick: onRetry, icon: RefreshCw } : undefined
      }
      {...props}
    />
  );
}

export function CreateFirstEmptyState({
  itemName,
  onCreate,
  onImport,
  ...props
}: Omit<EmptyStateProps, "type"> & {
  itemName: string;
  onCreate?: () => void;
  onImport?: () => void;
}) {
  return (
    <EmptyState
      type="no-data"
      title={`Nenhum ${itemName}`}
      description={`Comece criando seu primeiro ${itemName}.`}
      primaryAction={
        onCreate ? { label: `Criar ${itemName}`, onClick: onCreate, icon: Plus } : undefined
      }
      secondaryAction={
        onImport
          ? { label: "Importar", onClick: onImport, icon: Upload, variant: "outline" }
          : undefined
      }
      {...props}
    />
  );
}

export function ComingSoonEmptyState(props: Omit<EmptyStateProps, "type">) {
  return <EmptyState type="coming-soon" {...props} />;
}

// Table-specific empty state
export function TableEmptyState({
  hasFilters = false,
  onClearFilters,
  onCreate,
  createLabel = "Adicionar",
  ...props
}: Omit<EmptyStateProps, "type"> & {
  hasFilters?: boolean;
  onClearFilters?: () => void;
  onCreate?: () => void;
  createLabel?: string;
}) {
  if (hasFilters) {
    return (
      <EmptyState
        type="no-filters"
        primaryAction={
          onClearFilters
            ? { label: "Limpar filtros", onClick: onClearFilters, icon: Filter }
            : undefined
        }
        size="sm"
        {...props}
      />
    );
  }

  return (
    <EmptyState
      type="no-data"
      primaryAction={onCreate ? { label: createLabel, onClick: onCreate, icon: Plus } : undefined}
      size="sm"
      {...props}
    />
  );
}

export default EmptyState;
