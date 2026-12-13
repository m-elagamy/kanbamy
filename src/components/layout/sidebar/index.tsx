import { Suspense } from "react";
import ErrorBoundary from "@/components/shared/error-boundary";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { getUser } from "@/lib/auth";
import SidebarTitle from "./sidebar-title";
import { UserProfile } from "./user-profile";
import BoardsSection from "./boards-section";
import BoardsSkeleton from "./boards-skeleton";
import WorkspaceNavigation, {
  WorkspaceNavigationFallback,
} from "./workspace-navigation";
import SidebarActions, {
  SidebarActionsFallback,
} from "./sidebar-actions";
import SidebarLabel from "./sidebar-label";

async function SidebarUserProfile() {
  const user = await getUser();
  if (!user) return null;

  return (
    <UserProfile
      user={{
        fullName: user.fullName,
        firstName: user.firstName,
        imageUrl: user.imageUrl,
        email: user.email,
      }}
    />
  );
}

function UserProfileSkeleton() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="border-sidebar-border flex h-12 items-center gap-2 rounded-md border px-2 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
          <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
          <div className="grid min-w-0 flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export default function DashboardSidebar() {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarTitle />
      <SidebarContent>
        <Suspense fallback={<WorkspaceNavigationFallback />}>
          <WorkspaceNavigation />
        </Suspense>
        <SidebarGroup>
          <ErrorBoundary
            variant="sidebar"
            title="Boards unavailable"
            description="Could not load your boards."
            header={<SidebarLabel boardsCount={null} />}
          >
            <Suspense
              fallback={
                <>
                  <SidebarLabel />
                  <SidebarGroupContent>
                    <BoardsSkeleton skeletonsLength={6} />
                  </SidebarGroupContent>
                </>
              }
            >
              <BoardsSection />
            </Suspense>
          </ErrorBoundary>
        </SidebarGroup>
        <Suspense fallback={<SidebarActionsFallback />}>
          <SidebarActions />
        </Suspense>
      </SidebarContent>
      <SidebarFooter>
        <ErrorBoundary variant="compact" title="Profile unavailable">
          <Suspense fallback={<UserProfileSkeleton />}>
            <SidebarUserProfile />
          </Suspense>
        </ErrorBoundary>
      </SidebarFooter>
    </Sidebar>
  );
}
