import { apiFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  CreateDepartmentInput,
  Department,
  UpdateDepartmentInput,
} from "@/types/department";

function getDepartmentPath(departmentId: string): string {
  const normalizedId = departmentId.trim();

  if (!normalizedId) {
    throw new Error("Department ID is required.");
  }

  return `/departments/${encodeURIComponent(normalizedId)}`;
}

export async function getDepartments(): Promise<Department[]> {
  const response = await apiFetch<ApiResponse<Department[]>>("/departments");

  return Array.isArray(response.data) ? response.data : [];
}

export async function createDepartment(
  input: CreateDepartmentInput
): Promise<Department> {
  const body: CreateDepartmentInput = {
    name: input.name.trim(),
  };
  const slug = input.slug?.trim().toLowerCase();

  if (slug) {
    body.slug = slug;
  }

  if (input.description !== undefined) {
    body.description = input.description.trim();
  }

  if (input.icon !== undefined) {
    body.icon = input.icon.trim();
  }

  const response = await apiFetch<ApiResponse<Department>>("/departments", {
    method: "POST",
    body,
  });

  return response.data;
}

export async function updateDepartment(
  departmentId: string,
  input: UpdateDepartmentInput
): Promise<Department> {
  const body: UpdateDepartmentInput = {};

  if (input.name !== undefined) {
    body.name = input.name.trim();
  }

  if (input.slug !== undefined) {
    body.slug = input.slug.trim().toLowerCase();
  }

  if (input.description !== undefined) {
    body.description = input.description.trim();
  }

  if (input.icon !== undefined) {
    body.icon = input.icon.trim();
  }

  if (input.isActive !== undefined) {
    body.isActive = input.isActive;
  }

  const response = await apiFetch<ApiResponse<Department>>(
    getDepartmentPath(departmentId),
    {
      method: "PATCH",
      body,
    }
  );

  return response.data;
}

export async function deactivateDepartment(
  departmentId: string
): Promise<Department> {
  const response = await apiFetch<ApiResponse<Department>>(
    getDepartmentPath(departmentId),
    {
      method: "DELETE",
    }
  );

  return response.data;
}
