"use client";

import { useQuery } from "@tanstack/react-query";

import { doctorKeys } from "@/hooks/use-doctors";
import { ApiError } from "@/lib/api-client";
import { getDoctorDetail } from "@/services/doctor.service";
import type { DoctorDetail } from "@/types/doctor";

export function useDoctorDetail(doctorId: string) {
  const normalizedId = doctorId.trim();

  return useQuery<DoctorDetail, Error>({
    queryKey: doctorKeys.detail(normalizedId),
    queryFn: () => getDoctorDetail(normalizedId),
    enabled: normalizedId.length > 0,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        (error.status === 400 || error.status === 404)
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}
