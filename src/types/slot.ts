import type { DoctorLocation } from "@/types/doctor";

export type SlotConsultationMode = "ONLINE" | "IN_PERSON";

export type SlotConsultationModeFilter = "ALL" | SlotConsultationMode;

export interface SlotDoctorSummary {
  _id: string;
  professionalTitle: string;
  specialization: string;
  departmentId: string;
  clinicName?: string | null;
  location?: DoctorLocation;
  experienceYears: number;
  averageRating: number;
  totalRatings: number;
}

export interface DoctorSlot {
  _id: string;
  dateKey: string;
  timeZone: string;
  startAt: string;
  endAt: string;
  consultationFee: number;
  consultationMode: SlotConsultationMode | string;
  status: string;
  doctor?: SlotDoctorSummary;
}

export interface SlotPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DoctorSlotsData {
  slots: DoctorSlot[];
  pagination: SlotPagination;
}

export interface DoctorSlotQueryParams {
  date?: string;
  consultationMode?: SlotConsultationMode;
  page?: number;
  limit?: number;
}

export interface OperatorSlot extends DoctorSlot {
  doctorId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SlotMutationInput {
  startAt: string;
  endAt: string;
  timeZone: string;
  consultationFee: number;
  consultationMode: SlotConsultationMode;
}

export type CreateSlotInput = SlotMutationInput;
export type UpdateSlotInput = SlotMutationInput;
