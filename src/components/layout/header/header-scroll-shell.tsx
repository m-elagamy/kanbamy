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
        className={`pointer-events-auto mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-4 rounded-[12px] border px-5 backdrop-blur-md transition-colors duration-300 sm:px-6 ${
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
