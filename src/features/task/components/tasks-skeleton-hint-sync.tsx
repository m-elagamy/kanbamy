"use client";

import { useEffect } from "react";
import { TASKS_PAGE_SIZE } from "@/lib/constants";

export default function TasksSkeletonHintSync({ count }: { count: number }) {
  useEffect(() => {
    try {
      const key = `kanbamy_tasks_count:${window.location.pathname}${window.location.search}`;
      if (count <= 0) {
        localStorage.removeItem(key);
        return;
      }
      const clamped = Math.min(count, TASKS_PAGE_SIZE);
      localStorage.setItem(key, String(clamped));
    } catch {}
  }, [count]);

  return null;
}
