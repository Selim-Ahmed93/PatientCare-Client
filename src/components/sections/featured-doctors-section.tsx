"use client";

import Link from "next/link";
import { ArrowRight, UserRoundSearch } from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { useDoctors } from "@/hooks/use-doctors";
import { cn } from "@/lib/utils";
import type { DoctorQueryParams } from "@/types/doctor";

const FEATURED_DOCTORS_QUERY: DoctorQueryParams = {
  limit: 6,
  sort: "rating",
};

const SKELETON_COUNT = 6;

export function FeaturedDoctorsSection() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDoctors(FEATURED_DOCTORS_QUERY);

  const doctors = data?.doctors ?? [];
  const total = data?.pagination.total ?? 0;

  return (
    <section
      id="featured-doctors"
      aria-labelledby="featured-doctors-heading"
      className="scroll-mt-24 border-y border-border/60 bg-card py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            titleId="featured-doctors-heading"
            eyebrow="Verified specialists"
            title="Meet our verified doctors"
            description="Real profiles of approved, active doctors on PatientCare. Listings are sorted by patient rating."
            align="left"
          />
          <div className="flex flex-wrap items-center gap-3">
            {!isPending && !isError && total > 0 ? (
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {doctors.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">{total}</span>{" "}
                {total === 1 ? "doctor" : "doctors"}
              </p>
            ) : null}
            <Link
              href="/doctors"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-xl bg-white px-4 text-sm font-semibold"
              )}
            >
              View all doctors
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-10">
          {isPending ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                <DoctorCardSkeleton key={index} />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              title="We couldn't load verified doctors"
              description={error.message}
              onRetry={() => {
                void refetch();
              }}
              isRetrying={isFetching}
            />
          ) : doctors.length === 0 ? (
            <EmptyState
              icon={UserRoundSearch}
              title="No verified doctors to show yet"
              description="Approved doctor profiles will appear here once they are available in the PatientCare catalog."
              action={
                <Link
                  href="#departments"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-xl px-4 text-sm font-semibold"
                  )}
                >
                  Explore departments
                </Link>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.userId} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
