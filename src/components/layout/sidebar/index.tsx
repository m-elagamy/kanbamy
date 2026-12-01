import { Suspense } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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
import SidebarActions from "./sidebar-actions";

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
          <Suspense
            fallback={
              <>
                <SidebarGroupLabel className="flex-row justify-between pr-0 uppercase">
                  <Skeleton className="h-3 w-14" />
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <BoardsSkeleton skeletonsLength={6} />
                </SidebarGroupContent>
              </>
            }
          >
            <BoardsSection />
          </Suspense>
        </SidebarGroup>
        <Suspense fallback={null}>
          <SidebarActions />
        </Suspense>
      </SidebarContent>
      <SidebarFooter>
        <Suspense fallback={<UserProfileSkeleton />}>
          <SidebarUserProfile />
        </Suspense>
      </SidebarFooter>
    </Sidebar>
  );
}
