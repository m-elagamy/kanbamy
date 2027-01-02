import Link from "next/link";
import type { Route } from "next";
import BoardActions from "@/features/board/components/board-actions";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import type { SimplifiedBoard } from "@/features/board/types";
import { getBoardIdentity } from "@/features/board/utils/board-identity";

type BoardItemProps = {
  board: SimplifiedBoard;
  isActive: boolean;
  href: Route;
  hideWhenCollapsed?: boolean;
};

export default function BoardItem({
  board,
  isActive,
  href,
  hideWhenCollapsed,
}: BoardItemProps) {
  const identity = getBoardIdentity(board.title, board.id);

  return (
    <SidebarMenuItem
      key={board.id}
      className={`flex ${hideWhenCollapsed ? "group-data-[collapsible=icon]:hidden" : ""}`}
    >
      <SidebarMenuButton
        tooltip={{
          children: <span className="block max-w-56 truncate">{board.title}</span>,
        }}
        isActive={isActive}
        className="data-[active=true]:!bg-sidebar-accent data-[active=true]:!text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
        asChild
      >
        <Link
          href={href}
          className="gap-2 group-data-[collapsible=icon]:gap-0"
          aria-label={`Go to board ${board.title}`}
        >
          <span
            className={`${identity.className} flex size-5 shrink-0 items-center justify-center rounded-md text-[0.625rem] leading-none font-semibold`}
            aria-hidden="true"
          >
            {identity.initial}
          </span>
          <span dir="auto" className="group-data-[collapsible=icon]:hidden">
            {board.title}
          </span>
        </Link>
      </SidebarMenuButton>
      <BoardActions board={board} isSidebarTrigger />
    </SidebarMenuItem>
  );
}
