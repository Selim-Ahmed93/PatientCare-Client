import { apiFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  Appointment,
  AppointmentPagination,
  AppointmentStatus,
  AppointmentsListData,
  CreateAppointmentInput,
  MyAppointmentsQueryParams,
  PatientDashboardAppointmentsQueryParams,
} from "@/types/appointment";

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

function normalizeAppointmentsListData(
  data: AppointmentsListData | null | undefined,
  fallbackPage = 1,
  fallbackLimit = 10
): AppointmentsListData {
  const pagination: AppointmentPagination = {
    total: data?.pagination?.total ?? 0,
    page: data?.pagination?.page ?? fallbackPage,
    limit: data?.pagination?.limit ?? fallbackLimit,
    totalPages: data?.pagination?.totalPages ?? 0,
  };

  return {
    appointments: Array.isArray(data?.appointments)
      ? data.appointments
      : [],
    pagination,
  };
}

export async function createAppointment(
  input: CreateAppointmentInput
): Promise<Appointment> {
  const response = await apiFetch<ApiResponse<Appointment>>("/appointments", {
    method: "POST",
    body: { slotId: input.slotId },
  });

  return response.data;
}

export async function getMyAppointments(
  params: MyAppointmentsQueryParams = {}
): Promise<AppointmentsListData> {
  const query = buildQueryString([
    ["page", params.page],
    ["limit", params.limit],
    ["status", params.status],
  ]);

  const response = await apiFetch<ApiResponse<AppointmentsListData>>(
    `/appointments/me${query}`
  );

  return normalizeAppointmentsListData(
    response.data,
    params.page ?? 1,
    params.limit ?? 10
  );
}

export async function getAppointmentDetail(
  appointmentId: string
): Promise<Appointment> {
  const normalizedId = appointmentId.trim();
  const response = await apiFetch<ApiResponse<Appointment>>(
    `/appointments/${encodeURIComponent(normalizedId)}`
  );

  return response.data;
}

export async function cancelAppointment(
  appointmentId: string,
  cancellationReason?: string
): Promise<Appointment> {
  const normalizedId = appointmentId.trim();
  const trimmedReason = cancellationReason?.trim() ?? "";
  const body =
    trimmedReason.length > 0
      ? { cancellationReason: trimmedReason }
      : {};

  const response = await apiFetch<ApiResponse<Appointment>>(
    `/appointments/${encodeURIComponent(normalizedId)}/cancel`,
    {
      method: "PATCH",
      body,
    }
  );

  return response.data;
}

export async function getUpcomingAppointments(
  params: PatientDashboardAppointmentsQueryParams = {}
): Promise<AppointmentsListData> {
  const query = buildQueryString([
    ["page", params.page],
    ["limit", params.limit],
  ]);

  const response = await apiFetch<ApiResponse<AppointmentsListData>>(
    `/patients/appointments/upcoming${query}`
  );

  return normalizeAppointmentsListData(
    response.data,
    params.page ?? 1,
    params.limit ?? 10
  );
}

export async function getAppointmentHistory(
  params: PatientDashboardAppointmentsQueryParams = {}
): Promise<AppointmentsListData> {
  const query = buildQueryString([
    ["page", params.page],
    ["limit", params.limit],
  ]);

  const response = await apiFetch<ApiResponse<AppointmentsListData>>(
    `/patients/appointments/history${query}`
  );

  return normalizeAppointmentsListData(
    response.data,
    params.page ?? 1,
    params.limit ?? 10
  );
}

export function isAppointmentStatus(
  value: string | null | undefined
): value is AppointmentStatus {
  return (
    value === "PENDING_PAYMENT" ||
    value === "CONFIRMED" ||
    value === "IN_PROGRESS" ||
    value === "COMPLETED" ||
    value === "CANCELLED" ||
    value === "EXPIRED"
  );
}
