"use client";

import WorkspaceSearchInput from "@/components/shared/workspace-search-input";

export default function BoardsSearch() {
  return (
    <WorkspaceSearchInput
      id="boards-search"
      label="Search boards"
      placeholder="Search boards by name or description..."
      clearLabel="Clear board search"
      searchingAnnouncement="Searching boards"
      updatedAnnouncement="Board search updated"
      size="md"
      className="mb-5 sm:mb-6"
    />
  );
}
