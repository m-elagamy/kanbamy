"use client";

import dynamic from "next/dynamic";
import { useDeferredReady } from "@/hooks/use-deferred-ready";

const FloatingParticles = dynamic(() => import("./floating-particles"), {
  ssr: false,
  loading: () => <div className="absolute size-7" />,
});

export default function FloatingParticlesWrapper() {
  const isReady = useDeferredReady(800);

  if (!isReady) {
    return <div className="absolute size-7" />;
  }

  return <FloatingParticles />;
}
