"use client";

import { useEffect, useState } from "react";

/**
 * Delays readiness until after `delayMs` and browser idle time (when supported),
 * keeping initial paint and hydration uncontended for decorative UI.
 */
export function useDeferredReady(delayMs: number = 0): boolean {
  const [isReady, setIsReady] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) return;

    let idleId: number | undefined;
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => setIsReady(true), {
          timeout: 500,
        });
      } else {
        setIsReady(true);
      }
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [delayMs]);

  return isReady;
}
