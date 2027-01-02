"use client";

import { useClerk, useSignIn } from "@clerk/nextjs";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useEffect, useState } from "react";
import { AUTH_ROUTES } from "@/lib/constants";
import KanbanLogo from "@/components/layout/header/kanban-logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  emailPasswordSchema,
  getFieldErrors,
  getValidationMessage,
} from "@/features/auth/schemas/auth";
import {
  AuthEmailField,
  AuthPasswordField,
} from "./auth-fields";
import {
  AuthProvider,
  SocialAuthButtons,
} from "./social-auth-buttons";

function getClerkErrorMessage(error: unknown) {
  if (error && typeof error === "object") {
    const clerkError = error as {
      message?: string;
      errors?: Array<{ message?: string; code?: string }>;
    };
    const detail = clerkError.errors?.find((item) => item.message || item.code);
    if (detail)
      return [detail.message, detail.code ? `(${detail.code})` : null]
        .filter(Boolean)
        .join(" ");
    if (clerkError.message) return clerkError.message;
  }
  return "We couldn’t start sign-in with that provider. Please try again.";
}

export function SignInView() {
  const clerk = useClerk();
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [provider, setProvider] = useState<AuthProvider | null>(null);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const loading = fetchStatus === "fetching";
  const emailError = fieldErrors.email ?? errors.fields.identifier?.message;
  const passwordError = fieldErrors.password ?? errors.fields.password?.message;
  const message = formError ?? errors.global?.[0]?.message;

  const navigate = ({
    decorateUrl,
  }: {
    decorateUrl: (url: string) => string;
  }) => router.push(decorateUrl("/dashboard") as Route);

  useEffect(() => {
    const provider = window.sessionStorage.getItem("oauth-notice");
    if (!provider) return;

    window.sessionStorage.removeItem("oauth-notice");
    const timeout = window.setTimeout(() => {
      const providerLabel =
        provider === "github"
          ? "GitHub"
          : provider === "google"
            ? "Google"
            : "Social";
      setOauthNotice(
        `${providerLabel} sign-in was cancelled. You can choose another method.`,
      );
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  function clearFieldError(field: string) {
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function validateField(
    field: string,
    value: string,
    schema: typeof emailPasswordSchema.shape.email,
  ) {
    const message = getValidationMessage(schema, value);
    if (!message) {
      clearFieldError(field);
      return;
    }
    setFieldErrors((current) => ({ ...current, [field]: message }));
  }

  async function signInWithPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const validated = emailPasswordSchema.safeParse({ email, password });
    if (!validated.success) {
      setFieldErrors(getFieldErrors(validated.error));
      return;
    }

    setFieldErrors({});
    const result = await signIn.password({
      emailAddress: validated.data.email,
      password: validated.data.password,
    });
    if (result.error || signIn.status !== "complete") return;
    await signIn.finalize({ navigate });
  }

  async function signInWithSso(strategy: AuthProvider) {
    if (loading || provider !== null) return;
    setFormError(null);
    setProvider(strategy);
    try {
      clerk.closeGoogleOneTap();
      const callbackUrl = new URL("/sso-callback", window.location.origin);
      callbackUrl.searchParams.set(
        "provider",
        strategy === "oauth_github" ? "github" : "google",
      );
      // Clear any stale local attempt before starting the OAuth redirect.
      // Existing users can complete directly; first-time users return to the
      // callback only when Clerk needs to transfer the attempt to sign-up.
      signIn.reset();
      const result = await signIn.sso({
        strategy,
        redirectUrl: new URL("/dashboard", window.location.origin).href,
        redirectCallbackUrl: callbackUrl.href,
      });
      if (result.error) {
        setFormError(getClerkErrorMessage(result.error));
        setProvider(null);
        return;
      }
    } catch (error) {
      console.error("Unable to start sign-in with OAuth provider", error);
      setFormError(getClerkErrorMessage(error));
      setProvider(null);
    }
  }

  return (
    <>
      <Card className="mx-auto w-full border-0 bg-transparent shadow-none sm:w-96 md:w-[420px] py-0!">
        <CardHeader className="gap-3 px-6 pt-7 text-center sm:px-8">
          <CardTitle className="mx-auto">
            <KanbanLogo glow="auth" />
          </CardTitle>
          <CardDescription className="mx-auto max-w-sm leading-6">
            Welcome back. Let’s keep things moving.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 px-6 sm:px-8">
          {message ? (
            <p role="alert" className="text-destructive text-sm">
              {message}
            </p>
          ) : oauthNotice ? (
            <p
              role="status"
              className="rounded-md border bg-muted/50 px-3 py-2 text-sm text-muted-foreground"
            >
              {oauthNotice}
            </p>
          ) : null}
          <SocialAuthButtons
            loading={loading}
            provider={provider}
            lastUsedProvider={clerk.client?.lastAuthenticationStrategy}
            onProvider={signInWithSso}
          />
          <p className="text-muted-foreground before:bg-border flex items-center gap-3 text-sm before:h-px before:flex-1 after:h-px after:flex-1">
            or continue with email
          </p>
          <form className="grid gap-4" noValidate onSubmit={signInWithPassword}>
            <AuthEmailField
              id="sign-in-email"
              value={email}
              error={emailError}
              onChange={(value) => {
                setEmail(value);
                if (emailError) {
                  validateField("email", value, emailPasswordSchema.shape.email);
                }
              }}
            />
            <AuthPasswordField
              id="sign-in-password"
              value={password}
              error={passwordError}
              forgotPassword={() => router.push("/forgot-password")}
              onChange={(value) => {
                setPassword(value);
                if (passwordError) {
                  validateField(
                    "password",
                    value,
                    emailPasswordSchema.shape.password,
                  );
                }
              }}
            />
            <Button className="h-10" disabled={loading}>
              {loading && <LoaderCircle className="animate-spin" />}Continue
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-muted-foreground justify-center text-sm pt-0!">
          Don&apos;t have an account?
          <Button
            className="ps-1"
            variant="link"
            size="sm"
            onClick={() => router.push(AUTH_ROUTES.SIGN_UP)}
          >
            Sign up
          </Button>
        </CardFooter>
      </Card>
    </>
  );
}
