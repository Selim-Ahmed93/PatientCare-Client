"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarCheck2,
  CalendarClock,
  CalendarSearch,
  CalendarX2,
  History,
  RotateCcw,
  Stethoscope,
} from "lucide-react";

import { AppointmentCard } from "@/components/appointments/appointment-card";
import { AppointmentPagination } from "@/components/appointments/appointment-pagination";
import { RoleGate } from "@/components/auth/role-gate";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAppointmentHistory,
  useMyAppointments,
  useUpcomingAppointments,
} from "@/hooks/use-appointments";
import {
  APPOINTMENT_LIST_PAGE_SIZE,
  APPOINTMENT_LIST_TAB_OPTIONS,
  APPOINTMENT_STATUS_FILTER_OPTIONS,
  buildAppointmentListHref,
  isAppointmentStatusFilter,
  parseAppointmentListParams,
  type AppointmentListState,
} from "@/lib/appointment-list-params";
import { cn } from "@/lib/utils";

function AppointmentListSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="grid gap-4 lg:grid-cols-2"
    >
      <span className="sr-only">Loading your appointments...</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-2xl border border-border/80 bg-white p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Skeleton className="size-10 shrink-0 rounded-xl bg-accent" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-52" />
              </div>
            </div>
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>
          <div className="mt-5 grid gap-4 border-t border-border/70 pt-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((__, itemIndex) => (
              <div key={itemIndex} className="space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-9 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

function PatientAppointmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const state = parseAppointmentListParams(
    new URLSearchParams(searchParams.toString())
  );

  const pendingQuery = useMyAppointments(
    {
      page: state.page,
      limit: APPOINTMENT_LIST_PAGE_SIZE,
      status: "PENDING_PAYMENT",
    },
    state.tab === "pending"
  );

  const upcomingQuery = useUpcomingAppointments(
    {
      page: state.page,
      limit: APPOINTMENT_LIST_PAGE_SIZE,
    },
    state.tab === "upcoming"
  );

  const historyQuery = useAppointmentHistory(
    {
      page: state.page,
      limit: APPOINTMENT_LIST_PAGE_SIZE,
    },
    state.tab === "history"
  );

  const allQuery = useMyAppointments(
    {
      page: state.page,
      limit: APPOINTMENT_LIST_PAGE_SIZE,
      status: state.status === "ALL" ? undefined : state.status,
    },
    state.tab === "all"
  );

  const activeQuery =
    state.tab === "pending"
      ? pendingQuery
      : state.tab === "upcoming"
        ? upcomingQuery
        : state.tab === "history"
          ? historyQuery
          : allQuery;

  const activeTabOption =
    APPOINTMENT_LIST_TAB_OPTIONS.find(
      (option) => option.value === state.tab
    ) ?? APPOINTMENT_LIST_TAB_OPTIONS[0];

  const appointments = activeQuery.data?.appointments ?? [];
  const pagination = activeQuery.data?.pagination;
  const total = pagination?.total ?? appointments.length;
  const currentPage = pagination?.page ?? state.page;
  const totalPages = pagination?.totalPages ?? 0;
  const hasLoadedData = Boolean(activeQuery.data);
  const isOutOfRange =
    !activeQuery.isPending &&
    !activeQuery.isError &&
    total > 0 &&
    currentPage > totalPages;
  const isStatusFiltered =
    state.tab === "all" && state.status !== "ALL";

  let resultSummary = "Loading your appointments...";

  if (activeQuery.isError && !hasLoadedData) {
    resultSummary = "Your appointments could not be loaded.";
  } else if (!activeQuery.isPending) {
    if (total === 0) {
      resultSummary = isStatusFiltered
        ? "No appointments match this status filter."
        : "No appointments in this view.";
    } else {
      resultSummary = `Showing ${appointments.length} of ${total} ${
        total === 1 ? "appointment" : "appointments"
      }${isStatusFiltered ? " matching the selected status" : ""}.`;
    }
  }

  const handleStatusChange = (value: unknown) => {
    if (!isAppointmentStatusFilter(value)) {
      return;
    }

    router.push(
      buildAppointmentListHref({
        tab: "all",
        status: value,
        page: 1,
      })
    );
  };

  const handleClearStatusFilter = () => {
    router.push(
      buildAppointmentListHref({
        tab: "all",
        status: "ALL",
        page: 1,
      })
    );
  };

  let emptyState: React.ReactNode;

  if (state.tab === "pending") {
    emptyState = (
      <EmptyState
        icon={CalendarClock}
        title="No reservations awaiting payment"
        description="Slots you reserve will appear here while they wait for payment. Appointment holds expire automatically if payment is not completed."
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
    );
  } else if (state.tab === "upcoming") {
    emptyState = (
      <EmptyState
        icon={CalendarCheck2}
        title="No upcoming confirmed appointments"
        description="Confirmed future appointments will appear here. Reservations awaiting payment are listed separately."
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
    );
  } else if (state.tab === "history") {
    emptyState = (
      <EmptyState
        icon={History}
        title="No appointment history yet"
        description="Completed, cancelled, and expired appointments will appear here once they reach a terminal status."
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
            Browse doctors
          </Link>
        }
      />
    );
  } else if (isStatusFiltered) {
    emptyState = (
      <EmptyState
        icon={CalendarSearch}
        title="No appointments match this status"
        description="No appointments in your account currently have the selected status. Try another status or clear the filter."
        action={
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleClearStatusFilter}
            className="h-10 rounded-xl px-4 text-sm font-semibold"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Clear status filter
          </Button>
        }
      />
    );
  } else {
    emptyState = (
      <EmptyState
        icon={CalendarX2}
        title="No appointments yet"
        description="Appointments you book will appear here across all statuses."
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
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Patient appointments
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Appointments
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Track reservations awaiting payment, confirmed upcoming
            visits, and completed or cancelled appointment history.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-border/70 bg-card p-4 shadow-xs sm:p-6">
        <nav aria-label="Appointment views">
          <ul className="flex flex-wrap gap-2">
            {APPOINTMENT_LIST_TAB_OPTIONS.map((tab) => {
              const isActive = state.tab === tab.value;
              const tabState: AppointmentListState = {
                tab: tab.value,
                status: "ALL",
                page: 1,
              };

              return (
                <li key={tab.value}>
                  <Link
                    href={buildAppointmentListHref(tabState)}
                    prefetch={false}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center rounded-xl border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                        : "border-border bg-white text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-2xl text-xs leading-5 text-muted-foreground">
            {activeTabOption.description}
          </p>

          {state.tab === "all" ? (
            <div className="w-full sm:w-56">
              <label
                htmlFor="appointment-status-filter"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Status filter
              </label>
              <Select
                items={APPOINTMENT_STATUS_FILTER_OPTIONS}
                value={state.status}
                onValueChange={handleStatusChange}
              >
                <SelectTrigger
                  id="appointment-status-filter"
                  className="h-11! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-11!"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  {APPOINTMENT_STATUS_FILTER_OPTIONS.map((option) => (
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
          ) : null}
        </div>
      </div>

      <div className="mt-6" aria-busy={activeQuery.isFetching ? "true" : undefined}>
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {resultSummary}
        </p>

        <div className="mt-4">
          {activeQuery.isPending ? (
            <AppointmentListSkeleton />
          ) : activeQuery.isError && !hasLoadedData ? (
            <ErrorState
              title="We couldn't load your appointments"
              description={activeQuery.error.message}
              onRetry={() => {
                void activeQuery.refetch();
              }}
              isRetrying={activeQuery.isFetching}
            />
          ) : isOutOfRange ? (
            <EmptyState
              icon={CalendarX2}
              title="No appointments on this page"
              description={`This view has ${total} ${
                total === 1 ? "appointment" : "appointments"
              } across ${totalPages} ${
                totalPages === 1 ? "page" : "pages"
              }, but nothing on page ${currentPage}.`}
              action={
                <Link
                  href={buildAppointmentListHref({
                    ...state,
                    page: 1,
                  })}
                  prefetch={false}
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "lg",
                    }),
                    "h-10 rounded-xl px-4 text-sm font-semibold"
                  )}
                >
                  Go to first page
                </Link>
              }
            />
          ) : appointments.length === 0 ? (
            emptyState
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                {appointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment._id}
                    appointment={appointment}
                  />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 ? (
                <AppointmentPagination
                  state={{
                    ...state,
                    page: currentPage,
                  }}
                  pagination={pagination}
                />
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PatientAppointments() {
  return (
    <RoleGate
      allowedRole="USER"
      loadingLabel="Checking patient appointment access..."
    >
      <PatientAppointmentsContent />
    </RoleGate>
  );
}
