"use client";

import { VariantProps } from "class-variance-authority";
import Link, { useLinkStatus } from "next/link";
import type { Route } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  LayoutDashboard,
  LoaderCircle,
  type LucideIcon,
  MousePointer2,
  Play,
  Zap,
} from "lucide-react";
import { AUTH_ROUTES } from "@/lib/constants";
import { useDemoEntryHref } from "@/features/demo/hooks/use-demo-entry-href";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CtaButtonProps {
  variant?: "primary" | "secondary" | "demo" | "cta-section";
  size?: "default" | "sm" | "lg";
  className?: string;
  showIcon?: boolean;
  icon?:
    | "arrow"
    | "arrow-up-right"
    | "layout-dashboard"
    | "zap"
    | "mouse"
    | "none";
  buttonVariant?: VariantProps<typeof buttonVariants>["variant"];
  effect?: VariantProps<typeof buttonVariants>["effect"];
  isSignedIn: boolean;
  prefetch?: boolean;
}

const variantConfig: Record<
  "primary" | "secondary" | "demo" | "cta-section",
  {
    href: Route;
    label: string;
    icon:
      | "arrow"
      | "arrow-up-right"
      | "layout-dashboard"
      | "zap"
      | "mouse"
      | "play"
      | "none";
    buttonVariant?: VariantProps<typeof buttonVariants>["variant"];
    effect?: VariantProps<typeof buttonVariants>["effect"];
    className?: string;
  }
> = {
  primary: {
    href: AUTH_ROUTES.SIGN_UP,
    label: "Get Started",
    icon: "arrow",
  },
  secondary: {
    href: AUTH_ROUTES.SIGN_IN,
    label: "Sign In",
    icon: "arrow",
    buttonVariant: "outline",
  },
  demo: {
    href: "/demo/enter",
    label: "Try Kanbamy",
    icon: "play",
    buttonVariant: "secondary",
    effect: "ringHover",
    className:
      "border border-border/80 bg-card/60 text-foreground backdrop-blur-xs transition-all duration-300 hover:-translate-y-px hover:border-primary/40 hover:bg-card motion-reduce:transform-none motion-reduce:transition-none",
  },
  "cta-section": {
    href: AUTH_ROUTES.SIGN_UP,
    label: "Get Started",
    icon: "arrow",
  },
};

export default function CtaButton({
  variant = "primary",
  size = "default",
  className,
  showIcon = true,
  icon,
  buttonVariant,
  effect,
  isSignedIn,
  prefetch,
}: CtaButtonProps) {
  const demoEntryHref = useDemoEntryHref();
  const config = variantConfig[variant];
  const href = isSignedIn
    ? "/dashboard"
    : variant === "demo"
      ? demoEntryHref
      : config.href;
  const label = isSignedIn ? "Go to dashboard" : config.label;
  const displayIcon =
    icon ??
    (isSignedIn && variant === "cta-section"
      ? "layout-dashboard"
      : config.icon);
  const finalButtonVariant = buttonVariant ?? config.buttonVariant ?? "default";
  const finalEffect =
    effect ??
    config.effect ??
    (variant === "cta-section" ? "shine" : undefined);

  const IconComponent =
    displayIcon === "arrow"
      ? ArrowRight
      : displayIcon === "arrow-up-right"
        ? ArrowUpRight
        : displayIcon === "layout-dashboard"
          ? LayoutDashboard
          : displayIcon === "zap"
            ? Zap
            : displayIcon === "mouse"
              ? MousePointer2
              : displayIcon === "play"
                ? Play
                : null;

  const iconClassName =
    displayIcon === "play"
      ? "!size-3.5 shrink-0 stroke-[1.75] transition-transform duration-300 group-hover:scale-105"
      : displayIcon === "mouse"
      ? "size-4 transition-transform duration-300 group-hover:translate-x-px group-hover:translate-y-px group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
      : "transition-transform duration-300 group-hover:translate-x-1 group-hover:scale-105";
  const iconBeforeLabel = displayIcon === "layout-dashboard";
  const isPrimary = variant === "cta-section" || variant === "primary";
  const shadowClasses = isPrimary
    ? "shadow-primary/10 hover:shadow-primary/20 shadow-lg transition-all duration-300 hover:shadow-xl"
    : "transition-all duration-300";

  return (
    <Button
      variant={finalButtonVariant}
      effect={finalEffect}
      className={cn("group", shadowClasses, config.className, className)}
      size={size}
      asChild
    >
      <Link
        href={href}
        prefetch={prefetch ?? (isSignedIn ? undefined : false)}
        className="has-[[aria-busy=true]]:pointer-events-none has-[[aria-busy=true]]:opacity-50"
      >
        <CtaLinkContent
          label={label}
          showIcon={showIcon}
          iconBeforeLabel={iconBeforeLabel}
          IconComponent={IconComponent}
          iconClassName={iconClassName}
          trackPending={isSignedIn || variant === "demo"}
        />
      </Link>
    </Button>
  );
}

function CtaLinkContent({
  label,
  showIcon,
  iconBeforeLabel,
  IconComponent,
  iconClassName,
  trackPending,
}: {
  label: string;
  showIcon: boolean;
  iconBeforeLabel: boolean;
  IconComponent: LucideIcon | null;
  iconClassName: string;
  trackPending: boolean;
}) {
  const { pending } = useLinkStatus();
  const isPending = trackPending && pending;
  const LeadingIcon =
    isPending && iconBeforeLabel ? LoaderCircle : IconComponent;
  const TrailingIcon = isPending ? LoaderCircle : IconComponent;

  return (
    <span
      className="relative z-10 flex items-center gap-2"
      aria-busy={isPending || undefined}
    >
      {showIcon && iconBeforeLabel && LeadingIcon && (
        <LeadingIcon
          className={cn(
            iconClassName,
            isPending && "animate-spin motion-reduce:animate-none",
          )}
          aria-hidden="true"
        />
      )}
      {label}
      {showIcon && !iconBeforeLabel && TrailingIcon && (
        <TrailingIcon
          className={cn(
            iconClassName,
            isPending && "animate-spin motion-reduce:animate-none",
          )}
          aria-hidden="true"
        />
      )}
    </span>
  );
}
