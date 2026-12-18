import { Star } from "lucide-react";
import { Icons } from "@/components/ui/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getGitHubRepoStats, GITHUB_REPO_URL } from "@/features/github";

const MIN_DISPLAYED_STARS = 10;

const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function GitHubLinkPill({ formattedStars }: { formattedStars: string | null }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Give it a star on GitHub"
          className="border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground hidden h-8 items-center gap-1.5 rounded-[8px] border px-3 text-[13px] font-medium transition-colors sm:inline-flex"
        >
          <Icons.gitHub className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <span>GitHub</span>
            {formattedStars ? (
              <span className="text-foreground/85 inline-flex items-center gap-1 tabular-nums">
                <Star
                  className="size-3 fill-current opacity-80"
                  aria-hidden="true"
                />
                <span>{formattedStars}</span>
              </span>
            ) : (
              <Star
                className="size-3 fill-current opacity-80"
                aria-hidden="true"
              />
            )}
          </span>
        </a>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8} className="font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Star
            className="size-3 fill-current text-amber-500 dark:text-amber-600"
            aria-hidden="true"
          />
          <span>Give it a star on GitHub</span>
        </span>
      </TooltipContent>
    </Tooltip>
  );
}

export function GitHubStarsFallback() {
  return <GitHubLinkPill formattedStars={null} />;
}

export default async function GitHubStarsLink() {
  const repoStats = await getGitHubRepoStats();
  const stars = repoStats?.stargazers_count ?? null;
  const formattedStars =
    stars !== null && stars >= MIN_DISPLAYED_STARS
      ? compactFormatter.format(stars)
      : null;

  return <GitHubLinkPill formattedStars={formattedStars} />;
}
