import { Suspense } from "react";
import { redirect, unauthorized } from "next/navigation";
import { getUser, requireAuth } from "@/lib/auth";
import { getOnboardingStateForUser } from "@/features/auth/dal/user";
import DashboardSidebar from "@/components/layout/sidebar";
import DashboardBreadcrumb from "@/components/layout/dashboard-breadcrumb";
import WorkspaceShell from "@/components/layout/workspace-shell";
import OfflineStatus from "@/components/shared/offline-status";

/* eslint-disable @clerk/next/require-auth-protection -- Auth is enforced inside Suspense boundaries (OnboardingGate, SidebarUserProfile, BoardsSection, and page DALs) so the dashboard shell can prerender with PPR. */

const SIDEBAR_STATE_SCRIPT = `
try {
  var match = document.cookie.match(/(?:^|;\\s*)sidebar_state=([^;]*)/);
  var isOpen = Boolean(match && match[1] === "true");
  document.documentElement.dataset.sidebarOpen = isOpen ? "true" : "false";
  if (isOpen) {
    var sidebar = document.querySelector('[data-slot="sidebar"]');
    if (sidebar) {
      sidebar.setAttribute("data-state", "expanded");
      sidebar.setAttribute("data-collapsible", "");
    }
  }
} catch {}
`;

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
        offlineStatus={<OfflineStatus />}
      >
        <Suspense fallback={null}>
          <OnboardingGate />
        </Suspense>
        {children}
      </WorkspaceShell>
      <script dangerouslySetInnerHTML={{ __html: SIDEBAR_STATE_SCRIPT }} />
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
