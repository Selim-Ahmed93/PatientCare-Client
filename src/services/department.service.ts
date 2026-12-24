import { apiFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { Department } from "@/types/department";

export async function getDepartments(): Promise<Department[]> {
  const response = await apiFetch<ApiResponse<Department[]>>("/departments");

  return Array.isArray(response.data) ? response.data : [];
}
