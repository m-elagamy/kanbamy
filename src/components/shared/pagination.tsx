import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  ariaLabel: string;
  currentPage: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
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
  className = "mt-5",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pageItems = paginationItems(currentPage, totalPages);

  return (
    <nav
      aria-label={ariaLabel}
      className={`${className} flex shrink-0 items-center justify-center gap-1`}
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
}
