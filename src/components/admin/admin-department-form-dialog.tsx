"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { AlertCircle, Building2, LoaderCircle, Pencil, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateDepartment,
  useUpdateDepartment,
} from "@/hooks/use-departments";
import {
  DEPARTMENT_DESCRIPTION_MAX_LENGTH,
  DEPARTMENT_NAME_MAX_LENGTH,
  getDepartmentFormPayload,
  getDepartmentMutationErrorMessage,
  slugifyDepartmentName,
  validateDepartmentForm,
  type DepartmentFormErrors,
  type DepartmentFormMode,
  type DepartmentFormValues,
} from "@/lib/department-management";
import { DepartmentIcon } from "@/lib/department-icons";
import { cn } from "@/lib/utils";
import type { Department } from "@/types/department";

interface AdminDepartmentFormDialogProps {
  mode: DepartmentFormMode;
  department?: Department;
  onClose: () => void;
}

export function AdminDepartmentFormDialog({
  mode,
  department,
  onClose,
}: AdminDepartmentFormDialogProps) {
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const nameId = `${idPrefix}-name`;
  const nameErrorId = `${idPrefix}-name-error`;
  const slugId = `${idPrefix}-slug`;
  const slugHelpId = `${idPrefix}-slug-help`;
  const slugErrorId = `${idPrefix}-slug-error`;
  const descriptionFieldId = `${idPrefix}-description`;
  const descriptionHelpId = `${idPrefix}-description-help`;
  const descriptionErrorId = `${idPrefix}-description-error`;
  const iconId = `${idPrefix}-icon`;
  const iconHelpId = `${idPrefix}-icon-help`;
  const submitErrorId = `${idPrefix}-submit-error`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const isEdit = mode === "edit";

  const [values, setValues] = useState<DepartmentFormValues>(() => ({
    name: department?.name ?? "",
    slug: department?.slug ?? "",
    description: department?.description ?? "",
    icon: department?.icon ?? "",
  }));
  const [errors, setErrors] = useState<DepartmentFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const isPending = isEdit
    ? updateMutation.isPending
    : createMutation.isPending;

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.getElementById(nameId)?.focus();

    return () => {
      previousFocus?.focus();
    };
  }, [nameId]);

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

  const clearFieldError = (field: keyof DepartmentFormErrors) => {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current
    );

    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setSubmitError(null);

    const validationErrors = validateDepartmentForm(values, mode);

    setErrors(validationErrors);

    if (validationErrors.name) {
      document.getElementById(nameId)?.focus();
      return;
    }

    if (validationErrors.slug) {
      document.getElementById(slugId)?.focus();
      return;
    }

    if (validationErrors.description) {
      document.getElementById(descriptionFieldId)?.focus();
      return;
    }

    const payload = getDepartmentFormPayload(values, mode);

    if (!isEdit) {
      createMutation.mutate(payload, {
        onSuccess: (created) => {
          toast.success(
            `${created?.name?.trim() || payload.name} was created.`
          );
          onClose();
        },
        onError: (error) => {
          setSubmitError(
            getDepartmentMutationErrorMessage(
              error,
              "The department could not be created. Please try again."
            )
          );
        },
      });
      return;
    }

    if (!department?._id) {
      setSubmitError("The department could not be identified. Please close this dialog and try again.");
      return;
    }

    updateMutation.mutate(
      { departmentId: department._id, input: payload },
      {
        onSuccess: (updated) => {
          toast.success(
            `${updated?.name?.trim() || payload.name} was updated.`
          );
          onClose();
        },
        onError: (error) => {
          setSubmitError(
            getDepartmentMutationErrorMessage(
              error,
              "The department could not be updated. Please try again."
            )
          );
        },
      }
    );
  };

  const generatedSlugPreview =
    !isEdit && !values.slug.trim()
      ? slugifyDepartmentName(values.name)
      : "";
  const slugHelp = isEdit
    ? "Lowercase letters, numbers, and single hyphens only."
    : generatedSlugPreview
      ? `Leave blank to use the generated slug: ${generatedSlugPreview}`
      : "Leave blank to generate a slug from the department name.";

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
        className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-border/70 bg-card p-5 shadow-xl outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
            >
              {isEdit ? (
                <Pencil className="size-5" />
              ) : (
                <Building2 className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-heading text-lg font-semibold text-foreground"
              >
                {isEdit ? "Edit department" : "Create department"}
              </h2>
              <p
                id={descriptionId}
                className="mt-1 text-sm leading-6 text-muted-foreground"
              >
                {isEdit
                  ? `Update the details for ${
                      department?.name?.trim() || "this department"
                    }.`
                  : "Add a new care department to the PatientCare catalog."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close department form"
            className="shrink-0 rounded-lg"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor={nameId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Department name
            </label>
            <Input
              id={nameId}
              name="name"
              type="text"
              value={values.name}
              onChange={(event) => {
                setValues((current) => ({
                  ...current,
                  name: event.target.value,
                }));
                clearFieldError("name");
              }}
              maxLength={DEPARTMENT_NAME_MAX_LENGTH}
              autoComplete="off"
              disabled={isPending}
              required
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? nameErrorId : undefined}
              placeholder="e.g. Cardiology"
              className="h-10 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
            {errors.name ? (
              <p
                id={nameErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-xs leading-5 text-destructive"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0"
                />
                <span>{errors.name}</span>
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Required. 2–100 characters.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={slugId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Slug {isEdit ? "" : "(optional)"}
            </label>
            <Input
              id={slugId}
              name="slug"
              type="text"
              value={values.slug}
              onChange={(event) => {
                setValues((current) => ({
                  ...current,
                  slug: event.target.value,
                }));
                clearFieldError("slug");
              }}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={isPending}
              required={isEdit}
              aria-required={isEdit ? true : undefined}
              aria-invalid={errors.slug ? true : undefined}
              aria-describedby={
                errors.slug ? `${slugHelpId} ${slugErrorId}` : slugHelpId
              }
              placeholder="e.g. cardiology"
              className="h-10 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
            />
            <p id={slugHelpId} className="text-xs text-muted-foreground">
              {slugHelp}
            </p>
            {errors.slug ? (
              <p
                id={slugErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-xs leading-5 text-destructive"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0"
                />
                <span>{errors.slug}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={descriptionFieldId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Description (optional)
            </label>
            <textarea
              id={descriptionFieldId}
              name="description"
              value={values.description}
              onChange={(event) => {
                setValues((current) => ({
                  ...current,
                  description: event.target.value.slice(
                    0,
                    DEPARTMENT_DESCRIPTION_MAX_LENGTH
                  ),
                }));
                clearFieldError("description");
              }}
              maxLength={DEPARTMENT_DESCRIPTION_MAX_LENGTH}
              rows={4}
              disabled={isPending}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={
                errors.description
                  ? `${descriptionHelpId} ${descriptionErrorId}`
                  : descriptionHelpId
              }
              placeholder="Describe the care and specialists in this department"
              className={cn(
                "min-h-24 w-full resize-y rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
                errors.description &&
                  "border-destructive/50 focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
            <div
              id={descriptionHelpId}
              className="flex items-center justify-between gap-3 text-xs text-muted-foreground"
            >
              <span>Optional. Maximum 1000 characters.</span>
              <span aria-hidden="true">
                {values.description.length}/{DEPARTMENT_DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
            {errors.description ? (
              <p
                id={descriptionErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-xs leading-5 text-destructive"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0"
                />
                <span>{errors.description}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={iconId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Icon (optional)
            </label>
            <div className="flex items-center gap-2">
              <Input
                id={iconId}
                name="icon"
                type="text"
                value={values.icon}
                onChange={(event) => {
                  setValues((current) => ({
                    ...current,
                    icon: event.target.value,
                  }));
                  if (submitError) {
                    setSubmitError(null);
                  }
                }}
                autoComplete="off"
                spellCheck={false}
                disabled={isPending}
                aria-describedby={iconHelpId}
                placeholder="e.g. heart-pulse"
                className="h-10 flex-1 rounded-xl border-border bg-white px-3 text-sm shadow-xs"
              />
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-muted/30 text-primary"
              >
                <DepartmentIcon icon={values.icon} className="size-5" />
              </span>
            </div>
            <p id={iconHelpId} className="text-xs leading-5 text-muted-foreground">
              Icon key shown in the catalog (for example: heart-pulse, brain,
              baby, scan-face, bone, stethoscope). Unknown keys use a default
              medical icon.
            </p>
          </div>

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
              size="lg"
              disabled={isPending}
              className="h-10 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
            >
              {isPending ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : null}
              {isPending
                ? isEdit
                  ? "Saving changes..."
                  : "Creating department..."
                : isEdit
                  ? "Save changes"
                  : "Create department"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
