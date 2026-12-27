"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { slotKeys } from "@/hooks/use-doctor-slots";
import { ApiError } from "@/lib/api-client";
import {
  cancelSlot,
  createSlot,
  getMySlots,
  updateSlot,
} from "@/services/slot.service";
import type {
  CreateSlotInput,
  OperatorSlot,
  UpdateSlotInput,
} from "@/types/slot";

function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (
    error instanceof ApiError &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return false;
  }

  return failureCount < 1;
}

export interface UpdateOperatorSlotVariables {
  slotId: string;
  input: UpdateSlotInput;
}

export function useMySlots(enabled = true) {
  return useQuery<OperatorSlot[], Error>({
    queryKey: slotKeys.me(),
    queryFn: getMySlots,
    enabled,
    staleTime: 15_000,
    refetchInterval: (query) =>
      Array.isArray(query.state.data) &&
      query.state.data.some((slot) => slot.status === "HELD")
        ? 30_000
        : false,
    retry: shouldRetryQuery,
  });
}

export function useCreateOperatorSlot() {
  const queryClient = useQueryClient();

  return useMutation<OperatorSlot, Error, CreateSlotInput>({
    mutationFn: createSlot,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: slotKeys.all });
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        void queryClient.invalidateQueries({
          queryKey: slotKeys.all,
        });
      }
    },
  });
}

export function useUpdateOperatorSlot() {
  const queryClient = useQueryClient();

  return useMutation<OperatorSlot, Error, UpdateOperatorSlotVariables>({
    mutationFn: ({ slotId, input }) => updateSlot(slotId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: slotKeys.all });
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        void queryClient.invalidateQueries({
          queryKey: slotKeys.all,
        });
      }
    },
  });
}

export function useCancelOperatorSlot() {
  const queryClient = useQueryClient();

  return useMutation<OperatorSlot, Error, string>({
    mutationFn: cancelSlot,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: slotKeys.all });
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        void queryClient.invalidateQueries({
          queryKey: slotKeys.all,
        });
      }
    },
  });
}
