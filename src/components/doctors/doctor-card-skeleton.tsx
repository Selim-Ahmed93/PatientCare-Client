import { Skeleton } from "@/components/ui/skeleton";

export function DoctorCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5"
    >
      <div className="flex items-start gap-3.5">
        <Skeleton className="size-14 shrink-0 rounded-2xl bg-accent" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <Skeleton className="mt-2.5 h-3.5 w-24" />
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="mt-4 flex gap-1.5">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between border-t border-border/70 pt-4">
          <div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-6 w-20" />
          </div>
          <div className="flex flex-col items-end">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-2 h-4 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}
