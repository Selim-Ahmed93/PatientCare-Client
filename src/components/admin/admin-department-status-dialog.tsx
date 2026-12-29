"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, LoaderCircle, Power, PowerOff, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  useDeactivateDepartment,
  useUpdateDepartment,
} from "@/hooks/use-departments";
import { getDepartmentMutationErrorMessage } from "@/lib/department-management";
import { cn } from "@/lib/utils";
import type { Department } from "@/types/department";

export type DepartmentStatusAction = "activate" | "deactivate";

interface AdminDepartmentStatusDialogProps {
  department: Pick<Department, "_id" | "name" | "isActive">;
  action: DepartmentStatusAction;
  onClose: () => void;
  onSuccess: (department: Department, action: DepartmentStatusAction) => void;
}

export function AdminDepartmentStatusDialog({
  department,
  action,
  onClose,
  onSuccess,
}: AdminDepartmentStatusDialogProps) {
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const submitErrorId = `${idPrefix}-submit-error`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const deactivateMutation = useDeactivateDepartment();
  const updateMutation = useUpdateDepartment();
  const isDeactivate = action === "deactivate";
  const isPending = isDeactivate
    ? deactivateMutation.isPending
    : updateMutation.isPending;
  const departmentName = department.name?.trim() || "this department";

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    dialogRef.current?.focus();

    return () => {
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), a[href]'
          )
        ).filter((element) => element.offsetParent !== null);

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialogRef.current)
        ) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  const handleConfirm = () => {
    if (isPending) {
      return;
    }

    setSubmitError(null);

    if (!department._id) {
      setSubmitError(
        "The department could not be identified. Please close this dialog and try again."
      );
      return;
    }

    if (isDeactivate) {
      deactivateMutation.mutate(department._id, {
        onSuccess: (updated) => {
          toast.success(`${updated?.name?.trim() || departmentName} deactivated.`);
          onSuccess(updated, "deactivate");
        },
        onError: (error) => {
          setSubmitError(
            getDepartmentMutationErrorMessage(
              error,
              "The department could not be deactivated. Please try again."
            )
          );
        },
      });
      return;
    }

    updateMutation.mutate(
      { departmentId: department._id, input: { isActive: true } },
      {
        onSuccess: (updated) => {
          toast.success(`${updated?.name?.trim() || departmentName} activated.`);
          onSuccess(updated, "activate");
        },
        onError: (error) => {
          setSubmitError(
            getDepartmentMutationErrorMessage(
              error,
              "The department could not be activated. Please try again."
            )
          );
        },
      }
    );
  };

  const title = isDeactivate
    ? "Deactivate department"
    : "Activate department";
  const description = isDeactivate
    ? `Deactivate ${departmentName}?`
    : `Activate ${departmentName}?`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={isPending || undefined}
        tabIndex={-1}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-border/70 bg-card p-5 shadow-xl outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                isDeactivate
                  ? "bg-destructive/10 text-destructive ring-destructive/15"
                  : "bg-accent text-primary ring-primary/10"
              )}
            >
              {isDeactivate ? (
                <PowerOff className="size-5" />
              ) : (
                <Power className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-heading text-lg font-semibold text-foreground"
              >
                {title}
              </h2>
              <p
                id={descriptionId}
                className="mt-1 break-words text-sm leading-6 text-muted-foreground"
              >
                {description}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close confirmation dialog"
            className="shrink-0 rounded-lg"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-3 text-sm">
            <span className="text-muted-foreground">Department:</span>
            <span className="min-w-0 break-words font-semibold text-foreground">
              {departmentName}
            </span>
          </div>

          <p
            className={cn(
              "rounded-xl border px-3.5 py-2.5 text-xs leading-5",
              isDeactivate
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-primary/15 bg-accent/50 text-foreground"
            )}
          >
            {isDeactivate
              ? "The department is marked inactive and removed from the active department list. It will not be deleted from the database. The Backend does not expose inactive departments for listing, so it will disappear from this page."
              : "The department is marked active again and becomes available in the active department list."}
          </p>

          {submitError ? (
            <div
              id={submitErrorId}
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-5 text-destructive"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{submitError}</span>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onClose}
              disabled={isPending}
              className="h-10 rounded-xl bg-white px-4 text-sm font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={isDeactivate ? "destructive" : "default"}
              size="lg"
              onClick={handleConfirm}
              disabled={isPending}
              className={cn(
                "h-10 rounded-xl px-4 text-sm font-semibold",
                isDeactivate
                  ? "border border-destructive/20"
                  : "shadow-sm shadow-primary/20 hover:bg-primary/90"
              )}
            >
              {isPending ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : null}
              {isPending
                ? isDeactivate
                  ? "Deactivating..."
                  : "Activating..."
                : isDeactivate
                  ? "Deactivate department"
                  : "Activate department"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
