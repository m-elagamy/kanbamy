import Link from "next/link";
import { AUTH_ROUTES } from "@/lib/constants";
import { UserPlus } from "lucide-react";

export default function DemoHeaderIndicator() {
  return (
    <div
      aria-label="Demo workspace"
      className="border-border/80 bg-card/75 hover:border-border inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs shadow-2xs transition-colors sm:gap-2 sm:px-3"
    >
      <span
        className="text-foreground/90 inline-flex items-center gap-1.5 font-medium"
        title="Temporary demo · Expires in 7 days"
      >
        <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/75 motion-reduce:animate-none" />
          <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
        </span>
        <span className="sm:hidden">Demo</span>
        <span className="hidden sm:inline">Live demo</span>
      </span>
      <span
        aria-hidden="true"
        className="bg-border hidden h-3 w-px sm:block"
      />
      <Link
        href={AUTH_ROUTES.SIGN_UP}
        className="text-primary hover:text-primary/80 hidden items-center gap-1 font-medium underline-offset-4 transition-colors hover:underline sm:inline-flex"
      >
        <UserPlus className="size-3 shrink-0" aria-hidden="true" />
        Create free account
      </Link>
    </div>
  );
}
