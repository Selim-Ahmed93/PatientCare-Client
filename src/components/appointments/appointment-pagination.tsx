import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  buildAppointmentListHref,
  type AppointmentListState,
} from "@/lib/appointment-list-params";
import { cn } from "@/lib/utils";
import type { AppointmentPagination as AppointmentPaginationData } from "@/types/appointment";

interface AppointmentPaginationProps {
  state: AppointmentListState;
  pagination: AppointmentPaginationData;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPageItems(
  currentPage: number,
  totalPages: number
): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ];
}

export function AppointmentPagination({
  state,
  pagination,
}: AppointmentPaginationProps) {
  const { page, totalPages } = pagination;

  if (totalPages <= 1) {
    return null;
  }

  const hasPreviousPage = page > 1;
  const hasNextPage = page < totalPages;
  const previousHref = buildAppointmentListHref({
    ...state,
    page: Math.max(1, page - 1),
  });
  const nextHref = buildAppointmentListHref({
    ...state,
    page: Math.min(totalPages, page + 1),
  });
  const pageItems = getPageItems(page, totalPages);

  return (
    <nav
      aria-label="Appointment results pagination"
      className="mt-8 flex items-center justify-between gap-4 border-t border-border/70 pt-6"
    >
      <p className="text-sm text-muted-foreground">
        Page{" "}
        <span className="font-semibold text-foreground">{page}</span>{" "}
        of{" "}
        <span className="font-semibold text-foreground">
          {totalPages}
        </span>
      </p>

      <div className="flex items-center gap-1.5">
        {hasPreviousPage ? (
          <Link
            href={previousHref}
            prefetch={false}
            aria-label="Go to previous page"
            className={cn(
              buttonVariants({
                variant: "outline",
                size: "icon-lg",
              }),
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

        <div className="hidden items-center gap-1.5 sm:flex">
          {pageItems.map((item) => {
            if (typeof item !== "number") {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className="px-0.5 text-sm text-muted-foreground"
                >
                  …
                </span>
              );
            }

            if (item === page) {
              return (
                <span
                  key={item}
                  aria-current="page"
                  className={cn(
                    buttonVariants({ size: "icon-lg" }),
                    "size-9 rounded-xl font-semibold shadow-sm shadow-primary/20"
                  )}
                >
                  {item}
                </span>
              );
            }

            return (
              <Link
                key={item}
                href={buildAppointmentListHref({
                  ...state,
                  page: item,
                })}
                prefetch={false}
                aria-label={`Go to page ${item}`}
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    size: "icon-lg",
                  }),
                  "size-9 rounded-xl bg-white font-medium"
                )}
              >
                {item}
              </Link>
            );
          })}
        </div>

        {hasNextPage ? (
          <Link
            href={nextHref}
            prefetch={false}
            aria-label="Go to next page"
            className={cn(
              buttonVariants({
                variant: "outline",
                size: "icon-lg",
              }),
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
