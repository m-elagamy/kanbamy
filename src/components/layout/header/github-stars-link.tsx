import { Star } from "lucide-react";
import { Icons } from "@/components/ui/icons";
import { getGitHubRepoStats, GITHUB_REPO_URL } from "@/features/github";

const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function GitHubStarsFallback() {
  return (
    <a
      href={GITHUB_REPO_URL}
      target="_blank"
      rel="noreferrer"
      className="border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground hidden h-8 items-center gap-1.5 rounded-[8px] border px-3 text-[13px] font-medium transition-colors sm:inline-flex"
    >
      <Icons.gitHub className="size-3.5" aria-hidden="true" />
      <span>GitHub</span>
      <Star className="size-3 text-muted-foreground/80" aria-hidden="true" />
    </a>
  );
}

export default async function GitHubStarsLink() {
  const repoStats = await getGitHubRepoStats();
  const stars = repoStats?.stargazers_count ?? null;
  const formattedStars =
    stars !== null && stars > 0 ? compactFormatter.format(stars) : null;

  return (
    <a
      href={GITHUB_REPO_URL}
      target="_blank"
      rel="noreferrer"
      className="border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground hidden h-8 items-center gap-1.5 rounded-[8px] border px-3 text-[13px] font-medium transition-colors sm:inline-flex"
    >
      <Icons.gitHub className="size-3.5" aria-hidden="true" />
      <span>GitHub</span>
      {formattedStars && (
        <span className="inline-flex items-center gap-1 text-foreground/85 tabular-nums">
          <Star className="size-3 fill-current opacity-80" aria-hidden="true" />
          <span>{formattedStars}</span>
        </span>
      )}
    </a>
  );
}
