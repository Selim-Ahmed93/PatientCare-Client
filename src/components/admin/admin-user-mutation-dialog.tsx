"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useUpdateAdminUserRole,
  useUpdateAdminUserStatus,
} from "@/hooks/use-admin";
import { ApiError } from "@/lib/api-client";
import { getRoleLabel } from "@/lib/auth-display";
import { cn } from "@/lib/utils";
import type {
  AdminAccountStatus,
  AdminUser,
  UpdateAdminUserRoleInput,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";

export type AdminUserMutationAction = "role" | "status";

interface AdminUserMutationDialogProps {
  user: AdminUser;
  action: AdminUserMutationAction;
  onClose: () => void;
}

const ROLE_OPTIONS: Array<{ label: string; value: UserRole }> = [
  { label: "Patient (USER)", value: "USER" },
  { label: "Operator (OPERATOR)", value: "OPERATOR" },
  { label: "Administrator (ADMIN)", value: "ADMIN" },
];

const STATUS_OPTIONS: Array<{ label: string; value: AdminAccountStatus }> = [
  { label: "Active", value: "ACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
];

function getMutationErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    const message = error.message?.trim();

    if (message) {
      return message;
    }

    switch (error.status) {
      case 400:
        return "The request was invalid. Check the selected value and reason.";
      case 403:
        return "You do not have permission to modify this account.";
      case 404:
        return "This user no longer exists. The users list will be refreshed.";
      case 409:
        return "This change conflicts with the account's current state or role rules.";
      default:
        return "The change could not be saved. Please try again.";
    }
  }

  return error.message?.trim() || "The change could not be saved. Please try again.";
}

export function AdminUserMutationDialog({
  user,
  action,
  onClose,
}: AdminUserMutationDialogProps) {
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const selectLabelId = `${idPrefix}-select-label`;
  const reasonId = `${idPrefix}-reason`;
  const reasonHelpId = `${idPrefix}-reason-help`;
  const errorId = `${idPrefix}-error`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const isRoleAction = action === "role";

  const [selectedRole, setSelectedRole] = useState<UserRole>(user.role);
  const [selectedStatus, setSelectedStatus] =
    useState<AdminAccountStatus>(user.status);
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const roleMutation = useUpdateAdminUserRole();
  const statusMutation = useUpdateAdminUserStatus();
  const isPending = isRoleAction
    ? roleMutation.isPending
    : statusMutation.isPending;

  const roleItems = ROLE_OPTIONS.map((option) => ({ ...option }));
  const statusItems = STATUS_OPTIONS.map((option) => ({ ...option }));
  const hasChanged = isRoleAction
    ? selectedRole !== user.role
    : selectedStatus !== user.status;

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
            'button:not([disabled]), [role="combobox"]:not([disabled]), textarea:not([disabled]), input:not([disabled]), a[href]'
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

  const title = isRoleAction ? "Change user role" : "Change account status";
  const description = isRoleAction
    ? `Update the role for ${user.name || user.email}.`
    : `Update the access status for ${user.name || user.email}.`;
  const currentValueLabel = isRoleAction
    ? (getRoleLabel(user.role) ?? user.role)
    : user.status === "ACTIVE"
      ? "Active"
      : "Suspended";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setErrorMessage(null);

    const trimmedReason = reason.trim();

    if (trimmedReason.length > 500) {
      setErrorMessage("Reason must be 500 characters or fewer.");
      return;
    }

    if (isRoleAction) {
      if (selectedRole === user.role) {
        setErrorMessage("Select a different role before confirming.");
        return;
      }

      const input: UpdateAdminUserRoleInput = {
        role: selectedRole,
        ...(trimmedReason ? { reason: trimmedReason } : {}),
      };

      roleMutation.mutate(
        { userId: user.id, input },
        {
          onSuccess: () => {
            toast.success(
              `Role updated for ${user.name || user.email}.`
            );
            onClose();
          },
          onError: (error) => {
            setErrorMessage(getMutationErrorMessage(error));
          },
        }
      );

      return;
    }

    if (selectedStatus === user.status) {
      setErrorMessage("Select a different status before confirming.");
      return;
    }

    statusMutation.mutate(
      {
        userId: user.id,
        input: {
          status: selectedStatus,
          ...(trimmedReason ? { reason: trimmedReason } : {}),
        },
      },
      {
        onSuccess: () => {
          toast.success(
            `Status updated for ${user.name || user.email}.`
          );
          onClose();
        },
        onError: (error) => {
          setErrorMessage(getMutationErrorMessage(error));
        },
      }
    );
  };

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
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
            >
              {isRoleAction ? (
                <ShieldCheck className="size-5" />
              ) : (
                <UserCheck className="size-5" />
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
                className="mt-1 text-sm leading-6 text-muted-foreground"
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
            aria-label="Close dialog"
            className="shrink-0 rounded-lg"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-3 py-2.5 text-sm">
            <span className="text-muted-foreground">Current:</span>
            <Badge variant="secondary">{currentValueLabel}</Badge>
            <span className="min-w-0 truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </div>

          <div className="space-y-1.5">
            <span
              id={selectLabelId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              {isRoleAction ? "New role" : "New status"}
            </span>
            {isRoleAction ? (
              <Select
                items={roleItems}
                value={selectedRole}
                onValueChange={(value) => {
                  if (typeof value === "string" && value) {
                    setSelectedRole(value as UserRole);
                    if (errorMessage) {
                      setErrorMessage(null);
                    }
                  }
                }}
                disabled={isPending}
              >
                <SelectTrigger
                  aria-labelledby={selectLabelId}
                  className="h-10! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-10!"
                >
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent align="start">
                  {roleItems.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Select
                items={statusItems}
                value={selectedStatus}
                onValueChange={(value) => {
                  if (typeof value === "string" && value) {
                    setSelectedStatus(value as AdminAccountStatus);
                    if (errorMessage) {
                      setErrorMessage(null);
                    }
                  }
                }}
                disabled={isPending}
              >
                <SelectTrigger
                  aria-labelledby={selectLabelId}
                  className="h-10! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-10!"
                >
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent align="start">
                  {statusItems.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {isRoleAction ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-900">
              The Operator role requires an approved and active doctor profile.
              The last active administrator cannot be demoted.
            </p>
          ) : (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-900">
              Suspending an account blocks access and also suspends any linked
              doctor profile. The last active administrator cannot be
              suspended.
            </p>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor={reasonId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Reason (optional)
            </label>
            <textarea
              id={reasonId}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value.slice(0, 500));
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              maxLength={500}
              rows={3}
              disabled={isPending}
              placeholder="Add context for this change (optional)"
              aria-describedby={reasonHelpId}
              className="min-h-24 w-full resize-y rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <div
              id={reasonHelpId}
              className="flex items-center justify-between gap-3 text-xs text-muted-foreground"
            >
              <span>Optional. Maximum 500 characters.</span>
              <span aria-hidden="true">{reason.length}/500</span>
            </div>
          </div>

          {errorMessage ? (
            <div
              id={errorId}
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-5 text-destructive"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{errorMessage}</span>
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
              type="submit"
              variant={
                !isRoleAction && selectedStatus === "SUSPENDED"
                  ? "destructive"
                  : "default"
              }
              size="lg"
              disabled={isPending || !hasChanged}
              className={cn(
                "h-10 rounded-xl px-4 text-sm font-semibold",
                isRoleAction || selectedStatus === "ACTIVE"
                  ? "shadow-sm shadow-primary/20 hover:bg-primary/90"
                  : undefined
              )}
            >
              {isPending ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : null}
              {isPending
                ? isRoleAction
                  ? "Updating role..."
                  : "Updating status..."
                : isRoleAction
                  ? "Confirm role change"
                  : selectedStatus === "SUSPENDED"
                    ? "Suspend account"
                    : "Activate account"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
