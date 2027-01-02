"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AUTH_ROUTES } from "@/lib/constants";
import { useRouter, useParams, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Check, Ellipsis, Link2, LockKeyhole, Plus, SquarePen, TrashIcon, UserPlus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { deleteBoardAction } from "@/features/board/actions/board";
import { SidebarMenuAction, useSidebar } from "@/components/ui/sidebar";
import useBoardStore from "@/features/board/stores/board.store";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import type { BoardSummary } from "@/lib/types";
import handleOnError from "@/lib/utils/handle-on-error";

const BoardModal = dynamic(() => import("./board-modal"), {
  loading: () => null,
  ssr: false,
});

const AlertConfirmation = dynamic(
  () => import("@/components/ui/alert-confirmation"),
  {
    loading: () => null,
  },
);

const ColumnModal = dynamic(
  () => import("@/features/column/components/column-modal"),
  {
    loading: () => null,
  },
);

type BoardActionsProps = {
  board: BoardSummary;
  isSidebarTrigger?: boolean;
  showAddColumn?: boolean;
};

export function BoardActionsTrigger({
  interactive = true,
}: {
  interactive?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-8 hover:bg-accent hover:text-accent-foreground"
      aria-disabled={!interactive || undefined}
      tabIndex={interactive ? undefined : -1}
    >
      <Ellipsis />
      <span className="sr-only">Open menu</span>
    </Button>
  );
}

export default function BoardActions({
  board,
  isSidebarTrigger,
  showAddColumn = false,
}: Readonly<BoardActionsProps>) {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const isDemo = pathname.startsWith("/demo");
  const { isMobile } = useSidebar();
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isDemoLockOpen, setIsDemoLockOpen] = useState(false);
  const pendingDemoLockRef = useRef(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
  const { copied, copy } = useCopyToClipboard();
  const [isPending, startTransition] = useTransition();

  const deleteBoard = useBoardStore((state) => state.deleteBoard);

  const handleOnClick = () => {
    if (!board.id) return;

    startTransition(async () => {
      try {
        const { success, message } = await deleteBoardAction(board.id);
        if (!success) {
          handleOnError(message, "Failed to delete board");
          setIsAlertOpen(false);
          return;
        }

        deleteBoard(board.id);
        if (params.boardId === board.id) {
          router.replace("/dashboard");
        } else if (pathname === "/demo") {
          router.refresh();
        }
      } catch (error) {
        handleOnError(error, "Failed to delete board");
        setIsAlertOpen(false);
      }
    });
  };

  return (
    <Popover open={isDemoLockOpen} onOpenChange={setIsDemoLockOpen}>
      <DropdownMenu>
        <PopoverAnchor asChild>
          <DropdownMenuTrigger asChild>
            {isSidebarTrigger ? (
              <SidebarMenuAction
                className="top-[3px]! size-7 peer-data-[active=true]/menu-button:opacity-100"
                showOnHover
              >
                <Ellipsis />
                <span className="sr-only">Open menu</span>
              </SidebarMenuAction>
            ) : (
              <Button variant="ghost" size="icon" className="size-8">
                <Ellipsis />
                <span className="sr-only">Open menu</span>
              </Button>
            )}
          </DropdownMenuTrigger>
        </PopoverAnchor>
      <DropdownMenuContent
        side={isSidebarTrigger && !isMobile ? "right" : "bottom"}
        align={isSidebarTrigger ? "start" : "end"}
        onCloseAutoFocus={(event) => {
          if (!pendingDemoLockRef.current) return;
          pendingDemoLockRef.current = false;
          event.preventDefault();
          setIsDemoLockOpen(true);
        }}
      >
        {showAddColumn && (
          <DropdownMenuItem
            className="h-8 gap-2 px-2 py-1.5 cursor-pointer"
            onSelect={() => setIsAddColumnOpen(true)}
          >
            <Plus size={16} />
            <span>Add column</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          className="h-8 gap-2 px-2 py-1.5 cursor-pointer"
          onSelect={() => setIsEditOpen(true)}
        >
          <SquarePen size={16} />
          <span>Edit</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="h-8 gap-2 px-2 py-1.5 cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            const url = `${window.location.origin}${isDemo ? "/demo" : `/dashboard/${board.id}`}`;
            copy(url);
          }}
        >
          {copied ? (
            <Check size={16} className="text-emerald-500" />
          ) : (
            <Link2 size={16} />
          )}
          <span>{copied ? "Link copied" : "Copy link"}</span>
        </DropdownMenuItem>
        {isDemo ? (
          <DropdownMenuItem
            className="text-muted-foreground h-8 cursor-pointer gap-2 px-2 py-1.5"
            onSelect={() => {
              pendingDemoLockRef.current = true;
            }}
            aria-label="Delete board. Create an account to delete boards."
          >
            <TrashIcon size={16} />
            <span>Delete</span>
            <LockKeyhole className="ml-auto size-3.5 opacity-70" aria-hidden="true" />
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            variant="destructive"
            className="h-8 gap-2 px-2 py-1.5"
            onSelect={() => setIsAlertOpen(true)}
          >
            <TrashIcon size={16} /> Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
      {isEditOpen && (
        <BoardModal
          mode="edit"
          board={board}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
        />
      )}
      {isAlertOpen && (
        <AlertConfirmation
          open={isAlertOpen}
          setOpen={setIsAlertOpen}
          title="Delete board"
          description={`This action will permanently remove "${board.title}" and all its tasks. This cannot be undone.`}
          confirmLabel="Delete board"
          onClick={handleOnClick}
          isPending={isPending}
        />
      )}
      {showAddColumn && board.id && isAddColumnOpen && (
        <ColumnModal
          boardId={board.id}
          open={isAddColumnOpen}
          onOpenChange={setIsAddColumnOpen}
          onCreated={() => {
            const container = document.querySelector('[aria-label="Board columns"]');
            if (container) {
              window.setTimeout(() => {
                container.scrollTo({
                  left: container.scrollWidth,
                  behavior: "smooth",
                });
              }, 120);
            }
          }}
        />
      )}
      </DropdownMenu>
      {isDemo && (
        <PopoverContent
          side={isSidebarTrigger && !isMobile ? "right" : "bottom"}
          align={isSidebarTrigger ? "start" : "end"}
          className="w-64 space-y-3 p-3.5"
        >
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              <LockKeyhole className="text-primary size-3.5" aria-hidden="true" />
              <span>One board in demo</span>
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Create a free account to add, edit, and delete unlimited boards and save your work.
            </p>
          </div>
          <Button size="sm" className="w-full gap-1.5 text-xs" asChild>
            <Link href={AUTH_ROUTES.SIGN_UP}>
              <UserPlus className="size-3.5" aria-hidden="true" />
              <span>Create free account</span>
            </Link>
          </Button>
        </PopoverContent>
      )}
    </Popover>
  );
}
