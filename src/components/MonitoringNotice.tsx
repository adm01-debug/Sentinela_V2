import { useState } from "react";
import { AlertTriangle, Eye, X, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface MonitoringNoticeProps {
  text?: string;
  variant?: "admin" | "employee";
  dismissible?: boolean;
  className?: string;
  clickable?: boolean;
}

export function MonitoringNotice({
  text = "Este dispositivo está sendo monitorado para fins de segurança corporativa.",
  variant = "employee",
  dismissible = false,
  className,
  clickable = true,
}: MonitoringNoticeProps) {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  if (dismissed) return null;

  const isAdmin = variant === "admin";

  const handleClick = () => {
    if (clickable && !isAdmin) {
      navigate("/monitoring-policies");
    }
  };

  return (
    <div
      role={clickable && !isAdmin ? "button" : undefined}
      tabIndex={clickable && !isAdmin ? 0 : undefined}
      aria-label={clickable && !isAdmin ? "Ver políticas de monitoramento" : undefined}
      onClick={handleClick}
      onKeyDown={
        clickable && !isAdmin
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined
      }
      className={cn(
        "flex items-center gap-3 rounded-md border px-4 py-3 transition-colors",
        isAdmin
          ? "bg-info/10 border-info/30 text-foreground"
          : "bg-warning/10 border-warning/30 text-foreground",
        clickable && !isAdmin && "hover:bg-warning/20 cursor-pointer",
        className
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full",
          isAdmin ? "bg-info/20 text-info" : "bg-warning/20 text-warning"
        )}
      >
        {isAdmin ? <Eye className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
      </div>

      <div className="flex-1">
        <p className="text-foreground text-sm font-medium">
          {isAdmin ? "Modo Administrador" : "Aviso de Monitoramento"}
        </p>
        <p className="text-muted-foreground text-sm">
          {isAdmin ? "Você está visualizando dados de monitoramento dos colaboradores." : text}
        </p>
      </div>

      {clickable && !isAdmin && <ExternalLink className="text-muted-foreground h-4 w-4 shrink-0" />}

      {dismissible && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDismissed(true);
          }}
          className="hover:bg-muted rounded-md p-1 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

// Standalone employee widget component for embedding
export function EmployeeMonitoringWidget({
  noticeText = "Este dispositivo está sendo monitorado para fins de segurança corporativa.",
}: {
  noticeText?: string;
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/monitoring-policies");
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Ver políticas de monitoramento"
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className="animate-in slide-in-from-bottom-4 fixed right-4 bottom-4 z-overlay max-w-sm cursor-pointer"
    >
      <div className="bg-background/95 border-warning/30 hover:bg-warning/10 flex items-center gap-3 rounded-md border px-4 py-3 backdrop-blur transition-colors">
        <div className="bg-warning/20 flex h-8 w-8 items-center justify-center rounded-md">
          <Eye className="text-warning h-4 w-4" />
        </div>
        <div className="flex-1">
          <p className="text-foreground text-xs font-medium">Monitoramento Ativo</p>
          <p className="text-muted-foreground text-xs">{noticeText}</p>
        </div>
        <ExternalLink className="text-warning h-3 w-3 shrink-0" />
      </div>
    </div>
  );
}
