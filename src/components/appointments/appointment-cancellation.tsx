"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { AlertCircle, LoaderCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCancelAppointment } from "@/hooks/use-appointments";
import { ApiError } from "@/lib/api-client";
import type { Appointment } from "@/types/appointment";

interface AppointmentCancellationProps {
  appointment: Appointment;
}

export function AppointmentCancellation({
  appointment,
}: AppointmentCancellationProps) {
  const reasonId = useId();
  const errorId = useId();
  const submittingRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const cancelMutation = useCancelAppointment();

  const handleOpen = () => {
    setServerError(null);
    setReasonError(null);
    setIsOpen(true);
  };

  const handleClose = () => {
    if (cancelMutation.isPending) {
      return;
    }

    setIsOpen(false);
    setReason("");
    setReasonError(null);
    setServerError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (cancelMutation.isPending || submittingRef.current) {
      return;
    }

    const trimmedReason = reason.trim();

    if (trimmedReason.length > 500) {
      setReasonError(
        "Cancellation reason cannot exceed 500 characters."
      );
      return;
    }

    submittingRef.current = true;
    setReasonError(null);
    setServerError(null);

    cancelMutation.mutate(
      {
        appointmentId: appointment._id,
        cancellationReason:
          trimmedReason.length > 0 ? trimmedReason : undefined,
      },
      {
        onSuccess: () => {
          submittingRef.current = false;
          toast.success(
            "Appointment cancelled. The reserved slot has been released."
          );
          setIsOpen(false);
          setReason("");
        },
        onError: (error) => {
          submittingRef.current = false;
          const message =
            error instanceof ApiError && error.message
              ? error.message
              : "Unable to cancel this appointment. Please try again.";
          const isConflict =
            error instanceof ApiError &&
            (error.status === 409 || error.status === 404);

          setServerError(
            isConflict
              ? `${message} The latest appointment status has been refreshed.`
              : message
          );
        },
      }
    );
  };

  if (!isOpen) {
    return (
      <div className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Need to cancel?
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          This appointment is awaiting payment, so you can cancel it
          before the hold expires. The reserved slot will be released
          immediately.
        </p>
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-xs leading-5 text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
            />
            <p>{serverError}</p>
          </div>
        ) : null}
        <Button
          type="button"
          variant="destructive"
          size="lg"
          onClick={handleOpen}
          className="h-10 w-full rounded-xl text-sm font-semibold"
        >
          <XCircle aria-hidden="true" className="size-4" />
          Cancel appointment
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-4"
    >
      <div>
        <h2 className="font-heading text-base font-semibold text-foreground">
          Cancel this reservation?
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Cancelling is final for this pending reservation. The slot is
          returned to available slots.
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={reasonId}
          className="block text-sm font-semibold text-foreground"
        >
          Cancellation reason{" "}
          <span className="font-normal text-muted-foreground">
            (optional)
          </span>
        </label>
        <textarea
          id={reasonId}
          name="cancellationReason"
          rows={3}
          maxLength={500}
          value={reason}
          disabled={cancelMutation.isPending}
          onChange={(event) => {
            setReason(event.target.value);
            if (reasonError) setReasonError(null);
            if (serverError) setServerError(null);
          }}
          aria-invalid={Boolean(reasonError)}
          aria-describedby={
            reasonError
              ? `${reasonId}-hint ${errorId}`
              : `${reasonId}-hint`
          }
          placeholder="Optional: let the clinic know why you are cancelling."
          className="w-full resize-y rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
        />
        <div
          id={`${reasonId}-hint`}
          className="flex items-center justify-between gap-3 text-xs text-muted-foreground"
        >
          <span>Maximum 500 characters.</span>
          <span>{reason.length}/500</span>
        </div>
      </div>

      {reasonError ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <span>{reasonError}</span>
        </p>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-white px-3 py-2.5 text-xs leading-5 text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <p>{serverError}</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="submit"
          variant="destructive"
          size="lg"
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
              <XCircle aria-hidden="true" className="size-4" />
              Confirm cancellation
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={handleClose}
          disabled={cancelMutation.isPending}
          className="h-10 flex-1 rounded-xl bg-white text-sm font-semibold"
        >
          Keep appointment
        </Button>
      </div>
    </form>
  );
}
