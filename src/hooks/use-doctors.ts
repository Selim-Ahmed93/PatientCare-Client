"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getDoctors,
  type DoctorCatalogData,
} from "@/services/doctor.service";
import type { DoctorQueryParams } from "@/types/doctor";

export const doctorKeys = {
  all: ["doctors"] as const,
  list: (params: DoctorQueryParams) =>
    [...doctorKeys.all, "list", params] as const,
  detail: (doctorId: string) =>
    [...doctorKeys.all, "detail", doctorId] as const,
};

export function useDoctors(params: DoctorQueryParams = {}) {
  return useQuery<DoctorCatalogData, Error>({
    queryKey: doctorKeys.list(params),
    queryFn: () => getDoctors(params),
  });
}
