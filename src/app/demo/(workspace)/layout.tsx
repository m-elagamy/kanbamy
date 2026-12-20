import { cache, Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
import ErrorBoundary from "@/components/shared/error-boundary";
import { resolveDemoSession } from "@/features/demo/lib/demo-session";
import { getDemoBoardSummary } from "@/features/demo/dal/demo-board";
import DemoBreadcrumb, {
  DemoBreadcrumbFallback,
} from "@/features/demo/components/demo-breadcrumb";
import DemoHeaderIndicator from "@/features/demo/components/demo-header-indicator";
import {
  DemoSidebarBody,
  DemoSidebarErrorBoundary,
  DemoSidebarFallback,
} from "@/features/demo/components/demo-sidebar";
import DemoSidebarFrame from "@/features/demo/components/demo-sidebar-frame";
import WorkspaceShell from "@/components/layout/workspace-shell";
import OfflineStatus from "@/components/shared/offline-status";

export default function DemoLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <WorkspaceShell
      sidebar={
        <DemoSidebarFrame>
          <DemoSidebarErrorBoundary>
            <Suspense fallback={<DemoSidebarFallback />}>
              <DemoSidebarAsync />
            </Suspense>
          </DemoSidebarErrorBoundary>
        </DemoSidebarFrame>
      }
      breadcrumb={
        <ErrorBoundary fallback={<DemoBreadcrumb />}>
          <DemoBreadcrumbAsync />
        </ErrorBoundary>
      }
      breadcrumbFallback={<DemoBreadcrumbFallback />}
      headerIndicator={<DemoHeaderIndicator />}
      offlineStatus={<OfflineStatus />}
    >
      {children}
    </WorkspaceShell>
  );
}

async function DemoSidebarAsync() {
  const [demoBoard, cookieStore] = await Promise.all([
    getDemoSidebarBoard(),
    cookies(),
  ]);
  const defaultBoardsOpen = cookieStore.get("sidebar_boards_open")?.value !== "false";
  return <DemoSidebarBody board={demoBoard} defaultBoardsOpen={defaultBoardsOpen} />;
}

async function DemoBreadcrumbAsync() {
  const demoBoard = await getDemoSidebarBoard();
  return (
    <DemoBreadcrumb
      boardId={demoBoard?.id}
      boardTitle={demoBoard?.title ?? "Demo"}
    />
  );
}

const getDemoSidebarBoard = cache(async () => {
  const demoSession = await resolveDemoSession();
  return demoSession ? getDemoBoardSummary(demoSession.ownerId) : null;
});
