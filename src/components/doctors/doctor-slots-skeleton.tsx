import { Skeleton } from "@/components/ui/skeleton";

export function DoctorSlotsSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded bg-accent" />
            <Skeleton className="h-5 w-48" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border/80 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Skeleton className="size-9 shrink-0 rounded-xl bg-accent" />
                  <div>
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="mt-2 h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-3">
                <div>
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="mt-2 h-4 w-24" />
                </div>
                <div>
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="mt-2 h-5 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
