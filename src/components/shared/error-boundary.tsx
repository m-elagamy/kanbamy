"use client";

import { useEffect, type ReactNode } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorBoundaryProps {
  /** Custom fallback UI. Pass `null` to hide the failed widget silently. */
  fallback?: ReactNode;
  /** Heading for the default fallback UI. */
  title?: string;
  /** Description for the default fallback UI. */
  description?: string;
  /** Layout density for the default fallback UI. */
  variant?: "section" | "sidebar";
  /** Optional header rendered above the default fallback (e.g. a static section label). */
  header?: ReactNode;
  /** Optional className for the default fallback container. */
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
        "border-sidebar-border bg-sidebar-accent/30 flex flex-col gap-2 rounded-lg border p-3 text-xs group-data-[collapsible=icon]:hidden",
        className,
      )}
    >
      <div className="text-sidebar-foreground flex items-center gap-1.5 font-medium">
        <AlertTriangle className="size-3.5 shrink-0 text-amber-500" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <p className="text-sidebar-foreground/70">{description}</p>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onRetry}
        className="h-7 w-fit gap-1.5 px-2.5 text-xs"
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
