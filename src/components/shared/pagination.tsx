import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  ariaLabel: string;
  currentPage: number;
  totalPages: number;
  hrefForPage: (page: number) => Route;
  totalCount?: number;
  pageSize?: number;
  itemLabel?: [singular: string, plural: string];
  className?: string;
};

function paginationItems(currentPage: number, totalPages: number) {
  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const visiblePages = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  return visiblePages.flatMap<number | string>((page, index) => {
    const previousPage = visiblePages[index - 1];
    return previousPage && page - previousPage > 1
      ? [`ellipsis-${previousPage}`, page]
      : [page];
  });
}

export default function Pagination({
  ariaLabel,
  currentPage,
  totalPages,
  hrefForPage,
  totalCount,
  pageSize,
  itemLabel = ["item", "items"],
  className = "mt-4",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pageItems = paginationItems(currentPage, totalPages);
  const showSummary = totalCount !== undefined && pageSize !== undefined;
  const rangeStart = showSummary ? (currentPage - 1) * pageSize + 1 : 0;
  const rangeEnd = showSummary
    ? Math.min(currentPage * pageSize, totalCount)
    : 0;

  const nav = (
    <nav
      aria-label={ariaLabel}
      className={`${showSummary ? "" : className} flex shrink-0 items-center justify-center gap-1`}
    >
      {currentPage <= 1 ? (
        <span
          aria-disabled="true"
          className="text-muted-foreground/40 mr-1 flex size-8 items-center justify-center rounded-md"
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </span>
      ) : (
        <Link
          href={hrefForPage(currentPage - 1)}
          className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring mr-1 flex size-8 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      )}
      {pageItems.map((item) =>
        typeof item === "number" ? (
          <Link
            key={item}
            href={hrefForPage(item)}
            aria-current={item === currentPage ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={`focus-visible:ring-ring flex size-8 items-center justify-center rounded-md text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none ${item === currentPage ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"}`}
          >
            {item}
          </Link>
        ) : (
          <span
            key={item}
            aria-hidden="true"
            className="text-muted-foreground flex size-8 items-center justify-center text-sm"
          >
            …
          </span>
        ),
      )}
      {currentPage >= totalPages ? (
        <span
          aria-disabled="true"
          className="text-muted-foreground/40 ml-1 flex size-8 items-center justify-center rounded-md"
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      ) : (
        <Link
          href={hrefForPage(currentPage + 1)}
          className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring ml-1 flex size-8 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );

  if (!showSummary) return nav;

  return (
    <div
      className={`${className} flex shrink-0 flex-col items-center justify-between gap-3 sm:grid sm:grid-cols-3`}
    >
      <p className="text-muted-foreground text-xs" aria-live="polite">
        Showing{" "}
        <span className="text-foreground font-semibold tabular-nums">
          {rangeStart}–{rangeEnd}
        </span>{" "}
        of{" "}
        <span className="text-foreground font-semibold tabular-nums">
          {totalCount}
        </span>{" "}
        {totalCount === 1 ? itemLabel[0] : itemLabel[1]}
      </p>
      <div className="flex justify-center">{nav}</div>
      <p className="text-muted-foreground text-xs tabular-nums sm:text-right">
        Page {currentPage} of {totalPages}
      </p>
    </div>
  );
}
