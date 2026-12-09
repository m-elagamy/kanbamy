"use client";

import { Plus, Search } from "lucide-react";
import BoardModal from "@/features/board/components/board-modal";
import { BoardSearch } from "@/features/search/components/board-search";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function SidebarActionsFallback() {
  return (
    <SidebarGroup
      aria-hidden="true"
      className="hidden md:block md:group-data-[state=expanded]:hidden"
    >
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tabIndex={-1}
            className="pointer-events-none justify-center text-sidebar-foreground/70"
          >
            <Search />
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            tabIndex={-1}
            className="pointer-events-none justify-center text-sidebar-foreground/70"
          >
            <Plus />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}

const SidebarActions = () => {
  const { isMobile } = useSidebar();

  if (isMobile) return null;

  return (
    <SidebarGroup className="block group-data-[state=expanded]:hidden">
      <SidebarMenu>
        <SidebarMenuItem>
          <BoardSearch
            scope="workspace"
            workspaceTabs="boards"
            compact
            enableShortcut={false}
          />
        </SidebarMenuItem>
        <SidebarMenuItem>
          <BoardModal
            mode="create"
            variant="ghost"
            size="icon"
            trigger={
              <SidebarMenuButton
                className="justify-center text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                tooltip="Create board"
                asChild
              >
                <button type="button" aria-label="Create board">
                  <Plus />
                </button>
              </SidebarMenuButton>
            }
          />
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
};

export default SidebarActions;
