"use client";

import { useSyncExternalStore } from "react";

const DEMO_ACTIVE_STORAGE_KEY = "kanbamy_demo_active";

const subscribe = () => () => {};

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(DEMO_ACTIVE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

const getServerSnapshot = () => false;

export function markDemoSessionActive(): void {
  try {
    window.localStorage.setItem(DEMO_ACTIVE_STORAGE_KEY, "1");
  } catch {}
}

export function useDemoEntryHref(): "/demo" | "/demo/enter" {
  const hasDemoSession = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return hasDemoSession ? "/demo" : "/demo/enter";
}
