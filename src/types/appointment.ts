import type { DoctorLocation } from "@/types/doctor";
import type { SlotConsultationMode } from "@/types/slot";

export const APPOINTMENT_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "EXPIRED",
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const APPOINTMENT_STATUS_FILTERS = [
  "ALL",
  ...APPOINTMENT_STATUSES,
] as const;

export type AppointmentStatusFilter =
  (typeof APPOINTMENT_STATUS_FILTERS)[number];

export interface AppointmentDoctorSummary {
  _id?: string;
  id?: string;
  name?: string;
  image?: string | null;
  professionalTitle?: string;
  specialization?: string;
  qualifications?: string[];
  experienceYears?: number;
  clinicName?: string | null;
  location?: DoctorLocation;
  averageRating?: number;
  totalRatings?: number;
  department?: {
    id?: string;
    name?: string;
    slug?: string;
  } | null;
}

/**
 * Raw appointment shape returned by /appointments and /appointments/:id,
 * optionally enriched by the patient dashboard projections.
 */
export interface Appointment {
  _id: string;
  patientId?: string;
  doctorId: string;
  slotId?: string;
  appointmentDate: string;
  startAt: string;
  endAt: string;
  timeZone: string;
  consultationMode: SlotConsultationMode | string;
  consultationFee: number;
  status: AppointmentStatus | string;
  holdExpiresAt?: string | null;
  cancellationReason?: string | null;
  activePaymentId?: string | null;
  createdAt: string;
  updatedAt?: string;
  doctor?: AppointmentDoctorSummary | null;
}

export interface AppointmentPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AppointmentsListData {
  appointments: Appointment[];
  pagination: AppointmentPagination;
}

export interface MyAppointmentsQueryParams {
  page?: number;
  limit?: number;
  status?: AppointmentStatus;
}

export interface PatientDashboardAppointmentsQueryParams {
  page?: number;
  limit?: number;
}

export interface CreateAppointmentInput {
  slotId: string;
}

export interface CancelAppointmentInput {
  appointmentId: string;
  cancellationReason?: string;
}
