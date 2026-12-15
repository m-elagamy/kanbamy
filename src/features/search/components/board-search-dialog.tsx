"use client";

import { useRef, type Dispatch, type RefObject, type SetStateAction } from "react";
import { CornerDownLeft } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import EmptyResultsIllustration from "@/components/ui/empty-results-illustration";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TaskSearchResult } from "@/lib/types";
import type { BoardWithStats } from "@/features/board/types";
import type { BoardSearchState, TaskSearchState } from "../types";
import {
  BoardSearchResultItem,
  BoardSearchResultsSkeleton,
  TaskSearchResultItem,
} from "./board-search-items";

type BoardSearchDialogProps = {
  open: boolean;
  scope: "board" | "workspace";
  boardsOnly: boolean;
  activeTab: "tasks" | "boards";
  setActiveTab: (value: "tasks" | "boards") => void;
  query: string;
  setQuery: (value: string) => void;
  normalizedQuery: string;
  isBoardTab: boolean;
  isPending: boolean;
  currentSearch: TaskSearchState | BoardSearchState | null;
  taskResults: TaskSearchResult[];
  boardResults: BoardWithStats[];
  hasMoreBoards: boolean;
  nextCursor: string | null;
  isLoadingMore: boolean;
  loadMoreRef: RefObject<HTMLDivElement | null>;
  setTaskSearch: Dispatch<SetStateAction<TaskSearchState | null>>;
  setBoardSearch: Dispatch<SetStateAction<BoardSearchState | null>>;
  setRetry: (value: (current: number) => number) => void;
  onTaskSelect: (task: TaskSearchResult) => void;
  onBoardSelect: (board: BoardWithStats) => void;
  onLoadMore: () => void;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
}

export function BoardSearchDialog({
  open,
  scope,
  boardsOnly,
  activeTab,
  setActiveTab,
  query,
  setQuery,
  normalizedQuery,
  isBoardTab,
  isPending,
  currentSearch,
  taskResults,
  boardResults,
  hasMoreBoards,
  nextCursor,
  isLoadingMore,
  loadMoreRef,
  setTaskSearch,
  setBoardSearch,
  setRetry,
  onTaskSelect,
  onBoardSelect,
  onLoadMore,
  onOpenChange,
  onCloseAutoFocus,
}: BoardSearchDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="gap-0 overflow-hidden p-0 sm:max-w-xl md:p-0 [&>button]:top-1 [&>button]:right-2"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>
            {scope === "workspace" ? "Search workspace" : "Search tasks"}
          </DialogTitle>
          <DialogDescription>
            {scope === "workspace"
              ? "Search for boards and tasks by title or description"
              : "Search for tasks by title or description"}
          </DialogDescription>
        </DialogHeader>
        <Command
          shouldFilter={false}
          className="[&_[data-slot=command-input-wrapper]]:bg-input/30 rounded-none"
        >
          <Tabs
            value={scope === "workspace" ? activeTab : "tasks"}
            onValueChange={(value) => {
              setActiveTab(value as "tasks" | "boards");
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            className="gap-0"
          >
            <CommandInput
              ref={inputRef}
              placeholder={
                isBoardTab
                  ? "Search boards..."
                  : "Search tasks by title or description..."
              }
              className="pr-8"
              value={query}
              onValueChange={setQuery}
            />
            {scope === "workspace" && !boardsOnly && (
              <TabsList className="border-border/70 bg-muted/60 mx-3 mt-3 grid w-auto grid-cols-2 border">
                <TabsTrigger
                  value="boards"
                  className="data-[state=active]:border-border/80 data-[state=active]:bg-card data-[state=active]:shadow-sm"
                >
                  Boards
                </TabsTrigger>
                <TabsTrigger
                  value="tasks"
                  className="data-[state=active]:border-border/80 data-[state=active]:bg-card data-[state=active]:shadow-sm"
                >
                  Tasks
                </TabsTrigger>
              </TabsList>
            )}
            <CommandList className="h-80 max-h-[55dvh]">
              {isPending ? (
                <BoardSearchResultsSkeleton
                  isBoardTab={isBoardTab}
                  scope={scope}
                />
              ) : currentSearch?.error && (isBoardTab ? boardResults : taskResults).length === 0 ? (
                <div role="alert" className="flex h-full flex-col items-center justify-center space-y-2 p-6 text-center text-sm">
                  <p>{currentSearch.error}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (isBoardTab) setBoardSearch(null);
                      else setTaskSearch(null);
                      setRetry((value) => value + 1);
                    }}
                  >
                    Retry
                  </Button>
                </div>
              ) : (isBoardTab ? boardResults : taskResults).length === 0 && !normalizedQuery ? (
                <EmptyState
                  size="compact"
                  className="h-full min-h-0 py-6"
                  illustration={<EmptyResultsIllustration />}
                  title={isBoardTab ? "No boards to search" : "No tasks to search"}
                  description={
                    isBoardTab
                      ? "Create a board, then use search to find it quickly."
                      : "Create a task, then use search to find it quickly."
                  }
                />
              ) : (isBoardTab ? boardResults : taskResults).length === 0 ? (
                <EmptyState
                  size="compact"
                  className="h-full min-h-0 py-6"
                  illustration={<EmptyResultsIllustration />}
                  title={isBoardTab ? "No matching boards" : "No matching tasks"}
                  description="Try a different title, keyword, or description."
                  action={
                    <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                      Clear search
                    </Button>
                  }
                />
              ) : (
                <CommandGroup heading={isBoardTab ? "Boards" : "Tasks"}>
                  {isBoardTab
                    ? boardResults.map((board) => (
                        <BoardSearchResultItem
                          key={board.id}
                          board={board}
                          onSelect={onBoardSelect}
                        />
                      ))
                    : taskResults.map((task) => (
                        <TaskSearchResultItem
                          key={task.id}
                          task={task}
                          onSelect={onTaskSelect}
                          showBoard={scope === "workspace"}
                        />
                      ))}
                  {(isBoardTab ? hasMoreBoards : Boolean(nextCursor)) && (
                    <div
                      ref={loadMoreRef}
                      className="text-muted-foreground flex min-h-8 items-center justify-center py-1 text-xs"
                      aria-live="polite"
                    >
                      {isLoadingMore ? "Loading more..." : null}
                    </div>
                  )}
                  {currentSearch?.error && (
                    <div className="space-y-1 py-2 text-center">
                      <p className="text-destructive text-xs">{currentSearch.error}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (isBoardTab) {
                            setBoardSearch((current) =>
                              current ? { ...current, error: null } : current,
                            );
                          } else {
                            setTaskSearch((current) =>
                              current ? { ...current, error: null } : current,
                            );
                          }
                          onLoadMore();
                        }}
                      >
                        Retry
                      </Button>
                    </div>
                  )}
                </CommandGroup>
              )}
            </CommandList>
          </Tabs>
          <div className="text-muted-foreground flex items-center justify-end gap-3.5 border-t px-3 py-2 text-[0.6875rem]">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-muted text-foreground/80 rounded border px-1.5 py-0.5 font-mono text-[0.625rem] leading-none">
                ↑↓
              </kbd>
              <span>Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-muted text-foreground/80 inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[0.625rem] leading-none">
                <CornerDownLeft className="size-2.5" aria-hidden="true" />
              </kbd>
              <span>Open</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-muted text-foreground/80 rounded border px-1.5 py-0.5 font-mono text-[0.625rem] leading-none">
                Esc
              </kbd>
              <span>Close</span>
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
