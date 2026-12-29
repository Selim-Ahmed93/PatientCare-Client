import { ApiError } from "@/lib/api-client";

export const DEPARTMENT_NAME_MIN_LENGTH = 2;
export const DEPARTMENT_NAME_MAX_LENGTH = 100;
export const DEPARTMENT_DESCRIPTION_MAX_LENGTH = 1000;
export const DEPARTMENT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type DepartmentFormMode = "create" | "edit";

export interface DepartmentFormValues {
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface DepartmentFormErrors {
  name?: string;
  slug?: string;
  description?: string;
}

export function slugifyDepartmentName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function validateDepartmentForm(
  values: DepartmentFormValues,
  mode: DepartmentFormMode
): DepartmentFormErrors {
  const errors: DepartmentFormErrors = {};
  const name = values.name.trim();

  if (
    name.length < DEPARTMENT_NAME_MIN_LENGTH ||
    name.length > DEPARTMENT_NAME_MAX_LENGTH
  ) {
    errors.name =
      "Department name must be between 2 and 100 characters.";
  }

  const slug = values.slug.trim().toLowerCase();

  if (mode === "edit") {
    if (!slug) {
      errors.slug = "Department slug is required.";
    } else if (!DEPARTMENT_SLUG_PATTERN.test(slug)) {
      errors.slug = "Please provide a valid department slug.";
    }
  } else if (slug) {
    if (!DEPARTMENT_SLUG_PATTERN.test(slug)) {
      errors.slug = "Please provide a valid department slug.";
    }
  } else if (name.length >= DEPARTMENT_NAME_MIN_LENGTH) {
    const generatedSlug = slugifyDepartmentName(name);

    if (!DEPARTMENT_SLUG_PATTERN.test(generatedSlug)) {
      errors.slug =
        "A slug could not be generated from this name. Enter a slug manually using lowercase letters, numbers, and single hyphens.";
    }
  }

  if (
    values.description.trim().length > DEPARTMENT_DESCRIPTION_MAX_LENGTH
  ) {
    errors.description =
      "Description cannot exceed 1000 characters.";
  }

  return errors;
}

export function getDepartmentFormPayload(
  values: DepartmentFormValues,
  mode: DepartmentFormMode
): { name: string; slug: string; description: string; icon: string } {
  const name = values.name.trim();
  const enteredSlug = values.slug.trim().toLowerCase();

  return {
    name,
    slug:
      enteredSlug || (mode === "create" ? slugifyDepartmentName(name) : ""),
    description: values.description.trim(),
    icon: values.icon.trim(),
  };
}

export function getDepartmentMutationErrorMessage(
  error: Error,
  fallback: string
): string {
  if (error instanceof ApiError) {
    const message = error.message?.trim();

    if (message) {
      return message;
    }

    switch (error.status) {
      case 400:
        return "The department data is invalid. Check the form fields and try again.";
      case 403:
        return "You do not have permission to manage departments.";
      case 404:
        return "This department no longer exists. The department list will be refreshed.";
      case 409:
        return "A department with this slug already exists.";
      default:
        return fallback;
    }
  }

  return error.message?.trim() || fallback;
}
