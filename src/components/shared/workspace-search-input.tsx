"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { LoaderCircle, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hasOpenDialog, isEditableTarget } from "@/lib/utils/keyboard";
import { cn } from "@/lib/utils";

type WorkspaceSearchInputProps = {
  id: string;
  label: string;
  placeholder: string;
  clearLabel: string;
  searchingAnnouncement: string;
  updatedAnnouncement: string;
  size?: "sm" | "md";
  className?: string;
};

export default function WorkspaceSearchInput({
  id,
  label,
  placeholder,
  clearLabel,
  searchingAnnouncement,
  updatedAnnouncement,
  size = "md",
  className,
}: WorkspaceSearchInputProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentUrlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(currentUrlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasPendingLocalQuery = useRef(false);
  const [isPending, startTransition] = useTransition();

  const isCompact = size === "sm";

  useEffect(() => {
    if (hasPendingLocalQuery.current) {
      if (currentUrlQuery === query.trim()) {
        hasPendingLocalQuery.current = false;
      }
      return;
    }

    setQuery(currentUrlQuery);
  }, [currentUrlQuery, query]);

  const replaceSearchUrl = (normalizedQuery: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (normalizedQuery) params.set("q", normalizedQuery);
    else params.delete("q");
    params.delete("page");

    const search = params.toString();
    startTransition(() => {
      router.replace(`${pathname}${search ? `?${search}` : ""}` as Route, {
        scroll: false,
      });
    });
  };

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery === currentUrlQuery) return;

    const timeout = setTimeout(() => {
      replaceSearchUrl(normalizedQuery);
    }, 250);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- React Compiler handles replaceSearchUrl stability
  }, [currentUrlQuery, pathname, query, router, searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.key !== "/" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        isEditableTarget(e.target) ||
        hasOpenDialog()
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateQuery = (value: string) => {
    hasPendingLocalQuery.current = true;
    setQuery(value);
  };

  const clearSearch = () => {
    hasPendingLocalQuery.current = false;
    setQuery("");
    replaceSearchUrl("");
    inputRef.current?.focus();
  };

  return (
    <div className={cn("relative w-full shrink-0", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          "border-border/80 bg-card/60 hover:border-primary/40 focus-within:border-primary/50 focus-within:ring-primary/20 relative flex w-full items-center rounded-lg border shadow-xs transition-all focus-within:ring-1",
          isCompact ? "h-9" : "h-10",
        )}
      >
        <div
          className={cn(
            "text-muted-foreground pointer-events-none",
            isCompact ? "pl-3 pr-2" : "pl-3.5 pr-2.5",
          )}
        >
          {isPending ? (
            <LoaderCircle
              className={cn("animate-spin", isCompact ? "size-3.5" : "size-4")}
              aria-hidden="true"
            />
          ) : (
            <Search
              className={isCompact ? "size-3.5" : "size-4"}
              aria-hidden="true"
            />
          )}
        </div>
        <input
          ref={inputRef}
          id={id}
          type="search"
          value={query}
          maxLength={100}
          placeholder={placeholder}
          className={cn(
            "placeholder:text-muted-foreground/70 h-full w-full bg-transparent outline-none [&::-webkit-search-cancel-button]:hidden",
            isCompact
              ? "pr-3 text-xs placeholder:text-xs sm:text-[13px] sm:placeholder:text-[13px]"
              : "pr-3.5 text-sm",
          )}
          aria-busy={isPending}
          onChange={(event) => updateQuery(event.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            if (query) {
              e.preventDefault();
              clearSearch();
            } else {
              inputRef.current?.blur();
            }
          }}
        />
        {query ? (
          <div
            className={cn(
              "flex shrink-0 items-center",
              isCompact ? "pr-2" : "pr-2.5",
            )}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "hover:bg-accent/70",
                isCompact ? "size-6 rounded-md" : "size-7 rounded-lg",
              )}
              aria-label={clearLabel}
              onClick={clearSearch}
            >
              <X
                aria-hidden="true"
                className={isCompact ? "size-3.5" : "size-4"}
              />
            </Button>
          </div>
        ) : (
          <kbd
            aria-hidden="true"
            className={cn(
              "bg-muted text-muted-foreground pointer-events-none hidden rounded border px-1.5 py-0.5 font-mono text-[0.625rem] select-none sm:inline-flex",
              isCompact ? "mr-2.5" : "mr-3",
            )}
          >
            /
          </kbd>
        )}
      </div>
      <span className="sr-only" aria-live="polite">
        {isPending ? searchingAnnouncement : updatedAnnouncement}
      </span>
    </div>
  );
}
