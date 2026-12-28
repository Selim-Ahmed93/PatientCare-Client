import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaymentPaginationProps {
  page: number;
  totalPages: number;
}

function buildPaymentsHref(page: number): string {
  return page > 1 ? `/payments?page=${page}` : "/payments";
}

export function PaymentPagination({
  page,
  totalPages,
}: PaymentPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPreviousPage = page > 1;
  const hasNextPage = page < totalPages;

  return (
    <nav
      aria-label="Payment history pagination"
      className="mt-8 flex items-center justify-between gap-4 border-t border-border/70 pt-6"
    >
      <p className="text-sm text-muted-foreground">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        <span className="font-semibold text-foreground">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1.5">
        {hasPreviousPage ? (
          <Link
            href={buildPaymentsHref(Math.max(1, page - 1))}
            prefetch={false}
            aria-label="Go to previous page"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-lg" }),
              "size-9 rounded-xl bg-white"
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            disabled
            aria-label="Previous page unavailable"
            className="size-9 rounded-xl bg-white"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Button>
        )}

        {hasNextPage ? (
          <Link
            href={buildPaymentsHref(Math.min(totalPages, page + 1))}
            prefetch={false}
            aria-label="Go to next page"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-lg" }),
              "size-9 rounded-xl bg-white"
            )}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            disabled
            aria-label="Next page unavailable"
            className="size-9 rounded-xl bg-white"
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        )}
      </div>
    </nav>
  );
}
