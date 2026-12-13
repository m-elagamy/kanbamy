"use client";

import { useRef, type CSSProperties } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";
import { useDeferredReady } from "@/hooks/use-deferred-ready";

export type BorderTrailProps = {
  className?: string;
  size?: number;
  delayMs?: number;
  transition?: Transition;
  onAnimationComplete?: () => void;
  style?: CSSProperties;
};

export function BorderTrail({
  className,
  size = 60,
  delayMs = 0,
  transition,
  onAnimationComplete,
  style,
}: BorderTrailProps) {
  const isReady = useDeferredReady(delayMs);
  const trailRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(trailRef, { amount: "some" });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion || !isReady) return null;

  return (
    <motion.div
      ref={trailRef}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: isInView ? 1 : 0 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] [mask-composite:intersect] [mask-clip:padding-box,border-box] motion-reduce:hidden"
    >
      <motion.div
        className={cn("bg-primary absolute aspect-square", className)}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          ...style,
        }}
        animate={isInView ? { offsetDistance: ["0%", "100%"] } : undefined}
        transition={{
          repeat: Infinity,
          duration: 5,
          ease: "linear",
          ...transition,
        }}
        onAnimationComplete={onAnimationComplete}
      />
    </motion.div>
  );
}
