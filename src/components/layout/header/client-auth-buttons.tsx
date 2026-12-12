"use client";

import { useUser } from "@clerk/nextjs";
import { Skeleton } from "@/components/ui/skeleton";
import AuthButtons from "./auth-buttons";

function SignedInAvatarSkeleton({ compact }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className="flex items-center gap-2">
      <Skeleton className={compact ? "size-8 rounded-full" : "size-10 rounded-full"} />
    </div>
  );
}

export default function ClientAuthButtons({
  variant = "default",
  showSignIn = true,
}: {
  variant?: "default" | "compact";
  showSignIn?: boolean;
}) {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return (
      <>
        <div data-auth-slot="guest">
          <AuthButtons variant={variant} showSignIn={showSignIn} user={null} />
        </div>
        <div data-auth-slot="signed-in">
          <SignedInAvatarSkeleton compact={variant === "compact"} />
        </div>
      </>
    );
  }

  return (
    <AuthButtons
      variant={variant}
      showSignIn={showSignIn}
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
