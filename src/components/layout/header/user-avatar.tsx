import { Button } from "@/components/ui/button";
import UserAvatarMenu from "./user-avatar-menu";

type UserAvatarProps = {
  fullName: string | null;
  firstName: string | null;
  imageUrl: string;
  size?: "default" | "compact";
};

const UserAvatar = ({
  fullName,
  firstName,
  imageUrl,
  size = "default",
}: UserAvatarProps) => {
  const name = fullName || firstName || "Your account";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const isCompact = size === "compact";

  return (
    <UserAvatarMenu>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        effect="ringHover"
        className={isCompact ? "size-8 rounded-full" : "rounded-full"}
        aria-label="Open user menu"
      >
        <span className="relative block">
          <span
            className={
              isCompact
                ? "bg-muted border-border/70 relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border text-xs font-medium"
                : "bg-muted relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-medium"
            }
          >
            {initials || "U"}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={name}
              className="absolute inset-0 aspect-square size-full"
            />
          </span>
          <span
            aria-hidden="true"
            className={
              isCompact
                ? "absolute right-0 bottom-0 flex size-2.5 translate-x-0.5 translate-y-0.5 items-center justify-center"
                : "absolute right-0 bottom-0 flex size-3 translate-x-0.5 translate-y-0.5 items-center justify-center"
            }
          >
            <span
              className={
                isCompact
                  ? "border-background relative size-2 animate-pulse rounded-full border bg-emerald-500"
                  : "border-background relative size-2.5 animate-pulse rounded-full border-2 bg-emerald-500"
              }
            />
          </span>
        </span>
      </Button>
    </UserAvatarMenu>
  );
};
export default UserAvatar;
