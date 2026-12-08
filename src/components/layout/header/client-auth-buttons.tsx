"use client";

import { useUser } from "@clerk/nextjs";
import { LogIn, UserPlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import AuthButtons from "./auth-buttons";

function AuthButtonsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center gap-2 max-[359px]:gap-1"
    >
      <Skeleton className="inline-flex rounded-md">
        <span
          className={cn(
            buttonVariants({ variant: "ghost", size: "default" }),
            "invisible pointer-events-none select-none flex items-center gap-2 max-[359px]:gap-1 max-[359px]:!px-2.5",
          )}
        >
          <LogIn />
          <span>Sign In</span>
        </span>
      </Skeleton>
      <Skeleton className="inline-flex rounded-md">
        <span
          className={cn(
            buttonVariants({ size: "default" }),
            "invisible pointer-events-none select-none flex items-center gap-2 max-[359px]:gap-1 max-[359px]:!px-2.5",
          )}
        >
          <UserPlus />
          <span>Sign Up</span>
        </span>
      </Skeleton>
    </div>
  );
}

export default function ClientAuthButtons() {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return <AuthButtonsSkeleton />;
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
