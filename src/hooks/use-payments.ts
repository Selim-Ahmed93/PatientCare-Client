"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type Query,
} from "@tanstack/react-query";

import { appointmentKeys } from "@/hooks/use-appointments";
import { ApiError } from "@/lib/api-client";
import { saveCheckoutContext } from "@/lib/checkout-context";
import {
  createCheckoutSession,
  getMyPayments,
} from "@/services/payment.service";
import type {
  CheckoutSession,
  CreateCheckoutSessionInput,
  MyPaymentsQueryParams,
  PaymentsListData,
} from "@/types/payment";

export const PAYMENTS_PAGE_SIZE = 10;

export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  me: (params: MyPaymentsQueryParams) =>
    [...paymentKeys.lists(), "me", params] as const,
};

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

type PaymentsRefetchInterval =
  | number
  | false
  | ((
      query: Query<PaymentsListData, Error>
    ) => number | false | undefined);

interface UseMyPaymentsOptions {
  enabled?: boolean;
  refetchInterval?: PaymentsRefetchInterval;
}

export function useMyPayments(
  params: MyPaymentsQueryParams = {},
  options: UseMyPaymentsOptions = {}
) {
  const { enabled = true, refetchInterval } = options;

  return useQuery<PaymentsListData, Error>({
    queryKey: paymentKeys.me(params),
    queryFn: () => getMyPayments(params),
    enabled,
    staleTime: 15_000,
    refetchInterval,
    retry: shouldRetryQuery,
  });
}

export function useCreateCheckoutSession() {
  const queryClient = useQueryClient();

  return useMutation<CheckoutSession, Error, CreateCheckoutSessionInput>({
    mutationFn: createCheckoutSession,
    onSuccess: (session, variables) => {
      saveCheckoutContext({
        appointmentId: variables.appointmentId,
        paymentId: session.paymentId,
      });
      void queryClient.invalidateQueries({
        queryKey: paymentKeys.all,
      });
    },
    onError: (error, variables) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        void queryClient.invalidateQueries({
          queryKey: appointmentKeys.detail(variables.appointmentId),
        });
        void queryClient.invalidateQueries({
          queryKey: appointmentKeys.lists(),
        });
        void queryClient.invalidateQueries({
          queryKey: paymentKeys.all,
        });
      }
    },
  });
}
