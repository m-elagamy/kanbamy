"use client";

import { Plus } from "lucide-react";
import BoardModal from "@/features/board/components/board-modal";
import { BoardSearch } from "@/features/search/components/board-search";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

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
