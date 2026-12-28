"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  LoaderCircle,
  LogIn,
  RotateCcw,
  SearchX,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";

import { BookingReviewPanel } from "@/components/appointments/booking-review-panel";
import { DoctorSlotCard } from "@/components/doctors/doctor-slot-card";
import { DoctorSlotsSkeleton } from "@/components/doctors/doctor-slots-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateAppointment } from "@/hooks/use-appointments";
import { useDoctorSlots } from "@/hooks/use-doctor-slots";
import { useCreateCheckoutSession } from "@/hooks/use-payments";
import { ApiError } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { isAccountActive } from "@/lib/auth-display";
import { buildAuthHref } from "@/lib/auth-redirect";
import { formatSlotDate, groupSlotsByDate } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type { DoctorDetail } from "@/types/doctor";
import type {
  DoctorSlot,
  SlotConsultationModeFilter,
} from "@/types/slot";

const SLOT_MODE_FILTER_OPTIONS: Array<{
  value: SlotConsultationModeFilter;
  label: string;
}> = [
  { value: "ALL", label: "All consultation modes" },
  { value: "ONLINE", label: "Online consultation" },
  { value: "IN_PERSON", label: "In-person visit" },
];

function isSlotModeFilter(
  value: unknown
): value is SlotConsultationModeFilter {
  return (
    value === "ALL" ||
    value === "ONLINE" ||
    value === "IN_PERSON"
  );
}

interface DoctorAvailabilityProps {
  doctorId: string;
  doctor?: DoctorDetail;
}

export function DoctorAvailability({
  doctorId,
  doctor,
}: DoctorAvailabilityProps) {
  const dateInputId = useId();
  const modeSelectId = useId();
  const headingId = useId();

  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: sessionPending } =
    authClient.useSession();
  const createAppointmentMutation = useCreateAppointment();
  const checkoutMutation = useCreateCheckoutSession();
  const isBookingInProgress =
    createAppointmentMutation.isPending || checkoutMutation.isPending;

  const bookingPanelRef = useRef<HTMLDivElement>(null);
  const previousSelectedSlotIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  const [dateFilter, setDateFilter] = useState("");
  const [modeFilter, setModeFilter] =
    useState<SlotConsultationModeFilter>("ALL");
  const [slotSelection, setSlotSelection] = useState<{
    slot: DoctorSlot;
    userId: string;
  } | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(
    null
  );
  const [showSignInLink, setShowSignInLink] = useState(false);
  const [bookingNotice, setBookingNotice] = useState<string | null>(
    null
  );

  const user = session?.user ?? null;
  const normalizedRole = (user?.role ?? "").trim().toUpperCase();
  const isPatient = Boolean(
    user && isAccountActive(user) && normalizedRole === "USER"
  );
  const canSelectSlots = !sessionPending && isPatient;
  const selectedSlot =
    slotSelection &&
    isPatient &&
    user &&
    slotSelection.userId === user.id
      ? slotSelection.slot
      : null;
  const doctorPagePath = pathname || `/doctors/${doctorId}`;
  const loginHref = buildAuthHref("/login", doctorPagePath);
  const registerHref = buildAuthHref("/register", doctorPagePath);

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useDoctorSlots(doctorId, {
    date: dateFilter,
    consultationMode: modeFilter,
  });

  const hasFilters =
    dateFilter !== "" || modeFilter !== "ALL";

  const slots = useMemo(
    () => data?.pages.flatMap((page) => page.slots) ?? [],
    [data]
  );
  const slotGroups = useMemo(
    () => groupSlotsByDate(slots),
    [slots]
  );

  const total = data?.pages[0]?.pagination.total ?? slots.length;
  const remaining = Math.max(total - slots.length, 0);
  const hasLoadedData = Boolean(data);

  useEffect(() => {
    const currentId = selectedSlot?._id ?? null;
    const previousId = previousSelectedSlotIdRef.current;
    previousSelectedSlotIdRef.current = currentId;

    if (currentId && currentId !== previousId) {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      bookingPanelRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
    }
  }, [selectedSlot]);

  const resetBookingState = () => {
    setSlotSelection(null);
    setBookingError(null);
    setShowSignInLink(false);
  };

  const handleDateChange = (value: string) => {
    setDateFilter(value);
    setBookingNotice(null);
    resetBookingState();
  };

  const handleModeChange = (value: unknown) => {
    if (isSlotModeFilter(value)) {
      setModeFilter(value);
      setBookingNotice(null);
      resetBookingState();
    }
  };

  const clearFilters = () => {
    setDateFilter("");
    setModeFilter("ALL");
    setBookingNotice(null);
    resetBookingState();
  };

  const handleSelectSlot = (slot: DoctorSlot) => {
    if (!canSelectSlots || !user || isBookingInProgress) {
      return;
    }

    setBookingNotice(null);
    setBookingError(null);
    setShowSignInLink(false);
    setSlotSelection((current) =>
      current &&
      current.userId === user.id &&
      current.slot._id === slot._id
        ? null
        : { slot, userId: user.id }
    );
  };

  const handleClearSelection = () => {
    if (isBookingInProgress) {
      return;
    }

    resetBookingState();
  };

  const handleConfirmBooking = () => {
    if (
      !selectedSlot ||
      !canSelectSlots ||
      isBookingInProgress ||
      submittingRef.current
    ) {
      return;
    }

    submittingRef.current = true;
    setBookingError(null);
    setShowSignInLink(false);
    setBookingNotice(null);

    createAppointmentMutation.mutate(
      { slotId: selectedSlot._id },
      {
        onSuccess: (appointment) => {
          checkoutMutation.mutate(
            { appointmentId: appointment._id },
            {
              onSuccess: (session) => {
                submittingRef.current = false;
                setSlotSelection(null);
                window.location.assign(session.checkoutUrl);
              },
              onError: () => {
                submittingRef.current = false;
                setSlotSelection(null);
                setBookingError(null);
                setShowSignInLink(false);
                toast.error(
                  "Appointment reserved, but secure checkout couldn't be started. Use Pay now on the appointment page to try again."
                );
                router.push(
                  `/appointments/${encodeURIComponent(
                    appointment._id
                  )}?checkout=failed`
                );
              },
            }
          );
        },
        onError: (error) => {
          submittingRef.current = false;

          const status =
            error instanceof ApiError ? error.status : 0;
          const message =
            error instanceof ApiError && error.message
              ? error.message
              : "Unable to reserve this slot. Please try again.";

          if (status === 401) {
            setBookingError(
              "Your session has expired. Sign in again to continue booking this slot."
            );
            setShowSignInLink(true);
            return;
          }

          if (status === 404 || status === 409) {
            setBookingNotice(
              `${message} Available slots have been refreshed. Choose another slot.`
            );
            setSlotSelection(null);
            setBookingError(null);
            setShowSignInLink(false);
            return;
          }

          setBookingError(message);
        },
      }
    );
  };

  const bookingAccessMessage =
    !sessionPending && !isPatient
      ? !user
        ? "Sign in with a patient account to select a slot and book an appointment."
        : !isAccountActive(user)
          ? "Your account is inactive or suspended, so slot booking is unavailable."
          : normalizedRole === "OPERATOR"
            ? "Only patient accounts can book appointments. Operators can manage availability from Manage Slots."
            : "Administrator accounts cannot book patient appointments."
      : null;

  let resultSummary = "Loading available slots...";

  if (isError && !hasLoadedData) {
    resultSummary = "Available slots could not be loaded.";
  } else if (!isPending) {
    if (total === 0) {
      resultSummary = hasFilters
        ? "No available slots match the selected filters."
        : "No available slots right now.";
    } else {
      resultSummary = `Showing ${slots.length} of ${total} available ${
        total === 1 ? "slot" : "slots"
      }${hasFilters ? " matching your filters" : ""}.`;
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="mt-8 rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            <CalendarClock className="size-5" />
          </span>
          <div>
            <h2
              id={headingId}
              className="font-heading text-xl font-bold tracking-tight text-foreground"
            >
              Available appointments
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Future consultation slots currently open for this doctor.
              Each slot&apos;s time is shown in its own time zone.
            </p>
          </div>
        </div>

        {hasFilters ? (
          <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            Filters applied
          </span>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl border border-border/70 bg-background/70 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <div className="space-y-1.5">
          <label
            htmlFor={dateInputId}
            className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Slot date
          </label>
          <Input
            id={dateInputId}
            name="date"
            type="date"
            value={dateFilter}
            onChange={(event) =>
              handleDateChange(event.target.value)
            }
            className="h-11 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={modeSelectId}
            className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Consultation mode
          </label>
          <Select
            items={SLOT_MODE_FILTER_OPTIONS}
            value={modeFilter}
            onValueChange={handleModeChange}
          >
            <SelectTrigger
              id={modeSelectId}
              className="h-11! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-11!"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {SLOT_MODE_FILTER_OPTIONS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="h-11 w-full rounded-xl bg-white px-4 text-sm font-semibold sm:w-auto"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Clear filters
        </Button>
      </div>

      <div className="mt-6">
        {bookingAccessMessage ? (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              {user ? (
                <ShieldAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
              ) : (
                <LogIn
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
              )}
              <p className="text-sm leading-6 text-muted-foreground">
                {bookingAccessMessage}
              </p>
            </div>
            {!user ? (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={loginHref}
                  prefetch={false}
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "h-9 rounded-lg px-3.5 text-sm font-semibold"
                  )}
                >
                  Sign in to book
                </Link>
                <Link
                  href={registerHref}
                  prefetch={false}
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "sm",
                    }),
                    "h-9 rounded-lg bg-white px-3.5 text-sm font-semibold"
                  )}
                >
                  Create account
                </Link>
              </div>
            ) : normalizedRole === "OPERATOR" ? (
              <Link
                href="/operator/slots"
                prefetch={false}
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    size: "sm",
                  }),
                  "h-9 w-fit rounded-lg bg-white px-3.5 text-sm font-semibold"
                )}
              >
                Manage slots
              </Link>
            ) : null}
          </div>
        ) : null}

        {bookingNotice ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-3.5 py-3 text-sm text-amber-900"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <p className="leading-5">{bookingNotice}</p>
          </div>
        ) : null}

        {selectedSlot && canSelectSlots && user ? (
          <div ref={bookingPanelRef} className="mb-6 scroll-mt-24">
            <BookingReviewPanel
              slot={selectedSlot}
              doctor={doctor}
              patientName={
                user.name?.trim() || user.email || "Patient"
              }
              patientEmail={user.email}
              isSubmitting={isBookingInProgress}
              submittingLabel={
                checkoutMutation.isPending
                  ? "Opening secure checkout..."
                  : "Reserving slot..."
              }
              errorMessage={bookingError}
              showSignInLink={showSignInLink}
              loginHref={loginHref}
              onConfirm={handleConfirmBooking}
              onClearSelection={handleClearSelection}
            />
          </div>
        ) : null}

        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {resultSummary}
        </p>

        <div
          className="mt-4"
          aria-busy={
            isPending || isFetching ? "true" : undefined
          }
        >
          {isPending ? (
            <DoctorSlotsSkeleton />
          ) : isError && !hasLoadedData ? (
            <ErrorState
              title="We couldn't load available slots"
              description={error?.message}
              onRetry={() => {
                void refetch();
              }}
              isRetrying={isFetching}
            />
          ) : slots.length === 0 ? (
            <EmptyState
              icon={hasFilters ? SearchX : CalendarX2}
              title={
                hasFilters
                  ? "No available slots match your filters"
                  : "No available slots right now"
              }
              description={
                hasFilters
                  ? "No future available slots were found for the selected date and consultation mode. Try changing or clearing the filters."
                  : "This doctor has no future available consultation slots at the moment. Please check back later."
              }
              action={
                hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={clearFilters}
                    className="h-10 rounded-xl px-4 text-sm font-semibold"
                  >
                    <RotateCcw
                      aria-hidden="true"
                      className="size-4"
                    />
                    Clear filters
                  </Button>
                ) : (
                  <Link
                    href="/doctors"
                    prefetch={false}
                    className={cn(
                      buttonVariants({
                        variant: "outline",
                        size: "lg",
                      }),
                      "h-10 rounded-xl px-4 text-sm font-semibold"
                    )}
                  >
                    Browse other doctors
                  </Link>
                )
              }
            />
          ) : (
            <>
              <div className="space-y-6">
                {slotGroups.map((group, index) => {
                  const groupHeadingId = `${headingId}-date-${index}`;

                  return (
                    <section
                      key={group.dateKey}
                      aria-labelledby={groupHeadingId}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            aria-hidden="true"
                            className="size-4 text-primary"
                          />
                          <h3
                            id={groupHeadingId}
                            className="font-heading text-base font-semibold text-foreground"
                          >
                            {formatSlotDate(group.dateKey)}
                          </h3>
                        </div>
                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                          {group.slots.length}{" "}
                          {group.slots.length === 1
                            ? "slot"
                            : "slots"}
                        </span>
                      </div>

                      <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {group.slots.map((slot) => (
                          <li key={slot._id}>
                            <DoctorSlotCard
                              slot={slot}
                              baseFee={doctor?.consultationFee}
                              selected={
                                selectedSlot?._id === slot._id
                              }
                              onSelect={
                                canSelectSlots
                                  ? handleSelectSlot
                                  : undefined
                              }
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>

              {isFetchNextPageError ? (
                <p
                  role="alert"
                  className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-center text-sm text-destructive"
                >
                  We couldn&apos;t load more slots. Try again
                  below.
                </p>
              ) : null}

              {hasNextPage ? (
                <div className="mt-6 flex flex-col items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      void fetchNextPage();
                    }}
                    disabled={isFetchingNextPage}
                    className="h-10 rounded-xl px-5 text-sm font-semibold"
                  >
                    {isFetchingNextPage ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    ) : (
                      <CalendarDays
                        aria-hidden="true"
                        className="size-4"
                      />
                    )}
                    {isFetchingNextPage
                      ? "Loading more slots..."
                      : `Load more slots${
                          remaining > 0
                            ? ` (${remaining} remaining)`
                            : ""
                        }`}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Showing {slots.length} of {total} available{" "}
                    {total === 1 ? "slot" : "slots"}
                  </p>
                </div>
              ) : null}

              <p className="mt-6 flex items-start gap-2 rounded-xl border border-border/70 bg-background/70 px-4 py-3 text-xs leading-5 text-muted-foreground">
                <CalendarClock
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0 text-primary"
                />
                Viewing or selecting a slot does not reserve it.
                Reserving a slot creates an appointment awaiting
                payment and holds the slot temporarily until the
                hold expires.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
