import Link from "next/link";
import { ArrowUpRight, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AUTH_ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import UserAvatar from "./user-avatar";

interface AuthButtonsProps {
  variant?: "default" | "compact";
  showSignIn?: boolean;
  showSignUp?: boolean;
  className?: string;
  user: {
    fullName: string | null;
    firstName: string | null;
    imageUrl: string;
  } | null;
}

export default function AuthButtons({
  variant = "default",
  showSignIn = true,
  showSignUp = true,
  className,
  user,
}: AuthButtonsProps) {
  if (!showSignIn && !showSignUp) return null;

  const isCompact = variant === "compact";

  if (user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {isCompact && (
          <Button
            variant="ghost"
            size="sm"
            className="text-foreground/85 hover:text-foreground h-8 gap-1 rounded-[8px] px-2.5 text-[13px] font-medium md:hidden"
            asChild
          >
            <Link href="/dashboard" className="group">
              <span>Dashboard</span>
              <ArrowUpRight
                className="text-muted-foreground size-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                aria-hidden="true"
              />
            </Link>
          </Button>
        )}
        <UserAvatar {...user} size={variant} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center",
        isCompact ? "gap-1 sm:gap-1.5" : "gap-2",
        className,
      )}
    >
      {showSignIn && (
        <Button
          variant="ghost"
          size={isCompact ? "sm" : "default"}
          className={cn(
            "group",
            isCompact &&
              "h-7 rounded-[8px] px-2 text-xs sm:h-8 sm:px-3 sm:text-[13px]",
          )}
          asChild
        >
          <Link
            href={AUTH_ROUTES.SIGN_IN}
            className="flex items-center gap-1.5 max-[359px]:gap-1"
          >
            {!isCompact && (
              <LogIn className="transition-transform duration-300 group-hover:translate-x-1" />
            )}
            <span className="relative z-10">Sign In</span>
          </Link>
        </Button>
      )}
      {showSignUp && (
        <Button
          size={isCompact ? "sm" : "default"}
          className={cn(
            "group",
            isCompact &&
              "h-7 rounded-[8px] px-2.5 text-xs sm:h-8 sm:px-3.5 sm:text-[13px]",
          )}
          asChild
        >
          <Link
            href={AUTH_ROUTES.SIGN_UP}
            className="flex items-center gap-1.5 max-[359px]:gap-1"
          >
            {!isCompact && (
              <UserPlus className="transition-transform duration-300 group-hover:translate-x-1" />
            )}
            <span className="relative z-10">
              {isCompact ? "Get Started" : "Sign Up"}
            </span>
          </Link>
        </Button>
      )}
    </div>
  );
}
