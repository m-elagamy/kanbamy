"use client";

import { useEffect } from "react";

export default function AttentionSkeletonHintSync({
  count,
  basePath,
}: {
  count: number;
  basePath: string;
}) {
  useEffect(() => {
    try {
      const clamped = String(Math.max(0, Math.min(count, 3)));
      const key = `kanbamy_attention_count:${basePath}`;
      localStorage.setItem(key, clamped);
      document.documentElement.dataset.attentionSkeletonCount = clamped;
    } catch {}
  }, [count, basePath]);

  return null;
}
