"use client";

import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Play, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import CtaButton from "./cta-button";
import { CtaSectionButtons } from "./cta";

function CtaActionsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col items-center gap-3 sm:flex-row sm:items-start"
    >
      <Skeleton className="inline-flex rounded-md">
        <span
          className={cn(
            buttonVariants({ size: "lg" }),
            "invisible pointer-events-none select-none",
          )}
        >
          <span className="flex items-center gap-2">
            Get Started
            <ArrowRight />
          </span>
        </span>
      </Skeleton>
      <div className="relative flex flex-col items-center gap-2">
        <Skeleton className="inline-flex rounded-md">
          <span
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "invisible pointer-events-none select-none",
            )}
          >
            <span className="flex items-center gap-2">
              Try Kanbamy
              <Play className="!size-3.5 shrink-0 stroke-[1.75]" />
            </span>
          </span>
        </Skeleton>
        <Skeleton className="inline-flex rounded-sm sm:absolute sm:top-full sm:mt-2">
          <span className="invisible pointer-events-none select-none flex items-center gap-1 text-xs leading-4 whitespace-nowrap">
            <Zap className="size-3.5 shrink-0 stroke-[1.75]" />
            No sign-up required
          </span>
        </Skeleton>
      </div>
    </div>
  );
}

export function ClientHeroCtaActions() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <CtaActionsSkeleton />;
  }

  const signedIn = Boolean(isSignedIn);

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
      <CtaButton
        variant="cta-section"
        size="lg"
        isSignedIn={signedIn}
        effect="shine"
        className="mx-auto w-fit"
      />
      {!signedIn && (
        <div className="relative flex flex-col items-center gap-2">
          <CtaButton variant="demo" size="lg" isSignedIn={false} />
          <span className="text-muted-foreground flex items-center gap-1 text-xs leading-4 whitespace-nowrap sm:absolute sm:top-full sm:mt-2">
            <Zap
              aria-hidden="true"
              className="size-3.5 shrink-0 stroke-[1.75]"
            />
            No sign-up required
          </span>
        </div>
      )}
    </div>
  );
}

export function ClientCtaSectionActions() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <CtaActionsSkeleton />;
  }

  return <CtaSectionButtons isSignedIn={Boolean(isSignedIn)} />;
}
