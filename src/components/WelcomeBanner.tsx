import { memo } from "react";
import { Shield, Sparkles, AlertTriangle, Users, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useDashboardStats } from "@/hooks/useDashboard";

export const WelcomeBanner = memo(function WelcomeBanner() {
  const { user } = useAuth();
  const { data: stats } = useDashboardStats();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const rawName = user?.name || user?.email?.split("@")[0] || "";
  const looksLikeSlug =
    rawName.length > 0 &&
    rawName.length <= 12 &&
    !/\s/.test(rawName) &&
    /^[a-z0-9_.-]+$/i.test(rawName);
  const displayName =
    looksLikeSlug && rawName.length < 4 ? "Administrador" : rawName || "Administrador";

  const alertsCount = stats?.alertsCount || 0;
  const activeEmployees = stats?.activeEmployees || 0;

  const contextMessage =
    alertsCount > 0
      ? `${alertsCount} alerta${alertsCount > 1 ? "s" : ""} pendente${alertsCount > 1 ? "s" : ""} · ${activeEmployees} funcionário${activeEmployees !== 1 ? "s" : ""} ativo${activeEmployees !== 1 ? "s" : ""} agora.`
      : activeEmployees > 0
        ? `Tudo tranquilo! ${activeEmployees} funcionário${activeEmployees !== 1 ? "s" : ""} ativo${activeEmployees !== 1 ? "s" : ""} agora.`
        : "Tudo sob controle. Seu painel está atualizado em tempo real.";

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="from-primary/10 via-accent/5 relative overflow-hidden rounded-xl border bg-gradient-to-r to-transparent p-5"
    >
      {/* Decorative glow */}
      <div className="bg-primary/10 absolute -top-12 -right-12 h-40 w-40 rounded-full blur-3xl" />
      <div className="bg-accent/10 absolute -bottom-8 -left-8 h-32 w-32 rounded-full blur-3xl" />

      <div className="relative flex items-center gap-4">
        <div className="bg-primary/15 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
          <Shield className="text-primary h-6 w-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-foreground flex items-center gap-2 text-lg font-semibold">
            {greeting}, {displayName}
            <Sparkles className="text-warning h-4 w-4" />
          </h2>
          <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-sm">
            {alertsCount > 0 && <AlertTriangle className="text-warning h-3.5 w-3.5 shrink-0" />}
            {contextMessage}
          </p>
        </div>

        {/* Mini stats pills */}
        <div className="hidden items-center gap-2 md:flex">
          <div className="bg-background/60 border-border/40 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs">
            <Users className="text-success h-3.5 w-3.5" />
            <span className="text-foreground font-semibold">{activeEmployees}</span>
            <span className="text-muted-foreground">ativos</span>
          </div>
          {alertsCount > 0 && (
            <div className="bg-warning/10 border-warning/20 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs">
              <AlertTriangle className="text-warning h-3.5 w-3.5" />
              <span className="text-warning font-semibold">{alertsCount}</span>
              <span className="text-warning">alertas</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});
