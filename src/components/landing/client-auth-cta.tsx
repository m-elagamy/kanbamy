"use client";

import { useAuth } from "@clerk/nextjs";
import { Zap } from "lucide-react";
import CtaButton from "./cta-button";
import { CtaSectionButtons } from "./cta";

function HeroCtaActionsContent({
  signedIn,
  prefetch,
}: {
  signedIn: boolean;
  prefetch?: boolean;
}) {
  return (
    <div className="flex flex-row flex-wrap items-start justify-center gap-2.5 sm:gap-3">
      <CtaButton
        variant="cta-section"
        size="lg"
        isSignedIn={signedIn}
        prefetch={prefetch}
        effect="shine"
        className="max-sm:h-9 max-sm:px-4"
      />
      {!signedIn && (
        <div className="relative flex flex-col items-center gap-2">
          <CtaButton
            variant="demo"
            size="lg"
            isSignedIn={false}
            className="max-sm:h-9 max-sm:px-4"
          />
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

export function ClientHeroCtaActions() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <>
        <div data-auth-slot="guest">
          <HeroCtaActionsContent signedIn={false} />
        </div>
        <div data-auth-slot="signed-in">
          <HeroCtaActionsContent signedIn={true} prefetch={false} />
        </div>
      </>
    );
  }

  return <HeroCtaActionsContent signedIn={Boolean(isSignedIn)} />;
}

export function ClientCtaSectionActions() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <>
        <div data-auth-slot="guest">
          <CtaSectionButtons isSignedIn={false} />
        </div>
        <div data-auth-slot="signed-in">
          <CtaSectionButtons isSignedIn={true} prefetch={false} />
        </div>
      </>
    );
  }

  return <CtaSectionButtons isSignedIn={Boolean(isSignedIn)} />;
}
