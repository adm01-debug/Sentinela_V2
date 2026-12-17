import { createContext, useContext, useEffect, useRef, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { logger } from '@/lib/logger';
import { initGA, trackEvent, trackPageView } from '@/hooks/google-analytics';

interface AnalyticsContextType {
  track: (event: string, data?: Record<string, string | number | boolean>) => void;
}

const AnalyticsContext = createContext<AnalyticsContextType>({
  track: (event, data) => {
    logger.info("[Analytics]", event, data);
    trackEvent(event, data);
  },
});

/**
 * Telemetria de produto.
 *
 * Carrega o GA4 uma vez (só quando VITE_GA_MEASUREMENT_ID existe) e registra
 * uma visualização de página a cada troca de rota. O logger local sempre roda,
 * então o evento é rastreável mesmo em ambiente sem tag.
 */
export const AnalyticsProvider = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const navegou = useRef(false);

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    // A primeira rota é registrada pelo próprio gtag config; da segunda em diante
    // o SPA precisa avisar.
    if (!navegou.current) {
      navegou.current = true;
      return;
    }
    trackPageView(pathname);
  }, [pathname]);

  return (
    <AnalyticsContext.Provider
      value={{
        track: (e, d) => {
          logger.info("[Analytics]", e, d);
          trackEvent(e, d);
        },
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => useContext(AnalyticsContext);
