// ============================================================
// SKIP LINKS - Accessible skip navigation component
// ============================================================

import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSkipLinks, type SkipLink } from "@/hooks/useSkipLinks";

interface SkipLinksProps {
  links?: SkipLink[];
}

export const SkipLinks = React.memo(function SkipLinks({ links }: SkipLinksProps) {
  const { t } = useTranslation();

  const padrao = useMemo<SkipLink[]>(
    () => [
      { id: "skip-to-main", target: "main-content", label: t("a11y.skipToContent"), order: 0 },
      { id: "skip-to-nav", target: "main-nav", label: t("a11y.skipToNav"), order: 1 },
    ],
    [t]
  );

  const { links: todos, skipTo } = useSkipLinks({ links: links ?? padrao });

  return (
    <nav
      aria-label={t("a11y.a11yLinksLabel")}
      className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:top-2 focus-within:left-2 focus-within:z-tooltip"
    >
      {todos.map((link) => (
        <a
          key={link.id}
          href={`#${link.target}`}
          onClick={(e) => {
            e.preventDefault();
            skipTo(link.target);
          }}
          className="bg-primary text-primary-foreground focus:ring-ring block rounded-md px-4 py-2 text-sm font-medium focus:ring-2 focus:outline-none"
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
});
