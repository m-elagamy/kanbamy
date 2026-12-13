"use client";

import { useEffect, type ReactNode } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorBoundaryProps {
  /** Custom fallback UI. Pass `null` to hide the failed widget silently. */
  fallback?: ReactNode;
  title?: string;
  description?: string;
  /** `"section"` (full card), `"sidebar"` (narrow card), or `"compact"` (single-row footer). */
  variant?: "section" | "sidebar" | "compact";
  header?: ReactNode;
  className?: string;
}

export function SidebarErrorCard({
  title = "Unable to load this section",
  description = "Something went wrong while loading this content.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "border-sidebar-border/80 bg-sidebar-accent/25 mt-1 flex flex-col gap-2.5 rounded-lg border p-3 group-data-[collapsible=icon]:hidden",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="bg-destructive/10 text-destructive ring-destructive/20 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md ring-1">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <p className="text-sidebar-foreground text-xs leading-snug font-medium">
            {title}
          </p>
          <p className="text-sidebar-foreground/65 text-[11px] leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onRetry}
        className="border-sidebar-border/80 bg-background/40 hover:bg-background/80 h-7 w-full gap-1.5 text-xs font-medium shadow-none"
      >
        <RotateCcw className="size-3" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

function DefaultErrorFallback(
  {
    fallback,
    title = "Unable to load this section",
    description = "Something went wrong while loading this content.",
    variant = "section",
    header,
    className,
  }: ErrorBoundaryProps,
  { error, retry }: ErrorInfo,
) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  if (fallback !== undefined) {
    return <>{fallback}</>;
  }

  if (variant === "compact") {
    return (
      <div
        role="alert"
        className={cn(
          "border-sidebar-border bg-sidebar-accent/30 flex h-12 items-center justify-between gap-2 rounded-md border px-2.5 text-xs group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
          className,
        )}
      >
        <div className="text-sidebar-foreground/80 flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:hidden">
          <AlertTriangle
            className="size-3.5 shrink-0 text-amber-500"
            aria-hidden="true"
          />
          <span className="truncate font-medium">{title}</span>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => retry()}
          aria-label={`${title}. Try again`}
          title={`${title} — Try again`}
          className="text-sidebar-foreground/80 hover:text-sidebar-foreground size-7 shrink-0"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  if (variant === "sidebar") {
    return (
      <>
        {header}
        <SidebarErrorCard
          title={title}
          description={description}
          onRetry={() => retry()}
          className={className}
        />
      </>
    );
  }

  return (
    <div
      role="alert"
      className={cn(
        "border-border/80 bg-card flex flex-col items-start justify-between gap-3 rounded-xl border p-4 shadow-xs sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="bg-destructive/10 text-destructive mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
          <AlertTriangle className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => retry()}
        className="shrink-0 gap-1.5"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

const ErrorBoundary = catchError(DefaultErrorFallback);

export default ErrorBoundary;
