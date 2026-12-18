"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";

export default function HeaderScrollShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 10);
  });

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-2.5 pt-2.5 sm:px-4 sm:pt-4">
      <div
        className={`pointer-events-auto mx-auto flex h-11 w-full max-w-4xl items-center justify-between gap-2 rounded-[11px] border px-2.5 shadow-sm backdrop-blur-md transition-colors duration-300 sm:h-12 sm:gap-4 sm:rounded-[12px] sm:px-5 ${
          isScrolled
            ? "border-border/80 bg-background/75"
            : "border-border/50 bg-background/50"
        }`}
      >
        {children}
      </div>
    </header>
  );
}
