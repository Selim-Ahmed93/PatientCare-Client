"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, LogOut, Menu, X } from "lucide-react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { mainNavItems } from "@/config/site";
import { useSignOut } from "@/hooks/use-sign-out";
import { authClient } from "@/lib/auth-client";
import { getRoleLabel, getUserInitials } from "@/lib/auth-display";
import { cn } from "@/lib/utils";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const { signOut, isSigningOut } = useSignOut();

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleSignOut = () => {
    void signOut(closeMobileMenu);
  };

  const user = session?.user ?? null;
  const displayName = user?.name?.trim() || user?.email || "Account";
  const roleLabel = user ? getRoleLabel(user.role) : null;
  const initials = getUserInitials(displayName);
  const normalizedRole = (user?.role ?? "").trim().toUpperCase();
  const accountNavItems =
    normalizedRole === "USER"
      ? [
          { label: "My Appointments", href: "/appointments" },
          { label: "Payment History", href: "/payments" },
        ]
      : normalizedRole === "OPERATOR"
        ? [{ label: "Manage Slots", href: "/operator/slots" }]
        : normalizedRole === "ADMIN"
          ? [{ label: "Admin Dashboard", href: "/admin" }]
          : [];
  const navigationItems = [...mainNavItems, ...accountNavItems];

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isPending ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="flex items-center gap-2"
            >
              <span className="sr-only">Checking sign-in status...</span>
              <span
                aria-hidden="true"
                className="h-10 w-28 animate-pulse rounded-xl bg-muted"
              />
              <span
                aria-hidden="true"
                className="h-10 w-24 animate-pulse rounded-xl bg-muted"
              />
            </div>
          ) : user ? (
            <>
              <div
                title={user.email}
                className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-white px-2.5 py-1.5 shadow-xs"
              >
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 text-xs font-semibold text-white"
                >
                  {initials}
                </span>
                <span className="flex min-w-0 max-w-40 flex-col leading-tight">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {displayName}
                  </span>
                  {roleLabel ? (
                    <span className="truncate text-[11px] font-medium text-muted-foreground">
                      {roleLabel}
                    </span>
                  ) : null}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="h-10 rounded-xl px-4 text-sm font-semibold"
              >
                {isSigningOut ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <LogOut aria-hidden="true" className="size-4" />
                )}
                {isSigningOut ? "Signing out..." : "Sign out"}
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "h-10 rounded-xl px-4 text-sm font-semibold text-foreground"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
                )}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-white text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
        >
          {mobileMenuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {mobileMenuOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-border/70 bg-white shadow-lg lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto max-h-[calc(100dvh-4rem)] max-w-7xl overflow-y-auto px-4 py-4 sm:px-6"
          >
            <ul className="flex flex-col gap-1">
              {navigationItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-2 border-t border-border/70 pt-4">
              {isPending ? (
                <div
                  role="status"
                  aria-live="polite"
                  aria-busy="true"
                  className="space-y-2"
                >
                  <span className="sr-only">Checking sign-in status...</span>
                  <span
                    aria-hidden="true"
                    className="block h-11 w-full animate-pulse rounded-xl bg-muted"
                  />
                  <span
                    aria-hidden="true"
                    className="block h-11 w-full animate-pulse rounded-xl bg-muted"
                  />
                </div>
              ) : user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-muted/40 px-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 text-xs font-semibold text-white"
                    >
                      {initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      {roleLabel ? (
                        <Badge variant="secondary" className="mt-1.5">
                          {roleLabel}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="h-11 w-full rounded-xl text-sm font-semibold"
                  >
                    {isSigningOut ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    ) : (
                      <LogOut aria-hidden="true" className="size-4" />
                    )}
                    {isSigningOut ? "Signing out..." : "Sign out"}
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-11 w-full rounded-xl text-sm font-semibold"
                    )}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-11 w-full rounded-xl text-sm font-semibold hover:bg-primary/90"
                    )}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
