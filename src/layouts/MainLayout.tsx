import { useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";
import { Wrench } from "lucide-react";
import { AppSidebar } from "@/components/AppSidebar";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { SkipLinks } from "@/components/ui/SkipLinks";
import { HealthMonitor } from "@/components/HealthMonitor";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { useUIStore } from "@/stores/uiStore";
import { cn } from "@/utils/cn";
import { CommandPalette } from "@/components/CommandPalette";
import { KeyboardShortcutsProvider } from "@/components/KeyboardShortcutsProvider";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { ServiceWorkerUpdateNotice } from "@/components/ServiceWorkerUpdateNotice";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { RouteErrorBoundary } from "@/components/layout/RouteErrorBoundary";
import { useAppConfig } from "@/hooks/useAppConfig";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export const MAINTENANCE_FALLBACK_MESSAGE = "Sistema em manutenção.";

export const MainLayout = () => {
  useDocumentTitle();
  const { sidebarCollapsed } = useUIStore();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  // app_config.maintenance_mode: o administrador continua entrando para
  // desligar o modo; o usuario comum ve a mensagem salva pelo dono.
  const { config } = useAppConfig();
  const { user, logout } = useAuth() as {
    user: { isAdmin?: boolean; role?: string } | null;
    logout?: () => Promise<void>;
  };
  const isAdmin = user?.isAdmin === true || user?.role === "admin" || user?.role === "Admin";
  const blocksUser = config?.maintenanceMode === true && !isAdmin;

  const handleMobileMenuToggle = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const handleCommandPaletteOpen = useCallback(() => {
    setIsCommandPaletteOpen(true);
  }, []);

  if (blocksUser) {
    return (
      <main
        id="main-content"
        role="main"
        className="bg-background flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <Wrench className="text-muted-foreground h-10 w-10" aria-hidden="true" />
        <h1 className="text-2xl font-semibold">Manutenção em andamento</h1>
        <p className="text-muted-foreground max-w-md text-sm">
          {config?.maintenanceMessage || MAINTENANCE_FALLBACK_MESSAGE}
        </p>
        {logout ? (
          <Button variant="outline" onClick={() => void logout()}>
            Sair
          </Button>
        ) : null}
      </main>
    );
  }

  return (
    <KeyboardShortcutsProvider>
      <SkipLinks />
      <HealthMonitor />
      <div className="bg-background flex h-screen">
        {/* Desktop Sidebar */}
        <div id="main-nav" className="hidden md:block">
          <AppSidebar />
        </div>

        {/* Mobile drawer — o Header escrevia este estado e nada o lia */}
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetContent
            side="left"
            className="w-[252px] p-0 sm:max-w-[252px]"
            aria-describedby={undefined}
          >
            <SheetTitle className="sr-only">Navegação principal</SheetTitle>
            <AppSidebar embedded onNavigate={() => setIsMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Command Palette */}
        <CommandPalette open={isCommandPaletteOpen} onOpenChange={setIsCommandPaletteOpen} />
        <PWAInstallPrompt />
        <ServiceWorkerUpdateNotice />

        {/* Main Content Area */}
        <div
          className={cn(
            "flex flex-1 flex-col overflow-hidden transition-all duration-200",
            "md:ml-[60px]",
            !sidebarCollapsed && "md:ml-[252px]"
          )}
        >
          <Header
            onMenuClick={handleMobileMenuToggle}
            onCommandPaletteOpen={handleCommandPaletteOpen}
          />
          <main
            id="main-content"
            role="main"
            className="safe-area-pl safe-area-pr flex-1 overflow-auto scroll-smooth px-4 py-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-5 sm:py-5 md:pb-5"
          >
            <div className="mx-auto w-full max-w-[1600px]">
              <Breadcrumbs className="mb-4" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.15, ease: [0.4, 0, 0.2, 1] }}
                >
                  {/* A protecao de fora continua para as telas publicas; esta
                      mantem menu e topo na tela quando so a pagina quebra.
                      A key por rota limpa o erro ao navegar de novo. */}
                  <RouteErrorBoundary key={location.pathname}>
                    <Outlet />
                  </RouteErrorBoundary>
                </motion.div>
              </AnimatePresence>
            </div>
          </main>

          {/* Mobile Bottom Navigation */}
          <BottomNav />
          <ScrollToTopButton />
        </div>
      </div>
    </KeyboardShortcutsProvider>
  );
};
