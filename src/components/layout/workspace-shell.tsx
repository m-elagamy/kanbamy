import { Suspense, type ReactNode } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import KeyboardShortcuts from "@/components/layout/keyboard-shortcuts";
import CopyBoardLink, {
  CopyBoardLinkFallback,
} from "@/components/layout/copy-board-link";
import SidebarStateScript from "@/components/layout/sidebar-state-script";
import WorkspaceRouteScript from "@/components/layout/workspace-route-script";

type WorkspaceShellProps = {
  children: ReactNode;
  sidebar: ReactNode;
  breadcrumb: ReactNode;
  breadcrumbFallback?: ReactNode;
  headerIndicator?: ReactNode;
  offlineStatus?: ReactNode;
  defaultOpen?: boolean;
};

export default function WorkspaceShell({
  children,
  sidebar,
  breadcrumb,
  breadcrumbFallback,
  headerIndicator,
  offlineStatus,
  defaultOpen,
}: WorkspaceShellProps) {
  return (
    <>
      <WorkspaceRouteScript />
      <SidebarProvider defaultOpen={defaultOpen} className="bg-muted overflow-clip">
        {sidebar}
        <SidebarInset className="border-border/60 min-h-0 min-w-0 border">
          <header className="border-border/60 bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-40 flex h-12 min-w-0 shrink-0 items-center gap-3 overflow-hidden border-b px-4 backdrop-blur md:rounded-t-xl">
            <SidebarTrigger className="shrink-0" />
            <Suspense fallback={breadcrumbFallback ?? <div className="min-w-0 flex-1" />}>
              {breadcrumb}
            </Suspense>
            {headerIndicator ? (
              <div className="shrink-0">{headerIndicator}</div>
            ) : null}
            <div className="ml-auto flex shrink-0 items-center gap-1">
              <Suspense fallback={<CopyBoardLinkFallback />}>
                <CopyBoardLink />
              </Suspense>
              <KeyboardShortcuts />
            </div>
          </header>
          {offlineStatus}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-clip">{children}</div>
        </SidebarInset>
      </SidebarProvider>
      <SidebarStateScript />
    </>
  );
}
