import { cache, Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
import { resolveDemoSession } from "@/features/demo/lib/demo-session";
import { getDemoBoardSummary } from "@/features/demo/dal/demo-board";
import DemoBreadcrumb from "@/features/demo/components/demo-breadcrumb";
import DemoEntrySidebar from "@/features/demo/components/demo-entry-sidebar";
import DemoHeaderIndicator from "@/features/demo/components/demo-header-indicator";
import DemoSidebar from "@/features/demo/components/demo-sidebar";
import WorkspaceShell from "@/components/layout/workspace-shell";
import OfflineStatus from "@/components/shared/offline-status";

export const instant = false;

export default async function DemoLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  const defaultBoardsOpen = cookieStore.get("sidebar_boards_open")?.value !== "false";

  return (
    <WorkspaceShell
      defaultOpen={defaultOpen}
      sidebar={
        <Suspense fallback={<DemoEntrySidebar />}>
          <DemoSidebarAsync defaultBoardsOpen={defaultBoardsOpen} />
        </Suspense>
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
  );
}

async function DemoSidebarAsync({
  defaultBoardsOpen,
}: {
  defaultBoardsOpen: boolean;
}) {
  const demoBoard = await getDemoSidebarBoard();
  return <DemoSidebar board={demoBoard} defaultBoardsOpen={defaultBoardsOpen} />;
}

async function DemoBreadcrumbAsync() {
  const demoBoard = await getDemoSidebarBoard();
  return <DemoBreadcrumb boardTitle={demoBoard?.title ?? "Demo"} />;
}

const getDemoSidebarBoard = cache(async () => {
  const demoSession = await resolveDemoSession();
  return demoSession ? getDemoBoardSummary(demoSession.ownerId) : null;
});
