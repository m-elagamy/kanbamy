import { clerkMiddleware } from "@clerk/nextjs/server";

const isDevAuthBypassEnabled =
  process.env.NODE_ENV === "development" &&
  process.env.VERCEL_ENV !== "production" &&
  process.env.DEV_AUTH_BYPASS === "true";

function isProtectedPath(pathname: string) {
  return (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/welcome" ||
    pathname.startsWith("/welcome/")
  );
}

export default clerkMiddleware(async (auth, req) => {
  if (!isDevAuthBypassEnabled && isProtectedPath(req.nextUrl.pathname)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals, root "/", and all static files, unless found in search params
    "/((?!$|_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
    // Clerk's auto-proxy requests
    "/__clerk/:path*",
  ],
};
