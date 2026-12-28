"use client";

import Link from "next/link";

import { ErrorState } from "@/components/shared/error-state";
import { buildAuthHref } from "@/lib/auth-redirect";
import {
  getPaymentQueryErrorMessage,
  isAuthenticationError,
} from "@/lib/payment-error";

interface PaymentQueryErrorProps {
  title: string;
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
  redirectTo: string;
}

export function PaymentQueryError({
  title,
  error,
  onRetry,
  isRetrying = false,
  redirectTo,
}: PaymentQueryErrorProps) {
  return (
    <div className="space-y-3">
      <ErrorState
        title={title}
        description={getPaymentQueryErrorMessage(
          error,
          "We couldn't load this payment information. Please try again."
        )}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
      {isAuthenticationError(error) ? (
        <p className="text-center text-sm">
          <Link
            href={buildAuthHref("/login", redirectTo)}
            prefetch={false}
            className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Sign in again
          </Link>
        </p>
      ) : null}
    </div>
  );
}
