"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarPlus,
  Clock,
  LoaderCircle,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateOperatorSlot,
  useUpdateOperatorSlot,
} from "@/hooks/use-operator-slots";
import { ApiError } from "@/lib/api-client";
import { buildAuthHref } from "@/lib/auth-redirect";
import {
  createEmptySlotFormValues,
  validateSlotForm,
  type SlotFormErrors,
  type SlotFormField,
  type SlotFormValues,
} from "@/lib/operator-slot";
import { cn } from "@/lib/utils";
import type { OperatorSlot, SlotConsultationMode } from "@/types/slot";

const MODE_OPTIONS: Array<{
  value: SlotConsultationMode;
  label: string;
}> = [
  { value: "ONLINE", label: "Online" },
  { value: "IN_PERSON", label: "In person" },
];

interface OperatorSlotFormProps {
  mode: "create" | "edit";
  slotId?: string;
  initialValues?: SlotFormValues;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  onCancelEdit?: () => void;
  onSaved?: (slot: OperatorSlot) => void;
}

function FormField({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-foreground"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium leading-5 text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="text-xs leading-5 text-muted-foreground"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function OperatorSlotForm({
  mode,
  slotId,
  initialValues,
  headingRef,
  onCancelEdit,
  onSaved,
}: OperatorSlotFormProps) {
  const idPrefix = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const submittingRef = useRef(false);
  const createMutation = useCreateOperatorSlot();
  const updateMutation = useUpdateOperatorSlot();
  const isEditing = mode === "edit";
  const isSubmitting =
    createMutation.isPending || updateMutation.isPending;

  const [values, setValues] = useState<SlotFormValues>(() =>
    initialValues
      ? { ...initialValues }
      : createEmptySlotFormValues()
  );
  const [errors, setErrors] = useState<SlotFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverErrorStatus, setServerErrorStatus] = useState<
    number | null
  >(null);

  const fieldId = (field: SlotFormField) => `${idPrefix}-${field}`;

  const clearFeedback = () => {
    if (serverError) {
      setServerError(null);
      setServerErrorStatus(null);
    }
  };

  const updateField = <K extends SlotFormField>(
    field: K,
    value: SlotFormValues[K]
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
    clearFeedback();
  };

  const handleModeChange = (value: unknown) => {
    if (value === "ONLINE" || value === "IN_PERSON") {
      updateField("consultationMode", value);
    }
  };

  const handleSuccess = (slot: OperatorSlot) => {
    submittingRef.current = false;
    toast.success(
      isEditing
        ? "Availability slot updated successfully."
        : "Availability slot created successfully."
    );
    onSaved?.(slot);

    if (isEditing) {
      return;
    }

    setValues((current) => ({
      ...createEmptySlotFormValues(),
      timeZone: current.timeZone,
      consultationMode: current.consultationMode,
    }));
    setErrors({});
    setServerError(null);
    setServerErrorStatus(null);
  };

  const handleError = (error: Error) => {
    submittingRef.current = false;
    const status = error instanceof ApiError ? error.status : 0;
    const fallbackMessage = isEditing
      ? "Unable to update this slot. Please try again."
      : "Unable to create this slot. Please try again.";
    const baseMessage =
      error instanceof ApiError && error.message
        ? error.message
        : fallbackMessage;

    if (status === 401) {
      setServerError(
        "Your session has expired. Sign in again to manage slots."
      );
    } else if (status === 409) {
      setServerError(
        `${baseMessage} Your slot list has been refreshed; review existing slots and choose another time.`
      );
    } else if (status === 404) {
      setServerError(
        `${baseMessage} Your slot list has been refreshed.`
      );
    } else {
      setServerError(baseMessage);
    }

    setServerErrorStatus(status);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || submittingRef.current) {
      return;
    }

    const validation = validateSlotForm(values, {
      nowMs: Date.now(),
      requireFuture: true,
    });

    if (!validation.input) {
      setErrors(validation.errors);
      setServerError(null);
      setServerErrorStatus(null);

      const firstInvalidField = (
        Object.keys(validation.errors) as SlotFormField[]
      ).find((field) => Boolean(validation.errors[field]));

      if (firstInvalidField) {
        requestAnimationFrame(() => {
          const element =
            formRef.current?.querySelector<HTMLElement>(
              `[name="${firstInvalidField}"]`
            ) ??
            document.getElementById(fieldId(firstInvalidField));
          element?.focus();
        });
      }

      return;
    }

    submittingRef.current = true;
    setErrors({});
    setServerError(null);
    setServerErrorStatus(null);

    if (isEditing && slotId) {
      updateMutation.mutate(
        { slotId, input: validation.input },
        {
          onSuccess: handleSuccess,
          onError: handleError,
        }
      );
      return;
    }

    createMutation.mutate(validation.input, {
      onSuccess: handleSuccess,
      onError: handleError,
    });
  };

  const timeZoneDescribedBy = errors.timeZone
    ? `${fieldId("timeZone")}-error`
    : `${fieldId("timeZone")}-hint`;

  return (
    <section
      aria-labelledby={`${idPrefix}-form-heading`}
      className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            {isEditing ? (
              <Clock className="size-5" />
            ) : (
              <CalendarPlus className="size-5" />
            )}
          </span>
          <div>
            <h2
              id={`${idPrefix}-form-heading`}
              ref={headingRef}
              tabIndex={-1}
              className="font-heading text-xl font-bold tracking-tight text-foreground focus:outline-none"
            >
              {isEditing
                ? "Edit availability slot"
                : "Add availability slot"}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              {isEditing
                ? "Update this future available slot. Changes apply to the slot patients see on your public profile."
                : "Create a future available slot with its local date, time, time zone, consultation mode, and fee."}
            </p>
          </div>
        </div>

        {isEditing && onCancelEdit ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancelEdit}
            disabled={isSubmitting}
            className="h-10 w-fit rounded-xl bg-white px-4 text-sm font-semibold"
          >
            <X aria-hidden="true" className="size-4" />
            Cancel edit
          </Button>
        ) : null}
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 space-y-5"
      >
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <div className="min-w-0">
              <p className="leading-5">{serverError}</p>
              {serverErrorStatus === 401 ? (
                <Link
                  href={buildAuthHref("/login", "/operator/slots")}
                  prefetch={false}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-2.5 h-8 rounded-lg bg-white px-3 text-xs font-semibold"
                  )}
                >
                  Sign in again
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField
            id={fieldId("date")}
            label="Date"
            error={errors.date}
          >
            <Input
              id={fieldId("date")}
              name="date"
              type="date"
              value={values.date}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("date", event.target.value)
              }
              aria-invalid={Boolean(errors.date)}
              aria-describedby={
                errors.date
                  ? `${fieldId("date")}-error`
                  : undefined
              }
              className="h-11 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
          </FormField>

          <FormField
            id={fieldId("timeZone")}
            label="Time zone (IANA)"
            hint="Use an IANA zone such as Asia/Dhaka or America/New_York."
            error={errors.timeZone}
          >
            <Input
              id={fieldId("timeZone")}
              name="timeZone"
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="Asia/Dhaka"
              value={values.timeZone}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("timeZone", event.target.value)
              }
              aria-invalid={Boolean(errors.timeZone)}
              aria-describedby={timeZoneDescribedBy}
              className="h-11 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
          </FormField>

          <FormField
            id={fieldId("consultationMode")}
            label="Consultation mode"
            error={errors.consultationMode}
          >
            <Select
              items={MODE_OPTIONS}
              value={values.consultationMode}
              onValueChange={handleModeChange}
              disabled={isSubmitting}
            >
              <SelectTrigger
                id={fieldId("consultationMode")}
                aria-invalid={Boolean(errors.consultationMode)}
                aria-describedby={
                  errors.consultationMode
                    ? `${fieldId("consultationMode")}-error`
                    : undefined
                }
                className="h-11! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-11!"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                {MODE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            id={fieldId("startTime")}
            label="Start time"
            error={errors.startTime}
          >
            <Input
              id={fieldId("startTime")}
              name="startTime"
              type="time"
              value={values.startTime}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("startTime", event.target.value)
              }
              aria-invalid={Boolean(errors.startTime)}
              aria-describedby={
                errors.startTime
                  ? `${fieldId("startTime")}-error`
                  : undefined
              }
              className="h-11 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
          </FormField>

          <FormField
            id={fieldId("endTime")}
            label="End time"
            hint="Must be later on the same local calendar date."
            error={errors.endTime}
          >
            <Input
              id={fieldId("endTime")}
              name="endTime"
              type="time"
              value={values.endTime}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("endTime", event.target.value)
              }
              aria-invalid={Boolean(errors.endTime)}
              aria-describedby={
                errors.endTime
                  ? `${fieldId("endTime")}-error`
                  : `${fieldId("endTime")}-hint`
              }
              className="h-11 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
          </FormField>

          <FormField
            id={fieldId("consultationFee")}
            label="Consultation fee"
            hint="A positive amount for this slot."
            error={errors.consultationFee}
          >
            <Input
              id={fieldId("consultationFee")}
              name="consultationFee"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0"
              value={values.consultationFee}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("consultationFee", event.target.value)
              }
              aria-invalid={Boolean(errors.consultationFee)}
              aria-describedby={
                errors.consultationFee
                  ? `${fieldId("consultationFee")}-error`
                  : `${fieldId("consultationFee")}-hint`
              }
              className="h-11 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
          </FormField>
        </div>

        <div className="flex flex-col gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
          {isEditing && onCancelEdit ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onCancelEdit}
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-white px-4 text-sm font-semibold sm:w-auto"
            >
              Cancel
            </Button>
          ) : null}
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
                {isEditing ? "Saving changes..." : "Creating slot..."}
              </>
            ) : isEditing ? (
              <>
                <Save aria-hidden="true" className="size-4" />
                Save changes
              </>
            ) : (
              <>
                <CalendarPlus
                  aria-hidden="true"
                  className="size-4"
                />
                Create slot
              </>
            )}
          </Button>
        </div>
      </form>
    </section>
  );
}
