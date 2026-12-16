"use client";

import { Suspense } from "react";
import { Keyboard } from "lucide-react";
import { usePathname } from "next/navigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const Shortcut = ({ label, keys }: { label: string; keys: string }) => (
  <div className="flex items-center justify-between gap-8 px-2 py-1.5 text-sm">
    <span>{label}</span>
    <kbd className="bg-muted text-muted-foreground rounded border px-1.5 py-0.5 font-mono text-[0.625rem]">
      {keys}
    </kbd>
  </div>
);

function KeyboardShortcutsList() {
  const pathname = usePathname();
  const isWorkspaceOverview =
    pathname === "/dashboard" || pathname === "/demo/overview";
  const isBoardPage =
    pathname === "/demo" ||
    /^\/dashboard\/(?!boards$|tasks$)[^/]+$/.test(pathname);
  const isInlineSearchPage =
    pathname === "/dashboard/boards" ||
    pathname === "/dashboard/tasks" ||
    pathname === "/demo/tasks";
  const hasTaskSearch = isWorkspaceOverview || isBoardPage || isInlineSearchPage;

  return (
    <>
      {hasTaskSearch && (
        <Shortcut
          label={isBoardPage ? "Search tasks" : "Search workspace"}
          keys="Ctrl/Cmd K"
        />
      )}
      {isInlineSearchPage && <Shortcut label="Focus search" keys="/" />}
      <Shortcut label="Toggle sidebar" keys="Ctrl/Cmd B" />
    </>
  );
}

export default function KeyboardShortcuts() {
  const isMobile = useIsMobile();

  if (isMobile) return null;

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="hidden size-8 md:inline-flex"
              aria-label="Keyboard shortcuts"
            >
              <Keyboard aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">Keyboard shortcuts</TooltipContent>
      </Tooltip>

      <DropdownMenuContent align="end" className="w-72 p-2">
        <DropdownMenuLabel>Keyboard shortcuts</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <Suspense fallback={null}>
          <KeyboardShortcutsList />
        </Suspense>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
