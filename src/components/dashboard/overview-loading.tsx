import OverviewContentSkeleton from "./overview-content-skeleton";
import OverviewPageShell, { OverviewSearchSkeleton } from "./overview-page-shell";

export default function OverviewLoading() {
  return (
    <OverviewPageShell basePath="/dashboard">
      <OverviewContentSkeleton />
    </OverviewPageShell>
  );
}

export { OverviewSearchSkeleton };
