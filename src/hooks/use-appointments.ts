"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { slotKeys } from "@/hooks/use-doctor-slots";
import { ApiError } from "@/lib/api-client";
import { normalizeAppointmentStatus } from "@/lib/appointment-format";
import {
  cancelAppointment,
  createAppointment,
  getAppointmentDetail,
  getAppointmentHistory,
  getMyAppointments,
  getUpcomingAppointments,
} from "@/services/appointment.service";
import type {
  Appointment,
  AppointmentsListData,
  CancelAppointmentInput,
  CreateAppointmentInput,
  MyAppointmentsQueryParams,
  PatientDashboardAppointmentsQueryParams,
} from "@/types/appointment";

export const APPOINTMENTS_PAGE_SIZE = 10;

export const appointmentKeys = {
  all: ["appointments"] as const,
  lists: () => [...appointmentKeys.all, "list"] as const,
  me: (params: MyAppointmentsQueryParams) =>
    [...appointmentKeys.lists(), "me", params] as const,
  upcoming: (params: PatientDashboardAppointmentsQueryParams) =>
    [...appointmentKeys.lists(), "upcoming", params] as const,
  history: (params: PatientDashboardAppointmentsQueryParams) =>
    [...appointmentKeys.lists(), "history", params] as const,
  detail: (appointmentId: string) =>
    [...appointmentKeys.all, "detail", appointmentId] as const,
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

export function useMyAppointments(
  params: MyAppointmentsQueryParams,
  enabled = true
) {
  return useQuery<AppointmentsListData, Error>({
    queryKey: appointmentKeys.me(params),
    queryFn: () => getMyAppointments(params),
    enabled,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useUpcomingAppointments(
  params: PatientDashboardAppointmentsQueryParams,
  enabled = true
) {
  return useQuery<AppointmentsListData, Error>({
    queryKey: appointmentKeys.upcoming(params),
    queryFn: () => getUpcomingAppointments(params),
    enabled,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useAppointmentHistory(
  params: PatientDashboardAppointmentsQueryParams,
  enabled = true
) {
  return useQuery<AppointmentsListData, Error>({
    queryKey: appointmentKeys.history(params),
    queryFn: () => getAppointmentHistory(params),
    enabled,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useAppointmentDetail(
  appointmentId: string,
  refetchIntervalMs = 15_000
) {
  const normalizedId = appointmentId.trim();

  return useQuery<Appointment, Error>({
    queryKey: appointmentKeys.detail(normalizedId),
    queryFn: () => getAppointmentDetail(normalizedId),
    enabled: normalizedId.length > 0,
    staleTime: 15_000,
    refetchInterval: (query) =>
      normalizeAppointmentStatus(query.state.data?.status) ===
      "PENDING_PAYMENT"
        ? refetchIntervalMs
        : false,
    retry: shouldRetryQuery,
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation<Appointment, Error, CreateAppointmentInput>({
    mutationFn: createAppointment,
    onSuccess: (appointment) => {
      queryClient.setQueryData(
        appointmentKeys.detail(appointment._id),
        appointment
      );
      void queryClient.invalidateQueries({
        queryKey: appointmentKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: slotKeys.all,
      });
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

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation<Appointment, Error, CancelAppointmentInput>({
    mutationFn: ({ appointmentId, cancellationReason }) =>
      cancelAppointment(appointmentId, cancellationReason),
    onSuccess: (appointment) => {
      queryClient.setQueryData(
        appointmentKeys.detail(appointment._id),
        appointment
      );
      void queryClient.invalidateQueries({
        queryKey: appointmentKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: slotKeys.all,
      });
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        void queryClient.invalidateQueries({
          queryKey: appointmentKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: slotKeys.all,
        });
      }
    },
  });
}
