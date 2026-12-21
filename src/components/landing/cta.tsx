import type { ReactNode } from "react";
import { Zap } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import CtaButton from "./cta-button";

export default function Cta({ children }: { children: ReactNode }) {
  return (
    <section
      id="get-started"
      className="bg-background border-border/50 shadow-primary/5 relative mx-auto my-12 max-w-7xl scroll-mt-20 overflow-hidden rounded-2xl border px-6 py-9 sm:px-10 sm:py-11 md:my-20"
    >
      <Spotlight />
      <div className="cta-grid-pulse absolute inset-0">
        <div className="absolute inset-0 -z-10 h-full bg-[linear-gradient(to_right,rgba(229,229,229,0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgba(229,229,229,0.5)_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_70%_at_50%_0%,#000_60%,transparent_110%)] bg-size-[3rem_3rem] dark:bg-[linear-gradient(to_right,rgba(55,55,55,0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgba(55,55,55,0.5)_1px,transparent_1px)]" />
      </div>
      <div className="bg-primary/50 absolute inset-x-0 top-0 mx-auto h-1/12 w-1/3 blur-[8rem]" />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Logo/Icon */}
        <div className="mb-6 flex items-center justify-center sm:mb-7">
          <div className="ring-primary/20 shadow-primary/20 dark:bg-primary/10 flex size-14 items-center justify-center rounded-full bg-white shadow-lg ring-1 transition-transform duration-300 hover:scale-110 sm:size-16">
            <span
              aria-hidden="true"
              className="size-7 bg-[#d87943] sm:size-8"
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

        <div className="flex flex-row flex-wrap items-start justify-center gap-2.5 sm:gap-3">
          {children}
        </div>

        <p className="text-muted-foreground/80 mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs tracking-wide sm:mt-12">
          <span>100% free</span>
          <span aria-hidden="true" className="text-[#d87943]/80">
            ·
          </span>
          <span>No usage limits</span>
          <span aria-hidden="true" className="text-[#d87943]/80">
            ·
          </span>
          <span>Start organizing in seconds</span>
        </p>
      </div>
    </section>
  );
}

export function CtaSectionButtons({
  isSignedIn,
  prefetch,
}: {
  isSignedIn: boolean;
  prefetch?: boolean;
}) {
  return (
    <>
      <div className="transition-transform duration-150 ease-out hover:scale-[1.02] active:scale-[0.98] motion-reduce:transform-none">
        <CtaButton
          variant="cta-section"
          size="lg"
          isSignedIn={isSignedIn}
          prefetch={prefetch}
          className="max-sm:h-9 max-sm:px-4"
        />
      </div>
      {!isSignedIn && (
        <div className="relative flex flex-col items-center gap-2">
          <div className="transition-transform duration-150 ease-out hover:scale-[1.02] active:scale-[0.98] motion-reduce:transform-none">
            <CtaButton
              variant="demo"
              size="lg"
              isSignedIn={false}
              className="max-sm:h-9 max-sm:px-4"
            />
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
