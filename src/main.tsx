import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { initWebVitals } from "./lib/webVitals";
import { applySecurityHeaders } from "./lib/securityHeaders";
import { initErrorTracking } from "./lib/errorTracker";
import { initPerformanceMonitoring } from "./lib/performanceBudget";
import { injectStructuredData } from "./lib/structuredData";
import { registerAppServiceWorker } from "./lib/serviceWorker";

// Apply security headers and SEO before rendering
applySecurityHeaders();
initPerformanceMonitoring();
injectStructuredData();

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Root element not found");

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Initialize performance monitoring & error tracking
initWebVitals();
initErrorTracking();

// Cache de assets + navegacao offline. Em desenvolvimento fica desligado para o
// HMR nao ser servido do cache.
if (import.meta.env.PROD) void registerAppServiceWorker();
