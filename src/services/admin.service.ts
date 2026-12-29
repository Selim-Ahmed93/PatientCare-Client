import { apiFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  AdminAnalytics,
  AdminAnalyticsQueryParams,
  AdminDashboardStats,
  AdminDoctorActionResponse,
  AdminDoctorDetailData,
  AdminPendingDoctorsData,
  AdminPendingDoctorsQueryParams,
  AdminPagination,
  AdminUserDetailData,
  AdminUserRoleUpdateResult,
  AdminUsersListData,
  AdminUsersQueryParams,
  AdminUserStatusUpdateResult,
  RejectAdminDoctorInput,
  SuspendAdminDoctorInput,
  UpdateAdminUserRoleInput,
  UpdateAdminUserStatusInput,
} from "@/types/admin";

function buildQueryString(
  entries: Array<[string, string | number | undefined]>
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function normalizePagination(
  pagination: AdminPagination | null | undefined,
  fallbackPage: number,
  fallbackLimit: number
): AdminPagination {
  return {
    page: pagination?.page ?? fallbackPage,
    limit: pagination?.limit ?? fallbackLimit,
    total: pagination?.total ?? 0,
    totalPages: pagination?.totalPages ?? 0,
  };
}

export async function getAdminStats(): Promise<AdminDashboardStats> {
  const response = await apiFetch<ApiResponse<AdminDashboardStats>>(
    "/admin/stats"
  );

  return response.data;
}

export async function getAdminAnalytics(
  params: AdminAnalyticsQueryParams = {}
): Promise<AdminAnalytics> {
  const query = buildQueryString([
    ["startDate", params.startDate?.trim() || undefined],
    ["endDate", params.endDate?.trim() || undefined],
  ]);
  const response = await apiFetch<ApiResponse<AdminAnalytics>>(
    `/admin/analytics${query}`
  );

  return response.data;
}

export async function getAdminUsers(
  params: AdminUsersQueryParams = {}
): Promise<AdminUsersListData> {
  const fallbackPage = params.page ?? 1;
  const fallbackLimit = params.limit ?? 20;
  const query = buildQueryString([
    ["page", params.page],
    ["limit", params.limit],
    ["role", params.role],
    ["status", params.status],
    ["search", params.search?.trim() || undefined],
  ]);
  const response = await apiFetch<ApiResponse<AdminUsersListData>>(
    `/admin/users${query}`
  );
  const data = response.data;

  return {
    users: Array.isArray(data?.users) ? data.users : [],
    pagination: normalizePagination(
      data?.pagination,
      fallbackPage,
      fallbackLimit
    ),
  };
}

export async function getAdminUserDetail(
  userId: string
): Promise<AdminUserDetailData> {
  const normalizedId = userId.trim();
  const response = await apiFetch<ApiResponse<AdminUserDetailData>>(
    `/admin/users/${encodeURIComponent(normalizedId)}`
  );

  return response.data;
}

export async function updateAdminUserRole(
  userId: string,
  input: UpdateAdminUserRoleInput
): Promise<AdminUserRoleUpdateResult> {
  const normalizedId = userId.trim();
  const reason = input.reason?.trim();
  const body: UpdateAdminUserRoleInput =
    reason && reason.length > 0
      ? { role: input.role, reason }
      : { role: input.role };
  const response = await apiFetch<ApiResponse<AdminUserRoleUpdateResult>>(
    `/admin/users/${encodeURIComponent(normalizedId)}/role`,
    {
      method: "PATCH",
      body,
    }
  );

  return response.data;
}

export async function updateAdminUserStatus(
  userId: string,
  input: UpdateAdminUserStatusInput
): Promise<AdminUserStatusUpdateResult> {
  const normalizedId = userId.trim();
  const reason = input.reason?.trim();
  const body: UpdateAdminUserStatusInput =
    reason && reason.length > 0
      ? { status: input.status, reason }
      : { status: input.status };
  const response = await apiFetch<ApiResponse<AdminUserStatusUpdateResult>>(
    `/admin/users/${encodeURIComponent(normalizedId)}/status`,
    {
      method: "PATCH",
      body,
    }
  );

  return response.data;
}

export async function getPendingAdminDoctors(
  params: AdminPendingDoctorsQueryParams = {}
): Promise<AdminPendingDoctorsData> {
  const fallbackPage = params.page ?? 1;
  const fallbackLimit = params.limit ?? 10;
  const query = buildQueryString([
    ["page", params.page],
    ["limit", params.limit],
  ]);
  const response = await apiFetch<ApiResponse<AdminPendingDoctorsData>>(
    `/admin/doctors/pending${query}`
  );
  const data = response.data;

  return {
    applications: Array.isArray(data?.applications)
      ? data.applications
      : [],
    pagination: normalizePagination(
      data?.pagination,
      fallbackPage,
      fallbackLimit
    ),
  };
}

export async function getAdminDoctorDetail(
  doctorId: string
): Promise<AdminDoctorDetailData> {
  const normalizedId = doctorId.trim();
  const response = await apiFetch<ApiResponse<AdminDoctorDetailData>>(
    `/admin/doctors/${encodeURIComponent(normalizedId)}`
  );

  return response.data;
}

export async function approveAdminDoctor(
  doctorId: string
): Promise<AdminDoctorActionResponse> {
  const normalizedId = doctorId.trim();
  const response = await apiFetch<ApiResponse<AdminDoctorActionResponse>>(
    `/admin/doctors/${encodeURIComponent(normalizedId)}/approve`,
    {
      method: "PATCH",
    }
  );

  return response.data;
}

export async function rejectAdminDoctor(
  doctorId: string,
  input: RejectAdminDoctorInput
): Promise<AdminDoctorActionResponse> {
  const normalizedId = doctorId.trim();
  const response = await apiFetch<ApiResponse<AdminDoctorActionResponse>>(
    `/admin/doctors/${encodeURIComponent(normalizedId)}/reject`,
    {
      method: "PATCH",
      body: { reason: input.reason.trim() },
    }
  );

  return response.data;
}

export async function suspendAdminDoctor(
  doctorId: string,
  input: SuspendAdminDoctorInput = {}
): Promise<AdminDoctorActionResponse> {
  const normalizedId = doctorId.trim();
  const reason = input.reason?.trim();
  const response = await apiFetch<ApiResponse<AdminDoctorActionResponse>>(
    `/admin/doctors/${encodeURIComponent(normalizedId)}/suspend`,
    {
      method: "PATCH",
      body: reason && reason.length > 0 ? { reason } : {},
    }
  );

  return response.data;
}

export async function reactivateAdminDoctor(
  doctorId: string
): Promise<AdminDoctorActionResponse> {
  const normalizedId = doctorId.trim();
  const response = await apiFetch<ApiResponse<AdminDoctorActionResponse>>(
    `/admin/doctors/${encodeURIComponent(normalizedId)}/reactivate`,
    {
      method: "PATCH",
    }
  );

  return response.data;
}
