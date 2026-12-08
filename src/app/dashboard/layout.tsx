import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getOnboardingStateForUser } from "@/features/auth/dal/user";
import DashboardSidebar from "@/components/layout/sidebar";
import DashboardBreadcrumb, {
  DashboardBreadcrumbFallback,
} from "@/components/layout/dashboard-breadcrumb";
import WorkspaceShell from "@/components/layout/workspace-shell";
import OfflineStatus from "@/components/shared/offline-status";

/* eslint-disable @clerk/next/require-auth-protection -- Auth is enforced inside Suspense boundaries (OnboardingGate, SidebarUserProfile, BoardsSection, and page DALs) so the dashboard shell can prerender with PPR. */

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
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
  );
}

async function OnboardingGate() {
  const userId = await getAuthenticatedUserId();

  const onboardingState = await getOnboardingStateForUser(userId);

  if (
    onboardingState.boardsCount === 0 &&
    !onboardingState.hasCreatedBoardOnce
  ) {
    redirect("/welcome");
  }

  return null;
}
