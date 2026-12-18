import { Suspense } from "react";
import ClientAuthButtons from "./client-auth-buttons";
import GitHubStarsLink, { GitHubStarsFallback } from "./github-stars-link";
import HeaderNav from "./header-nav";
import HeaderScrollShell from "./header-scroll-shell";
import KanbanLogo from "./kanban-logo";
import ThemeToggleButton from "./theme-toggle-button";

export default function Header() {
  return (
    <HeaderScrollShell>
      <div className="flex min-w-0 items-center gap-3">
        <KanbanLogo size="pill" glow="none" className="mx-0 shrink-0" />
        <span
          aria-hidden="true"
          className="bg-border/70 hidden h-4 w-px md:block"
        />
        <HeaderNav />
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Suspense fallback={<GitHubStarsFallback />}>
          <GitHubStarsLink />
        </Suspense>
        <ThemeToggleButton />
        <span
          aria-hidden="true"
          className="bg-border/70 hidden h-3.5 w-px min-[360px]:block sm:h-4"
        />
        <ClientAuthButtons variant="compact" />
      </div>
    </HeaderScrollShell>
  );
}
