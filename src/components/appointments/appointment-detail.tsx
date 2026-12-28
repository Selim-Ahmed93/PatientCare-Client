"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  CalendarX2,
  ChevronRight,
  Clock,
  FileText,
  Info,
  MapPin,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  Stethoscope,
  UserRound,
  Video,
} from "lucide-react";

import { AppointmentCancellation } from "@/components/appointments/appointment-cancellation";
import { AppointmentStatusBadge } from "@/components/appointments/appointment-status-badge";
import { HoldExpiryDisplay } from "@/components/appointments/hold-expiry";
import { RoleGate } from "@/components/auth/role-gate";
import { CheckoutButton } from "@/components/payments/checkout-button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppointmentDetail } from "@/hooks/use-appointments";
import { useDoctorDetail } from "@/hooks/use-doctor-detail";
import { useNow } from "@/hooks/use-now";
import { ApiError } from "@/lib/api-client";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
  getHoldExpiryMs,
  isAppointmentCancellable,
  normalizeAppointmentStatus,
} from "@/lib/appointment-format";
import {
  formatConsultationMode,
  formatCurrency,
  formatLocation,
} from "@/lib/format";
import { cn } from "@/lib/utils";

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

const BREADCRUMB_LINK_CLASS =
  "rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function DetailRow({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="mt-1.5 text-sm text-foreground">{children}</dd>
    </div>
  );
}

function AppointmentDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading appointment details...</span>
      <div aria-hidden="true">
        <div className="mb-6 flex items-center gap-2">
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="size-3 rounded-full" />
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="size-3 rounded-full" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Skeleton className="h-4 w-36" />
            <Skeleton className="mt-3 h-8 w-64 max-w-full" />
            <Skeleton className="mt-3 h-4 w-96 max-w-full" />
          </div>
          <Skeleton className="h-7 w-32 rounded-full" />
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-8">
            <Skeleton className="h-6 w-48" />
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-5 w-40 max-w-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-3xl bg-accent" />
            <Skeleton className="h-32 w-full rounded-3xl bg-accent" />
          </div>
        </div>
      </div>
    </div>
  );
}

function AppointmentDetailContent({
  appointmentId,
}: {
  appointmentId: string;
}) {
  const searchParams = useSearchParams();
  const checkoutFailed = searchParams.get("checkout") === "failed";
  const isValidId = OBJECT_ID_PATTERN.test(appointmentId);
  const detailQuery = useAppointmentDetail(isValidId ? appointmentId : "");
  const appointment = detailQuery.data;
  const isPendingStatus =
    normalizeAppointmentStatus(appointment?.status) ===
    "PENDING_PAYMENT";
  const now = useNow(isPendingStatus ? 1000 : 60_000);
  const doctorId = appointment?.doctorId ?? "";
  const doctorQuery = useDoctorDetail(doctorId);

  if (!isValidId) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Invalid appointment link"
        description="This appointment link does not contain a valid appointment ID."
        action={
          <Link
            href="/appointments"
            prefetch={false}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 rounded-xl px-4 text-sm font-semibold"
            )}
          >
            Back to my appointments
          </Link>
        }
      />
    );
  }

  if (detailQuery.isPending) {
    return <AppointmentDetailSkeleton />;
  }

  if (detailQuery.isError) {
    const status =
      detailQuery.error instanceof ApiError
        ? detailQuery.error.status
        : 0;

    if (status === 403) {
      return (
        <EmptyState
          icon={ShieldAlert}
          title="You don't have access to this appointment"
          description="This appointment belongs to another patient account. Only the patient who booked it can view it here."
          action={
            <Link
              href="/appointments"
              prefetch={false}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-xl px-4 text-sm font-semibold"
              )}
            >
              Back to my appointments
            </Link>
          }
        />
      );
    }

    if (status === 404) {
      return (
        <EmptyState
          icon={CalendarX2}
          title="Appointment not found"
          description="This appointment does not exist or is no longer available."
          action={
            <Link
              href="/appointments"
              prefetch={false}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-xl px-4 text-sm font-semibold"
              )}
            >
              Back to my appointments
            </Link>
          }
        />
      );
    }

    return (
      <ErrorState
        title="We couldn't load this appointment"
        description={detailQuery.error.message}
        onRetry={() => {
          void detailQuery.refetch();
        }}
        isRetrying={detailQuery.isFetching}
      />
    );
  }

  if (!appointment) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="Appointment not found"
        description="This appointment does not exist or is no longer available."
      />
    );
  }

  const doctor = doctorQuery.data;
  const doctorName = doctor?.name?.trim();
  const doctorSubtitle = [
    doctor?.professionalTitle,
    doctor?.specialization,
  ]
    .filter(Boolean)
    .join(" · ");
  const doctorLocation = doctor
    ? formatLocation(doctor.location)
    : "";
  const normalizedStatus = normalizeAppointmentStatus(
    appointment.status
  );
  const isPendingPayment = normalizedStatus === "PENDING_PAYMENT";
  const expiryMs = getHoldExpiryMs(appointment.holdExpiresAt);
  const holdIsExpired =
    isPendingPayment &&
    (expiryMs === null || expiryMs <= now);
  const canCancel = isAppointmentCancellable(appointment, now);
  const isInPerson =
    (appointment.consultationMode ?? "").toUpperCase() ===
    "IN_PERSON";
  const ModeIcon = isInPerson ? MapPin : Video;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <li className="shrink-0">
            <Link href="/" className={BREADCRUMB_LINK_CLASS}>
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="shrink-0">
            <ChevronRight className="size-3.5" />
          </li>
          <li className="shrink-0">
            <Link
              href="/appointments"
              className={BREADCRUMB_LINK_CLASS}
            >
              My Appointments
            </Link>
          </li>
          <li aria-hidden="true" className="shrink-0">
            <ChevronRight className="size-3.5" />
          </li>
          <li className="min-w-0">
            <span
              aria-current="page"
              className="block truncate text-foreground"
            >
              Appointment details
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Patient appointment
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Appointment details
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Review the reserved slot, current appointment status, and
            hold expiry. Cancellation is available only while a
            pending-payment hold is active.
          </p>
        </div>
        <AppointmentStatusBadge
          status={appointment.status}
          className="w-fit px-3 py-1 text-xs"
        />
      </div>

      {isPendingPayment ? (
        <div
          className={cn(
            "mt-6 flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-sm leading-6",
            holdIsExpired
              ? "border-border bg-muted/70 text-muted-foreground"
              : "border-amber-200 bg-amber-50/80 text-amber-900"
          )}
        >
          <Info
            aria-hidden="true"
            className="mt-1 size-4 shrink-0"
          />
          <p>
            {holdIsExpired ? (
              <>
                The payment hold for this reservation has expired.
                The status below is the latest status reported by the
                backend; it will change to Expired after the backend
                expiration process completes.
              </>
            ) : (
              <>
                This reservation is awaiting payment. The slot is held
                temporarily until the hold expires. Continue to secure
                Stripe Checkout before the hold expires; your appointment
                is confirmed only after the Backend verifies Stripe&apos;s
                payment webhook.
              </>
            )}
          </p>
        </div>
      ) : null}

      {checkoutFailed && isPendingPayment ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3.5 text-sm leading-6 text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-1 size-4 shrink-0"
          />
          <p>
            {holdIsExpired
              ? "Secure checkout couldn't be started automatically, and the payment hold has now expired. Refresh to check the latest Backend status."
              : "Your slot is reserved, but secure checkout couldn't be started automatically. Select Pay now to try again before the hold expires."}
          </p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="appointment-summary-heading"
          className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-8"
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
                id="appointment-summary-heading"
                className="font-heading text-xl font-bold tracking-tight text-foreground"
              >
                Reservation summary
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Details captured from the appointment record.
              </p>
            </div>
          </div>

          <dl className="mt-6 grid gap-5 rounded-2xl border border-border/70 bg-background/70 p-4 sm:grid-cols-2 sm:p-5">
            <DetailRow
              label="Doctor"
              icon={<Stethoscope aria-hidden="true" className="size-3.5" />}
            >
              {doctorQuery.isLoading ? (
                <span className="block space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-48" />
                </span>
              ) : doctor ? (
                <>
                  {doctorName ? (
                    <Link
                      href={`/doctors/${encodeURIComponent(
                        appointment.doctorId
                      )}`}
                      prefetch={false}
                      className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {doctorName}
                    </Link>
                  ) : (
                    <span className="font-semibold text-foreground">
                      Doctor profile
                    </span>
                  )}
                  {doctorSubtitle ? (
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                      {doctorSubtitle}
                    </span>
                  ) : null}
                  {doctor.clinicName || doctorLocation ? (
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                      {[doctor.clinicName, doctorLocation]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  ) : null}
                </>
              ) : (
                <>
                  <span className="font-semibold text-foreground">
                    Doctor details unavailable
                  </span>
                  <span className="mt-1 block break-all text-xs text-muted-foreground">
                    Doctor ID: {appointment.doctorId}
                  </span>
                </>
              )}
            </DetailRow>

            <DetailRow
              label="Patient"
              icon={<UserRound aria-hidden="true" className="size-3.5" />}
            >
              {appointment.patientId ? (
                <span className="break-all text-xs text-muted-foreground">
                  {appointment.patientId}
                </span>
              ) : (
                "Patient account"
              )}
            </DetailRow>

            <DetailRow
              label="Date"
              icon={<CalendarClock aria-hidden="true" className="size-3.5" />}
            >
              <span className="font-semibold">
                {formatAppointmentDate(
                  appointment.startAt,
                  appointment.timeZone
                )}
              </span>
            </DetailRow>

            <DetailRow
              label="Time"
              icon={<Clock aria-hidden="true" className="size-3.5" />}
            >
              <span className="font-semibold">
                {formatAppointmentTimeRange(
                  appointment.startAt,
                  appointment.endAt,
                  appointment.timeZone
                )}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {appointment.timeZone}
              </span>
            </DetailRow>

            <DetailRow
              label="Consultation mode"
              icon={<ModeIcon aria-hidden="true" className="size-3.5" />}
            >
              <span className="font-semibold">
                {formatConsultationMode(
                  appointment.consultationMode
                )}
              </span>
            </DetailRow>

            <DetailRow
              label="Consultation fee"
              icon={<ReceiptText aria-hidden="true" className="size-3.5" />}
            >
              <span className="font-heading text-base font-bold">
                {formatCurrency(appointment.consultationFee)}
              </span>
            </DetailRow>

            <DetailRow
              label="Hold expiry"
              icon={<Clock aria-hidden="true" className="size-3.5" />}
            >
              {appointment.holdExpiresAt ? (
                <HoldExpiryDisplay
                  holdExpiresAt={appointment.holdExpiresAt}
                  timeZone={appointment.timeZone}
                  status={appointment.status}
                />
              ) : (
                <span className="text-muted-foreground">
                  No hold expiry reported
                </span>
              )}
            </DetailRow>

            {appointment.slotId ? (
              <DetailRow
                label="Slot ID"
                icon={
                  <CalendarClock
                    aria-hidden="true"
                    className="size-3.5"
                  />
                }
              >
                <span className="break-all font-mono text-xs text-muted-foreground">
                  {appointment.slotId}
                </span>
              </DetailRow>
            ) : null}

            <DetailRow
              label="Appointment ID"
              icon={<FileText aria-hidden="true" className="size-3.5" />}
            >
              <span className="break-all font-mono text-xs text-muted-foreground">
                {appointment._id}
              </span>
            </DetailRow>

            {appointment.cancellationReason ? (
              <div className="sm:col-span-2">
                <DetailRow
                  label="Cancellation reason"
                  icon={
                    <AlertCircle
                      aria-hidden="true"
                      className="size-3.5"
                    />
                  }
                >
                  <span className="whitespace-pre-wrap">
                    {appointment.cancellationReason}
                  </span>
                </DetailRow>
              </div>
            ) : null}
          </dl>
        </section>

        <aside className="space-y-5">
          <Card className="rounded-3xl border border-border/70 bg-card py-0 shadow-xs ring-0">
            <CardContent className="p-5">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Current status
              </h2>
              <div className="mt-3">
                <AppointmentStatusBadge
                  status={appointment.status}
                  className="px-3 py-1 text-xs"
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {isPendingPayment
                  ? holdIsExpired
                    ? "This pending reservation cannot be cancelled because its hold has expired. The appointment will show Expired once the backend expiration process updates it."
                    : "The slot is temporarily reserved while awaiting payment. Complete secure checkout before the hold expires; payment is confirmed only after the Backend verifies Stripe's webhook. You can cancel before the hold expires."
                  : normalizedStatus === "CONFIRMED"
                    ? "This appointment is confirmed. Cancellation is not available for confirmed appointments in this interface."
                    : normalizedStatus === "CANCELLED"
                      ? "This appointment was cancelled and its reserved slot was released."
                      : normalizedStatus === "EXPIRED"
                        ? "The payment hold expired before payment completion."
                        : normalizedStatus === "COMPLETED"
                          ? "This appointment is complete."
                          : "This appointment is in progress."}
              </p>

              {isPendingPayment ? (
                <div className="mt-4 rounded-2xl border border-border/70 bg-background/70 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Hold expiry
                  </p>
                  <div className="mt-1 text-sm">
                    <HoldExpiryDisplay
                      holdExpiresAt={appointment.holdExpiresAt}
                      timeZone={appointment.timeZone}
                      status={appointment.status}
                    />
                  </div>
                </div>
              ) : null}

              {isPendingPayment && !holdIsExpired ? (
                <div className="mt-4">
                  <CheckoutButton
                    appointmentId={appointment._id}
                    label="Pay now"
                    buttonClassName="h-10"
                  />
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    You&apos;ll be redirected to Stripe&apos;s secure
                    checkout. Payment confirmation is processed by the
                    Backend after Stripe sends a verified webhook.
                  </p>
                </div>
              ) : null}

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  void detailQuery.refetch();
                }}
                disabled={detailQuery.isFetching}
                className="mt-4 h-10 w-full rounded-xl bg-white text-sm font-semibold"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={cn(
                    "size-4",
                    detailQuery.isFetching && "animate-spin"
                  )}
                />
                {detailQuery.isFetching
                  ? "Refreshing status..."
                  : "Refresh status"}
              </Button>
            </CardContent>
          </Card>

          {canCancel ? (
            <Card className="rounded-3xl border border-border/70 bg-card py-0 shadow-xs ring-0">
              <CardContent className="p-5">
                <AppointmentCancellation appointment={appointment} />
              </CardContent>
            </Card>
          ) : isPendingPayment && holdIsExpired ? (
            <Card className="rounded-3xl border border-border/70 bg-card py-0 shadow-xs ring-0">
              <CardContent className="p-5">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Cancellation unavailable
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  The hold for this pending appointment has expired, so
                  cancellation is disabled. Use Refresh status to check
                  the latest backend status.
                </p>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export function AppointmentDetail() {
  const params = useParams<{ appointmentId: string }>();
  const rawId = params?.appointmentId;
  const appointmentId =
    typeof rawId === "string" ? rawId.trim() : "";

  return (
    <RoleGate
      allowedRole="USER"
      loadingLabel="Checking appointment access..."
    >
      <AppointmentDetailContent appointmentId={appointmentId} />
    </RoleGate>
  );
}
