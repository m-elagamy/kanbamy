"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export function DemoBreadcrumbFallback() {
  return (
    <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-2 overflow-hidden text-sm">
      <Link
        href="/demo/overview"
        aria-label="Workspace"
        className="hover:text-primary flex min-w-0 shrink-0 items-center gap-1 transition-colors"
      >
        <Home size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Workspace</span>
      </Link>
    </div>
  );
}

export default function DemoBreadcrumb({ boardTitle }: { boardTitle?: string }) {
  const pathname = usePathname();
  const isOverview = pathname === "/demo/overview";
  const isTasks = pathname === "/demo/tasks";
  const isEnter = pathname === "/demo/enter";

  if (isEnter) {
    return (
      <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-2 text-sm">
        <span className="text-foreground font-medium">Workspace</span>
      </div>
    );
  }

  return (
    <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-2 overflow-hidden text-sm">
      <Link
        href="/demo/overview"
        aria-label="Workspace"
        className="hover:text-primary flex min-w-0 shrink-0 items-center gap-1 transition-colors"
      >
        <Home size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Workspace</span>
      </Link>
      <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
      {isOverview || isTasks ? (
        <span className="text-foreground min-w-0 truncate font-medium sm:max-w-48" dir="auto">
          {isOverview ? "Overview" : "Tasks"}
        </span>
      ) : boardTitle ? (
        <span className="text-foreground min-w-0 truncate font-medium sm:max-w-48" dir="auto">
          {boardTitle}
        </span>
      ) : (
        <Skeleton className="h-4 w-24" />
      )}
    </div>
  );
}
