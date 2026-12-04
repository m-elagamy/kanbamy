import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";

export async function getClientIp(): Promise<string> {
  const headerStore = await headers();
  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  return "unknown";
}

export async function getHashedClientIp(): Promise<string> {
  const ip = await getClientIp();
  return createHash("sha256").update(ip, "utf8").digest("hex").slice(0, 32);
}
