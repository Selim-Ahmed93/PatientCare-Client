import { apiFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  CreateSlotInput,
  DoctorSlotQueryParams,
  DoctorSlotsData,
  OperatorSlot,
  SlotPagination,
  UpdateSlotInput,
} from "@/types/slot";

function buildDoctorSlotQueryString(
  params: DoctorSlotQueryParams
): string {
  const searchParams = new URLSearchParams();
  const entries: Array<[string, string | number | undefined]> = [
    ["date", params.date?.trim() || undefined],
    ["consultationMode", params.consultationMode],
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

export async function getDoctorSlots(
  doctorId: string,
  params: DoctorSlotQueryParams = {}
): Promise<DoctorSlotsData> {
  const normalizedId = doctorId.trim();
  const query = buildDoctorSlotQueryString(params);
  const response = await apiFetch<ApiResponse<DoctorSlotsData>>(
    `/slots/doctor/${encodeURIComponent(normalizedId)}${query}`
  );

  const data = response.data;
  const fallbackPagination: SlotPagination = {
    total: 0,
    page: params.page ?? 1,
    limit: params.limit ?? 10,
    totalPages: 0,
  };

  return {
    slots: Array.isArray(data?.slots) ? data.slots : [],
    pagination: data?.pagination ?? fallbackPagination,
  };
}

export async function getMySlots(): Promise<OperatorSlot[]> {
  const response = await apiFetch<ApiResponse<OperatorSlot[]>>(
    "/slots/me"
  );

  return Array.isArray(response.data) ? response.data : [];
}

export async function createSlot(
  input: CreateSlotInput
): Promise<OperatorSlot> {
  const response = await apiFetch<ApiResponse<OperatorSlot>>("/slots", {
    method: "POST",
    body: input,
  });

  return response.data;
}

export async function updateSlot(
  slotId: string,
  input: UpdateSlotInput
): Promise<OperatorSlot> {
  const normalizedId = slotId.trim();
  const response = await apiFetch<ApiResponse<OperatorSlot>>(
    `/slots/${encodeURIComponent(normalizedId)}`,
    {
      method: "PATCH",
      body: input,
    }
  );

  return response.data;
}

export async function cancelSlot(
  slotId: string
): Promise<OperatorSlot> {
  const normalizedId = slotId.trim();
  const response = await apiFetch<ApiResponse<OperatorSlot>>(
    `/slots/${encodeURIComponent(normalizedId)}`,
    {
      method: "DELETE",
    }
  );

  return response.data;
}
