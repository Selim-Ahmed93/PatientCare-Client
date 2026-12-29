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
  Ban,
  CheckCircle2,
  LoaderCircle,
  RotateCcw,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  useApproveAdminDoctor,
  useReactivateAdminDoctor,
  useRejectAdminDoctor,
  useSuspendAdminDoctor,
} from "@/hooks/use-admin";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type {
  AdminDoctorAction,
  RejectAdminDoctorInput,
  SuspendAdminDoctorInput,
} from "@/types/admin";

interface AdminDoctorActionDialogProps {
  doctorId: string;
  doctorName: string;
  action: AdminDoctorAction;
  onClose: () => void;
  onSuccess: () => void;
}

type ReasonMode = "none" | "required" | "optional";

interface DoctorActionConfig {
  title: string;
  getDescription: (name: string) => string;
  confirmLabel: string;
  pendingLabel: string;
  getSuccessMessage: (name: string) => string;
  icon: LucideIcon;
  reasonMode: ReasonMode;
  destructive: boolean;
  note: string;
}

const ACTION_CONFIG: Record<AdminDoctorAction, DoctorActionConfig> = {
  APPROVE: {
    title: "Approve doctor application",
    getDescription: (name) =>
      `Approve the verification application for ${name}?`,
    confirmLabel: "Approve application",
    pendingLabel: "Approving...",
    getSuccessMessage: (name) => `${name} has been approved.`,
    icon: CheckCircle2,
    reasonMode: "none",
    destructive: false,
    note: "Approving grants the Operator role and enables the doctor profile.",
  },
  REJECT: {
    title: "Reject doctor application",
    getDescription: (name) =>
      `Reject the verification application for ${name}?`,
    confirmLabel: "Reject application",
    pendingLabel: "Rejecting...",
    getSuccessMessage: (name) => `${name}'s application has been rejected.`,
    icon: XCircle,
    reasonMode: "required",
    destructive: true,
    note: "A rejection reason is required. The application will no longer be eligible for approval.",
  },
  SUSPEND: {
    title: "Suspend doctor account",
    getDescription: (name) => `Suspend the doctor account for ${name}?`,
    confirmLabel: "Suspend doctor",
    pendingLabel: "Suspending...",
    getSuccessMessage: (name) => `${name} has been suspended.`,
    icon: Ban,
    reasonMode: "optional",
    destructive: true,
    note: "Suspending blocks doctor access and suspends the linked user account.",
  },
  REACTIVATE: {
    title: "Reactivate doctor account",
    getDescription: (name) => `Reactivate the doctor account for ${name}?`,
    confirmLabel: "Reactivate doctor",
    pendingLabel: "Reactivating...",
    getSuccessMessage: (name) => `${name} has been reactivated.`,
    icon: RotateCcw,
    reasonMode: "none",
    destructive: false,
    note: "Reactivation restores the doctor profile and linked account access.",
  },
};

function getDoctorActionErrorMessage(
  error: Error,
  action: AdminDoctorAction
): string {
  if (error instanceof ApiError) {
    const message = error.message?.trim();

    if (message) {
      return message;
    }

    switch (error.status) {
      case 400:
        return "The request was invalid. Check the selected action and reason.";
      case 403:
        return "You do not have permission to perform this doctor action.";
      case 404:
        return "This doctor application no longer exists. The doctor list will be refreshed.";
      case 409:
        return action === "REACTIVATE"
          ? "This doctor cannot be reactivated while the linked user account is suspended or the status changed."
          : "This doctor's status changed or the action conflicts with their current state. Details will be refreshed.";
      default:
        return "The doctor action could not be completed. Please try again.";
    }
  }

  return (
    error.message?.trim() ||
    "The doctor action could not be completed. Please try again."
  );
}

export function AdminDoctorActionDialog({
  doctorId,
  doctorName,
  action,
  onClose,
  onSuccess,
}: AdminDoctorActionDialogProps) {
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const reasonId = `${idPrefix}-reason`;
  const reasonHelpId = `${idPrefix}-reason-help`;
  const reasonErrorId = `${idPrefix}-reason-error`;
  const submitErrorId = `${idPrefix}-submit-error`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  const config = ACTION_CONFIG[action];
  const ActionIcon = config.icon;
  const displayName = doctorName.trim() || "this doctor";
  const needsReason = config.reasonMode !== "none";

  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const approveMutation = useApproveAdminDoctor();
  const rejectMutation = useRejectAdminDoctor();
  const suspendMutation = useSuspendAdminDoctor();
  const reactivateMutation = useReactivateAdminDoctor();

  const isPending =
    action === "APPROVE"
      ? approveMutation.isPending
      : action === "REJECT"
        ? rejectMutation.isPending
        : action === "SUSPEND"
          ? suspendMutation.isPending
          : reactivateMutation.isPending;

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

  const validateReason = (trimmedReason: string): string | null => {
    if (config.reasonMode === "required") {
      if (trimmedReason.length < 3 || trimmedReason.length > 500) {
        return "Enter a rejection reason between 3 and 500 characters.";
      }
    }

    if (config.reasonMode === "optional" && trimmedReason.length > 500) {
      return "Suspension reason must be 500 characters or fewer.";
    }

    return null;
  };

  const handleMutationError = (error: Error) => {
    setSubmitError(getDoctorActionErrorMessage(error, action));
  };

  const handleSuccess = () => {
    toast.success(config.getSuccessMessage(displayName));
    onSuccess();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setSubmitError(null);
    setReasonError(null);

    const trimmedReason = reason.trim();

    if (needsReason) {
      const validationError = validateReason(trimmedReason);

      if (validationError) {
        setReasonError(validationError);
        reasonRef.current?.focus();
        return;
      }
    }

    if (action === "APPROVE") {
      approveMutation.mutate(doctorId, {
        onSuccess: handleSuccess,
        onError: handleMutationError,
      });
      return;
    }

    if (action === "REJECT") {
      const input: RejectAdminDoctorInput = { reason: trimmedReason };

      rejectMutation.mutate(
        { doctorId, input },
        {
          onSuccess: handleSuccess,
          onError: handleMutationError,
        }
      );
      return;
    }

    if (action === "SUSPEND") {
      const input: SuspendAdminDoctorInput = trimmedReason
        ? { reason: trimmedReason }
        : {};

      suspendMutation.mutate(
        { doctorId, input },
        {
          onSuccess: handleSuccess,
          onError: handleMutationError,
        }
      );
      return;
    }

    reactivateMutation.mutate(doctorId, {
      onSuccess: handleSuccess,
      onError: handleMutationError,
    });
  };

  const reasonLabel =
    config.reasonMode === "required"
      ? "Rejection reason"
      : "Suspension reason (optional)";
  const reasonPlaceholder =
    config.reasonMode === "required"
      ? "Explain why this application is being rejected (3–500 characters)"
      : "Add context for this suspension (optional)";
  const reasonHelp =
    config.reasonMode === "required"
      ? "Required. 3–500 characters."
      : "Optional. Maximum 500 characters.";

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
                config.destructive
                  ? "bg-destructive/10 text-destructive ring-destructive/15"
                  : "bg-accent text-primary ring-primary/10"
              )}
            >
              <ActionIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-heading text-lg font-semibold text-foreground"
              >
                {config.title}
              </h2>
              <p
                id={descriptionId}
                className="mt-1 break-words text-sm leading-6 text-muted-foreground"
              >
                {config.getDescription(displayName)}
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

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="rounded-xl border border-border/70 bg-muted/30 px-3.5 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Doctor
            </p>
            <p className="mt-1 break-words text-sm font-semibold text-foreground">
              {displayName}
            </p>
          </div>

          <p
            className={cn(
              "rounded-xl border px-3.5 py-2.5 text-xs leading-5",
              config.destructive
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-primary/15 bg-accent/50 text-foreground"
            )}
          >
            {config.note}
          </p>

          {needsReason ? (
            <div className="space-y-1.5">
              <label
                htmlFor={reasonId}
                className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {reasonLabel}
              </label>
              <textarea
                ref={reasonRef}
                id={reasonId}
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value.slice(0, 500));
                  if (reasonError) {
                    setReasonError(null);
                  }
                  if (submitError) {
                    setSubmitError(null);
                  }
                }}
                maxLength={500}
                rows={3}
                disabled={isPending}
                required={config.reasonMode === "required"}
                aria-required={
                  config.reasonMode === "required" ? true : undefined
                }
                aria-invalid={reasonError ? true : undefined}
                aria-describedby={
                  reasonError
                    ? `${reasonHelpId} ${reasonErrorId}`
                    : reasonHelpId
                }
                placeholder={reasonPlaceholder}
                className={cn(
                  "min-h-24 w-full resize-y rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
                  reasonError &&
                    "border-destructive/50 focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
              <div
                id={reasonHelpId}
                className="flex items-center justify-between gap-3 text-xs text-muted-foreground"
              >
                <span>{reasonHelp}</span>
                <span aria-hidden="true">{reason.length}/500</span>
              </div>
              {reasonError ? (
                <p
                  id={reasonErrorId}
                  role="alert"
                  className="flex items-start gap-1.5 text-xs leading-5 text-destructive"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>{reasonError}</span>
                </p>
              ) : null}
            </div>
          ) : null}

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
              type="submit"
              variant={config.destructive ? "destructive" : "default"}
              size="lg"
              disabled={isPending}
              className={cn(
                "h-10 rounded-xl px-4 text-sm font-semibold",
                config.destructive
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
              {isPending ? config.pendingLabel : config.confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
