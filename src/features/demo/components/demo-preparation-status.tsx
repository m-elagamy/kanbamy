"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "session", label: "Creating your workspace" },
  { id: "board", label: "Preparing sample board" },
  { id: "open", label: "Launching your board" },
] as const;

export default function DemoPreparationStatus({
  activeStep = 0,
}: {
  activeStep?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isAllDone = activeStep >= STEPS.length;
  const subtitle = isAllDone
    ? "Everything is ready."
    : activeStep === 2
      ? "Opening your workspace…"
      : "Getting everything ready for you…";

  return (
    <section
      className="demo-preparation-status demo-entry-status-enter relative z-10 flex w-full max-w-sm flex-col items-center"
      aria-labelledby="demo-preparation-title"
      aria-busy={!isAllDone}
    >
      <div
        className="border-border/70 bg-card/75 grid w-full gap-5 rounded-2xl border px-6 py-7 text-center shadow-xl shadow-black/5 backdrop-blur-md dark:shadow-black/30"
        role="status"
        aria-live="polite"
      >
        <div className="relative mx-auto size-12" aria-hidden="true">
          <span
            className={cn(
              "pointer-events-none absolute -inset-2 rounded-full blur-md transition-colors duration-500",
              isAllDone
                ? "bg-emerald-500/20"
                : "bg-primary/20 animate-pulse motion-reduce:animate-none",
            )}
          />
          <span
            className={cn(
              "border-primary/20 border-t-primary/90 absolute inset-0 rounded-full border-2 animate-[spin_1.2s_linear_infinite] transition-opacity duration-300 ease-out motion-reduce:animate-none",
              isAllDone ? "opacity-0" : "opacity-100",
            )}
          />
          <span
            className={cn(
              "border-emerald-500/55 absolute inset-0 rounded-full border-2 transition-[opacity,transform] duration-300 ease-out",
              isAllDone ? "scale-100 opacity-100" : "scale-95 opacity-0",
            )}
          />
          <span
            className="bg-primary absolute top-1/2 left-1/2 size-6 -translate-x-1/2 -translate-y-1/2"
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

        <div className="space-y-1.5">
          <h1
            id="demo-preparation-title"
            className="text-foreground text-lg font-semibold tracking-tight text-balance sm:text-xl"
          >
            Setting up your demo workspace
          </h1>
          <div
            key={subtitle}
            className="animate-in fade-in-0 duration-200 motion-reduce:animate-none"
          >
            {prefersReducedMotion || isAllDone ? (
              <p className="text-muted-foreground text-sm leading-6">
                {subtitle}
              </p>
            ) : (
              <TextShimmer
                duration={1.1}
                spread={2}
                className="text-muted-foreground text-sm leading-6"
              >
                {subtitle}
              </TextShimmer>
            )}
          </div>
        </div>

        <ol className="border-border/45 bg-background/35 space-y-2.5 rounded-xl border px-4 py-3.5 text-left text-[13px]">
          {STEPS.map((step, index) => {
            const isDone = index < activeStep;
            const isActive = index === activeStep;

            return (
              <li
                key={step.id}
                className={cn(
                  "flex items-center gap-2.5 transition-colors duration-200",
                  isDone || isActive
                    ? "text-foreground"
                    : "text-muted-foreground/65",
                  isActive && "font-medium",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                    isDone
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                      : isActive
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border/70 bg-transparent",
                  )}
                >
                  {isDone ? (
                    <Check
                      className="size-2.5 animate-in zoom-in-50 fade-in-0 duration-200 motion-reduce:animate-none"
                      strokeWidth={3}
                    />
                  ) : isActive ? (
                    <LoaderCircle className="size-2.5 animate-spin motion-reduce:animate-none" />
                  ) : null}
                </span>
                {isActive && !prefersReducedMotion ? (
                  <TextShimmer duration={1.1} spread={2}>
                    {step.label}
                  </TextShimmer>
                ) : (
                  <span>{step.label}</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
