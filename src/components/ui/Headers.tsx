import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ============================================
// BREADCRUMB
// ============================================

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ElementType;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  homeHref?: string;
  maxItems?: number;
  separator?: React.ReactNode;
  className?: string;
}

export function Breadcrumb({
  items,
  showHome = true,
  homeHref = "/",
  maxItems = 4,
  separator,
  className,
}: BreadcrumbProps) {
  const allItems = showHome ? [{ label: "Início", href: homeHref, icon: Home }, ...items] : items;

  const shouldCollapse = allItems.length > maxItems;
  const visibleItems: (BreadcrumbItem & { collapsed?: boolean })[] = shouldCollapse
    ? [allItems[0], { label: "...", collapsed: true }, ...allItems.slice(-2)]
    : allItems;
  const collapsedItems = shouldCollapse ? allItems.slice(1, -2) : [];

  const Separator = separator || (
    <ChevronRight className="text-muted-foreground h-4 w-4 shrink-0" />
  );

  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center", className)}>
      <ol className="flex items-center gap-1.5 text-sm">
        {visibleItems.map((item, index) => {
          const isLast = index === visibleItems.length - 1;
          const Icon = item.icon;

          if (item.collapsed) {
            return (
              <React.Fragment key="collapsed">
                <li className="flex items-center gap-1.5">
                  {Separator}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {collapsedItems.map((collapsed, i) => (
                        <DropdownMenuItem key={i} asChild>
                          <Link to={collapsed.href || "#"}>
                            {collapsed.icon && <collapsed.icon className="mr-2 h-4 w-4" />}
                            {collapsed.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              </React.Fragment>
            );
          }

          return (
            <li key={index} className="flex items-center gap-1.5">
              {index > 0 && Separator}
              {isLast ? (
                <span className="text-foreground flex items-center gap-1.5 font-medium">
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </span>
              ) : item.href ? (
                <Link
                  to={item.href}
                  className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </Link>
              ) : (
                <span className="text-muted-foreground flex items-center gap-1.5">
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ============================================
// PAGE HEADER

// ============================================
// SECTION HEADER
// ============================================

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SectionHeader({
  title,
  description,
  action,
  size = "md",
  className,
}: SectionHeaderProps) {
  const sizeStyles = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
  };

  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div>
        <h2 className={cn("font-semibold", sizeStyles[size])}>{title}</h2>
        {description && <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

// ============================================
// CARD HEADER
// ============================================

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  action?: React.ReactNode;
  className?: string;
}

export function CardHeader({ title, subtitle, icon: Icon, action, className }: CardHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b p-4", className)}>
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="bg-primary/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
            <Icon className="text-primary h-4 w-4" />
          </div>
        )}
        <div>
          <h3 className="font-medium">{title}</h3>
          {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

// ============================================
// DIVIDER WITH LABEL
// ============================================

interface DividerProps {
  label?: string;
  className?: string;
}

export function Divider({ label, className }: DividerProps) {
  if (!label) {
    return <hr className={cn("border-border", className)} />;
  }

  return (
    <div className={cn("relative", className)}>
      <div className="absolute inset-0 flex items-center">
        <span className="border-border w-full border-t" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-background text-muted-foreground px-2">{label}</span>
      </div>
    </div>
  );
}

export default {
  Breadcrumb,
  SectionHeader,
  CardHeader,
  Divider,
};
