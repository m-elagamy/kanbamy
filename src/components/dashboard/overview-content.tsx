import NeedsAttentionSection from "@/features/task/components/needs-attention-section";
import OverviewBoardsGrid from "@/features/board/components/overview-boards-grid";

export interface OverviewContentProps {
  getOwnerId: () => Promise<string>;
  getDemoBoardId?: () => Promise<string>;
  basePath?: "/dashboard" | "/demo";
  canNavigateTasks?: boolean;
}

export default function OverviewContent({
  getOwnerId,
  getDemoBoardId,
  basePath = "/dashboard",
  canNavigateTasks = true,
}: OverviewContentProps) {
  return (
    <>
      <NeedsAttentionSection
        getOwnerId={getOwnerId}
        basePath={basePath}
        canNavigateTasks={canNavigateTasks}
      />

      <OverviewBoardsGrid
        getOwnerId={getOwnerId}
        getDemoBoardId={getDemoBoardId}
        basePath={basePath}
      />
    </>
  );
}
