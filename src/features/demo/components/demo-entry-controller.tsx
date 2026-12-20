"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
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
import { markDemoSessionActive } from "@/features/demo/hooks/use-demo-entry-href";
import { AUTH_ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { delay } from "@/lib/utils/timing";

const DEMO_ENTRY_HANDOFF_DELAY_MS = 800;
const DEMO_ENTRY_EXIT_DURATION_MS = 200;

export default function DemoEntryController({
  children,
}: {
  children: ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const hasSubmitted = useRef(false);
  const handoffTimerRef = useRef<Promise<void> | null>(null);
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);
  const [result, formAction, isPending] = useActionState(
    async () => startDemoAction(),
    null,
  );

  useEffect(() => {
    if (hasSubmitted.current) return;

    hasSubmitted.current = true;
    handoffTimerRef.current = delay(DEMO_ENTRY_HANDOFF_DELAY_MS).then(
      () => undefined,
    );
    formRef.current?.requestSubmit();
  }, []);

  useEffect(() => {
    if (!result || !result.ok) return;

    markDemoSessionActive();
    router.prefetch(result.destination);

    let cancelled = false;
    let timeoutId: number | undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const exitDuration = prefersReducedMotion ? 0 : DEMO_ENTRY_EXIT_DURATION_MS;
    const handoffTimer = handoffTimerRef.current;
    if (!handoffTimer) return;

    handoffTimer.then(() => {
      if (cancelled) return;

      setIsExiting(true);
      timeoutId = window.setTimeout(() => {
        router.replace(result.destination);
      }, exitDuration);
    });

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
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
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 flex-col",
        isExiting && "demo-entry-exiting",
      )}
      aria-busy={isPending || isExiting}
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
      {children}
    </div>
  );
}
