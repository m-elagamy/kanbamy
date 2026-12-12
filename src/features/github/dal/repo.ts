import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { githubRepoTag } from "@/lib/cache/tags";

export const GITHUB_REPO_OWNER = "m-elagamy";
export const GITHUB_REPO_NAME = "kanbamy";
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;

const GITHUB_API_BASE_URL = "https://api.github.com";

export const githubRepoSchema = z.object({
  stargazers_count: z.number().int().nonnegative(),
  forks_count: z.number().int().nonnegative().optional(),
  open_issues_count: z.number().int().nonnegative().optional(),
  html_url: z.string().url().optional(),
});

export type GitHubRepoStats = z.infer<typeof githubRepoSchema>;

export async function getGitHubRepoStats(
  owner = GITHUB_REPO_OWNER,
  repo = GITHUB_REPO_NAME,
): Promise<GitHubRepoStats | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(githubRepoTag(owner, repo));

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(
      `${GITHUB_API_BASE_URL}/repos/${owner}/${repo}`,
      {
        headers,
        signal: AbortSignal.timeout(2500),
      },
    );

    if (!response.ok) return null;

    const parsed = githubRepoSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
