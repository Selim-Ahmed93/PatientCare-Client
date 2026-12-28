import { ApiError } from "@/lib/api-client";

export function isAuthenticationError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function getCheckoutErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Unable to start secure checkout. Please try again.";
  }

  if (error.status === 401) {
    return "Your session has expired. Sign in again to continue to payment.";
  }

  if (error.status === 0 || error.status === 408) {
    return (
      error.message ||
      "Unable to reach the server. Check your connection and try again."
    );
  }

  if (error.status === 503) {
    return "Online payment is currently unavailable. Please try again later.";
  }

  return error.message || "Unable to start secure checkout. Please try again.";
}

export function getPaymentQueryErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to view your payment information.";
    }

    if (error.status === 403) {
      return "This payment information is available only to the patient account that owns it.";
    }

    if (error.status === 0 || error.status === 408) {
      return "The server could not be reached. Check your connection and try again.";
    }

    return error.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
