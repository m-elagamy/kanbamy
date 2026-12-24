"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Clock, Home, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { startDemoAction } from "@/features/demo/actions/demo";
import DemoPreparation from "@/features/demo/components/demo-preparation";
import { AUTH_ROUTES } from "@/lib/constants";
import { delay } from "@/lib/utils/timing";

const STEP_DURATION_MS = 700;
const READY_PAUSE_MS = 550;

export default function DemoEntryController() {
  const formRef = useRef<HTMLFormElement>(null);
  const hasSubmitted = useRef(false);
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [result, formAction, isPending] = useActionState(
    async () => startDemoAction(),
    null,
  );

  useEffect(() => {
    if (hasSubmitted.current) return;

    hasSubmitted.current = true;
    formRef.current?.requestSubmit();
  }, []);

  useEffect(() => {
    if (!result || !result.ok) return;

    let cancelled = false;
    const stepDelay = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : STEP_DURATION_MS;
    const readyPause = stepDelay === 0 ? 0 : READY_PAUSE_MS;

    const advance = async () => {
      setActiveStep(1);
      await delay(stepDelay);
      if (cancelled) return;

      setActiveStep(2);
      await delay(stepDelay);
      if (cancelled) return;

      setActiveStep(3);
      await delay(readyPause);
      if (cancelled) return;

      router.replace(result.destination);
    };

    void advance();

    return () => {
      cancelled = true;
    };
  }, [result, router]);

  if (result && !result.ok) {
    return (
      <div className="bg-background relative flex h-dvh w-full items-center justify-center overflow-hidden px-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.08)_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_55%_at_50%_50%,#000_20%,transparent_100%)] bg-size-[3.5rem_3.5rem]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/12 blur-[96px]"
        />

        <Card className="demo-entry-status-enter border-border/70 bg-card/75 relative z-10 w-full max-w-sm gap-5 rounded-2xl px-6 py-7 text-center shadow-xl shadow-black/5 backdrop-blur-md dark:shadow-black/30">
          <CardHeader className="items-center gap-3 p-0 text-center">
            <div className="relative mx-auto flex size-12 items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 animate-pulse rounded-full bg-amber-500/15 blur-md motion-reduce:animate-none"
              />
              <span className="relative flex size-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-400">
                <Clock className="size-5" aria-hidden="true" />
              </span>
            </div>

            <div className="space-y-1.5">
              <CardTitle className="text-foreground text-lg font-semibold tracking-tight text-balance sm:text-xl">
                Demo session limit reached
              </CardTitle>
              <CardDescription className="text-muted-foreground text-sm leading-6">
                {result.message}
              </CardDescription>
            </div>
          </CardHeader>

          <ul className="border-border/45 bg-background/35 space-y-2 rounded-xl border px-4 py-3 text-left text-[13px] text-foreground/85">
            {[
              "Unlimited boards & tasks",
              "Saved across every device",
              "100% free · Ready in seconds",
            ].map((benefit) => (
              <li key={benefit} className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-4 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                >
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <CardFooter className="flex flex-col gap-2 p-0">
            <Button className="w-full" asChild>
              <Link href={AUTH_ROUTES.SIGN_UP}>
                <UserPlus />
                Create free account
              </Link>
            </Button>
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground w-full" asChild>
              <Link href="/">
                <Home />
                Back to home
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col"
      aria-busy={isPending || activeStep < 3}
    >
      <form
        ref={formRef}
        action={formAction}
        className="sr-only"
        aria-hidden="true"
        aria-busy={isPending}
      >
        <button type="submit" tabIndex={-1} disabled={isPending}>
          Continue to Demo
        </button>
      </form>
      <DemoPreparation activeStep={activeStep} />
    </div>
  );
}
