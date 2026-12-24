"use client";

import { useQuery } from "@tanstack/react-query";

import { getDepartments } from "@/services/department.service";
import type { Department } from "@/types/department";

export const departmentKeys = {
  all: ["departments"] as const,
};

export function useDepartments() {
  return useQuery<Department[], Error>({
    queryKey: departmentKeys.all,
    queryFn: getDepartments,
  });
}
