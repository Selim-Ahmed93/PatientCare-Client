import { apiFetch } from "@/lib/api-client";
import type { ApiResponse, Pagination } from "@/types/api";
import type {
  Doctor,
  DoctorCatalogResponse,
  DoctorDetail,
  DoctorQueryParams,
} from "@/types/doctor";

export interface DoctorCatalogData {
  doctors: Doctor[];
  pagination: Pagination;
}

const EMPTY_PAGINATION: Pagination = {
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function buildDoctorQueryString(params: DoctorQueryParams): string {
  const searchParams = new URLSearchParams();

  const entries: Array<[string, string | number | undefined]> = [
    ["departmentId", params.departmentId],
    ["minFee", params.minFee],
    ["maxFee", params.maxFee],
    ["city", params.city?.trim() || undefined],
    ["state", params.state?.trim() || undefined],
    ["country", params.country?.trim() || undefined],
    ["search", params.search?.trim() || undefined],
    ["sort", params.sort],
    ["page", params.page],
    ["limit", params.limit],
  ];

  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export async function getDoctors(
  params: DoctorQueryParams = {}
): Promise<DoctorCatalogData> {
  const query = buildDoctorQueryString(params);
  const response = await apiFetch<DoctorCatalogResponse>(`/doctors${query}`);

  return {
    doctors: Array.isArray(response.data) ? response.data : [],
    pagination: response.pagination ?? {
      ...EMPTY_PAGINATION,
      limit: params.limit ?? EMPTY_PAGINATION.limit,
    },
  };
}

export async function getDoctorDetail(
  doctorId: string
): Promise<DoctorDetail> {
  const normalizedId = doctorId.trim();
  const response = await apiFetch<ApiResponse<DoctorDetail>>(
    `/doctors/${encodeURIComponent(normalizedId)}`
  );

  return response.data;
}
