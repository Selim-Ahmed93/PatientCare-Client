import type { AppointmentStatus } from "@/types/appointment";
import type { PaymentStatus } from "@/types/payment";
import type { UserRole, UserStatus } from "@/types/auth";

export type AdminAccountStatus = UserStatus;

export type AdminDoctorVerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type AdminDoctorAction =
  | "APPROVE"
  | "REJECT"
  | "SUSPEND"
  | "REACTIVATE";

export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* -------------------------------------------------------------------------- */
/* Dashboard statistics                                                       */
/* -------------------------------------------------------------------------- */

export interface AdminUserStats {
  total: number;
  active: number;
  suspended: number;
}

export interface AdminDoctorStats {
  total: number;
  pending: number;
  approved: number;
  suspended: number;
}

export interface AdminAppointmentStats {
  total: number;
  pendingPayment: number;
  confirmed: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  expired: number;
}

export interface AdminPaymentStats {
  total: number;
  pending: number;
  paid: number;
  failed: number;
  totalRevenue: number;
  currency: string;
}

export interface AdminDashboardStats {
  users: AdminUserStats;
  doctors: AdminDoctorStats;
  appointments: AdminAppointmentStats;
  payments: AdminPaymentStats;
  generatedAt: string;
}

/* -------------------------------------------------------------------------- */
/* Analytics                                                                  */
/* -------------------------------------------------------------------------- */

export interface AdminAnalyticsQueryParams {
  startDate?: string;
  endDate?: string;
}

export interface AdminAnalyticsUsers {
  total: number;
  byRole: Record<UserRole, number>;
  active: number;
  suspended: number;
}

export interface AdminAnalyticsDoctors {
  total: number;
  approvedActive: number;
  verification: Record<AdminDoctorVerificationStatus, number>;
  account: Record<AdminAccountStatus, number>;
}

export interface AdminAppointmentMonthlyVolume {
  month: string;
  count: number;
  completed: number;
  cancelled: number;
}

export interface AdminAnalyticsAppointments {
  total: number;
  byStatus: Record<AppointmentStatus, number>;
  monthlyVolume: AdminAppointmentMonthlyVolume[];
}

export interface AdminPaymentStatusSummary {
  count: number;
  amount: number;
}

export interface AdminRevenueMonthly {
  month: string;
  revenue: number;
  payments: number;
}

export interface AdminAnalyticsPayments {
  total: number;
  successful: number;
  totalRevenue: number;
  currency: string;
  byStatus: Record<PaymentStatus, AdminPaymentStatusSummary>;
  monthlyRevenue: AdminRevenueMonthly[];
}

export interface AdminTopDepartment {
  departmentId: string | null;
  name: string;
  slug: string | null;
  isActive: boolean;
  doctorCount: number;
  approvedDoctorCount: number;
  activeApprovedDoctorCount: number;
  appointmentCount: number;
  completedAppointments: number;
  paidPayments: number;
  totalRevenue: number;
}

export interface AdminAnalyticsDepartments {
  total: number;
  active: number;
  top: AdminTopDepartment[];
}

export type AdminRatingDistribution = Record<"1" | "2" | "3" | "4" | "5", number>;

export interface AdminAnalyticsRatings {
  average: number;
  total: number;
  withFeedback: number;
  distribution: AdminRatingDistribution;
}

export interface AdminAnalytics {
  users: AdminAnalyticsUsers;
  doctors: AdminAnalyticsDoctors;
  appointments: AdminAnalyticsAppointments;
  payments: AdminAnalyticsPayments;
  departments: AdminAnalyticsDepartments;
  ratings: AdminAnalyticsRatings;
  generatedAt: string;
}

/* -------------------------------------------------------------------------- */
/* Users                                                                      */
/* -------------------------------------------------------------------------- */

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  status: AdminAccountStatus;
  phone: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUsersQueryParams {
  page?: number;
  limit?: number;
  role?: UserRole;
  status?: AdminAccountStatus;
  search?: string;
}

export interface AdminUsersListData {
  users: AdminUser[];
  pagination: AdminPagination;
}

export interface AdminUserDoctorProfile {
  _id: string;
  verificationStatus: AdminDoctorVerificationStatus;
  accountStatus: AdminAccountStatus;
  professionalTitle: string;
  specialization: string;
  departmentId: string;
  createdAt: string;
}

export interface AdminUserDetailData {
  user: AdminUser;
  doctorProfile: AdminUserDoctorProfile | null;
}

export interface UpdateAdminUserRoleInput {
  role: UserRole;
  reason?: string;
}

export interface UpdateAdminUserStatusInput {
  status: AdminAccountStatus;
  reason?: string;
}

export interface AdminUserRoleUpdateResult {
  userId: string;
  role: UserRole;
}

export interface AdminUserStatusUpdateResult {
  userId: string;
  status: AdminAccountStatus;
}

/* -------------------------------------------------------------------------- */
/* Doctor verification                                                        */
/* -------------------------------------------------------------------------- */

export interface AdminDoctorLocation {
  city: string;
  state?: string;
  country: string;
}

export type AdminConsultationMode = "ONLINE" | "IN_PERSON";

export interface AdminVerificationDocument {
  documentType: string;
  uploadedAt: string;
  viewUrl: string;
}

export interface AdminDoctorProfile {
  _id: string;
  userId: string;
  professionalTitle: string;
  specialization: string;
  departmentId: string;
  qualifications: string[];
  experienceYears: number;
  licenseNumber: string;
  clinicName?: string | null;
  consultationFee: number;
  consultationModes: AdminConsultationMode[] | string[];
  location: AdminDoctorLocation;
  verificationDocuments: AdminVerificationDocument[];
  verificationStatus: AdminDoctorVerificationStatus;
  accountStatus: AdminAccountStatus;
  isVerified: boolean;
  averageRating: number;
  totalRatings: number;
  rejectionReason?: string | null;
  suspensionReason?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  suspendedBy?: string | null;
  suspendedAt?: string | null;
  reactivatedBy?: string | null;
  reactivatedAt?: string | null;
  doctorStatusSuspended?: boolean;
  userStatusSuspended?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPendingDoctorApplication {
  _id: string;
  userId: string;
  professionalTitle: string;
  specialization: string;
  departmentId: string;
  qualifications: string[];
  experienceYears: number;
  clinicName?: string | null;
  location: AdminDoctorLocation;
  verificationStatus: AdminDoctorVerificationStatus;
  accountStatus: AdminAccountStatus;
  createdAt: string;
  verificationDocumentCount: number;
}

export interface AdminPendingDoctorsQueryParams {
  page?: number;
  limit?: number;
}

export interface AdminPendingDoctorsData {
  applications: AdminPendingDoctorApplication[];
  pagination: AdminPagination;
}

export interface AdminDoctorDetailUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AdminAccountStatus;
}

export interface AdminDoctorDetailDepartment {
  _id: string;
  name: string;
  slug: string;
}

export interface AdminDoctorDetailData {
  profile: AdminDoctorProfile;
  user: AdminDoctorDetailUser;
  department: AdminDoctorDetailDepartment | null;
}

export interface RejectAdminDoctorInput {
  reason: string;
}

export interface SuspendAdminDoctorInput {
  reason?: string;
}

export interface AdminDoctorActionResponse {
  doctorId: string;
  action: AdminDoctorAction;
  verificationStatus: AdminDoctorVerificationStatus;
  accountStatus: AdminAccountStatus;
  role: UserRole;
  userStatus: AdminAccountStatus;
}
