import type { ReactNode } from "react";
import { Zap } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { GITHUB_REPO_URL } from "@/features/github/constants";
import CtaButton from "./cta-button";

export default function Cta({ children }: { children: ReactNode }) {
  return (
    <section className="bg-background border-border/50 shadow-primary/5 relative my-12 overflow-hidden rounded-2xl border p-8 sm:p-12 md:my-20 md:p-16 max-w-7xl mx-auto">
      <Spotlight />
      <div className="cta-grid-pulse absolute inset-0">
        <div className="absolute inset-0 -z-10 h-full bg-[linear-gradient(to_right,rgba(229,229,229,0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgba(229,229,229,0.5)_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_70%_at_50%_0%,#000_60%,transparent_110%)] bg-size-[3rem_3rem] dark:bg-[linear-gradient(to_right,rgba(55,55,55,0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgba(55,55,55,0.5)_1px,transparent_1px)]" />
      </div>
      <div className="bg-primary/50 absolute inset-x-0 top-0 mx-auto h-1/12 w-1/3 blur-[8rem]" />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Logo/Icon */}
        <div className="mb-8 flex items-center justify-center">
          <div className="ring-primary/20 shadow-primary/20 dark:bg-primary/10 flex size-14 items-center justify-center rounded-full bg-white shadow-lg ring-1 transition-transform duration-300 hover:scale-110 sm:size-16">
            <span
              aria-hidden="true"
              className="bg-[#d87943] size-7 sm:size-8"
              style={{
                WebkitMaskImage: "url('/brand/kanbamy.webp')",
                maskImage: "url('/brand/kanbamy.webp')",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskSize: "contain",
                maskSize: "contain",
              }}
            />
          </div>
        </div>

        <h2 className="mb-6 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
          <span className="text-foreground">Ready to turn plans into </span>
          <span className="to-primary bg-linear-to-r from-[#d87943] via-amber-500 bg-clip-text text-transparent">
            progress?
          </span>
        </h2>

        <p className="text-muted-foreground mx-auto mb-8 max-w-3xl text-base leading-relaxed md:text-lg">
          Set up your first board in seconds and keep personal work moving
          without the clutter.
        </p>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          {children}
        </div>

        <p className="text-muted-foreground mt-8 text-xs sm:mt-10">
          100% free · No usage limits ·{" "}
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="text-foreground/85 hover:text-foreground underline decoration-neutral-400/70 underline-offset-4 transition-colors hover:decoration-neutral-700 dark:decoration-neutral-600 dark:hover:decoration-neutral-300"
          >
            Open source on GitHub
          </a>
        </p>
      </div>
    </section>
  );
}

export function CtaSectionButtons({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <>
      <div className="transition-transform duration-150 ease-out hover:scale-[1.02] active:scale-[0.98] motion-reduce:transform-none">
        <CtaButton
          variant="cta-section"
          size="lg"
          isSignedIn={isSignedIn}
        />
      </div>
      {!isSignedIn && (
        <div className="relative flex flex-col items-center gap-2">
          <div className="transition-transform duration-150 ease-out hover:scale-[1.02] active:scale-[0.98] motion-reduce:transform-none">
            <CtaButton variant="demo" size="lg" isSignedIn={false} />
          </div>
          <span className="text-muted-foreground flex items-center gap-1 text-xs leading-4 whitespace-nowrap sm:absolute sm:top-full sm:mt-2">
            <Zap
              aria-hidden="true"
              className="size-3.5 shrink-0 stroke-[1.75]"
            />
            No sign-up required
          </span>
        </div>
      )}
    </>
  );
}
