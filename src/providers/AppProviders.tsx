import { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AnalyticsProvider } from "./AnalyticsProvider";
import { AuthProvider } from "./AuthProvider";
import { AuthDependentProviders } from "./AuthDependentProviders";
import { ErrorBoundary } from "@/lib/error-handling";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Toaster } from "@/components/ui/sonner";
// A fila do `useToast` (`@/hooks/use-toast`) e outra, e so este componente a
// renderiza. Sem ele montado, os avisos de 80 arquivos nunca aparecem na tela.
import { Toaster as ToasterDaFilaUseToast } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";

export const AppProviders = ({ children }: { children: ReactNode }) => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ScrollToTop />
          <AnalyticsProvider>
            <ThemeProvider defaultTheme="system">
              <AuthProvider>
                <AuthDependentProviders>{children}</AuthDependentProviders>
              </AuthProvider>
            </ThemeProvider>
          </AnalyticsProvider>
          <Toaster position="top-right" />
          <ToasterDaFilaUseToast />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
