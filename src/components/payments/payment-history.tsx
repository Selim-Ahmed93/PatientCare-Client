"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarX2,
  ReceiptText,
  Stethoscope,
} from "lucide-react";

import { PaymentCard } from "@/components/payments/payment-card";
import { PaymentCardSkeleton } from "@/components/payments/payment-card-skeleton";
import { PaymentPagination } from "@/components/payments/payment-pagination";
import { PaymentQueryError } from "@/components/payments/payment-query-error";
import { RoleGate } from "@/components/auth/role-gate";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import {
  PAYMENTS_PAGE_SIZE,
  useMyPayments,
} from "@/hooks/use-payments";
import { cn } from "@/lib/utils";

function parsePaymentPage(value: string | null): number {
  if (!value) {
    return 1;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function PaymentHistoryContent() {
  const searchParams = useSearchParams();
  const page = parsePaymentPage(searchParams.get("page"));
  const paymentsQuery = useMyPayments({
    page,
    limit: PAYMENTS_PAGE_SIZE,
  });

  const payments = paymentsQuery.data?.payments ?? [];
  const pagination = paymentsQuery.data?.pagination;
  const total = pagination?.total ?? payments.length;
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 0;
  const hasLoadedData = Boolean(paymentsQuery.data);
  const isOutOfRange =
    !paymentsQuery.isPending &&
    !paymentsQuery.isError &&
    total > 0 &&
    currentPage > totalPages;

  let resultSummary = "Loading your payments...";

  if (paymentsQuery.isError && !hasLoadedData) {
    resultSummary = "Your payment history could not be loaded.";
  } else if (!paymentsQuery.isPending) {
    if (total === 0) {
      resultSummary = "No payment records in your account.";
    } else {
      resultSummary = `Showing ${payments.length} of ${total} ${
        total === 1 ? "payment" : "payments"
      }.`;
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Patient billing
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Payment history
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Review payment attempts and verified payments recorded by the
            Backend for your appointments. Downloadable receipts are not
            available yet; select a payment&apos;s appointment reference for
            full appointment details.
          </p>
        </div>

        <Link
          href="/appointments"
          prefetch={false}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 w-fit rounded-xl bg-white px-4 text-sm font-semibold"
          )}
        >
          <Stethoscope aria-hidden="true" className="size-4" />
          My appointments
        </Link>
      </div>

      <div
        className="mt-6"
        aria-busy={paymentsQuery.isFetching ? "true" : undefined}
      >
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {resultSummary}
        </p>

        <div className="mt-4">
          {paymentsQuery.isPending ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="grid gap-4 lg:grid-cols-2"
            >
              <span className="sr-only">Loading your payment history...</span>
              {Array.from({ length: 4 }).map((_, index) => (
                <PaymentCardSkeleton key={index} />
              ))}
            </div>
          ) : paymentsQuery.isError && !hasLoadedData ? (
            <PaymentQueryError
              title="We couldn't load your payment history"
              error={paymentsQuery.error}
              onRetry={() => {
                void paymentsQuery.refetch();
              }}
              isRetrying={paymentsQuery.isFetching}
              redirectTo="/payments"
            />
          ) : isOutOfRange ? (
            <EmptyState
              icon={CalendarX2}
              title="No payments on this page"
              description={`This payment history has ${total} ${
                total === 1 ? "payment" : "payments"
              } across ${totalPages} ${
                totalPages === 1 ? "page" : "pages"
              }, but nothing is on page ${currentPage}.`}
              action={
                <Link
                  href="/payments"
                  prefetch={false}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-xl px-4 text-sm font-semibold"
                  )}
                >
                  Go to first page
                </Link>
              }
            />
          ) : payments.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="No payments yet"
              description="Payment attempts you start for appointments will appear here with their backend-verified status."
              action={
                <Link
                  href="/doctors"
                  prefetch={false}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-xl px-4 text-sm font-semibold"
                  )}
                >
                  <Stethoscope aria-hidden="true" className="size-4" />
                  Find a doctor
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                {payments.map((payment) => (
                  <PaymentCard key={payment._id} payment={payment} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 ? (
                <PaymentPagination
                  page={currentPage}
                  totalPages={pagination.totalPages}
                />
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PaymentHistory() {
  return (
    <RoleGate
      allowedRole="USER"
      loadingLabel="Checking patient payment access..."
    >
      <PaymentHistoryContent />
    </RoleGate>
  );
}
