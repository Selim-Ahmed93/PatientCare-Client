"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ShieldAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { getRoleLabel, isAccountActive } from "@/lib/auth-display";
import { buildAuthHref } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

interface RoleGateProps {
  allowedRole: UserRole;
  children: ReactNode;
  loadingLabel?: string;
}

interface RoleDestination {
  href: string;
  label: string;
}

function getRoleDestination(role: string | null | undefined): RoleDestination {
  const normalized = (role ?? "").toUpperCase();

  if (normalized === "USER") {
    return { href: "/appointments", label: "Go to my appointments" };
  }

  if (normalized === "OPERATOR") {
    return { href: "/operator/slots", label: "Manage slots" };
  }

  if (normalized === "ADMIN") {
    return { href: "/admin", label: "Go to admin dashboard" };
  }

  return { href: "/", label: "Back to home" };
}

function RoleGateLoading({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-3xl"
    >
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs sm:p-8"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-xl bg-accent" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <div className="mt-8 space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl bg-accent" />
          <Skeleton className="h-24 w-full rounded-2xl bg-accent" />
        </div>
      </div>
    </div>
  );
}

function RoleAccessMessage({
  icon,
  title,
  description,
  destination,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  destination?: RoleDestination;
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-2xl flex-col items-center rounded-3xl border border-border/70 bg-card px-6 py-12 text-center shadow-xs sm:px-10"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10">
        {icon ?? <ShieldAlert aria-hidden="true" className="size-6" />}
      </span>
      <h1 className="mt-4 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        {title}
      </h1>
      <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {destination ? (
        <Link
          href={destination.href}
          prefetch={false}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "mt-6 h-10 rounded-xl px-4 text-sm font-semibold"
          )}
        >
          {destination.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}

/**
 * Client-side authorization boundary for role-specific pages. The backend
 * remains the source of truth for every API request.
 */
export function RoleGate({
  allowedRole,
  children,
  loadingLabel = "Checking your account permissions...",
}: RoleGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user ?? null;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(buildAuthHref("/login", pathname || "/"));
    }
  }, [isPending, pathname, router, user]);

  if (isPending) {
    return <RoleGateLoading label={loadingLabel} />;
  }

  if (!user) {
    return <RoleGateLoading label="Redirecting to sign in..." />;
  }

  if (!isAccountActive(user)) {
    return (
      <RoleAccessMessage
        title="Account unavailable"
        description="Your account is inactive or suspended, so this area cannot be used. Please contact support for help."
        destination={{ href: "/", label: "Back to home" }}
      />
    );
  }

  const actualRole = (user.role ?? "").toUpperCase();

  if (actualRole !== allowedRole) {
    const actualLabel = getRoleLabel(actualRole) ?? "another role";
    const allowedLabel = getRoleLabel(allowedRole) ?? allowedRole;

    return (
      <RoleAccessMessage
        title={`${allowedLabel} account required`}
        description={`This area is available to ${allowedLabel} accounts only. You are currently signed in as ${actualLabel}.`}
        destination={getRoleDestination(actualRole)}
      />
    );
  }

  return <>{children}</>;
}
