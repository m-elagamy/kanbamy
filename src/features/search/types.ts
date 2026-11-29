import type { TaskSearchPage } from "@/lib/types";
import type { BoardWithStats } from "@/features/board/types";

export type TaskSearchState = TaskSearchPage & {
  key: string;
  error: string | null;
};

export type BoardSearchState = {
  key: string;
  items: BoardWithStats[];
  page: number;
  totalCount: number;
  error: string | null;
};
