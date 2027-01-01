import { useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";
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
import { MaintenanceNotice } from "@/components/layout/MaintenanceNotice";
import { useMaintenanceGuard } from "@/hooks/useMaintenanceGuard";

export const MainLayout = () => {
  useDocumentTitle();
  const { sidebarCollapsed } = useUIStore();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const maintenance = useMaintenanceGuard();

  const handleMobileMenuToggle = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const handleCommandPaletteOpen = useCallback(() => {
    setIsCommandPaletteOpen(true);
  }, []);

  // O `maintenance_mode` de /admin/app-config fechava so o cartao da tela: a
  // conta comum navegava o sistema inteiro. Admin segue abaixo para desligar.
  if (maintenance.active && !maintenance.canBypass) {
    return <MaintenanceNotice message={maintenance.message} />;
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
