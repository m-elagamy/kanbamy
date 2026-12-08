"use client";

import { useUser } from "@clerk/nextjs";
import { Skeleton } from "@/components/ui/skeleton";
import AuthButtons from "./auth-buttons";

function SignedInAvatarSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-2">
      <Skeleton className="size-10 rounded-full" />
    </div>
  );
}

export default function ClientAuthButtons() {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return (
      <>
        <div data-auth-slot="guest">
          <AuthButtons user={null} />
        </div>
        <div data-auth-slot="signed-in">
          <SignedInAvatarSkeleton />
        </div>
      </>
    );
  }

  return (
    <AuthButtons
      user={
        user
          ? {
              fullName: user.fullName,
              firstName: user.firstName,
              imageUrl: user.imageUrl,
            }
          : null
      }
    />
  );
}
