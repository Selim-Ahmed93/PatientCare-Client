"use client";

import { useId, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  RotateCcw,
  UserRoundSearch,
} from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { DoctorFilters } from "@/components/doctors/doctor-filters";
import { DoctorPagination } from "@/components/doctors/doctor-pagination";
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
import { useDoctors } from "@/hooks/use-doctors";
import {
  DOCTOR_SORT_OPTIONS,
  buildDoctorCatalogHref,
  clearDoctorFilters,
  countActiveDoctorFilters,
  isDoctorSort,
  parseDoctorCatalogParams,
  toDoctorQueryParams,
  type DoctorCatalogState,
} from "@/lib/doctor-catalog-params";
import { cn } from "@/lib/utils";

const SKELETON_COUNT = 6;

export function DoctorsCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sortId = useId();

  const queryString = searchParams.toString();
  const state = useMemo(
    () =>
      parseDoctorCatalogParams(new URLSearchParams(queryString)),
    [queryString]
  );
  const queryParams = useMemo(
    () => toDoctorQueryParams(state),
    [state]
  );

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDoctors(queryParams);

  const doctors = data?.doctors ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;
  const currentPage = pagination?.page ?? state.page;
  const totalPages = pagination?.totalPages ?? 0;
  const pageLimit = pagination?.limit ?? 0;
  const start =
    doctors.length > 0 ? (currentPage - 1) * pageLimit + 1 : 0;
  const end = doctors.length > 0 ? start + doctors.length - 1 : 0;

  const activeFilterCount = countActiveDoctorFilters(state);
  const hasFilters = activeFilterCount > 0;
  const isOutOfRange =
    total > 0 &&
    doctors.length === 0 &&
    totalPages > 0 &&
    currentPage > totalPages;

  const appliedFilterKey = JSON.stringify([
    state.search,
    state.departmentId,
    state.minFee,
    state.maxFee,
    state.city,
  ]);

  const handleApplyFilters = (next: DoctorCatalogState) => {
    router.push(buildDoctorCatalogHref({ ...next, page: 1 }));
  };

  const handleClearFilters = () => {
    router.push(buildDoctorCatalogHref(clearDoctorFilters(state)));
  };

  const handleSortChange = (value: unknown) => {
    if (
      typeof value === "string" &&
      isDoctorSort(value) &&
      value !== state.sort
    ) {
      router.push(
        buildDoctorCatalogHref({ ...state, sort: value, page: 1 }),
        { scroll: false }
      );
    }
  };

  let resultsSummary = "Loading verified doctors...";
  if (isError) {
    resultsSummary = "Results are unavailable right now.";
  } else if (!isPending) {
    if (isOutOfRange) {
      resultsSummary = `No doctors on page ${currentPage}.`;
    } else if (total === 0) {
      resultsSummary = "No doctors found.";
    } else {
      resultsSummary = `Showing ${start}–${end} of ${total} ${
        total === 1 ? "doctor" : "doctors"
      }`;
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
      <aside aria-label="Doctor filters" className="lg:sticky lg:top-24">
        <DoctorFilters
          key={appliedFilterKey}
          filters={state}
          activeFilterCount={activeFilterCount}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />
      </aside>

      <section aria-labelledby="doctors-results-heading" className="min-w-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="doctors-results-heading"
              className="font-heading text-2xl font-bold tracking-tight text-foreground"
            >
              Available doctors
            </h2>
            <p
              className="mt-1.5 text-sm text-muted-foreground"
              role="status"
              aria-live="polite"
            >
              {resultsSummary}
            </p>
          </div>

          <div className="flex flex-col gap-1.5 sm:items-end">
            <label
              htmlFor={sortId}
              className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Sort by
            </label>
            <Select
              items={DOCTOR_SORT_OPTIONS}
              value={state.sort}
              onValueChange={handleSortChange}
            >
              <SelectTrigger
                id={sortId}
                className="h-10! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-10! sm:w-[210px]"
              >
                <ArrowUpDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {DOCTOR_SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div
          className="mt-6"
          aria-busy={isPending ? "true" : undefined}
        >
          {isPending ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                <DoctorCardSkeleton key={index} />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              title="We couldn't load doctors"
              description={error.message}
              onRetry={() => {
                void refetch();
              }}
              isRetrying={isFetching}
            />
          ) : isOutOfRange ? (
            <EmptyState
              icon={UserRoundSearch}
              title="No doctors on this page"
              description={`The catalog has ${total} ${
                total === 1 ? "doctor" : "doctors"
              } across ${totalPages} ${
                totalPages === 1 ? "page" : "pages"
              }, but nothing on page ${currentPage}.`}
              action={
                <Link
                  href={buildDoctorCatalogHref({ ...state, page: 1 })}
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
          ) : doctors.length === 0 ? (
            <EmptyState
              icon={UserRoundSearch}
              title={
                hasFilters
                  ? "No doctors match your filters"
                  : "No verified doctors listed yet"
              }
              description={
                hasFilters
                  ? "No approved, active doctors match the selected search and filters. Try adjusting them or clearing your filters."
                  : "Approved, active doctor profiles will appear here once they are added to the PatientCare catalog."
              }
              action={
                hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={handleClearFilters}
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
                    href="/"
                    className={cn(
                      buttonVariants({
                        variant: "outline",
                        size: "lg",
                      }),
                      "h-10 rounded-xl px-4 text-sm font-semibold"
                    )}
                  >
                    Back to home
                  </Link>
                )
              }
            />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {doctors.map((doctor) => (
                  <DoctorCard
                    key={doctor.userId}
                    doctor={doctor}
                    showProfileLink={false}
                  />
                ))}
              </div>

              {pagination &&
              pagination.totalPages > 1 &&
              currentPage <= pagination.totalPages ? (
                <DoctorPagination
                  state={state}
                  pagination={pagination}
                />
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
