"use client";

import Link from "next/link";
import { useDemoEntryHref } from "@/features/demo/hooks/use-demo-entry-href";

export function DemoFooterLink({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const demoHref = useDemoEntryHref();

  return (
    <Link href={demoHref} className={className}>
      {label}
    </Link>
  );
}
