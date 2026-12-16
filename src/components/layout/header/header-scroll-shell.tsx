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
    <header className="pointer-events-none sticky top-0 z-50 md:px-4 md:pt-4">
      <div
        className={`pointer-events-auto mx-auto flex h-12 w-full items-center justify-between gap-2 border-b px-4 backdrop-blur-md transition-colors duration-300 md:max-w-4xl md:gap-4 md:rounded-[12px] md:border md:px-5 md:shadow-sm ${
          isScrolled
            ? "border-border/80 bg-background/80 md:bg-background/75"
            : "border-border/50 bg-background/60 md:bg-background/50"
        }`}
      >
        {children}
      </div>
    </header>
  );
}
