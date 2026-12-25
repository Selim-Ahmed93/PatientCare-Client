"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

interface GoogleSignInButtonProps {
  redirectTo: string;
  label?: string;
  disabled?: boolean;
  onStart?: () => void;
  onError: (message: string) => void;
}

export function GoogleSignInButton({
  redirectTo,
  label = "Continue with Google",
  disabled = false,
  onStart,
  onError,
}: GoogleSignInButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleClick = async () => {
    if (isRedirecting || disabled) {
      return;
    }

    onStart?.();
    setIsRedirecting(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });

      if (error) {
        onError(getAuthErrorMessage(error, "social"));
        setIsRedirecting(false);
      }
      // On success, BetterAuth redirects the browser to Google.
    } catch (error) {
      onError(getAuthErrorMessage(error, "social"));
      setIsRedirecting(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={() => void handleClick()}
      disabled={disabled || isRedirecting}
      className="h-11 w-full rounded-xl border-border bg-white text-sm font-semibold text-foreground shadow-xs hover:bg-muted/60"
    >
      {isRedirecting ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <GoogleIcon />
      )}
      {isRedirecting ? "Redirecting to Google..." : label}
    </Button>
  );
}
