"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  LoaderCircle,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useCreateCheckoutSession } from "@/hooks/use-payments";
import { buildAuthHref } from "@/lib/auth-redirect";
import {
  getCheckoutErrorMessage,
  isAuthenticationError,
} from "@/lib/payment-error";
import { cn } from "@/lib/utils";

interface CheckoutButtonProps {
  appointmentId: string;
  label?: string;
  className?: string;
  buttonClassName?: string;
}

export function CheckoutButton({
  appointmentId,
  label = "Pay now",
  className,
  buttonClassName,
}: CheckoutButtonProps) {
  const pathname = usePathname();
  const [error, setError] = useState<unknown>(null);
  const checkoutMutation = useCreateCheckoutSession();

  const handleCheckout = () => {
    if (checkoutMutation.isPending) {
      return;
    }

    setError(null);

    checkoutMutation.mutate(
      { appointmentId },
      {
        onSuccess: (session) => {
          window.location.assign(session.checkoutUrl);
        },
        onError: (checkoutError) => {
          setError(checkoutError);
        },
      }
    );
  };

  const errorMessage = error ? getCheckoutErrorMessage(error) : null;
  const showSignInLink = error ? isAuthenticationError(error) : false;

  return (
    <div className={cn("space-y-2.5", className)}>
      <Button
        type="button"
        size="lg"
        onClick={handleCheckout}
        disabled={checkoutMutation.isPending}
        className={cn(
          "w-full rounded-xl text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90",
          buttonClassName ?? "h-10"
        )}
      >
        {checkoutMutation.isPending ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin"
            />
            Opening secure checkout...
          </>
        ) : (
          <>
            <CreditCard aria-hidden="true" className="size-4" />
            {label}
          </>
        )}
      </Button>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-xs leading-5 text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <div className="min-w-0">
            <p>{errorMessage}</p>
            {showSignInLink ? (
              <Link
                href={buildAuthHref("/login", pathname || "/")}
                prefetch={false}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-2 h-8 rounded-lg bg-white px-3 text-xs font-semibold"
                )}
              >
                Sign in again
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
