"use client";

import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useDepartments } from "@/hooks/use-departments";
import { DepartmentIcon } from "@/lib/department-icons";
import type { Department } from "@/types/department";

const SKELETON_COUNT = 6;

function DepartmentCard({ department }: { department: Department }) {
  const description = department.description?.trim();

  return (
    <Link
      href={`/doctors?departmentId=${encodeURIComponent(department._id)}`}
      className="group flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:hover:translate-y-0"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <DepartmentIcon icon={department.icon} className="size-6" />
      </span>
      <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
        {department.name}
      </h3>
      {description ? (
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : (
        <div className="flex-1" />
      )}
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        Find specialists
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
        />
      </span>
    </Link>
  );
}

function DepartmentsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border/70 bg-card p-6"
        >
          <Skeleton className="size-12 rounded-2xl bg-accent" />
          <Skeleton className="mt-5 h-5 w-1/2" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <Skeleton className="mt-6 h-4 w-28" />
        </div>
      ))}
    </div>
  );
}

export function DepartmentsSection() {
  const {
    data: departments = [],
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDepartments();

  return (
    <section
      id="departments"
      aria-labelledby="departments-heading"
      className="scroll-mt-24 bg-background py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            titleId="departments-heading"
            eyebrow="Specialties"
            title="Explore care by department"
            description="Browse active departments and find verified specialists who match your healthcare needs."
            align="left"
          />
          {!isPending && !isError && departments.length > 0 ? (
            <p className="shrink-0 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {departments.length}
              </span>{" "}
              active {departments.length === 1 ? "department" : "departments"}
            </p>
          ) : null}
        </div>

        <div className="mt-10">
          {isPending ? (
            <DepartmentsSkeleton />
          ) : isError ? (
            <ErrorState
              title="We couldn't load departments"
              description={error.message}
              onRetry={() => {
                void refetch();
              }}
              isRetrying={isFetching}
            />
          ) : departments.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No active departments yet"
              description="Departments will appear here once they are added to the PatientCare catalog."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {departments.map((department) => (
                <DepartmentCard
                  key={department._id}
                  department={department}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
