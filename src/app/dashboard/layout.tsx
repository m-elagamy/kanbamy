import { Suspense } from "react";
import { redirect, unauthorized } from "next/navigation";
import { getUser, requireAuth } from "@/lib/auth";
import { getOnboardingStateForUser } from "@/features/auth/dal/user";
import DashboardSidebar from "@/components/layout/sidebar";
import DashboardBreadcrumb, {
  DashboardBreadcrumbFallback,
} from "@/components/layout/dashboard-breadcrumb";
import SidebarStateScript from "@/components/layout/sidebar-state-script";
import WorkspaceShell from "@/components/layout/workspace-shell";
import OfflineStatus from "@/components/shared/offline-status";

/* eslint-disable @clerk/next/require-auth-protection -- Auth is enforced inside Suspense boundaries (OnboardingGate, SidebarUserProfile, BoardsSection, and page DALs) so the dashboard shell can prerender with PPR. */

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <WorkspaceShell
        sidebar={<DashboardSidebar />}
        breadcrumb={<DashboardBreadcrumb />}
        breadcrumbFallback={<DashboardBreadcrumbFallback />}
        offlineStatus={<OfflineStatus />}
      >
        <Suspense fallback={null}>
          <OnboardingGate />
        </Suspense>
        {children}
      </WorkspaceShell>
      <SidebarStateScript />
    </>
  );
}

async function OnboardingGate() {
  const user = await getUser();
  if (!user) {
    await requireAuth();
    unauthorized();
  }

  const onboardingState = await getOnboardingStateForUser(user.id);

  if (
    onboardingState.boardsCount === 0 &&
    !onboardingState.hasCreatedBoardOnce
  ) {
    redirect("/welcome");
  }

  return null;
}
