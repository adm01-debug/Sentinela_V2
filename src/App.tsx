// SecureWatch v2 — Sentinela
import React from 'react';
import './i18n';
import { AppProviders } from './providers/AppProviders';
import { AppRoutes } from './routes/AppRoutes';
import { BrandedSplash } from './components/ui/LoadingSpinner';
import { NetworkStatusBanner } from './components/NetworkStatusBanner';
import { useOpenerTracking } from './hooks/useReturnFocus';

export default function App() {
  useOpenerTracking();

  return (
    <React.Suspense fallback={<BrandedSplash />}>
      <AppProviders>
        <NetworkStatusBanner />
        <AppRoutes />
      </AppProviders>
    </React.Suspense>
  );
}
