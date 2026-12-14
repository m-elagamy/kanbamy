"use client";

import WorkspaceSearchInput from "@/components/shared/workspace-search-input";

export default function TasksSearch() {
  return (
    <WorkspaceSearchInput
      id="tasks-search"
      label="Search tasks"
      placeholder="Search tasks..."
      clearLabel="Clear task search"
      searchingAnnouncement="Searching tasks"
      updatedAnnouncement="Task search updated"
      size="sm"
    />
  );
}
