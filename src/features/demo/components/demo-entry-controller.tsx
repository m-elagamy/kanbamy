"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { Clock, Home, UserPlus } from "lucide-react";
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

const STEP_DURATION_MS = 800;
const READY_PAUSE_MS = 700;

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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-border/80 shadow-lg">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-500 ring-1 ring-amber-500/30">
              <Clock className="size-6" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl font-semibold text-foreground">
              Demo session limit reached
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              {result.message}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="outline" asChild>
              <Link href="/">
                <Home />
                Back to home
              </Link>
            </Button>
            <Button asChild>
              <Link href={AUTH_ROUTES.SIGN_UP}>
                <UserPlus />
                Create free account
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
