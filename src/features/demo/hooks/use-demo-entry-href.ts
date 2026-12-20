"use client";

import { useSyncExternalStore } from "react";

const DEMO_HINT_COOKIE_PATTERN = /(?:^|;\s*)kanbamy_demo_hint=1(?:;|$)/;

const subscribe = () => () => {};

function getSnapshot(): boolean {
  try {
    return DEMO_HINT_COOKIE_PATTERN.test(document.cookie);
  } catch {
    return false;
  }
}

const getServerSnapshot = () => false;

export function useDemoEntryHref(): "/demo" | "/demo/enter" {
  const hasDemoSession = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return hasDemoSession ? "/demo" : "/demo/enter";
}
