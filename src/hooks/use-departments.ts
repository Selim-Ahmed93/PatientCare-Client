"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { ApiError } from "@/lib/api-client";
import {
  createDepartment,
  deactivateDepartment,
  getDepartments,
  updateDepartment,
} from "@/services/department.service";
import type {
  CreateDepartmentInput,
  Department,
  UpdateDepartmentInput,
} from "@/types/department";

export const departmentKeys = {
  all: ["departments"] as const,
};

export interface UpdateDepartmentVariables {
  departmentId: string;
  input: UpdateDepartmentInput;
}

function shouldRefreshAfterMutationError(error: Error): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 409)
  );
}

export function useDepartments() {
  return useQuery<Department[], Error>({
    queryKey: departmentKeys.all,
    queryFn: getDepartments,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation<Department, Error, CreateDepartmentInput>({
    mutationFn: createDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.all,
      });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useMutation<Department, Error, UpdateDepartmentVariables>({
    mutationFn: ({ departmentId, input }) =>
      updateDepartment(departmentId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.all,
      });
    },
    onError: (error) => {
      if (shouldRefreshAfterMutationError(error)) {
        void queryClient.invalidateQueries({
          queryKey: departmentKeys.all,
        });
      }
    },
  });
}

export function useDeactivateDepartment() {
  const queryClient = useQueryClient();

  return useMutation<Department, Error, string>({
    mutationFn: deactivateDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.all,
      });
    },
    onError: (error) => {
      if (shouldRefreshAfterMutationError(error)) {
        void queryClient.invalidateQueries({
          queryKey: departmentKeys.all,
        });
      }
    },
  });
}
