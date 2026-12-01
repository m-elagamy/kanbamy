import type { Metadata } from "next";
import { unauthorized } from "next/navigation";
import {
  getAuthenticatedUserId,
  getUser,
} from "@/lib/auth";
import {
  OverviewContent,
  OverviewPageShell,
} from "@/components/dashboard";

/* eslint-disable @clerk/next/require-auth-protection -- Auth is enforced inside Suspense boundaries via getUser() and getAuthenticatedUserId() so the dashboard shell can prerender with PPR. */

async function getDashboardUserName() {
  const user = await getUser();
  if (!user) unauthorized();
  return user.firstName;
}

export default function DashboardPage() {
  return (
    <OverviewPageShell getUserName={getDashboardUserName} basePath="/dashboard">
      <OverviewContent
        getOwnerId={getAuthenticatedUserId}
        basePath="/dashboard"
      />
    </OverviewPageShell>
  );
}

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Track tasks, manage projects, and stay organized with Kanbamy's dashboard.",
};
