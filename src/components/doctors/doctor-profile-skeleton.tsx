import { Skeleton } from "@/components/ui/skeleton";

export function DoctorProfileSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xs"
    >
      <div className="border-b border-border/60 bg-gradient-to-br from-accent/60 via-card to-secondary/50 px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <Skeleton className="size-20 shrink-0 rounded-3xl bg-accent sm:size-24" />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-8 w-52 sm:w-64" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-4 w-56 sm:w-72" />
              <Skeleton className="h-4 w-40" />
              <div className="flex flex-wrap gap-2 pt-1">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-32 rounded-full" />
              </div>
              <Skeleton className="h-7 w-36 rounded-full" />
            </div>
          </div>
          <div className="w-full shrink-0 rounded-2xl border border-border/60 bg-white/70 p-4 sm:w-56">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="mt-3 h-8 w-28" />
            <Skeleton className="mt-3 h-3 w-44" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:p-8 lg:grid-cols-2">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="rounded-2xl border border-border/70 bg-background/60 p-5"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 rounded bg-accent" />
              <Skeleton className="h-5 w-44" />
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-2 h-4 w-3/4" />
              </div>
              <div>
                <Skeleton className="h-3 w-28" />
                <Skeleton className="mt-2 h-4 w-1/2" />
              </div>
              <div>
                <Skeleton className="h-3 w-24" />
                <div className="mt-2 flex flex-wrap gap-2">
                  <Skeleton className="h-6 w-28 rounded-full" />
                  <Skeleton className="h-6 w-32 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
