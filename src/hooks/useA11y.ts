import { useCallback, useEffect, useRef, useState } from "react";

/** Reexporta a implementacao canonica (aria-live no body, sem estado React). */
export { useAnnounce } from "./useAnnounce";
export { useFocusTrap } from "./useFocusTrap";

/**
 * Hook for keyboard navigation in lists
 */
export function useArrowNavigation<T extends HTMLElement>(
  items: T[],
  options: {
    orientation?: "horizontal" | "vertical" | "both";
    loop?: boolean;
    onSelect?: (index: number) => void;
  } = {}
) {
  const { orientation = "vertical", loop = true, onSelect } = options;
  const currentIndex = useRef(0);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isVertical = orientation === "vertical" || orientation === "both";
      const isHorizontal = orientation === "horizontal" || orientation === "both";

      let newIndex = currentIndex.current;

      if ((e.key === "ArrowDown" && isVertical) || (e.key === "ArrowRight" && isHorizontal)) {
        e.preventDefault();
        newIndex = currentIndex.current + 1;
        if (newIndex >= items.length) {
          newIndex = loop ? 0 : items.length - 1;
        }
      } else if ((e.key === "ArrowUp" && isVertical) || (e.key === "ArrowLeft" && isHorizontal)) {
        e.preventDefault();
        newIndex = currentIndex.current - 1;
        if (newIndex < 0) {
          newIndex = loop ? items.length - 1 : 0;
        }
      } else if (e.key === "Home") {
        e.preventDefault();
        newIndex = 0;
      } else if (e.key === "End") {
        e.preventDefault();
        newIndex = items.length - 1;
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelect?.(currentIndex.current);
        return;
      }

      if (newIndex !== currentIndex.current) {
        currentIndex.current = newIndex;
        items[newIndex]?.focus();
      }
    },
    [items, orientation, loop, onSelect]
  );

  return { handleKeyDown, currentIndex };
}

/**
 * Hook for reduced motion preference
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return prefersReducedMotion;
}

/**
 * Hook for color contrast preference
 */
export function usePrefersHighContrast(): boolean {
  const mediaQuery =
    typeof window !== "undefined" ? window.matchMedia("(prefers-contrast: more)") : null;

  return mediaQuery?.matches ?? false;
}

/**
 * Skip to main content link component props
 */
export interface SkipLinkProps {
  href?: string;
  children?: React.ReactNode;
}
