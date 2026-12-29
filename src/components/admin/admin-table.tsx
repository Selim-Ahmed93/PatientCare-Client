"use client";

import type { ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  type LucideIcon,
} from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface AdminTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
  isRowHeader?: boolean;
  srOnlyHeader?: boolean;
}

export interface AdminTablePagination {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
}

export interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  caption?: string;
  ariaLabel?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  loadingRows?: number;
  isError?: boolean;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  emptyAction?: ReactNode;
  pagination?: AdminTablePagination;
  className?: string;
}

const ALIGNMENT_CLASSES: Record<
  NonNullable<AdminTableColumn<unknown>["align"]>,
  string
> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

function getAlignmentClass(align: AdminTableColumn<unknown>["align"]) {
  return ALIGNMENT_CLASSES[align ?? "left"];
}

function AdminTablePaginationBar({
  pagination,
}: {
  pagination: AdminTablePagination;
}) {
  const { page, totalPages, total, onPageChange, ariaLabel } = pagination;

  if (totalPages <= 1) {
    return null;
  }

  const hasPreviousPage = page > 1;
  const hasNextPage = page < totalPages;

  return (
    <nav
      aria-label={ariaLabel ?? "Table pagination"}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-4 py-4 sm:px-5"
    >
      <p className="text-sm text-muted-foreground">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        <span className="font-semibold text-foreground">{totalPages}</span>
        {typeof total === "number" ? (
          <span className="ml-2 text-muted-foreground">
            ({total.toLocaleString()} total)
          </span>
        ) : null}
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={!hasPreviousPage}
          aria-label={
            hasPreviousPage
              ? "Go to previous page"
              : "Previous page unavailable"
          }
          className="size-9 rounded-xl bg-white"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={!hasNextPage}
          aria-label={
            hasNextPage ? "Go to next page" : "Next page unavailable"
          }
          className="size-9 rounded-xl bg-white"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  );
}

export function AdminTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  ariaLabel,
  isLoading = false,
  loadingLabel = "Loading data...",
  loadingRows = 5,
  isError = false,
  errorTitle = "Unable to load data",
  errorDescription = "Something went wrong while loading this list. Please try again.",
  onRetry,
  isRetrying = false,
  emptyTitle = "No results found",
  emptyDescription = "There is nothing to display right now.",
  emptyIcon = Inbox,
  emptyAction,
  pagination,
  className,
}: AdminTableProps<T>) {
  if (isError) {
    return (
      <ErrorState
        title={errorTitle}
        description={errorDescription}
        onRetry={onRetry}
        isRetrying={isRetrying}
        className={cn("rounded-2xl", className)}
      />
    );
  }

  if (!isLoading && rows.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={cn("rounded-2xl", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "max-w-full overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs",
        className
      )}
    >
      <div
        className="max-w-full overflow-x-auto overscroll-x-contain"
        role={isLoading ? "status" : undefined}
        aria-live={isLoading ? "polite" : undefined}
        aria-busy={isLoading || undefined}
      >
        {isLoading ? <span className="sr-only">{loadingLabel}</span> : null}

        <table
          aria-label={ariaLabel}
          aria-busy={isLoading || undefined}
          className="w-full min-w-full border-collapse text-sm"
        >
          {caption ? <caption className="sr-only">{caption}</caption> : null}

          <thead>
            <tr className="border-b border-border/70 bg-muted/40">
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground first:pl-5 last:pr-5",
                    getAlignmentClass(column.align),
                    column.className
                  )}
                >
                  {column.srOnlyHeader ? (
                    <span className="sr-only">{column.header}</span>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border/60">
            {isLoading
              ? Array.from({ length: Math.max(1, loadingRows) }, (_, rowIndex) => (
                  <tr key={`loading-row-${rowIndex}`} aria-hidden="true">
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          "px-4 py-4 first:pl-5 last:pr-5",
                          getAlignmentClass(column.align),
                          column.className
                        )}
                      >
                        <Skeleton
                          className={cn(
                            "h-4 rounded-md",
                            column.align === "right"
                              ? "ml-auto w-16"
                              : column.align === "center"
                                ? "mx-auto w-16"
                                : "w-full max-w-36"
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={getRowKey(row)}
                    className="transition-colors hover:bg-muted/30"
                  >
                    {columns.map((column) => {
                      const cellClassName = cn(
                        "px-4 py-3.5 align-middle text-foreground first:pl-5 last:pr-5",
                        getAlignmentClass(column.align),
                        column.className
                      );

                      if (column.isRowHeader) {
                        return (
                          <th
                            key={column.id}
                            scope="row"
                            className={cn(cellClassName, "font-semibold")}
                          >
                            {column.cell(row)}
                          </th>
                        );
                      }

                      return (
                        <td key={column.id} className={cellClassName}>
                          {column.cell(row)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {!isLoading && pagination ? (
        <AdminTablePaginationBar pagination={pagination} />
      ) : null}
    </div>
  );
}
