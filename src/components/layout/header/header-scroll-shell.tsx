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
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div
        className={`pointer-events-auto mx-auto flex h-12 w-full max-w-4xl items-center justify-between gap-4 rounded-[12px] border px-4 shadow-sm backdrop-blur-md transition-colors duration-300 sm:px-5 ${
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
