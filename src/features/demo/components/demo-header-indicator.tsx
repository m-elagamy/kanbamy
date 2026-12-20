import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function DemoHeaderIndicator() {
  return (
    <div
      aria-label="Demo workspace"
      className="border-amber-500/25 bg-amber-500/[0.07] inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs shadow-2xs sm:gap-2 sm:px-3"
    >
      <span
        className="text-foreground/85 inline-flex items-center gap-1.5 font-medium"
        title="Temporary demo workspace"
      >
        <span className="relative flex size-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-500/75" />
          <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
        </span>
        <span className="sm:hidden">Demo</span>
        <span className="hidden sm:inline">Demo mode</span>
      </span>
      <span
        aria-hidden="true"
        className="bg-border/80 hidden h-3.5 w-px sm:block"
      />
      <Link
        href="/sign-up"
        className="text-primary hover:text-primary/80 hidden items-center gap-0.5 font-medium underline-offset-4 transition-colors hover:underline sm:inline-flex"
      >
        Create free account
        <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
