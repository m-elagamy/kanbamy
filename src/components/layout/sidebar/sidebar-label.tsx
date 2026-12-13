import { Suspense, type ReactNode } from "react";
import { Folder, FolderOpen, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SidebarGroupLabel, SidebarMenuButton } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import BoardModal from "@/features/board/components/board-modal";
import { BoardSearch } from "@/features/search/components/board-search";

export function BoardSearchFallback() {
  return (
    <span
      aria-hidden="true"
      className="text-sidebar-foreground/70 inline-flex !size-6 items-center justify-center rounded-md"
    >
      <Search className="size-4" />
    </span>
  );
}

const SidebarLabel = ({
  boardsCount,
  isOpen = true,
  onToggle,
  actions,
}: {
  boardsCount?: number | null;
  isOpen?: boolean;
  onToggle?: () => void;
  actions?: ReactNode;
}) => {
  const FolderIcon = isOpen ? FolderOpen : Folder;

  return (
    <>
      <SidebarMenuButton
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Collapse boards" : "Expand boards"}
        tooltip={typeof boardsCount === "number" ? `Boards (${boardsCount})` : "Boards"}
        className="hidden cursor-pointer group-data-[collapsible=icon]:flex"
      >
        <FolderIcon className="size-4 shrink-0" aria-hidden="true" />
      </SidebarMenuButton>
      <SidebarGroupLabel className="flex-row justify-between pr-0 uppercase group-data-[collapsible=icon]:hidden">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="hover:text-sidebar-foreground focus-visible:ring-sidebar-ring flex cursor-pointer items-center gap-1.5 rounded-sm text-xs font-medium uppercase transition-colors group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:invisible focus-visible:ring-2 focus-visible:outline-none"
        >
          <FolderIcon className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Boards</span>
          {typeof boardsCount === "number" ? (
            <Badge
              variant="outline"
              className="h-5 rounded-md px-[7px] text-[0.690rem]"
              animate={false}
            >
              {boardsCount}
            </Badge>
          ) : boardsCount === undefined ? (
            <Skeleton className="h-5 w-6 rounded-md" />
          ) : null}
        </button>
        <span className="flex items-center gap-1">
          {actions ?? (
            <>
              <Suspense fallback={<BoardSearchFallback />}>
                <BoardSearch
                  scope="workspace"
                  workspaceTabs="boards"
                  compact
                  enableShortcut={false}
                />
              </Suspense>
              <BoardModal
                mode="create"
                variant="ghost"
                size="icon"
                trigger={
                  <button
                    type="button"
                    aria-label="Create board"
                    title="Create board"
                    className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent focus-visible:ring-sidebar-ring inline-flex !size-6 cursor-pointer items-center justify-center !gap-0 rounded-md !p-0 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Plus className="size-4" />
                  </button>
                }
              />
            </>
          )}
        </span>
      </SidebarGroupLabel>
    </>
  );
};

export default SidebarLabel;
