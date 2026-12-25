"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, LogOut } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-sign-out";
import {
  getRoleLabel,
  getUserInitials,
  isAccountActive,
} from "@/lib/auth-display";
import type { AuthUser } from "@/types/auth";

interface SignedInNoticeProps {
  user: AuthUser;
  redirectTo: string;
}

export function SignedInNotice({ user, redirectTo }: SignedInNoticeProps) {
  const router = useRouter();
  const { signOut, isSigningOut } = useSignOut();
  const displayName = user.name?.trim() || user.email || "PatientCare user";
  const roleLabel = getRoleLabel(user.role);
  const isActive = isAccountActive(user);

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-accent/60 p-4">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-sm font-semibold text-white shadow-sm shadow-teal-900/20"
        >
          {getUserInitials(displayName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">
            You&apos;re already signed in
          </p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {displayName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user.email}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {roleLabel ? <Badge variant="secondary">{roleLabel}</Badge> : null}
            {!isActive ? (
              <Badge variant="destructive">Account suspended</Badge>
            ) : null}
          </div>
        </div>
      </div>

      {!isActive ? (
        <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-xs leading-5 text-destructive">
          This account is inactive or suspended. Sign out and contact support
          for help.
        </p>
      ) : null}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          type="button"
          size="lg"
          disabled={!isActive}
          onClick={() => router.push(redirectTo)}
          className="h-11 flex-1 rounded-xl text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
        >
          Continue
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => void signOut()}
          disabled={isSigningOut}
          className="h-11 flex-1 rounded-xl text-sm font-semibold"
        >
          {isSigningOut ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <LogOut aria-hidden="true" className="size-4" />
          )}
          {isSigningOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>

      <p className="text-center text-xs leading-5 text-muted-foreground">
        Sign out to sign in with a different account.
      </p>
    </div>
  );
}
