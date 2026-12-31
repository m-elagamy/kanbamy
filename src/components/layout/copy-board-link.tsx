"use client";

import { usePathname } from "next/navigation";
import { Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

export function CopyBoardLinkFallback() {
  return (
    <span data-workspace-slot="board" aria-hidden="true">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        tabIndex={-1}
        className="text-muted-foreground pointer-events-none size-10 md:size-8"
        aria-label="Copy board link"
      >
        <Link2 className="size-4" aria-hidden="true" />
      </Button>
    </span>
  );
}

export default function CopyBoardLink() {
  const pathname = usePathname();
  const { copied, copy } = useCopyToClipboard();

  const isDashboardBoard =
    pathname.startsWith("/dashboard/") &&
    pathname !== "/dashboard/boards" &&
    pathname !== "/dashboard/tasks";
  const isDemoBoard = pathname === "/demo";

  if (!isDashboardBoard && !isDemoBoard) return null;

  const copyLabel = isDemoBoard ? "Copy demo link" : "Copy board link";
  const copiedLabel = isDemoBoard ? "Demo link copied!" : "Link copied!";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground size-10 cursor-pointer md:size-8"
          onClick={() => copy(window.location.href)}
          aria-label={copied ? "Link copied" : copyLabel}
        >
          {copied ? (
            <Check className="size-4 text-emerald-500" aria-hidden="true" />
          ) : (
            <Link2 className="size-4" aria-hidden="true" />
          )}
          <span className="sr-only" role="status">
            {copied ? copiedLabel : ""}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {copied ? copiedLabel : copyLabel}
      </TooltipContent>
    </Tooltip>
  );
}
