"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CalendarX2,
  Info,
  ReceiptText,
  RefreshCw,
  Stethoscope,
} from "lucide-react";

import { RoleGate } from "@/components/auth/role-gate";
import { PaymentAppointmentCard } from "@/components/payments/payment-appointment-card";
import { PaymentCard } from "@/components/payments/payment-card";
import { PaymentCardSkeleton } from "@/components/payments/payment-card-skeleton";
import { PaymentQueryError } from "@/components/payments/payment-query-error";
import { EmptyState } from "@/components/shared/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAppointmentDetail, useMyAppointments } from "@/hooks/use-appointments";
import { useCheckoutContext } from "@/hooks/use-checkout-context";
import { useMyPayments } from "@/hooks/use-payments";
import { normalizeAppointmentStatus } from "@/lib/appointment-format";
import { cn } from "@/lib/utils";

const PAYMENTS_LOOKUP_LIMIT = 50;
const PENDING_APPOINTMENTS_LIMIT = 5;
const APPOINTMENT_POLL_INTERVAL_MS = 10_000;

function PaymentCancelContent() {
  const checkoutContext = useCheckoutContext();
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const contextAppointmentId = checkoutContext?.appointmentId ?? "";
  const contextAppointmentQuery = useAppointmentDetail(
    contextAppointmentId,
    APPOINTMENT_POLL_INTERVAL_MS
  );
  const contextAppointment = contextAppointmentQuery.data ?? null;
  const contextAppointmentIsPending =
    Boolean(contextAppointment?.status) &&
    normalizeAppointmentStatus(contextAppointment?.status) ===
      "PENDING_PAYMENT";

  const pendingAppointmentsQuery = useMyAppointments({
    page: 1,
    limit: PENDING_APPOINTMENTS_LIMIT,
    status: "PENDING_PAYMENT",
  });
  const paymentsQuery = useMyPayments({
    page: 1,
    limit: PAYMENTS_LOOKUP_LIMIT,
  });

  const payments = paymentsQuery.data?.payments ?? [];
  const contextPayment = checkoutContext
    ? (payments.find(
        (item) => item._id === checkoutContext.paymentId
      ) ?? null)
    : null;
  const latestPayment = payments[0] ?? null;
  const shownPayment = checkoutContext ? contextPayment : latestPayment;
  const isFallbackPayment = !checkoutContext && Boolean(latestPayment);
  const hasLoadedPayments = Boolean(paymentsQuery.data);
  const paymentsError = paymentsQuery.isError && !hasLoadedPayments;

  const pendingAppointments =
    pendingAppointmentsQuery.data?.appointments ?? [];
  const pendingTotal =
    pendingAppointmentsQuery.data?.pagination.total ??
    pendingAppointments.length;
  const otherPendingAppointments = contextAppointmentId
    ? pendingAppointments.filter(
        (appointment) => appointment._id !== contextAppointmentId
      )
    : pendingAppointments;

  const handleRefresh = async () => {
    if (isManualRefreshing) {
      return;
    }

    setIsManualRefreshing(true);

    try {
      await Promise.all([
        pendingAppointmentsQuery.refetch(),
        paymentsQuery.refetch(),
        contextAppointmentId
          ? contextAppointmentQuery.refetch()
          : Promise.resolve(),
      ]);
    } finally {
      setIsManualRefreshing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Stripe Checkout
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Payment cancelled
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          You returned from Stripe Checkout before completing payment. This
          page does not mark your appointment as paid or failed; the latest
          state reported by the Backend is shown below.
        </p>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm leading-6 text-amber-900">
        <Info aria-hidden="true" className="mt-1 size-4 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold">What happens now?</p>
          <p className="mt-0.5 text-xs leading-5 sm:text-sm">
            Your reservation remains subject to its hold expiry until the
            Backend releases it. If the hold is still active, use Pay now to
            continue to secure Stripe Checkout. If you completed payment in
            Stripe anyway, the Backend webhook remains the source of truth
            and will update your appointment automatically.
          </p>
        </div>
      </div>

      {checkoutContext ? (
        <section
          aria-labelledby="cancel-reservation-heading"
          className="mt-8"
        >
          <div>
            <h2
              id="cancel-reservation-heading"
              className="font-heading text-xl font-bold tracking-tight text-foreground"
            >
              Your checkout reservation
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Appointment from the checkout attempt started in this browser
              tab, as reported by the Backend.
            </p>
          </div>

          <div className="mt-4 max-w-2xl">
            {contextAppointmentQuery.isPending ? (
              <div
                role="status"
                aria-live="polite"
                aria-busy="true"
              >
                <span className="sr-only">
                  Loading your checkout reservation...
                </span>
                <PaymentCardSkeleton />
              </div>
            ) : contextAppointmentQuery.isError ? (
              <PaymentQueryError
                title="We couldn't load this reservation"
                error={contextAppointmentQuery.error}
                onRetry={() => {
                  void contextAppointmentQuery.refetch();
                }}
                isRetrying={contextAppointmentQuery.isFetching}
                redirectTo="/payment/cancel"
              />
            ) : contextAppointment ? (
              <>
                {!contextAppointmentIsPending ? (
                  <div className="mb-3 flex items-start gap-2.5 rounded-2xl border border-border/70 bg-card px-4 py-3.5 text-xs leading-5 text-muted-foreground">
                    <Info
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-primary"
                    />
                    <p>
                      This reservation is no longer awaiting payment. Its
                      latest Backend status is shown below.
                    </p>
                  </div>
                ) : null}
                <PaymentAppointmentCard
                  appointment={contextAppointment}
                />
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-6 text-sm leading-6 text-muted-foreground">
                This reservation is not available right now.
              </div>
            )}
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="cancel-payment-heading"
        className="mt-10"
      >
        <div>
          <h2
            id="cancel-payment-heading"
            className="font-heading text-xl font-bold tracking-tight text-foreground"
          >
            {checkoutContext
              ? "Payment attempt for this checkout"
              : "Latest payment record"}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            {checkoutContext
              ? "Payment record for the checkout attempt started in this browser tab, as reported by the Backend."
              : isFallbackPayment
                ? "No checkout attempt could be matched to this browser session, so this is the most recent payment record from the Backend."
                : "Most recent payment record from your PatientCare account, as reported by the Backend."}
          </p>
        </div>

        <div className="mt-4 max-w-2xl">
          {paymentsQuery.isPending ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
            >
              <span className="sr-only">Loading your latest payment...</span>
              <PaymentCardSkeleton />
            </div>
          ) : paymentsError ? (
            <PaymentQueryError
              title="We couldn't load your latest payment"
              error={paymentsQuery.error}
              onRetry={() => {
                void handleRefresh();
              }}
              isRetrying={isManualRefreshing}
              redirectTo="/payment/cancel"
            />
          ) : shownPayment ? (
            <PaymentCard payment={shownPayment} />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-6 text-sm leading-6 text-muted-foreground">
              {checkoutContext
                ? "No payment record was found for this checkout attempt yet. Refresh to check again."
                : "No payment records were found on your account."}
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="cancel-appointments-heading"
        className="mt-10"
      >
        <div>
          <h2
            id="cancel-appointments-heading"
            className="font-heading text-xl font-bold tracking-tight text-foreground"
          >
            {checkoutContext
              ? "Other reservations awaiting payment"
              : "Reservations awaiting payment"}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Recent pending-payment reservations on your account. Continue to
            payment from an active hold or open an appointment for details.
          </p>
        </div>

        <div className="mt-4">
          {pendingAppointmentsQuery.isPending ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="grid gap-4 lg:grid-cols-2"
            >
              <span className="sr-only">
                Loading reservations awaiting payment...
              </span>
              <PaymentCardSkeleton />
              <PaymentCardSkeleton />
            </div>
          ) : pendingAppointmentsQuery.isError &&
            !pendingAppointmentsQuery.data ? (
            <PaymentQueryError
              title="We couldn't load your pending reservations"
              error={pendingAppointmentsQuery.error}
              onRetry={() => {
                void pendingAppointmentsQuery.refetch();
              }}
              isRetrying={pendingAppointmentsQuery.isFetching}
              redirectTo="/payment/cancel"
            />
          ) : otherPendingAppointments.length === 0 ? (
            <EmptyState
              icon={CalendarX2}
              title={
                checkoutContext
                  ? "No other reservations awaiting payment"
                  : "No reservations awaiting payment"
              }
              description={
                checkoutContext
                  ? "There are no other pending-payment appointments on your account. If you cancelled checkout, the hold may have expired or been released."
                  : "There are no pending-payment appointments on your account. If you cancelled checkout, a previous hold may have expired or been released."
              }
              action={
                <Link
                  href="/appointments"
                  prefetch={false}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-xl px-4 text-sm font-semibold"
                  )}
                >
                  <CalendarDays aria-hidden="true" className="size-4" />
                  View my appointments
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                {otherPendingAppointments.map((appointment) => (
                  <PaymentAppointmentCard
                    key={appointment._id}
                    appointment={appointment}
                  />
                ))}
              </div>
              {pendingTotal > PENDING_APPOINTMENTS_LIMIT ? (
                <p className="mt-4 text-xs text-muted-foreground">
                  There are {pendingTotal} pending reservations in total.{" "}
                  <Link
                    href="/appointments?tab=pending"
                    prefetch={false}
                    className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    View all pending reservations
                  </Link>
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-border/70 pt-6">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => {
            void handleRefresh();
          }}
          disabled={isManualRefreshing}
          className="h-10 rounded-xl bg-white px-4 text-sm font-semibold"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn(
              "size-4",
              isManualRefreshing && "animate-spin"
            )}
          />
          {isManualRefreshing ? "Refreshing status..." : "Refresh status"}
        </Button>
        <Link
          href="/appointments"
          prefetch={false}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
          )}
        >
          <CalendarDays aria-hidden="true" className="size-4" />
          My appointments
        </Link>
        <Link
          href="/payments"
          prefetch={false}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
          )}
        >
          <ReceiptText aria-hidden="true" className="size-4" />
          Payment history
        </Link>
        <Link
          href="/doctors"
          prefetch={false}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
          )}
        >
          <Stethoscope aria-hidden="true" className="size-4" />
          Find a doctor
        </Link>
      </div>
    </div>
  );
}

export function PaymentCancel() {
  return (
    <RoleGate
      allowedRole="USER"
      loadingLabel="Checking payment access..."
    >
      <PaymentCancelContent />
    </RoleGate>
  );
}
