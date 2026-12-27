"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Clock,
  LoaderCircle,
  MapPin,
  Pencil,
  ReceiptText,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCancelOperatorSlot } from "@/hooks/use-operator-slots";
import { ApiError } from "@/lib/api-client";
import {
  formatConsultationMode,
  formatCurrency,
} from "@/lib/format";
import {
  canCancelOperatorSlot,
  canEditOperatorSlot,
  formatSlotStatus,
  isSlotFuture,
  normalizeSlotStatus,
} from "@/lib/operator-slot";
import { formatSlotTimeRange } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type { OperatorSlot } from "@/types/slot";

const STATUS_BADGE_STYLES: Record<string, string> = {
  AVAILABLE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  HELD: "border-amber-200 bg-amber-50 text-amber-800",
  BOOKED: "border-sky-200 bg-sky-50 text-sky-800",
  CANCELLED: "border-border bg-muted text-muted-foreground",
};

const STATUS_DOT_STYLES: Record<string, string> = {
  AVAILABLE: "bg-emerald-500",
  HELD: "bg-amber-500",
  BOOKED: "bg-sky-500",
  CANCELLED: "bg-muted-foreground",
};

const FALLBACK_BADGE_STYLE =
  "border-primary/15 bg-accent text-accent-foreground";
const FALLBACK_DOT_STYLE = "bg-primary";

function getSlotNote(slot: OperatorSlot, nowMs: number): string {
  const normalized = normalizeSlotStatus(slot.status);

  if (normalized === "AVAILABLE") {
    return isSlotFuture(slot, nowMs)
      ? "Future available slot. You can edit its timing, mode, or fee, or cancel it."
      : "This slot's start time has passed. Editing is unavailable, but the slot can still be cancelled.";
  }

  if (normalized === "HELD") {
    return "Temporarily held by a pending patient reservation. It cannot be edited or cancelled until the hold is released.";
  }

  if (normalized === "BOOKED") {
    return "Booked by a patient appointment. It cannot be edited or cancelled.";
  }

  if (normalized === "CANCELLED") {
    return "Cancelled. This slot is no longer offered to patients.";
  }

  return "This slot cannot be edited or cancelled from here.";
}

interface OperatorSlotCardProps {
  slot: OperatorSlot;
  nowMs: number;
  isEditing: boolean;
  onEdit: (slot: OperatorSlot) => void;
}

export function OperatorSlotCard({
  slot,
  nowMs,
  isEditing,
  onEdit,
}: OperatorSlotCardProps) {
  const submittingRef = useRef(false);
  const cancelMutation = useCancelOperatorSlot();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(
    null
  );

  const normalizedStatus = normalizeSlotStatus(slot.status);
  const badgeClassName =
    STATUS_BADGE_STYLES[normalizedStatus] ?? FALLBACK_BADGE_STYLE;
  const dotClassName =
    STATUS_DOT_STYLES[normalizedStatus] ?? FALLBACK_DOT_STYLE;
  const canEdit = canEditOperatorSlot(slot, nowMs);
  const canCancel = canCancelOperatorSlot(slot);
  const isInPerson =
    (slot.consultationMode ?? "").trim().toUpperCase() ===
    "IN_PERSON";
  const ModeIcon = isInPerson ? MapPin : Video;

  const handleConfirmCancel = () => {
    if (cancelMutation.isPending || submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setCancelError(null);

    cancelMutation.mutate(slot._id, {
      onSuccess: () => {
        submittingRef.current = false;
        setConfirmingCancel(false);
        setCancelError(null);
        toast.success(
          "Slot cancelled. It is no longer available to patients."
        );
      },
      onError: (error) => {
        submittingRef.current = false;
        const status = error instanceof ApiError ? error.status : 0;
        const message =
          error instanceof ApiError && error.message
            ? error.message
            : "Unable to cancel this slot. Please try again.";
        const isConflict = status === 404 || status === 409;

        setCancelError(
          isConflict
            ? `${message} Your slot list has been refreshed.`
            : message
        );
      },
    });
  };

  return (
    <article
      aria-busy={cancelMutation.isPending ? "true" : undefined}
      className={cn(
        "flex h-full flex-col rounded-2xl border bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md",
        isEditing
          ? "border-primary ring-2 ring-primary/20"
          : "border-border/80"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            <Clock className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-sm font-semibold leading-5 text-foreground">
              {formatSlotTimeRange(slot)}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              {slot.timeZone}
            </p>
          </div>
        </div>

        <Badge
          variant="secondary"
          className={cn(
            "shrink-0 gap-1.5 border px-2 py-0.5 text-[11px] font-semibold",
            badgeClassName
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-1.5 rounded-full", dotClassName)}
          />
          {formatSlotStatus(slot.status)}
        </Badge>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-3 text-sm">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Mode
          </dt>
          <dd className="mt-1 flex items-center gap-1.5 font-medium text-foreground">
            <ModeIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-primary"
            />
            {formatConsultationMode(slot.consultationMode)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ReceiptText aria-hidden="true" className="size-3" />
            Fee
          </dt>
          <dd className="mt-1 font-heading text-base font-bold text-foreground">
            {formatCurrency(slot.consultationFee)}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        {getSlotNote(slot, nowMs)}
      </p>

      {confirmingCancel && canCancel ? (
        <div className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3.5">
          <p className="text-sm font-semibold text-foreground">
            Cancel this available slot?
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Patients will no longer see or book this slot. This cannot
            be undone.
          </p>

          {cancelError ? (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/25 bg-white px-3 py-2.5 text-xs leading-5 text-destructive"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0"
              />
              <p>{cancelError}</p>
            </div>
          ) : null}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="destructive"
              size="lg"
              onClick={handleConfirmCancel}
              disabled={cancelMutation.isPending}
              className="h-10 flex-1 rounded-xl text-sm font-semibold"
            >
              {cancelMutation.isPending ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Cancelling...
                </>
              ) : (
                <>
                  <Trash2 aria-hidden="true" className="size-4" />
                  Confirm cancel
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => {
                setConfirmingCancel(false);
                setCancelError(null);
              }}
              disabled={cancelMutation.isPending}
              className="h-10 flex-1 rounded-xl bg-white text-sm font-semibold"
            >
              Keep slot
            </Button>
          </div>
        </div>
      ) : canEdit || canCancel ? (
        <div className="mt-4 flex flex-col gap-2 border-t border-border/70 pt-4 sm:flex-row">
          {canEdit ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => onEdit(slot)}
              disabled={isEditing || cancelMutation.isPending}
              className="h-10 flex-1 rounded-xl bg-white text-sm font-semibold"
            >
              <Pencil aria-hidden="true" className="size-4" />
              {isEditing ? "Editing slot" : "Edit slot"}
            </Button>
          ) : null}
          {canCancel ? (
            <Button
              type="button"
              variant="destructive"
              size="lg"
              onClick={() => {
                setCancelError(null);
                setConfirmingCancel(true);
              }}
              disabled={cancelMutation.isPending}
              className="h-10 flex-1 rounded-xl text-sm font-semibold"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Cancel slot
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
