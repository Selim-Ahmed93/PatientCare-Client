"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { ApiError } from "@/lib/api-client";
import { getDoctorSlots } from "@/services/slot.service";
import type {
  DoctorSlotsData,
  SlotConsultationMode,
  SlotConsultationModeFilter,
} from "@/types/slot";

export const DOCTOR_SLOTS_PAGE_SIZE = 10;

export interface DoctorSlotsFilterState {
  date: string;
  consultationMode: SlotConsultationModeFilter;
}

export const slotKeys = {
  all: ["slots"] as const,
  doctor: (
    doctorId: string,
    filters: {
      date?: string;
      consultationMode?: SlotConsultationMode;
    }
  ) => [...slotKeys.all, "doctor", doctorId, filters] as const,
  me: () => [...slotKeys.all, "me"] as const,
};

export function useDoctorSlots(
  doctorId: string,
  filters: DoctorSlotsFilterState
) {
  const normalizedId = doctorId.trim();
  const normalizedDate = filters.date.trim() || undefined;
  const normalizedMode =
    filters.consultationMode === "ALL"
      ? undefined
      : filters.consultationMode;

  return useInfiniteQuery<DoctorSlotsData, Error>({
    queryKey: slotKeys.doctor(normalizedId, {
      date: normalizedDate,
      consultationMode: normalizedMode,
    }),
    queryFn: ({ pageParam }) => {
      const page =
        typeof pageParam === "number" && pageParam > 0
          ? pageParam
          : 1;

      return getDoctorSlots(normalizedId, {
        date: normalizedDate,
        consultationMode: normalizedMode,
        page,
        limit: DOCTOR_SLOTS_PAGE_SIZE,
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: normalizedId.length > 0,
    staleTime: 30_000,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}
