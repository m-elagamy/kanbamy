import type { Board } from "@prisma/client";
import type { ClientTask } from "@/lib/types";
import type { SimplifiedColumn } from "@/features/column/types";

export type SimplifiedBoard = Omit<
  Board,
  "userId" | "order" | "lastVisitedAt" | "updatedAt"
> & {
  lastVisitedAt?: Date | string | null;
};

export type BoardWithStats = SimplifiedBoard & {
  _count: {
    columns: number;
    openTasks: number;
  };
};

export type BoardState = {
  boards: Record<string, SimplifiedBoard>;
  activeBoardId: string | null;
};

type BoardActions = {
  setBoards: (
    boards:
      | Record<string, SimplifiedBoard>
      | ((
          prev: Record<string, SimplifiedBoard>,
        ) => Record<string, SimplifiedBoard>),
  ) => void;
  setActiveBoardId: (boardId: string | null) => void;
  createBoard: (board: SimplifiedBoard) => void;
  updateBoard: (boardId: string, updates: Partial<SimplifiedBoard>) => void;
  deleteBoard: (boardId: string) => void;
};

export type BoardStore = BoardState & BoardActions;

export type BoardWithColumnsAndTasks = SimplifiedBoard & {
  columns: (SimplifiedColumn & {
    tasks: ClientTask[];
    totalCount: number;
    nextCursor: string | null;
  })[];
};

export type BoardSearchParams = {
  new?: string;
  created?: string;
  task?: string;
  focus?: string;
};

export type BoardTaskDetail = ClientTask & { boardId: string };

export type BoardWorkspaceData<
  TBoard extends BoardWithColumnsAndTasks = BoardWithColumnsAndTasks,
> = {
  initialBoard: TBoard;
  linkedTask: ClientTask | null;
  focusedTaskId: string | undefined;
  animateEntry: boolean;
};
