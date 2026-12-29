import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getRouteName } from '@/constants/route-names';

const BASE_TITLE = 'Sentinela';

/**
 * Auto-sets document title based on current route.
 * Pass a custom title to override.
 */
export function useDocumentTitle(customTitle?: string): void {
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    const routeTitle = customTitle ?? getRouteName(location.pathname, t);
    document.title = routeTitle ? `${routeTitle} | ${BASE_TITLE}` : BASE_TITLE;
  }, [location.pathname, customTitle, t]);
}
