"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "hero", label: "Overview" },
  { id: "how-it-works", label: "How it works" },
  { id: "features", label: "Features" },
  { id: "faq", label: "FAQ" },
  { id: "get-started", label: "Get started" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

export default function SectionRail() {
  const [activeId, setActiveId] = useState<SectionId>("hero");

  useEffect(() => {
    if (!window.matchMedia("(min-width: 1280px)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveId(visible.target.id as SectionId);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );

    for (const { id } of SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleNavigate = (id: SectionId) => {
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Page sections"
      className="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {SECTIONS.map((section) => {
        const isActive = activeId === section.id;

        return (
          <button
            key={section.id}
            type="button"
            onClick={() => handleNavigate(section.id)}
            aria-label={section.label}
            aria-current={isActive ? "location" : undefined}
            className="group relative flex h-4 cursor-pointer items-center justify-end py-1 focus-visible:outline-none"
          >
            <span
              className={cn(
                "pointer-events-none mr-2.5 text-[11px] font-medium tracking-tight whitespace-nowrap transition-all duration-200 motion-reduce:transition-none",
                "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                isActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {section.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "block rounded-full transition-all duration-300 ease-out motion-reduce:transition-none",
                isActive
                  ? "bg-primary h-[2px] w-6"
                  : "bg-muted-foreground/35 group-hover:bg-foreground/65 h-px w-3 group-hover:w-4",
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}
