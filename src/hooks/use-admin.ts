"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { ApiError } from "@/lib/api-client";
import {
  approveAdminDoctor,
  getAdminAnalytics,
  getAdminDoctorDetail,
  getAdminStats,
  getAdminUserDetail,
  getAdminUsers,
  getPendingAdminDoctors,
  reactivateAdminDoctor,
  rejectAdminDoctor,
  suspendAdminDoctor,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "@/services/admin.service";
import type {
  AdminAnalytics,
  AdminAnalyticsQueryParams,
  AdminDashboardStats,
  AdminDoctorActionResponse,
  AdminDoctorDetailData,
  AdminPendingDoctorsData,
  AdminPendingDoctorsQueryParams,
  AdminUserDetailData,
  AdminUserRoleUpdateResult,
  AdminUsersListData,
  AdminUsersQueryParams,
  AdminUserStatusUpdateResult,
  RejectAdminDoctorInput,
  SuspendAdminDoctorInput,
  UpdateAdminUserRoleInput,
  UpdateAdminUserStatusInput,
} from "@/types/admin";

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  analyticsRoot: () => [...adminKeys.all, "analytics"] as const,
  analytics: (params: AdminAnalyticsQueryParams) =>
    [...adminKeys.analyticsRoot(), params] as const,
  users: () => [...adminKeys.all, "users"] as const,
  usersList: (params: AdminUsersQueryParams) =>
    [...adminKeys.users(), "list", params] as const,
  userDetail: (userId: string) =>
    [...adminKeys.users(), "detail", userId] as const,
  doctors: () => [...adminKeys.all, "doctors"] as const,
  pendingDoctors: (params: AdminPendingDoctorsQueryParams) =>
    [...adminKeys.doctors(), "pending", params] as const,
  doctorDetail: (doctorId: string) =>
    [...adminKeys.doctors(), "detail", doctorId] as const,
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

function isConflictOrNotFound(error: Error): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 409)
  );
}

function invalidateAdminOverview(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: adminKeys.stats() });
  void queryClient.invalidateQueries({ queryKey: adminKeys.analyticsRoot() });
}

function invalidateAfterUserMutation(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: adminKeys.users() });
  void queryClient.invalidateQueries({ queryKey: adminKeys.doctors() });
  invalidateAdminOverview(queryClient);
}

function invalidateAfterDoctorMutation(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: adminKeys.doctors() });
  void queryClient.invalidateQueries({ queryKey: adminKeys.users() });
  invalidateAdminOverview(queryClient);
}

export interface UpdateAdminUserRoleVariables {
  userId: string;
  input: UpdateAdminUserRoleInput;
}

export interface UpdateAdminUserStatusVariables {
  userId: string;
  input: UpdateAdminUserStatusInput;
}

export interface RejectAdminDoctorVariables {
  doctorId: string;
  input: RejectAdminDoctorInput;
}

export interface SuspendAdminDoctorVariables {
  doctorId: string;
  input?: SuspendAdminDoctorInput;
}

export function useAdminStats(enabled = true) {
  return useQuery<AdminDashboardStats, Error>({
    queryKey: adminKeys.stats(),
    queryFn: getAdminStats,
    enabled,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useAdminAnalytics(
  params: AdminAnalyticsQueryParams = {},
  enabled = true
) {
  return useQuery<AdminAnalytics, Error>({
    queryKey: adminKeys.analytics(params),
    queryFn: () => getAdminAnalytics(params),
    enabled,
    staleTime: 60_000,
    retry: shouldRetryQuery,
  });
}

export function useAdminUsers(
  params: AdminUsersQueryParams = {},
  enabled = true
) {
  return useQuery<AdminUsersListData, Error>({
    queryKey: adminKeys.usersList(params),
    queryFn: () => getAdminUsers(params),
    enabled,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useAdminUserDetail(userId: string, enabled = true) {
  const normalizedId = userId.trim();

  return useQuery<AdminUserDetailData, Error>({
    queryKey: adminKeys.userDetail(normalizedId),
    queryFn: () => getAdminUserDetail(normalizedId),
    enabled: enabled && normalizedId.length > 0,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function usePendingAdminDoctors(
  params: AdminPendingDoctorsQueryParams = {},
  enabled = true
) {
  return useQuery<AdminPendingDoctorsData, Error>({
    queryKey: adminKeys.pendingDoctors(params),
    queryFn: () => getPendingAdminDoctors(params),
    enabled,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useAdminDoctorDetail(doctorId: string, enabled = true) {
  const normalizedId = doctorId.trim();

  return useQuery<AdminDoctorDetailData, Error>({
    queryKey: adminKeys.doctorDetail(normalizedId),
    queryFn: () => getAdminDoctorDetail(normalizedId),
    enabled: enabled && normalizedId.length > 0,
    staleTime: 30_000,
    retry: shouldRetryQuery,
  });
}

export function useUpdateAdminUserRole() {
  const queryClient = useQueryClient();

  return useMutation<
    AdminUserRoleUpdateResult,
    Error,
    UpdateAdminUserRoleVariables
  >({
    mutationFn: ({ userId, input }) => updateAdminUserRole(userId, input),
    onSuccess: () => {
      invalidateAfterUserMutation(queryClient);
    },
    onError: (error) => {
      if (isConflictOrNotFound(error)) {
        invalidateAfterUserMutation(queryClient);
      }
    },
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    AdminUserStatusUpdateResult,
    Error,
    UpdateAdminUserStatusVariables
  >({
    mutationFn: ({ userId, input }) => updateAdminUserStatus(userId, input),
    onSuccess: () => {
      invalidateAfterUserMutation(queryClient);
    },
    onError: (error) => {
      if (isConflictOrNotFound(error)) {
        invalidateAfterUserMutation(queryClient);
      }
    },
  });
}

export function useApproveAdminDoctor() {
  const queryClient = useQueryClient();

  return useMutation<AdminDoctorActionResponse, Error, string>({
    mutationFn: approveAdminDoctor,
    onSuccess: () => {
      invalidateAfterDoctorMutation(queryClient);
    },
    onError: (error) => {
      if (isConflictOrNotFound(error)) {
        invalidateAfterDoctorMutation(queryClient);
      }
    },
  });
}

export function useRejectAdminDoctor() {
  const queryClient = useQueryClient();

  return useMutation<
    AdminDoctorActionResponse,
    Error,
    RejectAdminDoctorVariables
  >({
    mutationFn: ({ doctorId, input }) => rejectAdminDoctor(doctorId, input),
    onSuccess: () => {
      invalidateAfterDoctorMutation(queryClient);
    },
    onError: (error) => {
      if (isConflictOrNotFound(error)) {
        invalidateAfterDoctorMutation(queryClient);
      }
    },
  });
}

export function useSuspendAdminDoctor() {
  const queryClient = useQueryClient();

  return useMutation<
    AdminDoctorActionResponse,
    Error,
    SuspendAdminDoctorVariables
  >({
    mutationFn: ({ doctorId, input }) => suspendAdminDoctor(doctorId, input),
    onSuccess: () => {
      invalidateAfterDoctorMutation(queryClient);
    },
    onError: (error) => {
      if (isConflictOrNotFound(error)) {
        invalidateAfterDoctorMutation(queryClient);
      }
    },
  });
}

export function useReactivateAdminDoctor() {
  const queryClient = useQueryClient();

  return useMutation<AdminDoctorActionResponse, Error, string>({
    mutationFn: reactivateAdminDoctor,
    onSuccess: () => {
      invalidateAfterDoctorMutation(queryClient);
    },
    onError: (error) => {
      if (isConflictOrNotFound(error)) {
        invalidateAfterDoctorMutation(queryClient);
      }
    },
  });
}
