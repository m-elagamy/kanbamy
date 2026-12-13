"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const FloatingParticles = dynamic(() => import("./floating-particles"), {
  ssr: false,
  loading: () => <div className="absolute size-7" />,
});

export default function FloatingParticlesWrapper() {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    let idleId: number | undefined;
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => setShouldRender(true), {
          timeout: 500,
        });
      } else {
        setShouldRender(true);
      }
    }, 800);

    return () => {
      window.clearTimeout(timer);
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  if (!shouldRender) {
    return <div className="absolute size-7" />;
  }

  return <FloatingParticles />;
}
