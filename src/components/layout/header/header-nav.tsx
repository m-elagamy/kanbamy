"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useDemoEntryHref } from "@/features/demo/hooks/use-demo-entry-href";

const baseLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
] as const;

export default function HeaderNav() {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const { isLoaded, isSignedIn } = useAuth();
  const demoHref = useDemoEntryHref();

  const showSignedIn = isLoaded && isSignedIn;

  return (
    <nav
      aria-label="Primary"
      className="hidden items-center gap-1 md:flex"
      onMouseLeave={() => setHoveredHref(null)}
    >
      {baseLinks.map((item) => (
        <NavLinkItem
          key={item.href}
          href={item.href}
          label={item.label}
          isHovered={hoveredHref === item.href}
          reducedMotion={Boolean(reducedMotion)}
          onHover={setHoveredHref}
        />
      ))}

      {!isLoaded ? (
        <>
          <div data-auth-slot="guest">
            <NavLinkItem
              href={demoHref}
              label="Demo"
              isAppLink
              isHovered={hoveredHref === demoHref}
              reducedMotion={Boolean(reducedMotion)}
              onHover={setHoveredHref}
            />
          </div>
          <div data-auth-slot="signed-in">
            <NavLinkItem
              href="/dashboard"
              label="Dashboard"
              isAppLink
              prefetch={false}
              isHovered={hoveredHref === "/dashboard"}
              reducedMotion={Boolean(reducedMotion)}
              onHover={setHoveredHref}
            />
          </div>
        </>
      ) : (
        <NavLinkItem
          href={showSignedIn ? "/dashboard" : demoHref}
          label={showSignedIn ? "Dashboard" : "Demo"}
          isAppLink
          isHovered={
            hoveredHref === (showSignedIn ? "/dashboard" : demoHref)
          }
          reducedMotion={Boolean(reducedMotion)}
          onHover={setHoveredHref}
        />
      )}
    </nav>
  );
}

function NavLinkItem({
  href,
  label,
  isAppLink = false,
  prefetch,
  isHovered,
  reducedMotion,
  onHover,
}: {
  href: Route | `#${string}`;
  label: string;
  isAppLink?: boolean;
  prefetch?: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
  onHover: (href: string | null) => void;
}) {
  return (
    <Link
      href={href}
      prefetch={prefetch}
      onMouseEnter={() => onHover(href)}
      onFocus={() => onHover(href)}
      onBlur={() => onHover(null)}
      className={`group relative rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
        isHovered
          ? "text-foreground"
          : isAppLink
            ? "text-foreground/85 hover:text-foreground"
            : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {isHovered && (
        <motion.span
          layoutId="header-nav-hover-bg"
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", bounce: 0.18, duration: 0.32 }
          }
          className="bg-muted/70 absolute inset-0 -z-10 rounded-[8px]"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1">
        <span>{label}</span>
        {isAppLink && (
          <ArrowRight
            className="text-muted-foreground size-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        )}
      </span>
    </Link>
  );
}
