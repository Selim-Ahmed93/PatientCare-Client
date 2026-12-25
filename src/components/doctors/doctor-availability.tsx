"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarDays,
  CalendarX2,
  LoaderCircle,
  RotateCcw,
  SearchX,
} from "lucide-react";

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
import { useDoctorSlots } from "@/hooks/use-doctor-slots";
import { formatSlotDate, groupSlotsByDate } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type { DoctorDetail } from "@/types/doctor";
import type { SlotConsultationModeFilter } from "@/types/slot";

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

  const [dateFilter, setDateFilter] = useState("");
  const [modeFilter, setModeFilter] =
    useState<SlotConsultationModeFilter>("ALL");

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

  const handleModeChange = (value: unknown) => {
    if (isSlotModeFilter(value)) {
      setModeFilter(value);
    }
  };

  const clearFilters = () => {
    setDateFilter("");
    setModeFilter("ALL");
  };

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
              setDateFilter(event.target.value)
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
                Appointment booking is not available in this
                phase. Slots are shown for planning only and are
                not reserved by viewing them.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
