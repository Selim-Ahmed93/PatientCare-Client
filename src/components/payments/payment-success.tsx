"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  AlertCircle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  LoaderCircle,
  MapPin,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Stethoscope,
  Video,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { AppointmentStatusBadge } from "@/components/appointments/appointment-status-badge";
import { HoldExpiryDisplay } from "@/components/appointments/hold-expiry";
import { RoleGate } from "@/components/auth/role-gate";
import { PaymentCard } from "@/components/payments/payment-card";
import { PaymentQueryError } from "@/components/payments/payment-query-error";
import { EmptyState } from "@/components/shared/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppointmentDetail } from "@/hooks/use-appointments";
import { useCheckoutContext } from "@/hooks/use-checkout-context";
import { useDoctorDetail } from "@/hooks/use-doctor-detail";
import { useMyPayments } from "@/hooks/use-payments";
import {
  formatAppointmentDate,
  formatAppointmentStatus,
  formatAppointmentTimeRange,
  normalizeAppointmentStatus,
} from "@/lib/appointment-format";
import {
  formatConsultationMode,
  formatCurrency,
} from "@/lib/format";
import { getPaymentQueryErrorMessage } from "@/lib/payment-error";
import { normalizePaymentStatus } from "@/lib/payment-format";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types/appointment";
import type { Payment } from "@/types/payment";

const PAYMENTS_LOOKUP_LIMIT = 50;
const STATUS_POLL_INTERVAL_MS = 4_000;
const APPOINTMENT_POLL_INTERVAL_MS = 4_000;

type PaymentOutcome =
  | "confirmed"
  | "paid-review"
  | "pending"
  | "failed"
  | "refunded"
  | "unknown";

interface OutcomePresentation {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  spin?: boolean;
  containerClassName: string;
  iconClassName: string;
  eyebrowClassName: string;
}

function getPaymentOutcome(
  payment: Payment,
  appointment: Appointment | null,
  appointmentPending: boolean,
  appointmentFailed: boolean
): PaymentOutcome {
  const status = normalizePaymentStatus(payment.status);

  if (status === "PAID") {
    if (appointmentPending || appointmentFailed || !appointment) {
      return "paid-review";
    }

    const appointmentStatus = normalizeAppointmentStatus(appointment.status);

    if (
      appointmentStatus === "CONFIRMED" ||
      appointmentStatus === "IN_PROGRESS" ||
      appointmentStatus === "COMPLETED"
    ) {
      return "confirmed";
    }

    return "paid-review";
  }

  if (status === "PENDING") {
    return "pending";
  }

  if (status === "FAILED") {
    return "failed";
  }

  if (status === "REFUNDED") {
    return "refunded";
  }

  return "unknown";
}

function getOutcomePresentation(
  outcome: PaymentOutcome,
  appointment: Appointment | null,
  appointmentPending: boolean,
  appointmentFailed: boolean
): OutcomePresentation {
  if (outcome === "confirmed") {
    const appointmentStatus =
      formatAppointmentStatus(appointment?.status).toLowerCase();

    return {
      eyebrow: "Verified by Backend",
      title: "Payment confirmed",
      description: `The Backend has verified your Stripe payment and your appointment is ${appointmentStatus}.`,
      icon: CheckCircle2,
      containerClassName: "border-emerald-200 bg-emerald-50/80",
      iconClassName: "border-emerald-200 bg-emerald-100 text-emerald-700",
      eyebrowClassName: "text-emerald-700",
    };
  }

  if (outcome === "paid-review") {
    const description = appointmentPending
      ? "The Backend reports this payment as paid. Checking your appointment confirmation status..."
      : appointmentFailed
        ? "The Backend reports this payment as paid, but appointment details could not be loaded right now. Check My Appointments for the latest status."
        : "The Backend reports this payment as paid, but the appointment is not confirmed. If the booking hold expired before verification, the payment may need review by the care team.";

    return {
      eyebrow: "Backend payment record",
      title: "Payment received — appointment confirmation pending",
      description,
      icon: appointmentPending ? LoaderCircle : AlertCircle,
      spin: appointmentPending,
      containerClassName: "border-amber-200 bg-amber-50/80",
      iconClassName: "border-amber-200 bg-amber-100 text-amber-700",
      eyebrowClassName: "text-amber-700",
    };
  }

  if (outcome === "pending") {
    return {
      eyebrow: "Awaiting webhook verification",
      title: "Payment verification pending",
      description:
        "Stripe returned a checkout session reference, but this page does not treat the redirect as proof of payment. Confirmation is processed securely by the Backend after it verifies the Stripe webhook event. This page refreshes automatically.",
      icon: LoaderCircle,
      spin: true,
      containerClassName: "border-amber-200 bg-amber-50/80",
      iconClassName: "border-amber-200 bg-amber-100 text-amber-700",
      eyebrowClassName: "text-amber-700",
    };
  }

  if (outcome === "failed") {
    return {
      eyebrow: "Backend payment record",
      title: "Payment not completed",
      description:
        "The Backend reports this payment attempt as failed. You can return to the appointment and try payment again if the reservation hold is still active.",
      icon: XCircle,
      containerClassName: "border-destructive/25 bg-destructive/5",
      iconClassName: "border-destructive/20 bg-white text-destructive",
      eyebrowClassName: "text-destructive",
    };
  }

  if (outcome === "refunded") {
    return {
      eyebrow: "Backend payment record",
      title: "Payment refunded",
      description: "The Backend reports this payment was refunded.",
      icon: RotateCcw,
      containerClassName: "border-sky-200 bg-sky-50/80",
      iconClassName: "border-sky-200 bg-sky-100 text-sky-700",
      eyebrowClassName: "text-sky-700",
    };
  }

  return {
    eyebrow: "Backend payment record",
    title: "Payment status unavailable",
    description:
      "The Backend returned a payment status that this page does not recognize.",
    icon: Info,
    containerClassName: "border-border bg-muted/50",
    iconClassName: "border-border bg-white text-primary",
    eyebrowClassName: "text-primary",
  };
}

function OutcomeBanner({
  presentation,
}: {
  presentation: OutcomePresentation;
}) {
  const Icon = presentation.icon;

  return (
    <section
      aria-live="polite"
      className={cn(
        "mt-6 flex items-start gap-3 rounded-3xl border px-5 py-4 sm:px-6 sm:py-5",
        presentation.containerClassName
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-2xl border",
          presentation.iconClassName
        )}
      >
        <Icon
          className={cn("size-5", presentation.spin && "animate-spin")}
        />
      </span>
      <div className="min-w-0">
        <p
          className={cn(
            "text-xs font-semibold uppercase tracking-wide",
            presentation.eyebrowClassName
          )}
        >
          {presentation.eyebrow}
        </p>
        <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-foreground">
          {presentation.title}
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-6 text-muted-foreground">
          {presentation.description}
        </p>
      </div>
    </section>
  );
}

function PaymentSuccessSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Checking your payment status...</span>
      <div aria-hidden="true">
        <div className="mt-6 rounded-3xl border border-border/70 bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Skeleton className="size-11 shrink-0 rounded-2xl bg-accent" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-6 w-56 max-w-full" />
              <Skeleton className="h-4 w-full max-w-xl" />
            </div>
          </div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-3xl bg-card" />
          <Skeleton className="h-80 w-full rounded-3xl bg-card" />
        </div>
      </div>
    </div>
  );
}

function AppointmentSummarySkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mt-5 space-y-3 rounded-2xl border border-border/70 bg-background/70 p-4"
    >
      <span className="sr-only">Loading appointment details...</span>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-56 max-w-full" />
      <Skeleton className="h-4 w-48 max-w-full" />
    </div>
  );
}

function AppointmentPanel({
  appointmentId,
  appointmentQuery,
}: {
  appointmentId: string;
  appointmentQuery: UseQueryResult<Appointment, Error>;
}) {
  const appointment = appointmentQuery.data ?? null;
  const doctorQuery = useDoctorDetail(appointment?.doctorId ?? "");
  const doctor = doctorQuery.data;
  const doctorName = doctor?.name?.trim();
  const doctorSummary = [
    doctor?.professionalTitle,
    doctor?.specialization,
    doctor?.department?.name,
  ]
    .filter(Boolean)
    .join(" · ");
  const isInPerson =
    (appointment?.consultationMode ?? "").toUpperCase() === "IN_PERSON";
  const ModeIcon = isInPerson ? MapPin : Video;
  const appointmentHref = `/appointments/${encodeURIComponent(
    appointmentId
  )}`;

  return (
    <section
      aria-labelledby="success-appointment-heading"
      className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
        >
          <CalendarClock className="size-5" />
        </span>
        <div>
          <h2
            id="success-appointment-heading"
            className="font-heading text-xl font-bold tracking-tight text-foreground"
          >
            Appointment
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Current appointment details reported by the Backend.
          </p>
        </div>
      </div>

      {!appointmentId ? (
        <p className="mt-5 text-sm leading-6 text-muted-foreground">
          Appointment details are not available right now.
        </p>
      ) : appointmentQuery.isPending ? (
        <AppointmentSummarySkeleton />
      ) : appointmentQuery.isError ? (
        <div className="mt-5 rounded-2xl border border-border/70 bg-background/70 p-4 text-sm leading-6 text-muted-foreground">
          <p className="font-medium text-foreground">
            Appointment details could not be loaded.
          </p>
          <p className="mt-1 text-xs">
            {getPaymentQueryErrorMessage(
              appointmentQuery.error,
              "Open the appointment page for the latest Backend status."
            )}
          </p>
          <Link
            href={appointmentHref}
            prefetch={false}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-3 h-9 rounded-lg bg-white px-3.5 text-sm font-semibold"
            )}
          >
            View appointment
          </Link>
        </div>
      ) : appointment ? (
        <>
          <dl className="mt-5 grid gap-4 rounded-2xl border border-border/70 bg-background/70 p-4 text-sm sm:grid-cols-2 sm:p-5">
            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Stethoscope aria-hidden="true" className="size-3.5" />
                Doctor
              </dt>
              <dd className="mt-1">
                {doctorQuery.isPending ? (
                  <span className="block space-y-2">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-44" />
                  </span>
                ) : doctorName ? (
                  <>
                    <span className="block font-semibold text-foreground">
                      {doctorName}
                    </span>
                    {doctorSummary ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {doctorSummary}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-muted-foreground">
                    Doctor details unavailable
                  </span>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Appointment status
              </dt>
              <dd className="mt-1">
                <AppointmentStatusBadge
                  status={appointment.status}
                  className="px-2.5 py-0.5 text-xs"
                />
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <CalendarClock aria-hidden="true" className="size-3.5" />
                Date
              </dt>
              <dd className="mt-1 font-semibold text-foreground">
                {formatAppointmentDate(
                  appointment.startAt,
                  appointment.timeZone
                )}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Clock aria-hidden="true" className="size-3.5" />
                Time
              </dt>
              <dd className="mt-1 font-semibold text-foreground">
                {formatAppointmentTimeRange(
                  appointment.startAt,
                  appointment.endAt,
                  appointment.timeZone
                )}
              </dd>
              <dd className="mt-0.5 text-xs text-muted-foreground">
                {appointment.timeZone}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <ModeIcon aria-hidden="true" className="size-3.5" />
                Consultation mode
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {formatConsultationMode(appointment.consultationMode)}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <ReceiptText aria-hidden="true" className="size-3.5" />
                Consultation fee
              </dt>
              <dd className="mt-1 font-heading text-base font-bold text-foreground">
                {formatCurrency(appointment.consultationFee)}
              </dd>
            </div>

            {appointment.holdExpiresAt ? (
              <div className="sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <Clock aria-hidden="true" className="size-3.5" />
                  Hold expiry
                </dt>
                <dd className="mt-1">
                  <HoldExpiryDisplay
                    holdExpiresAt={appointment.holdExpiresAt}
                    timeZone={appointment.timeZone}
                    status={appointment.status}
                  />
                </dd>
              </div>
            ) : null}

            <div className="sm:col-span-2">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Appointment ID
              </dt>
              <dd className="mt-1 break-all font-mono text-xs text-muted-foreground">
                {appointment._id}
              </dd>
            </div>
          </dl>

          <Link
            href={appointmentHref}
            prefetch={false}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-4 h-10 rounded-xl bg-white px-4 text-sm font-semibold"
            )}
          >
            View appointment
          </Link>
        </>
      ) : (
        <p className="mt-5 text-sm leading-6 text-muted-foreground">
          Appointment details are not available right now.
        </p>
      )}
    </section>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";
  const checkoutContext = useCheckoutContext();
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const paymentsQuery = useMyPayments(
    { page: 1, limit: PAYMENTS_LOOKUP_LIMIT },
    {
      refetchInterval: (query) => {
        const data = query.state.data;

        if (!data) {
          return false;
        }

        const trackedPayment = checkoutContext
          ? data.payments.find(
              (item) => item._id === checkoutContext.paymentId
            )
          : data.payments[0];

        if (!trackedPayment) {
          return false;
        }

        return normalizePaymentStatus(trackedPayment.status) === "PENDING"
          ? STATUS_POLL_INTERVAL_MS
          : false;
      },
    }
  );

  const payments = paymentsQuery.data?.payments ?? [];
  const contextPayment = checkoutContext
    ? (payments.find(
        (item) => item._id === checkoutContext.paymentId
      ) ?? null)
    : null;
  const latestPayment = payments[0] ?? null;
  const payment = checkoutContext ? contextPayment : latestPayment;
  const isFallbackPayment = !checkoutContext && Boolean(latestPayment);
  const appointmentId =
    payment?.appointmentId ?? checkoutContext?.appointmentId ?? "";

  const appointmentQuery = useAppointmentDetail(
    appointmentId,
    APPOINTMENT_POLL_INTERVAL_MS
  );
  const appointment = appointmentQuery.data ?? null;
  const appointmentPending =
    Boolean(appointmentId) && appointmentQuery.isPending;
  const appointmentFailed =
    Boolean(appointmentId) && appointmentQuery.isError;

  const outcome = payment
    ? getPaymentOutcome(
        payment,
        appointment,
        appointmentPending,
        appointmentFailed
      )
    : null;
  const presentation = outcome
    ? getOutcomePresentation(
        outcome,
        appointment,
        appointmentPending,
        appointmentFailed
      )
    : null;

  const hasLoadedPayments = Boolean(paymentsQuery.data);
  const paymentsError = paymentsQuery.isError && !hasLoadedPayments;
  const isMissingCheckoutPayment = Boolean(checkoutContext) && !payment;

  const handleRefresh = async () => {
    if (isManualRefreshing) {
      return;
    }

    setIsManualRefreshing(true);

    try {
      await Promise.all([
        paymentsQuery.refetch(),
        appointmentId
          ? appointmentQuery.refetch()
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
          Payment verification
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Payment status
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Payment confirmation is processed securely by the Backend after
          Stripe sends a verified webhook event. Visiting this page never
          marks a payment as successful.
        </p>
      </div>

      {sessionId ? (
        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-border/70 bg-card px-3.5 py-3 text-xs leading-5 text-muted-foreground">
          <Info
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          Stripe returned a checkout session reference to this page. The
          reference is not used as proof of payment; the status below comes
          from your PatientCare payment record.
        </p>
      ) : null}

      {paymentsQuery.isPending ? (
        <PaymentSuccessSkeleton />
      ) : paymentsError ? (
        <div className="mt-6">
          <PaymentQueryError
            title="We couldn't check your payment status"
            error={paymentsQuery.error}
            onRetry={() => {
              void handleRefresh();
            }}
            isRetrying={isManualRefreshing}
            redirectTo="/payment/success"
          />
        </div>
      ) : !payment || !presentation ? (
        <div className="mt-6">
          <EmptyState
            icon={ReceiptText}
            title={
              isMissingCheckoutPayment
                ? "Payment record not found yet"
                : "No payment record found yet"
            }
            description={
              isMissingCheckoutPayment
                ? "We couldn't find the payment record for this checkout attempt in your Backend payment history yet. If you just completed Stripe Checkout, the record or its confirmation may still be processing. Refresh to check again. This page never treats a browser redirect as proof of payment."
                : "We could not find a payment record on your account yet. If you just completed Stripe Checkout, confirmation may still be processing. This page never treats a browser redirect as proof of payment."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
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
                  {isManualRefreshing
                    ? "Refreshing status..."
                    : "Refresh status"}
                </Button>
                {appointmentId ? (
                  <Link
                    href={`/appointments/${encodeURIComponent(
                      appointmentId
                    )}`}
                    prefetch={false}
                    className={cn(
                      buttonVariants({
                        variant: "outline",
                        size: "lg",
                      }),
                      "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
                    )}
                  >
                    View appointment
                  </Link>
                ) : null}
                <Link
                  href="/payments"
                  prefetch={false}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
                  )}
                >
                  Payment history
                </Link>
              </div>
            }
          />
        </div>
      ) : (
        <>
          {isFallbackPayment ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-border/70 bg-card px-4 py-3.5 text-xs leading-5 text-muted-foreground">
              <Info
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-primary"
              />
              <p>
                No checkout attempt started in this browser could be matched
                to this page, so the status below reflects your most recent
                payment record from the Backend.
              </p>
            </div>
          ) : null}

          <OutcomeBanner presentation={presentation} />

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <AppointmentPanel
              appointmentId={appointmentId}
              appointmentQuery={appointmentQuery}
            />

            <div>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-heading text-base font-semibold text-foreground">
                    Payment record
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isFallbackPayment
                      ? "Most recent payment record on your account."
                      : "Backend record for this checkout attempt."}
                  </p>
                </div>
                <Link
                  href="/payments"
                  prefetch={false}
                  className="shrink-0 text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Payment history
                </Link>
              </div>
              <PaymentCard payment={payment} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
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
              {isManualRefreshing
                ? "Refreshing status..."
                : "Refresh status"}
            </Button>
            {appointmentId ? (
              <Link
                href={`/appointments/${encodeURIComponent(appointmentId)}`}
                prefetch={false}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
                )}
              >
                <CalendarDays aria-hidden="true" className="size-4" />
                View appointment
              </Link>
            ) : null}
            <Link
              href="/appointments"
              prefetch={false}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
              )}
            >
              My appointments
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export function PaymentSuccess() {
  return (
    <RoleGate
      allowedRole="USER"
      loadingLabel="Checking payment access..."
    >
      <PaymentSuccessContent />
    </RoleGate>
  );
}
