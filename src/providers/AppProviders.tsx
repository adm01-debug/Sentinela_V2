import { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AnalyticsProvider } from "./AnalyticsProvider";
import { AuthProvider } from "./AuthProvider";
import { AuthDependentProviders } from "./AuthDependentProviders";
import { ErrorBoundary } from "@/lib/error-handling";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { ScrollToTop } from "@/components/ScrollToTop";
// Unico desenho de aviso do app: `@/hooks/use-toast` e `ui/sonner` passam por aqui.
import { Toaster } from "@/components/ui/sonner";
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
              {/* Dentro do ThemeProvider: o Toaster le o tema escolhido pelo usuario. */}
              <Toaster position="top-right" />
            </ThemeProvider>
          </AnalyticsProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
