import { cache, Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
import { resolveDemoSession } from "@/features/demo/lib/demo-session";
import { getDemoBoardSummary } from "@/features/demo/dal/demo-board";
import DemoBreadcrumb from "@/features/demo/components/demo-breadcrumb";
import { DemoEntrySidebarContent } from "@/features/demo/components/demo-entry-sidebar";
import DemoHeaderIndicator from "@/features/demo/components/demo-header-indicator";
import { DemoSidebarBody } from "@/features/demo/components/demo-sidebar";
import DemoSidebarFrame from "@/features/demo/components/demo-sidebar-frame";
import SidebarStateScript from "@/components/layout/sidebar-state-script";
import WorkspaceShell from "@/components/layout/workspace-shell";
import OfflineStatus from "@/components/shared/offline-status";

export default function DemoLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <>
      <WorkspaceShell
        sidebar={
          <DemoSidebarFrame>
            <Suspense fallback={<DemoEntrySidebarContent />}>
              <DemoSidebarAsync />
            </Suspense>
          </DemoSidebarFrame>
        }
        breadcrumb={
          <Suspense fallback={<DemoBreadcrumb boardTitle="Demo" />}>
            <DemoBreadcrumbAsync />
          </Suspense>
        }
        headerIndicator={<DemoHeaderIndicator />}
        offlineStatus={<OfflineStatus />}
      >
        {children}
      </WorkspaceShell>
      <SidebarStateScript />
    </>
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
  return <DemoBreadcrumb boardTitle={demoBoard?.title ?? "Demo"} />;
}

const getDemoSidebarBoard = cache(async () => {
  const demoSession = await resolveDemoSession();
  return demoSession ? getDemoBoardSummary(demoSession.ownerId) : null;
});
