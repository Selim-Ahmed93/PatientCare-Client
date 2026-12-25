import { DoctorProfileSkeleton } from "@/components/doctors/doctor-profile-skeleton";
import { DoctorSlotsSkeleton } from "@/components/doctors/doctor-slots-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function DoctorDetailFallback() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">
        Loading doctor details and available slots...
      </span>

      <div aria-hidden="true">
        <div className="mb-6 flex items-center gap-2">
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="size-3 rounded-full" />
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="size-3 rounded-full" />
          <Skeleton className="h-3.5 w-24" />
        </div>

        <DoctorProfileSkeleton />

        <div className="mt-8 rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-8">
          <div className="flex items-start gap-3">
            <Skeleton className="size-10 shrink-0 rounded-xl bg-accent" />
            <div>
              <Skeleton className="h-6 w-56" />
              <Skeleton className="mt-2 h-4 w-full max-w-lg" />
            </div>
          </div>
          <div className="mt-6 grid gap-4 rounded-2xl border border-border/70 bg-background/70 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
            <div>
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
            </div>
            <div>
              <Skeleton className="h-3 w-32" />
              <Skeleton className="mt-2 h-11 w-full rounded-xl bg-accent" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl sm:w-32" />
          </div>
          <div className="mt-6">
            <Skeleton className="h-4 w-44" />
            <div className="mt-4">
              <DoctorSlotsSkeleton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
