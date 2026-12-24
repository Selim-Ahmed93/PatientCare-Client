import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function DoctorsCatalogFallback() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">
        Loading filters and verified doctors...
      </span>
      <div
        aria-hidden="true"
        className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]"
      >
        <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Skeleton className="size-10 shrink-0 rounded-xl bg-accent" />
            <div className="flex-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-2 h-3.5 w-44" />
            </div>
          </div>
          <div className="mt-6 space-y-5">
            <div>
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
            </div>
            <div>
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Skeleton className="h-3 w-16" />
                <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
              </div>
              <div>
                <Skeleton className="h-3 w-16" />
                <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
              </div>
            </div>
            <div>
              <Skeleton className="h-3 w-12" />
              <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
            </div>
          </div>
          <Skeleton className="mt-6 h-11 w-full rounded-xl" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Skeleton className="h-7 w-44" />
              <Skeleton className="mt-2.5 h-4 w-56" />
            </div>
            <div className="sm:text-right">
              <Skeleton className="h-3 w-16 sm:ml-auto" />
              <Skeleton className="mt-2 h-10 w-full rounded-xl bg-accent sm:w-48" />
            </div>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <DoctorCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
