import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function DemoHeaderIndicator() {
  return (
    <div
      aria-label="Demo workspace"
      className="border-border/70 bg-muted/45 inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs sm:gap-2 sm:px-3"
    >
      <span
        className="text-muted-foreground inline-flex items-center gap-1.5 font-medium"
        title="Temporary demo workspace"
      >
        <span
          className="bg-primary size-1.5 shrink-0 rounded-full"
          aria-hidden="true"
        />
        <span className="sm:hidden">Demo</span>
        <span className="hidden sm:inline">Demo mode</span>
      </span>
      <span
        aria-hidden="true"
        className="bg-border hidden h-3 w-px sm:block"
      />
      <Link
        href="/sign-up"
        className="text-foreground hover:text-primary hidden items-center gap-0.5 font-medium underline-offset-4 transition-colors hover:underline sm:inline-flex"
      >
        Create free account
        <ArrowUpRight className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
