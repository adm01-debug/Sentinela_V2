import { memo, ReactNode, Suspense } from "react";
import { PageHeader } from "./PageHeader";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  breadcrumbs?: boolean;
  className?: string;
  contentClassName?: string;
  loading?: boolean;
  header?: ReactNode;
}

function PageLayoutSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}

function PageLayoutComponent({
  children,
  title,
  subtitle,
  actions,
  breadcrumbs = true,
  className,
  contentClassName,
  loading = false,
  header,
}: PageLayoutProps) {
  if (loading) {
    return (
      <div className={cn("w-full", className)}>
        <PageLayoutSkeleton />
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Header */}
      {header ??
        (title || subtitle || actions ? (
          <PageHeader
            title={title ?? ""}
            description={subtitle}
            actions={actions}
            showBackButton={false}
          />
        ) : null)}

      {/* Content */}
      <div className={cn("space-y-6", contentClassName)}>
        <Suspense fallback={<PageLayoutSkeleton />}>{children}</Suspense>
      </div>
    </div>
  );
}

export const PageLayout = memo(PageLayoutComponent);

// ============================================================
// PAGE SECTION COMPONENT
// ============================================================

interface PageSectionProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

function PageSectionComponent({ children, title, subtitle, actions, className }: PageSectionProps) {
  return (
    <section className={cn("space-y-4", className)}>
      {(title || subtitle || actions) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h2 className="text-lg font-semibold">{title}</h2>}
            {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export const PageSection = memo(PageSectionComponent);

// ============================================================
// PAGE GRID COMPONENT
// ============================================================

interface PageGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: "sm" | "md" | "lg";
  className?: string;
}

function PageGridComponent({ children, columns = 2, gap = "md", className }: PageGridProps) {
  const columnClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 lg:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };

  const gapClasses = {
    sm: "gap-4",
    md: "gap-6",
    lg: "gap-8",
  };

  return (
    <div className={cn("grid", columnClasses[columns], gapClasses[gap], className)}>{children}</div>
  );
}

export const PageGrid = memo(PageGridComponent);
